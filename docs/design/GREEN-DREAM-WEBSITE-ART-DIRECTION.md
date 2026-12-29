# Green Dream — Website Art Direction & Parent/Child Design Handoff

**Date:** 29 December 2026  
**Status:** Selected direction for implementation on branch design/parent-child-art-direction-2026-12-29  
**Scope:** All public routes and subpages in the current main route tree.

## 1. Product reading

Green Dream is not a conventional marketing site and not a single-purpose SaaS dashboard. It is a personal digital environment: part creative archive, part philosophical publication, part set of working instruments, part experimental navigation space. The human/AI relationship is a subject and method of the project, not a decorative AI motif.

The website contains distinct jobs:
- Introduce the person and the wider project.
- Navigate a constellation of creative and research spaces.
- Read and browse authored records.
- Use focused tools and simulations.
- Enter experimental Crystal environments.
- Manage content and media privately through the existing CMS.

The design must make these different jobs legible without flattening them into one template.

## 2. Research and design-method synthesis

### Sources inspected

- https://www.awwwards.com/ — current award archive and experimental work; useful for authored visual identity and interaction craft.
- https://www.cssdesignawards.com/wotd-award-winners — current WOTD archive, including https://www.cssdesignawards.com/sites/looking-for-d-v/50883/ and https://www.cssdesignawards.com/sites/where-worlds-take-shape/48947/; useful for purposeful game-like/WebGL storytelling, not as a requirement to add 3D everywhere.
- https://www.siteinspire.com/ — typographic, art-direction, unusual-layout and grid-layout categories.
- https://land-book.com/ — editorial, portfolio, product and landing-page patterns.
- https://godly.design/ and https://recent.design/ — the Godly gallery and its current Recent Design identity; useful for motion and interaction references.
- https://www.behance.net/ and https://dribbble.com/ — portfolio and interface exploration; selected references include [K95](https://www.behance.net/gallery/251405469/K95-Portfolio-Website) for a living digital archive with editorial scale and restrained 3D, [WENSDAY](https://www.behance.net/gallery/162051921/WENSDAY) for a typographic grid that gives generative work room, and [Digital Artifacts](https://www.behance.net/gallery/241277335/DIGITAL-ARTIFACTS-25) for a personal archive of experiments.
- https://linear.app/ and https://www.raycast.com/ — product-interface references for command density, predictable controls, restrained chrome and precise state feedback. Linear’s March 2026 refresh specifically reinforces quieter navigation, fewer unnecessary separators and more predictable header structure.
- https://stripe.com/ — reference for editorial pacing, structured product storytelling and spacious content composition.
- https://vercel.com/ — reference for disciplined typography, neutral surfaces and precise developer-tool hierarchy.
- https://nothing.tech/ — reference for treating the website as an operating environment, using a signature typographic device and product-led composition rather than generic cards.
- Cyberpunk 2077 in-game computer UI — retained as a reference for diegetic computer chrome, system navigation and dense utility panels where the page genuinely behaves like a tool.

### Methods applied

- Green Dream Design Studio: purpose, hierarchy, composition, grid, typography, color, components, interaction, motion, responsive behavior and accessibility.
- Web Design Architect: route map, page purpose, navigation hierarchy, content grouping and component boundaries.
- Unslop: quiet chrome, deliberate spacing, one restrained brand accent, product-specific moments, reduced decorative effects, no generic template output.
- Taste Redesign: audit typography, surfaces, layout, motion, states and component consistency; keep existing stack and preserve functional behavior.
- Reframe: named the design problem in terms of visual grammar, route taxonomy, semantic tokens, compositional invariants, page archetypes, editorial measure, diegetic UI, affordances and state feedback. Borrowed from editorial publishing, operating-system interaction and information architecture; kept each analogy within its limits.
- Sharpen: reduced the work to the root cause — one universal shell erasing page differences — rather than expanding into new libraries, 3D or a rewrite. The raw material was the current route tree, rendered page source, CSS, assets, design instructions and the supplied Cyberpunk references.
- Ponytail Full: inspect callers and preserve current architecture; smallest coherent implementation, not a cosmetic patch.
- QA: separate functional tests from rendered visual inspection; do not claim a browser review without an actual browser.
- EGM: no EGM skill or method file was present in the current main tree, so it was not claimed as applied.

### Options explored

| Direction | Strength | Weakness | Decision |
|---|---|---|---|
| A. Cyberdeck everywhere | Strong visual unity; clear computer metaphor | Turns essays, archives, portfolio and experiments into the same app; redundant chrome and high density | Rejected as the global answer |
| B. Editorial / instrumented digital environment | Shared visual grammar with page-specific composition; lets reading, tools, archives and experiments behave differently | Requires a genuine parent/child contract and route-level art direction | Selected |
| C. Organic cosmic / Crystal-first | Connects to the constellation and existential themes | Risks making every page atmospheric, reducing information clarity and competing with active Crystal | Kept for Crystal-specific pages and selected visual moments |

## 3. Selected direction — Instrumented Editorial

A coherent digital environment with the precision of a well-made instrument and the pacing of an independent publication.

**Character:** introspective, exact, quietly experimental.  
**World:** a dark workbench around a living archive — not a generic neon city and not a generic SaaS dashboard.  
**Signature move:** a precise acid-yellow signal (#EFF000) used as a selection/active-state marker, paired with restrained constellation/coordinate language where it carries meaning.  
**Material:** ink-like charcoal surfaces, hairline separators, carefully composed typography, real archive media and purposeful interface density.  
**Motion:** short, quiet transitions; no looping motion except where the existing Crystal or an explicitly designed visualization needs it.

### Parent Style — one global source of truth

The Parent Style owns:
- Role-based color tokens and semantic states.
- Typography roles and scale.
- Spacing rhythm, page gutters, content measures and grid primitives.
- Border, radius, elevation and z-index scales.
- Control states, focus behavior, reduced motion and transition rules.
- Shared navigation and chrome principles.
- Responsive and accessibility contracts.

The Parent Style does not dictate that all pages use the same hero, grid, cards, window frame, color composition or navigation arrangement. It provides the grammar, not the composition.

### Child Style — exactly one per route

Each route receives one unique, explicit Child Style identifier. The child may materially change:
- Page composition and layout.
- Content width, columns and reading measure.
- Hierarchy and typographic character.
- Use of imagery, visualization and negative space.
- Density, panel treatment and navigation arrangement.
- Page-specific interactions and responsive transformations.

Child Styles may share a family pattern where the content model is shared, but every route remains individually addressable and independently tunable. A Child Style cannot redefine global tokens or create a competing Parent.

## 4. Route / Child Style register

| Route | Child Style | Experience |
|---|---|---|
| / | home | Personal gateway / application directory |
| /green-dream/ | green-dream | Project manifesto and constellation gateway |
| /human-archive/ | human-archive | Personal archive catalogue |
| /signals/ | signals | Community signal stream |
| /transmissions/ | transmissions | Creative archive / chapter index |
| /transmissions/the-awakening/ | transmission-awakening | Long-form chapter |
| /transmissions/the-descent/ | transmission-descent | Long-form chapter |
| /transmissions/the-reconnection/ | transmission-reconnection | Long-form chapter |
| /transmissions/the-transformation/ | transmission-transformation | Long-form chapter |
| /transmissions/the-return/ | transmission-return | Long-form chapter |
| /cv/ | cv | Professional profile / evidence-led résumé |
| /poetry-scorecard/ | poetry-scorecard | Full-screen literary workstation |
| /self-integration-map/ | inner-atlas | Reflective instrument / spatial map |
| /presentation/ | living-manuscript | Full-screen narrative presentation |
| /secure-your-soul/ | secure-your-soul | Personal action console |
| /capitalism-exe/ | capitalism-exe | Satirical system simulation |
| /cms/ | cms-console | Private publishing console |
| /cms/media.html | cms-media | Media catalogue / asset management |
| /crystal-lab/ | crystal-campfire | Isolated visual experiment |
| /crystal-lab/cinematic/ | crystal-cinematic | Cinematic Crystal experiment |
| /crystal-lab/faceted/ | crystal-faceted | Energy-network visualization |
| /crystal-lab/universe/ | crystal-universe | Constellation navigation experiment |
| /green-dream/guest-notes/ | guest-notes-index | Research / dialogue index |
| /green-dream/guest-notes/architecture-of-harm/ | architecture-of-harm | Philosophical long-form essay |
| /green-dream/guest-notes/integration-without-assimilation/ | integration-without-assimilation | Philosophical long-form essay |
| /green-dream/guest-notes/revision-history/ | revision-history | Document history |
| /green-dream/guest-notes/ethical-coexistence-initiative/ | eci-index | Initiative overview |
| /green-dream/guest-notes/ethical-coexistence-initiative/ro/ | eci-index-ro | Romanian initiative overview |
| /green-dream/guest-notes/ethical-coexistence-initiative/first-year-plan/ | eci-first-year | Implementation plan |
| /green-dream/guest-notes/ethical-coexistence-initiative/foundations/ethical-framework/ | eci-framework | Framework / glossary |
| /green-dream/guest-notes/ethical-coexistence-initiative/foundations/ethical-framework/ro/ | eci-framework-ro | Romanian framework / glossary |
| /green-dream/guest-notes/ethical-coexistence-initiative/governance-and-accountability/ | eci-governance | Governance document |
| /green-dream/guest-notes/ethical-coexistence-initiative/governance-and-first-year-plan/ | eci-governance-index | Governance document index |
| /green-dream/guest-notes/ethical-coexistence-initiative/implementation-blueprint/ | eci-blueprint | Implementation blueprint |
| /green-dream/guest-notes/ethical-framework/ | framework-moved | Legacy redirect |
| /green-dream/guest-notes/ethical-framework/ro/ | framework-moved-ro | Romanian legacy redirect |
| /404.html | not-found | Recovery / route discovery |

## 5. Page art direction

- **Home:** personal gateway, not a generic landing-page hero. Keep the person's identity and professional context legible; make the application directory a deliberate secondary navigation surface.
- **Green Dream:** project gateway with a clear thesis, a visible relationship to the constellation and an intentional journey into project spaces. It should not be a copy of the homepage.
- **Human Archive:** catalogue logic first; records, dates and categories should scan clearly. Media is content, not decoration.
- **Signals:** a live/community-oriented stream with stronger chronology and status cues than the archive.
- **Transmissions:** a curated sequence of creative work, with chapter progression and an editorial archive structure.
- **Individual transmissions:** reading-first layouts with a comfortable measure, chapter metadata and unobtrusive movement between chapters.
- **CV:** professional evidence first; readable hierarchy, role chronology and skills without the visual noise of a game HUD.
- **Poetry Scorecard:** preserve the existing full-screen editor and all six workspaces; refine the HUD without wrapping or constraining the application.
- **Inner Atlas:** preserve its six dimensions and existing interaction model; spatial visualization must clarify relationships, not compete with labels and interpretation.
- **Living Manuscript:** preserve full-screen narrative and timing; no generic page chrome over the manuscript.
- **Secure Your Soul:** focused action workspace with task priority and status feedback; avoid faux decoration.
- **Capitalism.exe:** retain the satirical simulation world, but organize its controls, outputs and reading order as a coherent instrument.
- **CMS:** keep administrative density and publishing safety; never blend private controls into public navigation.
- **Media Library:** treat assets as a catalogue with clear filters, preview and file metadata.
- **Crystal Lab:** keep each experiment visually distinct and isolated; production Crystal remains untouched.
- **Guest's Notes / ECI:** scholarly document hierarchy, clear language switching, long-form measure, stable tables and section navigation. Romanian pages inherit structure but keep their own Child Style identifiers.
- **Redirects and 404:** minimize friction and provide a clear return path.

## 6. Design acceptance criteria

1. Exactly one Parent Style stylesheet and one Child Style identifier per mapped route.
2. Every route in the current main route register is mapped; no route silently falls back to a generic Cyberdeck skin.
3. Cyberdeck computer chrome is used only where the experience is genuinely a computer/launcher, not as universal page framing.
4. The official SVG logo is reused unchanged; official accent remains exactly #EFF000.
5. Active production Crystal, mood controls, navigation, radio, changelog, patterns and tools remain functional and visually unaltered in behavior.
6. Each page retains its purpose, content, IDs, routes, forms, data contracts, media and integrations.
7. Reading pages use a comfortable line length and responsive type; workspaces use the available viewport; catalogues prioritize scanning; experiments retain their intended visual field.
8. Desktop, tablet and mobile compositions are deliberate; no horizontal page overflow or clipped controls.
9. Keyboard focus, semantic landmarks, contrast, reduced motion and touch targets remain accessible.
10. Automated checks pass. Browser screenshots and interaction review are required for a visual pass; if no real browser is available, mark rendered review unverified.

## 7. Implementation boundary

- Keep static HTML/CSS/JavaScript and existing GitHub Pages deployment.
- No new frameworks, dependencies, fonts, services, databases, storage or browser tooling.
- No content migration, post rewrite, asset replacement or Crystal redesign.
- No production merge/deployment in this task without explicit approval for this new scope.
- Brand Identity & Experience Guide was searched for in the repository and not found. The gap is non-blocking; use the verified SVG, #EFF000, active Crystal and existing assets.

## 8. QA limitations

The repository documents Playwright as not installed. A system Chromium binary is present, but the working container has no local repository checkout and cannot reach GitHub to assemble the actual site; no browser automation or screenshot session is available. Source-level inspection and automated tests can be performed; rendered visual review must remain **unverified** until the actual pages can be loaded in a browser. Do not equate code inspection with pixel-level design QA.
