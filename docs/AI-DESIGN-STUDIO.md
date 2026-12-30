# Green Dream AI Design Studio

**Status:** v1 operating package  
**Department order:** first for every website change; full design workflow for experience-related work  
**Primary implementation skill:** `.agents/skills/green-dream-design-studio/SKILL.md`

## Purpose

This package gives design work a repeatable professional process instead of relying on an agent's improvised aesthetic judgment. It combines art direction, composition, design systems, product/interaction design, typography, accessibility, motion, and interface review.

The package is intentionally compatible with Green Dream's current static HTML/CSS/JavaScript architecture. It does not introduce React, a new build system, external services, or new runtime dependencies.

## Always-on behavior

The Design Package is the first department for every website change, including technical-only fixes. It assesses user-facing and structural implications and supplies a Design Handoff, or explicitly records **No design change required**. For visual or experience-related work, the full Design Studio workflow applies. Ponytail Engineering is second and implements the handoff. Root `AGENTS.md` and the [AI Department Matrix](AI-DEPARTMENT-MATRIX.md) define this sequence. Compatible coding agents load the skill from `.agents/skills/`; ChatGPT Project instructions must be synchronized manually.

## Design disciplines and upstream sources

The following sources informed the curated design disciplines. This is a source register, not a claim that every upstream repository has been vendored in full. The local Design Studio skill is the always-on orchestrator and contains the operational rules used in this repository.

| Discipline | Upstream source | License / operational note |
|---|---|---|
| Design vocabulary, critique, polish | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0; preserve upstream notices if vendored. |
| Distinctive frontend design | [anthropics/skills — frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Apache-2.0 repository skill; preserve its license and references if vendored. |
| Visual composition | [hueyexe/frontend-agent-skills — ui-visual-composition](https://github.com/hueyexe/frontend-agent-skills/tree/main/ui-visual-composition) | MIT repository; inspect package requirements before updating. |
| Design systems and frontend architecture | [hueyexe/frontend-agent-skills — design-systems-frontend-architecture](https://github.com/hueyexe/frontend-agent-skills/tree/main/design-systems-frontend-architecture) | MIT repository; adapt framework-specific guidance to the static site. |
| Product design | [mblode/agent-skills — product-design](https://github.com/mblode/agent-skills/tree/main/skills/product-design) | MIT repository. |
| Interaction patterns and components | [hueyexe/frontend-agent-skills — interaction-patterns-components](https://github.com/hueyexe/frontend-agent-skills/tree/main/interaction-patterns-components) | MIT repository. |
| Typography audit | [mblode/agent-skills — typography-audit](https://github.com/mblode/agent-skills/tree/main/skills/typography-audit) | MIT repository. |
| Accessibility and inclusive design | [hueyexe/frontend-agent-skills — accessibility-inclusive-design](https://github.com/hueyexe/frontend-agent-skills/tree/main/accessibility-inclusive-design) | MIT repository. |
| UI animation | [mblode/agent-skills — ui-animation](https://github.com/mblode/agent-skills/tree/main/skills/ui-animation) | MIT repository. |
| Web design guidelines | [vercel-labs/agent-skills — web-design-guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | MIT; the skill is independent of Vercel deployment. |

### Optional specialists

- [3DViz Pro Max](https://github.com/viettranx/3dviz-pro-max) — 3D and spatial visualization. Use only when a task genuinely benefits from 3D. MIT.
- [Anthropic Web Application Testing](https://github.com/anthropics/skills/tree/main/skills/webapp-testing) — browser testing; requires Playwright. Do not install Playwright without explicit approval.
- [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) — deep browser inspection and performance debugging; requires its MCP server and configuration. BSD-3-Clause.

### Deliberately excluded from default activation

- React, React Native, Next.js, Vite-dashboard, and Shadcn-specific skills where they assume a framework the site does not use.
- Vercel deployment and token skills. Green Dream is published through GitHub Pages.
- Google Stitch skills that require Stitch MCP/API access.
- Any skill that installs a dependency, browser, external service, or account without explicit approval.

## ChatGPT Green Dream Project instruction

Add this rule to the ChatGPT Project's instructions (manual action required):

> **Department order:** For every Green Dream website change, the Design Package acts first and produces a Design Handoff or explicitly records **No design change required**. Ponytail Engineering acts second, receives that handoff and integrates it into the existing codebase using Ponytail Full. For experience-related work, use the complete Green Dream Design Studio workflow in `docs/AI-DESIGN-STUDIO.md` and `.agents/skills/green-dream-design-studio/SKILL.md`. Scrum Master coordinates throughout but does not precede Design or Ponytail. Preserve any available Brand Identity & Experience Guide; if none is discoverable, use verified identity facts (official logo, exact `#EFF000`, active Crystal Mode), explicit user direction and current site evidence. Do not block work solely because a guide is absent. See `docs/AI-DEPARTMENT-MATRIX.md` and `docs/AI-DEPARTMENTS.md`.

## How to use it

1. For a visual request, load `.agents/skills/green-dream-design-studio/SKILL.md`.
2. Search repository and Project sources for the current brand guide. If it is not discoverable, do not stop or ask solely for it: use the official logo, exact #EFF000 accent, active Crystal, explicit user direction and current site implementation as verified evidence; state the reference gap.
3. Follow the skill's inspect → direct → design → implement → review → refine → verify loop.
4. Use the existing Unslop and Taste skills as supporting critiques, not as competing design authorities.
5. Keep the final change within the user's scope and the existing architecture.

## Design reference library

The shared reference library lives in `docs/design/reference-library/`. It is a research area for user-supplied screenshots, images, recordings, website/page URLs and notes—not production website content. Its own README explains the categories, upload process, reference-note template and public-repository visibility.

For every visual task, inspect the library index and the folders relevant to the request, including the inbox. Use the source material to make design choices more informed, but borrow only the qualities relevant to the task. Mention the reference IDs or paths in the Design Handoff so the reasoning is traceable. The reference index is a convenience catalogue; when new items are found, update it as part of reference-library curation when practical.

## Scope and limitations

- The local orchestrator is installed as a repository Agent Skill. Its source register links the selected upstream disciplines.
- The upstream repositories listed above have **not** been copied wholesale into this package in this initial version. Their licenses and source locations are recorded so later vendoring can be done deliberately, with complete supporting files and notices.
- GitHub repository instructions do not automatically load into a ChatGPT Project conversation. Add the short rule above to Project settings for the same behavior there.
- A skill cannot create browser access. If no real browser is available, visual verification must be marked as not performed.
