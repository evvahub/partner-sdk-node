#!/bin/sh
# TypeScript (npm) stages, in node:<recommended>-bookworm. Env: VERSION (the declared version).
. /tools/stages/lib.sh
CYCLONEDX_NPM=${CYCLONEDX_NPM:-@cyclonedx/cyclonedx-npm@7.0.1}
echo "RUNTIME node $(node --version) npm $(npm --version)"
prepare_workdir
npm ci --no-audit --no-fund >/tmp/npm-ci.log 2>&1 || { tail -30 /tmp/npm-ci.log; echo "npm ci failed"; exit 1; }

selftest() { npm run typecheck && npx vitest run; }

# `npm pack` runs prepack (= build). The tarball is the artifact the public workflow rebuilds and signs.
build() {
  npm pack --pack-destination /out/dist --json > /out/reports/npm-pack.json &&
    node -e 'const p=require("/out/reports/npm-pack.json")[0]; console.log(`${p.filename}: ${p.entryCount} files, ${p.size} bytes`); for (const f of p.files) console.log("  " + f.path)'
}

# The SBOM of what an integrator installs: runtime dependencies only (--omit dev), CycloneDX 1.6 JSON.
sbom() {
  npx --yes "$CYCLONEDX_NPM" --omit dev --spec-version 1.6 --output-reproducible --output-format JSON \
    --output-file "/out/sbom/evvahub-partner-sdk-$VERSION.cdx.json"
}

# Gate: no high/critical advisory in the runtime tree NOR in the build tree (the build tools run during the release).
audit() {
  npm audit --omit=dev --json > /out/reports/audit-runtime.json
  npm audit --json > /out/reports/audit-all.json
  NPMV=$(npm --version) node -e '
    const fs = require("fs");
    const read = (f) => { const j = JSON.parse(fs.readFileSync(f, "utf8")); const v = (j.metadata || {}).vulnerabilities || {};
      return { counts: v, findings: Object.values(j.vulnerabilities || {}).map((x) => `${x.name} ${x.severity} ${x.range}`) }; };
    const runtime = read("/out/reports/audit-runtime.json"), all = read("/out/reports/audit-all.json");
    const bad = (r) => (r.counts.high || 0) + (r.counts.critical || 0);
    const summary = { tool: `npm audit (npm ${process.env.NPMV})`, gate: "high or critical in the runtime or the build tree fails",
      runtime, all, verdict: bad(runtime) + bad(all) === 0 ? "PASS" : "FAIL" };
    fs.writeFileSync("/out/reports/audit-summary.json", JSON.stringify(summary, null, 2) + "\n");
    console.log(`audit runtime ${JSON.stringify(runtime.counts)} all ${JSON.stringify(all.counts)} -> ${summary.verdict}`);
    process.exit(summary.verdict === "PASS" ? 0 : 1);'
}

stage selftest selftest
stage build build
stage sbom sbom
stage audit audit
