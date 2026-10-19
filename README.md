# Artifact

Artifact is an open-source browser extension for working with conversations across supported AI sites. It supports ChatGPT, Claude, Gemini, Google AI Studio and Grok, with optional page-based support for additional sites.

Version 0.5.0 is a pre-release. Automated tests use local fixtures; compatibility with the live sites has not yet been verified. See the [changelog](CHANGELOG.md) for release details.

## Install and update

Download the ZIP for your browser from [Releases](https://github.com/keystonehosting/artifact/releases).

- Chrome and Edge: extract the ZIP to a folder you intend to keep. Open `chrome://extensions` or `edge://extensions`, enable Developer mode, choose Load unpacked, and select that folder.
- Firefox: open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on, and select the Firefox ZIP. This installation lasts until Firefox restarts; the release is not a signed store add-on.

To update an unpacked Chrome or Edge installation, replace the files in the same folder with the newer release, then click Reload on Artifact's extension card. Reload open AI-site tabs too. Your library and settings are stored in the browser profile. For Firefox, load the newer ZIP using the same temporary-add-on steps.

## What it does

- Export conversations as Markdown, text, JSON, HTML, DOCX, PDF or PNG, including available files and artifacts. Bulk exports and local backups are supported.
- Organize and search a local conversation library with folders, tags, bookmarks, highlights and notes.
- Use saved prompts, templates, chains, a send queue and cross-site handoffs. See [prompt templates](docs/prompts.md).
- Inspect context estimates, branches, site health and Self-test diagnostics.

Site changes can break selectors or structured reads. Page-text fallback is approximate and only includes rendered content. Exports can include only files the site makes available; missing files are reported. Context estimates and optional site support vary by provider. Live verification remains pending, including file completeness, usage displays and account actions.

If Artifact is missing from a tab, reload the tab. For a degraded health indicator, run Self-test from the popup and attach its diagnostics to a [bug report](https://github.com/keystonehosting/artifact/issues/new?template=bug_report.yml). Review reports before sharing them and omit private chat data and credentials.

## Privacy and permissions

Artifact stores chat data locally and has no account service, telemetry or analytics. It uses your existing site session to read conversations and perform actions you request. File downloads contact the sites' file hosts. A backup folder synced by another service is subject to that service's policies. See [Privacy](PRIVACY.md) and [Permissions](docs/permissions.md).

## Contributing and license

See [Contributing](CONTRIBUTING.md), [Architecture](docs/architecture.md) and [Adding a site](docs/adding-a-site.md).

Artifact is licensed under [MPL-2.0](LICENSE) and started from [ACE](https://github.com/Covai-Labs/ace). Credits and third-party licenses are recorded in [Third-party notices](THIRD_PARTY_NOTICES.md).

Artifact is independent and is not affiliated with or endorsed by OpenAI, Anthropic, Google, xAI or other AI providers. Their names and trademarks belong to their respective owners.
