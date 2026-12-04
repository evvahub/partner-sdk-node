import { defineConfig } from 'vitest/config';

/**
 * Node environment: this is a server-side SDK. Every network peer in the suite is a LOCAL mock server
 * started by the test itself (HTTP via node:http, realtime via `ws`) — no test reaches the internet or
 * the stand. Timers are real but short; anything that would wait for minutes is driven by injected
 * clocks and backoff settings instead.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 15000,
    hookTimeout: 15000,
  },
});
