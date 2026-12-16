# Green Dream

Green Dream is a static, GitHub Pages website and interactive storybook.

- **Live site:** https://iyakuza.github.io/landing-page/
- **Public repository:** https://github.com/iYakuza/landing-page
- **Private CMS companion:** https://github.com/iYakuza/iyakuza-cms-private

## Project characteristics

This repository intentionally uses its existing static-site architecture. It has no root `package.json`, framework build step, or required package manager. Do not add one just to create conventional-looking commands.

The application includes the public pages, shared Crystal experience, Human Archive, Transmissions, Signals, presentation, media/content records, and the CMS interface. Private CMS drafts and private state belong to the separate private repository.

## Development instructions

Read these before making changes:

1. [`AGENTS.md`](AGENTS.md) — mandatory repository rules and verification commands.
2. [Project handoff](docs/PROJECT_HANDOFF.md) — operational and project context.
3. [Content architecture](docs/CONTENT_ARCHITECTURE.md) — content and publishing model.
4. [Universal Post Rendering Standard](docs/POST_RENDERING_STANDARD.md) — requirements for T-, S-, HA- and VAH- content.
5. [Development methods](docs/DEVELOPMENT_METHODS.md) — engineering, design, testing and security methods.
6. [AI development workflow](docs/development/AI-WORKFLOW.md) — ChatGPT Project, repository instructions and Codex skills.

## Local verification

Use Node.js; no dependency installation is required.

Check JavaScript syntax:

```bash
while IFS= read -r -d '' file; do
  node --check "$file" || exit 1
done < <(find . -type f -name '*.js' -not -path './.git/*' -not -path '*/node_modules/*' -print0)
```

Run the regression suite:

```bash
node --test tests/*.test.js
```

These commands are enforced by [the CI workflow](.github/workflows/ci.yml). Static-site invariants are checked separately by [site-safety](.github/workflows/site-safety.yml).

## Pull requests and deployment

Open changes against `main` through a pull request. CI, CodeQL, static-site safety, static security posture and secret scanning run as applicable. Review the diff and workflow results before merging.

GitHub Actions publishes the static website to GitHub Pages. After deployment, the workflow checks the homepage, principal archives, presentation and canonical Human Archive content endpoint.

See [release and branch-protection guidance](docs/operations/RELEASE.md) and the [recovery runbook](docs/operations/RECOVERY.md).

## Security

Never commit credentials, private CMS data, or unpublished media. Owner-only CMS tokens are supplied by the owner at sign-in and kept in browser session storage for the active editing session. Do not put access tokens in source files, commits, URLs, or public content. Keep unpublished data in the private GitHub companion repository.
