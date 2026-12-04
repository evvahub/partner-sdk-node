# Security policy

This policy covers the EVVA Partner SDK for TypeScript (`@evvahub/partner-sdk`), published from
https://github.com/evvahub/partner-sdk-node. Documentation: https://developers.evvahub.com/sdks/typescript.

## Reporting a vulnerability

Report suspected vulnerabilities privately. Do not open a public issue, pull request or discussion for them.

- **GitHub:** use "Report a vulnerability" on the
  [Security tab](https://github.com/evvahub/partner-sdk-node/security/advisories/new) of this repository
  (GitHub private vulnerability reporting).
- **E-mail:** [security@evvahub.com](mailto:security@evvahub.com).

Please include the affected version(s), what an attacker could achieve, the steps or a minimal proof of concept to
reproduce it, and a suggested fix if you have one. Use test values only: never send real credentials, access tokens,
webhook secrets or personal data.

The same address takes reports about the EVVA Partner API itself.

## What happens next

1. We confirm that we received the report and start an assessment.
2. We agree the details and a disclosure date with you, and keep you informed until a fix is released.
3. The fix ships as a new release. A GitHub Security Advisory describes the issue, the affected and the fixed
   versions, and credits you unless you prefer otherwise. A CVE identifier is requested where one applies.

Please give us a reasonable time to release a fix before you disclose the issue publicly.

## Supported versions

The SDK follows [Semantic Versioning](https://semver.org/). Security fixes are released for the latest minor version
of the current major version. During initial development (`0.y.z`) only the latest `0.y` release line receives
fixes: upgrade to it to get them.

The runtime versions each release supports are listed in its README; a runtime that is out of support upstream is not
supported by the SDK.

## Verifying a release

From 0.1.1 on, every release is built, tested and published by the release workflow of this repository
([`.github/workflows/release.yml`](.github/workflows/release.yml)) on GitHub-hosted runners, from the version tag
`vX.Y.Z`, without a long-lived registry token. Each
[GitHub release](https://github.com/evvahub/partner-sdk-node/releases) holds the release files and
their CycloneDX SBOM, each with a build-provenance attestation signed through Sigstore.

**npm provenance.** `@evvahub/partner-sdk` is published through npm trusted publishing, and npm records a provenance
attestation that ties each version to this repository, its tag and the workflow run (shown on the package's npm page).
In your project,

```sh
npm audit signatures
```

verifies the registry signature, and the provenance attestation, of every installed package that has them. Keep your
`package-lock.json`: it pins the integrity hash of each package.

**Build attestations.** With the [GitHub CLI](https://cli.github.com), `npm pack` downloads the tarball the registry
serves and `gh attestation verify` checks that this workflow built it from a tag of this repository:

```sh
npm pack @evvahub/partner-sdk@X.Y.Z
gh attestation verify evvahub-partner-sdk-X.Y.Z.tgz --repo evvahub/partner-sdk-node \
  --signer-workflow evvahub/partner-sdk-node/.github/workflows/release.yml
```

The SBOM on the release (`evvahub-partner-sdk-X.Y.Z.cdx.json`, CycloneDX 1.6) lists the runtime dependencies.

0.1.0 was published before this workflow existed: it has no provenance, SBOM or attestation; its tag `v0.1.0` and the
registry signature identify it.
