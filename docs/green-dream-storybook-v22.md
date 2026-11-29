# Green Dream Interactive Storybook — v2.2 Implementation

## Architecture

The experience is layered onto the existing static GitHub Pages site. It does not replace the current page renderers, archive CMS, Crystal tools, radio player, or Changelog implementation.

- `shared/storybook/routes.js` is the canonical public 12-stop route configuration.
- `shared/storybook/storybook.js` supplies the six-beat interactive narrative, attribution, and persistent journey controls.
- `shared/storybook/storybook.css` supplies the responsive visual and motion system.
- `game-ui.js` loads the route configuration before the existing Crystal runtime and storybook on all visitor-facing HTML pages, including nested Guest Notes and policy pages, so the persistent Crystal dock and attribution stay available throughout the site.
- `shared/crystal/tools/constellation.js` consumes the same canonical route configuration, so the constellation and rocket route cannot drift independently.
- `human-archive/archive.js` and `transmissions/posts.js` render source records in the shared columbarium format while retaining the existing data and publishing flows.

## Run locally

This is a static website enhancement; there is no new build step or runtime package dependency.

1. Serve the repository root with a local static server, for example `python -m http.server 8000`.
2. Open `http://localhost:8000/landing-page/` when the repository is mounted under `/landing-page/`, or adjust the local base path in a test deployment to match GitHub Pages.
3. Activate the existing bottom-centre Crystal control.
4. Follow Entering the Crystal → V/A Radio → Living Sky → Rocket. Launch opens the 12-stop route beginning at Home / Ego.

For GitHub Pages, the branch is intended to merge into `main`; the site's existing Pages workflow then deploys it from the configured source. The feature branch itself does not change the live site.

## Navigation model

The canonical route is configured once in `routes.js` and consumed by the constellation and storybook. Chapter content remains on its existing page URL. Previous, Next, Skip, Direct Access, Restart, and Return to Constellation use the route configuration rather than duplicate arrays.

Creator Workshop remains outside the public constellation route. Its existing page and permission controls are not made public by this change.

## Interaction and accessibility

- Crystal entry uses the existing `vha-crystal-mode-change` event.
- The Radio focus console responds to pointer position and dwell, keyboard focus/dwell, and touch-selectable channels. Its Open Player action dispatches the existing `vha-radio-toggle` event.
- The Living Sky reuses the site's live `.vha-world-map`, map links, pattern control, and draggable-star system. The scene dropdown forwards changes to the existing Star Patterns selector.
- The journey dock is keyboard operable, exposes chapter/progress labels, and is responsive. Reduced-motion mode skips the launch animation delay and disables new motion effects.
- Attention-led tuning is a presentation metaphor. The implementation does not read thoughts, track eyes, or claim brain–computer interaction.

## Content and provenance

- Transmissions continue to load from `content/transmissions.json`.
- Signals continue to load from `content/signals.json` with the existing rights-confirmed/published filtering.
- Human Archive continues to use its existing archive index and migration logic.
- The Changelog remains sourced from the real repository `changelog.json` through the existing Crystal tool.
- Card labels use type prefixes (`T-`, `S-`, `HA-`), source timestamps, and source slugs. If a legacy source has no recorded time, the UI says `TIME NOT RECORDED` rather than inventing a time.
- Admin-heart stars appear only when an existing admin-favourite record or explicit source flag supports them.

## Test evidence and remaining verification

A Playwright browser harness exercised the story state machine in a controlled mock-page context. It passed: Crystal entry; radio scene and channel selection; existing radio event; Living Sky scene; 12 direct destination options; pattern forwarding; rocket boarding and launch; Home start; Next, Previous, Skip, direct CV selection, progress, Restart, return to constellation, exit; touch activation; and reduced-motion launch.

The repository JavaScript files were syntax-checked before packaging. The test harness simulates page navigation in memory so it can test route state without depending on external navigation. It does not prove that the live GitHub Pages deployment has completed or that every target page renders correctly after deployment. After merge/deployment, verify the real page-to-page links in a normal browser and check the official emblem loads from `assets/va-logo-green-dream.svg`.

## Known boundaries

- Eye-tracking and literal mind-control are not implemented; pointer, keyboard focus/dwell, and touch provide accessible attention-led interaction.
- The journey is a guided navigation layer, not a forced single-path game. Visitors can leave at any time and use direct destinations.
- Some legacy records may not retain a time-of-day in source metadata. The interface preserves this uncertainty rather than fabricating one.
- The `signals.json` record currently inspected has no admin-heart field. A star is not displayed for it unless the repository later provides an explicit heart/favourite signal.
