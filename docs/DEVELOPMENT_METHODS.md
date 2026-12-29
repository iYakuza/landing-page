# Green Dream development methods

This document defines how the project uses complementary engineering, design, testing, planning and security methods. These methods are aids, not competing authorities.

## Order of authority

1. The user's explicit decisions and approved scope.
2. An available Green Dream Brand Identity & Experience Guide and established product decisions; if no global guide is discoverable, use verified identity facts, explicit user direction and current site evidence. Its absence is not a blocker.
3. Repository architecture, security, accessibility, data-integrity and publishing requirements in `AGENTS.md` and the handoff documents.
4. Ponytail Full as the default engineering workflow.
5. The specialist methods below, only when relevant.

A specialist skill must never silently override a higher-level requirement. If two methods conflict, preserve the project requirements and explain the conflict.

## Non-negotiable Green Dream identity and behavior

- Preserve the official logo: `assets/va-logo-green-dream.svg`. Do not redraw, replace, recolor or distort it.
- Preserve the established chartreuse / acid-yellow identity. Do not desaturate it or replace it with a generic muted accent just because a third-party skill recommends doing so.
- Preserve the Crystal mode that is currently active. The user previously rolled back a redesign and explicitly wants the existing version retained. Do not revive the discarded redesign or change Crystal mode without explicit approval.
- Preserve other established product concepts, page behavior, content, post types, data, IDs and media references.
- Typography, font pairing, spacing, layout, hierarchy, component styling, imagery and motion are open to evidence-based improvement when the task calls for it.
- A visual change must fit the actual product and its brand guide, not a generic template or a skill's preset aesthetic.
- Keep keyboard access, readable contrast, responsive behavior and reduced-motion support.

## 1. Ponytail — default engineering method

Apply Ponytail Full to all development work. Read the root `AGENTS.md` and the relevant skill in `skills/ponytail*/`. Inspect existing implementation, callers, tests, docs and workflows before editing. Make the smallest complete change, test it, inspect the diff and report exact verification.

## 2. pstack Reframe and Sharpen — task framing

The project carries the upstream pstack Agent Skills in `.agents/skills/reframe/` and `.agents/skills/sharpen/`. Their full routing and ChatGPT/Codex usage rules are in `docs/development/AI-WORKFLOW.md`.

- **Reframe** is for unclear problem statements or when the user cannot name the underlying thing they want built. It starts from the actual project files and the user's description, distinguishes plausible interpretations, teaches 8–12 ranked and source-verified expert terms, compares 2–3 neighboring disciplines, identifies omissions, and rewrites the description. It is an understanding/clarification step, not implementation authorization.
- **Sharpen** is for a task that is understood but would benefit from a more expert specification. It identifies what a top professional would add, the raw source material, methods/tools and an independent check, then rewrites the task deeper rather than broader. It leaves genuine product/preference choices open. It is a prompt-refinement step, not implementation authorization.
- Use these explicitly or when the user asks for them. Do not add ceremony to routine, well-scoped fixes. If both are requested, Reframe first and Sharpen second.
- Preserve the upstream wording and MIT attribution. Review the upstream source before updating the local copies.
- In ChatGPT Projects, repository files are not automatically loaded as native skills or slash commands. Follow the short routing instruction in the Green Dream Project settings and use the repository skill definitions when available. In Codex, invoke the discovered project skills as `$reframe` and `$sharpen`; the accompanying `agents/openai.yaml` files prevent implicit invocation.

## 3. Unslop — visual craft and design review

Use the adapted source skill at `skills/unslop/SKILL.md` for visual audits and interface refinement.

- Start by inspecting the rendered page, not just its source, when browser access is available.
- Audit first and classify the screen as heavy issues, light issues or already-good.
- For an already-good screen, say so and suggest at most a few targeted refinements; do not manufacture work.
- For light issues, preserve the current direction and fix only evidenced problems.
- For substantial visual changes, show the audit and proposed design direction and wait for approval unless the user has already explicitly authorised implementation.
- Improve one layer at a time; compare before/after at desktop and mobile widths.
- Treat Unslop's aesthetic suggestions as heuristics. Its examples that discourage saturated accents, neon, rockets, crystal imagery or other motifs do not override Green Dream's established acid-yellow identity, Crystal mode or product concept.
- Do not generate or purchase imagery, connect paid services, add dependencies or create story videos without explicit approval.
- Keep the CC BY 4.0 attribution in the local skill and any adaptation.

## 4. Taste — redesigning an existing project

Use `skills/taste-redesign/SKILL.md` as a secondary design-review reference for existing pages. It is not a mandate to replace the project's typography, accent colors, layout or visual language.

- Its audit categories (typography, surfaces, layout, motion and component consistency) are useful prompts, not automatic fixes.
- Do not apply generic prescriptions such as desaturating the brand accent, replacing black backgrounds, adding textures, changing all fonts, or replacing equal-column layouts without checking the actual design guide and user experience.
- Prefer small, local refinements over a broad redesign.
- Never rewrite an existing page from scratch merely to satisfy a design checklist.
- Retain the MIT license and original attribution in the local skill.

## 5. Playwright — browser verification

Use the official Playwright CLI documentation: https://playwright.dev/docs/getting-started-cli

- Prefer browser-level verification for meaningful user journeys, responsive behavior, keyboard interactions, visual regressions and complex interactive pages when the CLI and a compatible browser are already available.
- Distinguish `playwright-cli` (agent-oriented browser control) from `@playwright/test` (the test runner). They are related but not interchangeable.
- First inspect the environment and existing test setup. The current repository does not have a root `package.json`; do not assume Playwright is installed.
- Do not add a package, browser binary, global CLI, or system dependency without explicit approval. Do not create a new build system.
- If Playwright is unavailable, use the existing tests and available browser/manual checks, and state what could not be verified.
- Never claim browser testing was performed unless an actual browser session and the relevant scenarios were run.

Current automated verification is defined in `.github/workflows/ci.yml` (JavaScript syntax and Node regression tests), `.github/workflows/site-safety.yml` (static-site invariants), and `.github/workflows/deploy-pages.yml` (post-deployment HTTP smoke checks). These checks do not replace browser-level Playwright verification.

## 6. EGM — independent review of substantial plans

Use the Elephant-Goldfish Model for significant new features, architectural changes, complex workflows or high-impact decisions, not routine fixes.

- Draft the goal, context, constraints, options, trade-offs, proposed design, implementation steps and acceptance criteria.
- Where the EGM plugin and fresh-context reviewer capability are available, ask independent reviewers to inspect the written plan without the drafting conversation.
- Treat findings as questions and evidence to evaluate, not as proof or authority.
- Resolve important disagreements and present the final plan to the user for approval before implementation.
- If fresh-context reviewers or the plugin are unavailable, say so; do not simulate or claim independent review.
- EGM's documented ChatGPT plugin installation is desktop-oriented. Do not assume it is available in every mobile Project chat.
- Avoid spending review effort on small, well-understood changes.

Official resources: https://egm.dev/ and https://github.com/google/elephant-goldfish-model

## 7. Trail of Bits — selected security skills

Use only these three selected skills from https://github.com/trailofbits/skills:

- **differential-review** — security-focused review of a PR, commit or diff. Use for security-sensitive changes and substantial PR reviews; inspect changed code, callers, history, blast radius and test coverage.
  Source: https://github.com/trailofbits/skills/tree/main/plugins/differential-review
- **insecure-defaults** — looks for fail-open behavior, permissive access, default credentials, fallback secrets, debug features and unsafe configuration defaults. Use when changing authentication, authorization, configuration, deployment, secrets or trust boundaries.
  Source: https://github.com/trailofbits/skills/tree/main/plugins/insecure-defaults
- **static-analysis** — uses static-analysis tools such as CodeQL and Semgrep to identify potential vulnerabilities and weaknesses. Use when the change or risk warrants it, not automatically for every text/CSS-only change.
  Source: https://github.com/trailofbits/skills/tree/main/plugins/static-analysis

Operational limits:
- These upstream skills are multi-file plugins with supporting workflows, references and scripts. Do not copy only a partial `SKILL.md` and pretend the full plugin is installed. Use the complete upstream plugin in a supported environment, or apply the documented review intent manually and disclose that the plugin itself was unavailable.
- Check whether the required tool is already installed before attempting a scan. No automatic installs, paid services, Pro subscriptions or external uploads.
- Before a scan that needs new tooling, downloads rules, clones repositories or consumes significant resources, explain the plan and ask for approval.
- For Semgrep, disable telemetry with `--metrics=off` where supported. Never send private CMS data, credentials, tokens or unpublished media to external scanning services.
- Report languages, files, tools and rules actually covered, skipped checks, errors and limitations. A clean or empty report is not proof that the code is secure.
- Keep scans read-only unless the user separately approves remediation.

## 7. Green Dream Design Studio — always-on for visual work

The always-on design package lives at `.agents/skills/green-dream-design-studio/SKILL.md`, with its source register and ChatGPT Project instructions in `docs/AI-DESIGN-STUDIO.md`.

- Automatically apply it to every request about page creation, visual changes, layout, typography, responsive behavior, interaction design, motion, or visual critique. Do not wait for the user to invoke it by name.
- It provides a repeatable design process covering hierarchy, composition, grid/alignment, typography, color, component consistency, interaction, motion, responsiveness, and accessibility.
- Inspect the rendered page when a real browser is available. If not, disclose that visual verification was not performed.
- Its upstream design disciplines are curated references, not competing authorities. The current Green Dream brand guide, exact `#EFF000` accent, official logo, active Crystal Mode, accessibility requirements, and existing architecture take precedence.
- It complements Ponytail Full; it does not replace engineering inspection, testing, scope control, or delivery safeguards.

## Combined workflow and department order

For every website change, the mandatory department sequence is **Design Package first → Ponytail Engineering second → Debugging & Quality Assurance → Security & Risk when relevant → Scrum & Delivery closure**. The Scrum Master coordinates throughout but does not precede Design or Ponytail.

1. **Design Package first:** Green Dream Design Studio assesses every website change. For structural work, involve Web Design Architect. Produce a Design Handoff; for a technical-only change explicitly record **No design change required** and pass user-facing constraints forward.
2. **Ponytail Engineering second:** Ponytail Full receives the Design Handoff, inspects the implementation and integrates it into the existing codebase. The Execution Lead owns hands-on implementation where that skill is available.
3. **Debugging & QA:** use the Debugger, Ponytail Review and relevant repository checks to reproduce, diagnose, fix and verify regressions.
4. **Security & Risk:** use Trail of Bits methods according to risk and only where the complete tool/package is actually available or the documented review intent is applied transparently.
5. **Scrum & Delivery:** Scrum Master coordinates scope, dependencies, blockers, approvals and closure; it must not reorder the first two departments.
6. **Task framing:** Reframe and Sharpen are on-demand methods for ambiguity or consequential specifications. They do not authorize implementation or change the Design → Ponytail order.
7. **Independent planning review:** use EGM only for substantial work when a real independent reviewer is available; never simulate independent review.
8. **Browser verification:** use Playwright only when available and approved. State clearly when rendered/browser verification was not performed.
9. **Close the loop:** Ponytail and QA provide evidence; Scrum & Delivery reports acceptance, failures, unverified checks and release status.

See [AI Department Matrix](AI-DEPARTMENT-MATRIX.md) and [AI Departments Handbook](AI-DEPARTMENTS.md) for the full inventory, responsibilities and handoffs.

No method authorises merging or deploying to `main`; explicit user approval remains required.
