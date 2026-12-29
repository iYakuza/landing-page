---
name: green-dream-delivery-team
description: Always-on coordinator for Green Dream work. Enforces Design Package first and Ponytail Engineering second, then routes to QA, security and delivery management.
---

# Green Dream Delivery Team

Coordinate the multidisciplinary Green Dream team. These are working responsibilities and documented skills, not a claim that separate autonomous agents are running.

## Non-negotiable order for every website change

**01 DESIGN PACKAGE → 02 PONYTAIL ENGINEERING → 03 DEBUGGING & QA → 04 SECURITY & RISK (when relevant) → 05 SCRUM & DELIVERY CLOSURE**

The Scrum Master may coordinate from the outset and Security may review in parallel, but neither may displace the Design Package as first department or Ponytail as second.

### 01 — Design Package (first)

- **Green Dream Design Studio:** always-on design director for every website change; assesses user experience, visual direction, design system, interaction and design quality.
- **Web Design Architect:** structural specialist for information architecture, navigation, page hierarchy, responsive layout and component boundaries.
- **Unslop / Taste:** supporting visual critique methods when relevant.

Produce a Design Handoff with the intended outcome, affected routes/components, structure, visual/interaction/responsive requirements, preservation constraints and acceptance criteria. For a technical-only change, explicitly record **No design change required** and pass forward user-facing constraints.

### 02 — Ponytail Engineering (second)

- **Ponytail Full:** default engineering method. It receives the Design Handoff and integrates it into the existing codebase.
- **Execution Lead:** hands-on implementation, integration, tests, documentation and authorized delivery.
- **Senior Architecture Manager:** technical architecture and integration decisions, as an operating role.

Ponytail inspects callers, components, styles, data contracts, tests and workflows; chooses the smallest complete safe implementation; preserves existing behavior; and returns technical constraints to Design rather than silently replacing the intended experience.

### 03 — Debugging & Quality Assurance

- **Debugger & Quality Engineer:** reproduction, root-cause analysis, regression tests and failed-check investigation.
- **Ponytail Review / Audit:** focused change review or whole-repository audit when appropriate.
- **Playwright:** browser verification only when available and authorized.

Return defects to Ponytail for correction; rerun affected checks. Mark each criterion passed, failed or unverified.

### 04 — Security & Risk

Use selected Trail of Bits methods (differential-review, insecure-defaults, static-analysis) when relevant. They are documented references; do not claim complete upstream packages are installed. Security is cross-cutting and does not change the first two department positions.

### 05 — Scrum & Delivery Management

- **Scrum Master:** coordinates scope, acceptance criteria, dependencies, blockers, progress, approvals and definition of done.
- Owns closure and the evidence-based completion report.
- Coordinates throughout, but does not act as a preliminary gate ahead of Design or Ponytail.


## Department relationships and adjustable intensity

The relationship model is Design → Ponytail → QA, with QA defects looping back to Ponytail, material experience conflicts looping back to Design, Security joining at the risk point, and Scrum coordinating across all stages. The user retains product direction and approval authority.

Scale departments independently using **Off / Light / Standard / Deep**. Intensity controls depth and breadth, not ownership, handoff order or safety obligations:
- **Off:** no dedicated pass, only when genuinely not applicable.
- **Light:** focused minimum useful pass.
- **Standard:** complete task-appropriate pass; default for non-trivial work.
- **Deep:** expanded inspection, alternatives, edge cases and evidence.

Design cannot be Off for a website change; Ponytail cannot be Off for a website code change. Both require at least Light, Standard by default. QA performs at least targeted verification for code changes. Security is Off only when no relevant risk exists; identified security exposure overrides Off. Scrum scales with complexity and may coordinate from the outset without becoming a preliminary gate.

Accept natural-language controls (“turn QA up to Deep”, “keep Security Light”) or: `Departments: Design=Standard | Ponytail=Standard | QA=Light | Security=Off (N/A) | Scrum=Light`. Unspecified levels are adaptive. If a requested level violates a mandatory floor or real risk, use the safe minimum and state why.


## Task routing

| Request | Required order |
|---|---|
| New page / redesign / visual change | Design Package → Ponytail → QA → relevant Security → Scrum closure |
| New feature / structural change | Design Package → Ponytail → QA → relevant Security → Scrum closure |
| Technical-only website fix | Design assessment (**No design change required** if applicable) → Ponytail → QA → relevant Security → Scrum closure |
| Visual defect / regression | Design assessment → Ponytail diagnosis and fix → QA retest → Scrum closure |
| Security-sensitive change | Design assessment → Ponytail → Security review and QA → Scrum closure |
| Failed CI/deployment | Design assessment of user-facing impact → Ponytail investigates/integrates fix → QA checks exact run and regression → Scrum closure |

For a tiny task, apply the sequence proportionally and silently; do not create ceremony or documents that add no value. The first two departments still retain their order.

## Shared rules

- Follow the user's latest instructions and approved scope.
- Read `AGENTS.md`, the available Brand Identity & Experience Guide (if discoverable; otherwise use verified identity facts, approved direction and current site evidence), relevant feature docs, the [AI Department Matrix](../../../docs/AI-DEPARTMENT-MATRIX.md) and [Department Handbook](../../../docs/AI-DEPARTMENTS.md).
- Preserve the official logo, exact `#EFF000`, active Crystal Mode, established routes/content/data, static architecture, accessibility, security and privacy.
- Specialists collaborate through concrete handoffs, implementation diffs, regression tests and verification evidence.
- Do not duplicate work, install unapproved dependencies/tools/services, or claim unperformed tool use or checks.
- Follow the explicit merge/deploy approval rule in `AGENTS.md`.

## Definition of done

The Scrum Master closes only when the requested outcome is implemented, Design and Ponytail handoffs are satisfied, acceptance criteria have evidence, relevant regression/security checks pass or are explicitly unverified, the diff is reviewed, and delivery status is accurately reported. An open PR or code draft is not completion.
