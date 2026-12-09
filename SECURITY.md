# Security Policy

## Reporting a Vulnerability

Report security vulnerabilities privately via GitHub Security Advisories at <https://github.com/kvcs-labs/kveria-website/security/advisories/new>. Do not disclose active XSS vectors, R2/Cloudflare credential exposures, or unpatched vulnerabilities in public issues.

## Scope

`kveria-website` delivers the official Kveria product portal, R2-synced documentation viewer, and plugin marketplace catalog UI. Security-critical boundaries include:

- **DOM XSS & Content Safety**: Render external Markdown, plugin metadata, and SVG assets cleanly without unsafe HTML injection or inline scripts.
- **Transport & Registry Integrity**: Display verified plugin checksums (`manifest_sha256` / `bundle_sha256`) and strict HTTPS origins without altering upstream trust metadata.
- **Deployment Secrets**: Keep Cloudflare/R2 API tokens exclusively in protected deployment environments.

## Non-Negotiables

- No API token, Cloudflare credential, or personal filesystem path in any commit, bundle, test, or log line (enforced by Gitleaks).
- Rotate exposed secrets immediately before rewriting or removing history.
