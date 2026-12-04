import { closeSync, openSync, readFileSync, unlinkSync, writeSync } from 'node:fs';
import { appendFile, mkdir, open, readFile, rename, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { EvvaError } from '../errors.js';

/**
 * Pluggable persistence for the event consumers.
 *
 * DURABILITY IS THE STORE'S PROPERTY, NOT THE SDK'S. At-least-once delivery means an event can arrive again
 * after a crash or a reconnect; whether it is processed twice depends entirely on whether the checkpoint and
 * the dedup record survived. The in-memory stores do not survive a restart and are documented as such; use
 * the file stores (single host) or implement these two interfaces over your own database (Postgres, Redis,
 * DynamoDB…) for anything that runs more than one instance.
 */

/** Where a consumer is in the durable feed. One cursor per consumer id. */
export interface CheckpointStore {
  load(consumerId: string): Promise<string | null>;
  save(consumerId: string, cursor: string): Promise<void>;
  close?(): Promise<void>;
}

/**
 * Which events were already handled. `remember` is called AFTER the handler succeeded; the TTL should cover
 * the feed's retention (7 days by default) so a replay from an old checkpoint is still deduplicated.
 */
export interface DedupStore {
  seen(eventId: string): Promise<boolean>;
  remember(eventId: string, ttlMs: number): Promise<void>;
  close?(): Promise<void>;
}

// ── In-memory (NON-DURABLE) ─────────────────────────────────────────────────────────────────────────

/** NOT DURABLE: forgets everything on restart. For tests, demos and short-lived scripts only. */
export class InMemoryCheckpointStore implements CheckpointStore {
  private readonly cursors = new Map<string, string>();

  async load(consumerId: string): Promise<string | null> {
    return this.cursors.get(consumerId) ?? null;
  }

  async save(consumerId: string, cursor: string): Promise<void> {
    this.cursors.set(consumerId, cursor);
  }
}

/**
 * NOT DURABLE: forgets everything on restart. Bounded by `maxEntries` (oldest evicted first) so a long run
 * cannot grow it without limit.
 */
export class InMemoryDedupStore implements DedupStore {
  private readonly entries = new Map<string, number>();

  constructor(private readonly options: { maxEntries?: number; now?: () => number } = {}) {}

  async seen(eventId: string): Promise<boolean> {
    const expiresAt = this.entries.get(eventId);
    if (expiresAt === undefined) return false;
    if (expiresAt <= this.now()) {
      this.entries.delete(eventId);
      return false;
    }
    return true;
  }

  async remember(eventId: string, ttlMs: number): Promise<void> {
    this.entries.delete(eventId);
    this.entries.set(eventId, this.now() + ttlMs);
    const max = this.options.maxEntries ?? 100_000;
    while (this.entries.size > max) {
      const oldest = this.entries.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      this.entries.delete(oldest);
    }
  }

  get size(): number {
    return this.entries.size;
  }

  private now(): number {
    return (this.options.now ?? Date.now)();
  }
}

// ── File-based (DURABLE, single host) ───────────────────────────────────────────────────────────────

/**
 * An exclusive lock file holding the owner's pid. Two processes appending to one dedup log, or racing one
 * checkpoint, would corrupt the very state these stores exist to protect, so the second opener fails loudly.
 * A lock left by a dead process (pid no longer running) is taken over.
 */
const HELD_IN_THIS_PROCESS = new Set<string>();

class FileLock {
  private held = false;

  constructor(private readonly path: string) {}

  acquire(): void {
    if (HELD_IN_THIS_PROCESS.has(this.path)) {
      throw new EvvaError(`store is already open in this process: ${this.path}`, 'STORE_LOCKED');
    }
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const fd = openSync(this.path, 'wx', 0o600);
        writeSync(fd, String(process.pid));
        closeSync(fd);
        this.held = true;
        HELD_IN_THIS_PROCESS.add(this.path);
        return;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        const holderPid = Number.parseInt(safeRead(this.path), 10);
        if (Number.isSafeInteger(holderPid) && holderPid > 0 && holderPid !== process.pid && isAlive(holderPid)) {
          throw new EvvaError(`store is locked by running process ${holderPid}: ${this.path}`, 'STORE_LOCKED');
        }
        // Stale (dead owner, our own pid from a previous run in this process, or unreadable): take it over.
        try {
          unlinkSync(this.path);
        } catch {
          // Lost a race with another taker; the next loop iteration decides.
        }
      }
    }
    throw new EvvaError(`could not acquire store lock: ${this.path}`, 'STORE_LOCKED');
  }

  async release(): Promise<void> {
    if (!this.held) return;
    this.held = false;
    HELD_IN_THIS_PROCESS.delete(this.path);
    await rm(this.path, { force: true });
  }
}

function safeRead(path: string): string {
  try {
    return readFileSync(path, 'utf8').trim();
  } catch {
    return '';
  }
}

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === 'EPERM';
  }
}

/** Write-then-rename with fsync, so a crash leaves either the old file or the new one, never half of one. */
async function atomicWrite(path: string, content: string): Promise<void> {
  const tmp = `${path}.${process.pid}.${Date.now()}.tmp`;
  const handle = await open(tmp, 'w', 0o600);
  try {
    await handle.writeFile(content, 'utf8');
    await handle.sync();
  } finally {
    await handle.close();
  }
  await rename(tmp, path);
}

function sanitise(consumerId: string): string {
  if (consumerId.length === 0 || consumerId.length > 200) throw new RangeError('consumerId must be 1…200 characters');
  return consumerId.replace(/[^A-Za-z0-9._-]/gu, (char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`);
}

/**
 * DURABLE (single host): one JSON file per consumer in `directory`, replaced atomically on every save.
 * Opening takes an exclusive lock on the directory; close it on shutdown.
 */
export class FileCheckpointStore implements CheckpointStore {
  private lock: FileLock | null = null;

  private constructor(private readonly directory: string) {}

  static async open(directory: string): Promise<FileCheckpointStore> {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    const store = new FileCheckpointStore(directory);
    store.lock = new FileLock(join(directory, '.lock'));
    store.lock.acquire();
    return store;
  }

  async load(consumerId: string): Promise<string | null> {
    try {
      const raw = JSON.parse(await readFile(this.fileFor(consumerId), 'utf8')) as { cursor?: unknown };
      return typeof raw.cursor === 'string' && raw.cursor.length > 0 ? raw.cursor : null;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw new EvvaError(`checkpoint for ${consumerId} is unreadable`, 'CHECKPOINT_CORRUPT');
    }
  }

  async save(consumerId: string, cursor: string): Promise<void> {
    if (this.lock === null) throw new EvvaError('checkpoint store is closed', 'STORE_CLOSED');
    await atomicWrite(this.fileFor(consumerId), `${JSON.stringify({ cursor, savedAt: new Date().toISOString() })}\n`);
  }

  async close(): Promise<void> {
    await this.lock?.release();
    this.lock = null;
  }

  private fileFor(consumerId: string): string {
    return join(this.directory, `${sanitise(consumerId)}.checkpoint.json`);
  }
}

/**
 * DURABLE (single host): an append-only log of `eventId<TAB>expiresAtMs` lines, loaded into memory on open
 * and compacted (expired lines dropped, file rewritten atomically) when it grows past twice its live size.
 * Each `remember` is appended and, with `fsync: true` (default), flushed before it resolves.
 */
export class FileDedupStore implements DedupStore {
  private readonly entries = new Map<string, number>();
  private lines = 0;
  private lock: FileLock | null = null;
  private writing: Promise<void> = Promise.resolve();

  private constructor(
    private readonly path: string,
    private readonly options: { fsync?: boolean; now?: () => number }
  ) {}

  static async open(path: string, options: { fsync?: boolean; now?: () => number } = {}): Promise<FileDedupStore> {
    await mkdir(dirname(path), { recursive: true, mode: 0o700 });
    const store = new FileDedupStore(path, options);
    store.lock = new FileLock(`${path}.lock`);
    store.lock.acquire();
    let content = '';
    try {
      content = await readFile(path, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    const now = store.now();
    for (const line of content.split('\n')) {
      if (line.length === 0) continue;
      store.lines += 1;
      const tab = line.lastIndexOf('\t');
      if (tab <= 0) continue; // a torn final line from a crash mid-append: ignored, never fatal
      const expiresAt = Number(line.slice(tab + 1));
      if (!Number.isFinite(expiresAt) || expiresAt <= now) continue;
      store.entries.set(line.slice(0, tab), expiresAt);
    }
    return store;
  }

  async seen(eventId: string): Promise<boolean> {
    const expiresAt = this.entries.get(eventId);
    if (expiresAt === undefined) return false;
    if (expiresAt <= this.now()) {
      this.entries.delete(eventId);
      return false;
    }
    return true;
  }

  async remember(eventId: string, ttlMs: number): Promise<void> {
    if (this.lock === null) throw new EvvaError('dedup store is closed', 'STORE_CLOSED');
    if (eventId.includes('\n') || eventId.includes('\t')) throw new RangeError('eventId must not contain tabs or newlines');
    const expiresAt = this.now() + ttlMs;
    this.entries.set(eventId, expiresAt);
    await this.enqueue(async () => {
      if (this.options.fsync === false) {
        await appendFile(this.path, `${eventId}\t${expiresAt}\n`, { mode: 0o600 });
      } else {
        const handle = await open(this.path, 'a', 0o600);
        try {
          await handle.appendFile(`${eventId}\t${expiresAt}\n`, 'utf8');
          await handle.sync();
        } finally {
          await handle.close();
        }
      }
      this.lines += 1;
      if (this.lines > 1000 && this.lines > this.entries.size * 2) await this.compact();
    });
  }

  /** Drop expired entries and rewrite the log atomically. */
  async compact(): Promise<void> {
    const now = this.now();
    const live: string[] = [];
    for (const [eventId, expiresAt] of this.entries) {
      if (expiresAt <= now) this.entries.delete(eventId);
      else live.push(`${eventId}\t${expiresAt}\n`);
    }
    await atomicWrite(this.path, live.join(''));
    this.lines = live.length;
  }

  get size(): number {
    return this.entries.size;
  }

  async close(): Promise<void> {
    await this.writing;
    await this.lock?.release();
    this.lock = null;
  }

  private enqueue(task: () => Promise<void>): Promise<void> {
    const next = this.writing.then(task, task);
    this.writing = next.catch(() => undefined);
    return next;
  }

  private now(): number {
    return (this.options.now ?? Date.now)();
  }
}
