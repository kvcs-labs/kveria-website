# Contributing to Kveria Website

Thank you for contributing to `kvcs-labs/kveria-website`.

## Before You Start

1. Read [`AGENTS.md`](AGENTS.md) and align any architectural or UX claims with [`kveria-docs`](https://github.com/kvcs-labs/kveria-docs).
2. Open an issue before redesigning major sections or modifying documentation portal / marketplace data contracts.
3. Follow `modern-web-guidance` standards (native `<dialog>`, `color-scheme: light dark`, `light-dark()`, WCAG 2.2 AA contrast, zero DOM XSS).

## Language, Style, and Verification

- Write code, comments, commit messages, and documentation in English; keep localized website copy strictly inside `src/i18n.ts` with full `en` / `zh-CN` key parity.
- Use the pure Bun toolchain (`bun fmt`, `bun check`, `bun lint`, `bun test`, `bun run scripts/build.ts`) and install Git hooks via `just hooks-install`.
- Run all quality and security gates before opening a PR:

```bash
bun install --frozen-lockfile
just check
just codeql
gitleaks git --verbose --redact --config .gitleaks.toml .
```

## Commit and Pull Request Process

- Follow the conventional commit format checked by `just commit-check`: `[KVW-N] type(scope): summary` (or `type(scope): summary`).
- Sign off commits (`git commit -s`) under the Developer Certificate of Origin.
- Reference the motivating issue with `Closes #<number>` and update `THIRD-PARTY.md` if adding runtime dependencies.

## Security and Licensing

- Report security concerns privately via [`SECURITY.md`](SECURITY.md).
- Contributions to `kveria-website` are licensed under [`LICENSE`](LICENSE) (`Apache-2.0`).
