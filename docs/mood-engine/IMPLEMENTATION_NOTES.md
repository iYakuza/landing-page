# Match My Mood — Implementation Notes

## Current code ownership

- `shared/crystal/crystal.js`: Viewer Tools shell and Match My Mood selector markup.
- `shared/crystal/tools/mood.js`: nine preset definitions, contrast guardrails, theme application, persistence and reset; delegates Old School layout lifecycle to the shared helper.
- `shared/crystal/tools/old-school-layout.js`: idempotent sidebar mount/reset lifecycle shared by Crystal and the standalone presentation.
- `shared/crystal/tools/mood.css`: site-wide Old School layout and component styling, loaded before the mood renderer.
- `shared/presentation/old-school-bridge.js`: applies a saved Old School selection to the standalone manuscript without loading the Crystal runtime.
- `shared/crystal/crystal.css`: shared Crystal dock, mood panel and helper-text styling.
- Page stylesheets: page-specific component definitions. They are not the source of individual mood presets.

## Current behaviour

The visitor selects one of eight fixed emotions and activates **Apply this atmosphere**. The renderer applies the corresponding palette, font stacks, type scale, line height, letter spacing, spacing, panel padding, corner radius and shadow.

The selected preset ID is stored in local storage under `vha-mood-preset-v2`. Old School additionally requires the explicit-selection marker `vha-mood-old-school-explicit-v1`; older saved Old School values without that marker are cleared rather than becoming the default. On page load, the renderer validates the saved ID against the known preset catalogue and reapplies an intentionally selected preset. Reset clears both values and removes injected theme styles.

No free-text description is collected. The mood feature does not call an AI endpoint or any remote service.

## Preset catalogue

The nine preset profiles are defined in `shared/crystal/tools/mood.js`:

- `joy`
- `trust`
- `fear`
- `surprise`
- `sadness`
- `disgust`
- `anger`
- `anticipation`
- `old-school` (editorial visual direction)

Each object contains the same complete token set. Add or revise a preset as data; do not add emotion-specific branches to unrelated page stylesheets.

## Typography

All font stacks are local system fallbacks:

- Serif: Georgia / Times New Roman
- Sans-serif: Arial / Helvetica
- Monospace: ui-monospace / Consolas
- Humanist: Trebuchet MS / Arial

No Google Fonts stylesheet, external font request, or font-loader cleanup is required.

## Contrast and rendering

The renderer retains its contrast guardrails:

- Foreground text is adjusted to meet a 4.5:1 target across page, surface and raised surfaces.
- Borders and glow indicators are adjusted to a 3:1 target.
- Page and surface luminance are kept visibly distinct.
- Focus indicators and interactive states remain explicit.

The renderer applies a site-wide theme marker to the document root and injects the shared overrides and profile-specific typography/spacing rules. Old School additionally mounts a persistent left sidebar on desktop and a compact top navigation on smaller screens. The standalone manuscript reads the same saved preset through its lightweight bridge and remains independent of Crystal. It styles common content surfaces, links, forms, controls, tables, code blocks, dialogs, the Crystal dock, the standalone manuscript and the Poetry Scorecard editor. Reset removes the sidebar and theme overrides and returns the document to the default theme.

## Privacy

Persisted mood state consists of the selected preset ID and, only for Old School, an explicit-selection marker. No free-text emotional content is collected, transmitted, logged or stored remotely. The mood feature makes no external image requests. The original 2020 WordPress images are not hotlinked; they must be imported into the public repository before replacing the current monogram and paper-texture placeholders.

The retired AI mood Worker and its endpoint are no longer part of the implementation.

## Regression test matrix

Test each preset on:

- Homepage / landing page
- Green Dream page
- CV page, including profile panel, grid and floating navigation
- Music and listening sections
- Posts archive and all five movements
- Community / Signals page
- Viewer Tools panel and dropdown navigation

For each page verify:

1. Body and display fonts change as intended.
2. Paragraphs, controls and navigation remain readable.
3. Page and component surfaces use the selected palette.
4. Text and non-text contrast remain sufficient.
5. No horizontal overflow is introduced at mobile widths.
6. The saved preset survives navigation and refresh.
7. Reset restores the default typography, colours and layout.
8. Dynamic content does not remain in an unthemed state.

## Implementation status

- [x] Eight declarative emotion presets added.
- [x] AI prompt generation and AI theme generation removed.
- [x] Site-wide contrast safeguards retained.
- [x] Typography, type scale, spacing and geometry tokens defined per preset.
- [x] Local preset-ID persistence and reset implemented.
- [x] Old School site-wide sidebar/layout and responsive navigation implemented.
- [x] Temporary monogram and local paper-texture sidebar are in place; official Green Dream logo retained.
- [ ] Import the original 2020 avatar and sidebar image into the public repository before replacing those local placeholders.
- [x] Old School layout styling covers shared page surfaces, forms, controls, tables, dialogs, Crystal tools, manuscript and Poetry Scorecard.
- [x] Broad SVG recolouring removed; mood accents are limited to interface icons.
- [x] Third-party font loading removed from the mood feature.
- [x] Retired AI Worker endpoint removed from page Content Security Policies.
- [ ] Add automated contrast, overflow and persistence tests.
- [ ] Complete manual visual review across all listed page types at desktop, tablet and mobile widths.
- [ ] Run Playwright end-to-end checks for theme persistence, reset, navigation and responsive overflow when a browser runtime is available.
