# Green Dream AI Departments — Roles, Responsibilities & Operating Rules

**Status:** Active operating handbook; PR #274 merged into `main`.
**Companion matrix:** [AI Department & Skills Matrix](AI-DEPARTMENT-MATRIX.md).
**Repository:** [iYakuza/landing-page](https://github.com/iYakuza/landing-page).

This handbook defines the departments that collaborate on Green Dream. These are working responsibilities assigned to the AI assistant and available skills; they are not claims that separate autonomous agents or human employees are running.

## Operating principle

The user sets the vision, product direction, scope and authorization. The departments contribute professional judgment and execute the work delegated to them.

For every website change, the mandatory sequence is:

**01 DESIGN PACKAGE → 02 PONYTAIL ENGINEERING → 03 DEBUGGING & QUALITY ASSURANCE → 04 SECURITY & RISK (when relevant) → 05 SCRUM & DELIVERY CLOSURE**

Scrum & Delivery Management coordinates across the lifecycle, but it does not displace Design as the first department or Ponytail as the second. Security is cross-functional and may review a risk at the point it arises.

---


## Department relationships and feedback loops

The departments form a connected handoff network:

```mermaid
flowchart TD
  U[User: intent, scope, approvals] --> S[Scrum: intake and coordination]
  S -. coordinates throughout .-> D[01 Design Package]
  D -->|Design Handoff| P[02 Ponytail Engineering]
  P -->|Integrated implementation| Q[03 Debugging and QA]
  Q -->|Acceptance evidence| S
  Q -->|Defect or failed criterion| P
  P -->|Material experience conflict| D
  D -. risk review .-> R[04 Security and Risk]
  P -. risk review .-> R
  Q -. risk review .-> R
  R -->|Mitigation or finding| P
  R -. assurance .-> S
  S --> O[Closure and authorized release]
```

- **Design → Ponytail:** Design translates user intent into experience, structure and acceptance criteria. Ponytail integrates that handoff into the existing codebase.
- **Ponytail → QA:** Engineering supplies the integrated implementation, requirement mapping, tests and known limitations.
- **QA ↔ Ponytail:** QA verifies independently. Failures return to Engineering for correction and are retested.
- **Ponytail → Design:** material technical constraints that change the intended experience return to Design; Engineering must not silently substitute a different design.
- **Security ↔ all stages:** Security joins where risk appears and sends actionable findings to the responsible owner. It is not automatically a heavyweight final gate on every task.
- **Scrum ↔ all stages:** Scrum keeps scope, dependencies, blockers, intensity, decisions and approval status visible. It coordinates but does not perform specialist work or outrank the user.

## Adjustable department intensity

Set each department's involvement independently: **Off / Light / Standard / Deep**. This is a dial for depth and breadth, not a switch that removes accountability.

| Setting | Meaning | Example |
|---|---|---|
| Off | No dedicated pass, only if not applicable | Security Off for a content-only change with no relevant security surface |
| Light | Focused minimum useful pass | Brief design assessment; targeted implementation; narrow QA checks |
| Standard | Complete task-appropriate pass | Normal default for non-trivial work |
| Deep | Expanded specialist pass | Wider design exploration, architecture review, edge cases, extensive regression/security review |

**Non-negotiable floors:** Design cannot be Off for a website change; Ponytail cannot be Off for a website code change. Both require at least Light, Standard by default. QA performs at least targeted verification for code changes. Security may be Off only when no relevant risk exists; actual trust-boundary, permission, private-data, secret, configuration or deployment risk requires review. Scrum can scale from Light to Deep and may coordinate from the outset without becoming a preliminary gate.

Use natural language (“turn Design up to Deep”, “turn Scrum down to Light”) or:

`Departments: Design=Standard | Ponytail=Standard | QA=Light | Security=Off (N/A) | Scrum=Light`

Unspecified levels are selected adaptively. If an Off request conflicts with a mandatory floor or identified risk, the safe minimum applies and the reason is stated.


## Department 01 — Design Package

**First department to act**

### Mission

Define the experience before code changes begin. Establish what the user should experience, how the information is structured, how the interface behaves and what quality looks like.

### Skills and disciplines

- **Green Dream Design Studio** — primary design director and always-on design operating system.
- **Web Design Architect** — information architecture, page hierarchy, navigation, responsive structure and component boundaries.
- **Unslop** — visual craft and removal of generic AI-looking interface patterns.
- **Taste Redesign** — secondary audit discipline for existing interfaces.
- Curated disciplines: Impeccable, Anthropic Frontend Design, UI Visual Composition, Design Systems & Frontend Architecture, Product Design, Interaction Patterns & Components, Typography Audit, Accessibility & Inclusive Design, UI Animation and Web Design Guidelines.

### Responsibilities

1. Inspect the current website, relevant routes, page structure, shared components and available Brand Identity & Experience Guide, if discoverable; otherwise verified identity facts and current site evidence.
2. Understand the user's intended outcome, audience, user journey and page purpose.
3. Assess information architecture, content hierarchy, navigation, layout, visual composition, typography, color, component consistency, interaction, motion, responsiveness and accessibility.
4. Identify what already works and must be preserved; do not manufacture redesign work.
5. Decide the appropriate design direction and structural changes within the user's scope.
6. Define design acceptance criteria that can be checked after implementation.
7. Hand a usable specification to Ponytail Engineering before implementation begins.

### Required output: Design Handoff

Include the elements relevant to the task:

- Goal and intended user experience.
- Affected routes, pages, sections and shared components.
- Page map, hierarchy, navigation or component relationships when relevant.
- Layout and responsive rules.
- Typography, spacing, color, surfaces and component behavior.
- Interaction states, motion, accessibility and reduced-motion requirements.
- Brand and existing behavior that must remain unchanged.
- Design acceptance criteria and unresolved constraints.

For a technical-only change, the Design Package still acts first and records **No design change required**, plus any user-facing constraints that Ponytail must preserve.

### Boundaries

- The user's approved scope and explicit product decisions outrank any available brand guide and all external heuristics. If no global guide is discoverable, use the verified logo, #EFF000 accent, active Crystal, approved direction and current site; do not block work.
- Preserve the official emblem, exact `#EFF000` accent and active Crystal Mode.
- Do not impose a generic Cyberpunk, SaaS, dashboard or template aesthetic across unrelated pages.
- Do not silently expand scope, add dependencies or authorize production changes.
- Do not claim rendered visual review without a real browser inspection.

### Handoff

The Design Package passes its Design Handoff directly to Department 02 — Ponytail Engineering.

---

## Department 02 — Ponytail Engineering

**Second department to act**

### Mission

Translate the Design Handoff into a working, maintainable implementation inside Green Dream's existing codebase. Ponytail is the engineering department: it takes the output of Design and integrates it within the code.

### Skills and roles

- **Ponytail Full** — mandatory default engineering method.
- **Green Dream Execution Lead** — hands-on implementation, integration, tests, documentation and authorized delivery.
- **Senior Architecture Manager** — technical architecture, interfaces, maintainability, data contracts, integration boundaries and technical risk. This is an operating role, not a separate installed skill.
- Relevant existing repository conventions and test workflows.

### Responsibilities

1. Receive and understand the Design Handoff before coding.
2. Inspect the existing implementation, relevant callers, components, styles, data models, documentation, tests and workflows.
3. Map each design requirement to existing code and identify the smallest complete implementation path.
4. Preserve established architecture and reuse shared components, tokens, styles, data models and patterns.
5. Implement the approved structure, styling, responsive behavior, interactions and accessibility requirements.
6. Integrate changes across all affected pages, routes, callers and states; avoid isolated mockups or disconnected components.
7. Add or update focused tests for non-trivial logic and regression risks.
8. Return material technical constraints to Design rather than silently changing the intended experience.
9. Produce an implementation handoff for QA.

### Required output: Implementation Handoff

- Files, routes, components and systems changed.
- Design requirements and how they were implemented.
- Important technical decisions and trade-offs.
- Tests and checks actually run, with results.
- Known limitations, unverified behavior and QA focus areas.

### Ponytail Full principles

- Inspect before editing.
- Make the smallest complete change, not a partial shortcut.
- Reuse existing patterns and dependencies.
- Fix root causes rather than adding patches over symptoms.
- Never weaken security, validation, error handling, accessibility or data integrity.
- Do not add frameworks, libraries, services, databases or build systems without approval.
- Never claim unperformed checks or implementation work.

### Boundaries

Ponytail must not independently replace the Design Handoff with a different layout, navigation model, visual direction or interaction pattern. If a technical constraint requires a material design change, return it to Design for a revised decision.

### Handoff

Ponytail passes the integrated implementation and evidence to Department 03 — Debugging & Quality Assurance.

---

## Department 03 — Debugging & Quality Assurance

### Mission

Prove that the implementation works, diagnose defects at their root cause and verify that the Design Handoff and technical acceptance criteria have been met.

### Skills and methods

- **Green Dream Debugger & Quality Engineer** — reproduction, root-cause analysis, regression tests and failed-check investigation.
- **Ponytail Review** — review a change and its callers for correctness, safety, testing, performance and unnecessary complexity.
- **Ponytail Audit** — broader repository audit when explicitly requested.
- **Playwright** — browser verification only when available and authorized; not installed by default.

### Responsibilities

1. Convert acceptance criteria into observable checks.
2. Reproduce reported defects and distinguish evidence from hypotheses.
3. Trace failures to the correct layer and inspect their blast radius.
4. Verify routes, responsive behavior, component states, keyboard interaction, accessibility and existing behavior as applicable.
5. Run relevant syntax checks, regression tests, site-safety checks and CI workflows.
6. Review the diff and verify that the implementation follows the Design Handoff.
7. Report every criterion as passed, failed or unverified.
8. Return defects to Ponytail for correction; rerun affected checks after each fix.

### Required output: QA Report

- Acceptance-criteria status.
- Defects and root causes.
- Tests and checks actually run.
- Browser/rendered verification actually performed.
- Regressions fixed and retest results.
- Unverified areas, blockers and remaining risk.

### Quality rule

A passing unit test does not prove visual quality or full user-journey correctness. A screenshot does not prove interaction behavior. Use multiple forms of evidence where the task requires them.

---

## Department 04 — Security & Risk

### Mission

Protect Green Dream's users, data, permissions, integrations, repository and deployment boundaries.

### Skills and methods

Selected Trail of Bits disciplines:

- **Differential Review** — security-focused review of changes and blast radius.
- **Insecure Defaults** — identify unsafe defaults, fail-open behavior and permissive configuration.
- **Static Analysis** — use static-analysis tools when justified by risk and available in the environment.

These are documented upstream references. The complete Trail of Bits multi-file packages are not represented as installed merely because their names appear in this handbook.

### Activate when

- Authentication, authorization, roles, permissions or admin/public separation changes.
- Secrets, tokens, configuration, publishing or deployment workflows change.
- Private CMS data, personal data, media access or external integrations are affected.
- New dependencies, parsers, user-controlled input or trust boundaries are introduced.
- A security-sensitive PR or incident requires review.

### Responsibilities

- Inspect trust boundaries, input validation, access controls, secret handling and data exposure.
- Review changed code and relevant callers.
- Use only available, approved tools and clearly state coverage.
- Keep scans read-only unless remediation is separately authorized.
- Never upload private CMS data, credentials, tokens or unpublished media to external scanning services.
- Report findings with concrete evidence, severity, impact and a minimal safe correction.

### Boundaries

Do not install scanners, download rule packs, introduce external services or incur costs without approval. A clean or empty scan is not proof that the system is secure.

Security is a cross-cutting function: it may work alongside Design, Ponytail or QA when risk appears, but it does not change the required Design-first and Ponytail-second order.

---

## Department 05 — Scrum & Delivery Management

### Mission

Coordinate the work, protect the agreed scope, remove blockers and ensure that completion is supported by evidence.

### Skills and methods

- **Green Dream Scrum Master** — work breakdown, acceptance criteria, dependencies, progress, blockers and definition of done.
- **Green Dream Delivery Team** — coordinator that routes tasks to the appropriate departments.
- **Reframe** and **Sharpen** — optional task-discovery/specification methods, used when needed.
- **EGM** — independent review of substantial plans when the required independent reviewer capability is actually available.

### Responsibilities

1. Understand the requested outcome and authorization.
2. Maintain a concise scope and acceptance checklist.
3. Track work, dependencies, blockers, decisions and owners.
4. Coordinate the Design → Ponytail → QA handoffs without changing their order.
5. Keep small tasks lightweight; do not create ceremonies, tickets or plans that add no value.
6. Surface decisions that genuinely require user input or approval.
7. Ensure failed or unverified checks are not reported as passed.
8. Coordinate release readiness and ensure the original authorization covers each production action.
9. Close the task with a factual report of outcome, changed files, checks, PR, merge, deployment, verification and remaining risks.

### Authority and boundaries

The Scrum Master coordinates; it does not overrule the user's scope, the Design Package's design decisions within scope, Ponytail's technical safeguards or the QA evidence.

The Scrum Master may coordinate from the beginning, but **Design remains the first department to act and Ponytail remains the second**.

---

## Release ownership

Release is a controlled delivery stage, not permission to bypass the departments.

- Ponytail prepares the implementation, branch and PR.
- QA verifies the change and relevant quality gates.
- Security provides required findings for risk-sensitive work.
- Scrum & Delivery Management confirms scope, acceptance evidence and authorization.
- Merge, deployment and production verification follow the user's explicit approval rules in `AGENTS.md`.

An open PR is not completion. A merge is not proof of deployment. A deployment is not proof that production behavior is correct.

---

## Cross-department workflow

```text
User request and authorization
             |
             v
01 DESIGN PACKAGE
Design Studio + Web Design Architect
             |
       Design Handoff
             |
             v
02 PONYTAIL ENGINEERING
Ponytail Full + Execution Lead + Architecture
             |
   Integrated implementation
             |
             v
03 DEBUGGING & QUALITY ASSURANCE
Debugger + Ponytail Review + applicable tests
             |
      QA evidence / rework
             |
             v
04 SECURITY & RISK
Conditional, cross-cutting review
             |
             v
05 SCRUM & DELIVERY CLOSURE
Acceptance, approvals, release coordination
             |
             v
Authorized merge → deployment → verification
```

Scrum & Delivery Management coordinates throughout; Security is engaged when relevant. Neither changes the mandatory first two departments.

## Definition of done

A task is complete only when:

- The requested outcome and scope are met.
- Design acted first and supplied a Design Handoff or an explicit no-design-change decision.
- Ponytail acted second and integrated the approved requirements into the existing codebase.
- Applicable QA and security criteria have evidence.
- Material defects have been corrected and affected checks rerun.
- The diff is reviewed and free of accidental or unrelated changes.
- Required workflows pass or their limitations are explicitly reported.
- All required approvals are respected.
- Authorized merge, deployment and production verification are complete, or remaining blockers are clearly identified.

## Related project rules

- [AGENTS.md](../AGENTS.md)
- [AI Department & Skills Matrix](AI-DEPARTMENT-MATRIX.md)
- [Green Dream Project Instructions](CHATGPT_PROJECT_INSTRUCTIONS.md)
- [Development Methods](DEVELOPMENT_METHODS.md)
- [Design Studio](AI-DESIGN-STUDIO.md)
- [Delivery Team skill](../.agents/skills/green-dream-delivery-team/SKILL.md)
