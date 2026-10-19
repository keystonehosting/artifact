# Contributing

Use Node.js 22 or newer and pnpm 10.28.0 (the version in `package.json`).

## Setup and checks

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm dev:firefox
```

Run the checks used by CI:

```sh
pnpm typecheck
pnpm lint
pnpm i18n
pnpm test
pnpm build:all
pnpm exec playwright install --with-deps chromium
pnpm e2e
```

`build:all` builds Chrome, Edge and Firefox. E2E tests load the Chrome build in Chromium, serve local fixtures at site URLs and block other requests. They do not verify live-site compatibility. Report live checks separately, including checks you could not run.

## Changes and pull requests

- Keep changes focused and explain the problem, behavior and checks in the pull request. Include a regression test when appropriate.
- Do not copy closed-source code, UI text, icons or prompt libraries. Reused open-source code must have a compatible license and an entry in `THIRD_PARTY_NOTICES.md`. Keep existing license headers; GPL/AGPL code is not included.
- Support endpoint, selector, payload and limit changes with dated official sources or sanitized observations in the pull request. State what remains unconfirmed. Never include private chats, tokens, cookies or API keys in fixtures or reports.
- Route user-visible strings through `src/public/_locales`. Use `snake_case` keys with a module prefix, preserve placeholders and run `pnpm i18n`.
- See [Adding a site](docs/adding-a-site.md) for adapter and fixture requirements.

## Clean-room check

`pnpm leak-check` checks working files for overlap with a frozen private reference corpus. `node scripts/leak-check.mjs --all` checks every blob reachable from Git refs. The checker subtracts the original ACE import and installed open-source dependencies before matching against the closed references. It also checks reference-only identifiers.

The corpus is private and is not distributed to contributors. Outside contributors can run the other checks and submit a pull request without it; a maintainer with authorized access must run the clean-room checks. Missing references are a setup failure, not a passing result. Do not bypass or weaken a failure.

For maintainers with the corpus already provisioned, its default location is `../TEMP/artifact`, or set `ARTIFACT_REF_DIR` to the corpus root. It must contain `ai-toolbox`, `youraiscroll` and `userscripts` with the frozen My Prompt reference files. Install locked dependencies first and fetch the published `ace-import` tag with `git fetch origin tag ace-import`. That tag must resolve to `e29e32e2a0c15aaa7762c10dfb4a5421a954ca16`; never move a conflicting tag. `sh scripts/install-hooks.sh` installs the pre-push hook. Run the worktree check before committing and the full-history check after committing and before pushing, even with the hook installed. Report matches by file and count; do not publish matching reference text.

## Translations

Copy `src/public/_locales/en/messages.json` to `src/public/_locales/<lang>/messages.json`, translate the `message` values and keep placeholders such as `$NAME$`. Submit the translation as a pull request.
