# Green Dream AI Department & Skills Matrix

**Status:** Active operating standard; PR #274 merged into `main`.
**Authority:** The user's current Project Instructions and approved scope remain supreme.
**Companion handbook:** [AI Departments & Responsibilities](AI-DEPARTMENTS.md).

## 1. Mandatory department order for website changes

| Order | Department | Core responsibility | Required handoff |
|---:|---|---|---|
| 1 | **Design Package** | Establishes the experience, structure, visual direction and design acceptance criteria. | Design Handoff |
| 2 | **Ponytail Engineering** | Takes the Design Handoff and integrates it into Green Dream's existing codebase using Ponytail Full. | Integrated implementation and technical evidence |
| 3 | **Debugging & Quality Assurance** | Finds root causes, verifies implementation, checks regressions and validates acceptance criteria. | QA evidence and defect status |
| 4 | **Security & Risk** | Reviews security-sensitive changes and risks when relevant; operates as a cross-cutting specialist. | Security findings or documented reason not required |
| 5 | **Scrum & Delivery Management** | Coordinates work throughout, manages blockers and approvals, and owns delivery closure. | Completion and release report |

**Non-negotiable sequence:** Design Package acts first. Ponytail Engineering acts second. No department may reverse these two steps.

The Scrum Master may coordinate and track the work from the outset, but must not become a preliminary approval gate or displace the Design Package as the first department to assess and shape a website change. Security may review relevant decisions in parallel without changing the mandatory first and second positions.

For a technical-only website defect, the Design Package still performs the first assessment and records **No design change required**, together with any user-facing constraints. Ponytail then receives that handoff and proceeds with the code change.


## Department relationships and adjustable intensity

The departments form one connected delivery system, not five independent queues:

```mermaid
flowchart TD
  U[User intent and approval] --> S[Scrum and Delivery: intake, scope, coordination]
  S -. coordinates throughout .-> D[01 Design Package]
  D -->|Design Handoff| P[02 Ponytail Engineering]
  P -->|Implementation Handoff| Q[03 Debugging and QA]
  Q -->|Pass and evidence| S
  Q -->|Failure or regression| P
  P -->|Material experience conflict| D
  D -. risk surfaced .-> R[04 Security and Risk]
  P -. risk surfaced .-> R
  Q -. risk surfaced .-> R
  R -->|Finding and mitigation| P
  R -. assurance evidence .-> S
  S --> O[Closure and authorized release]
```

**Relationship rules**
- Design defines the intended experience and acceptance criteria; Ponytail integrates them in the existing codebase.
- Ponytail hands the integrated result and verification evidence to QA.
- QA challenges the result. Failed criteria and regressions return to Ponytail; material experience conflicts return to Design for a revised handoff.
- Security is a cross-cutting, risk-triggered overlay. It may review design decisions, implementation diffs or QA evidence; findings return to the responsible department.
- Scrum coordinates scope, sequencing, dependencies, blockers and approvals across all stages. It does not replace specialist judgment or reorder Design and Ponytail.
- The user remains the product and approval authority.

### Intensity controls

Set each department independently to **Off / Light / Standard / Deep**. Intensity changes depth and breadth of involvement, not ownership, handoffs, sequence or safety obligations.

| Level | Meaning |
|---|---|
| Off | No dedicated pass, only when genuinely not applicable |
| Light | Focused minimum useful contribution |
| Standard | Complete task-appropriate contribution; default for non-trivial work |
| Deep | Expanded inspection, alternatives, edge cases and evidence |

**Mandatory floors**
- Design cannot be Off for a website change. Minimum Light; Standard by default; Deep for redesigns, new journeys or major structural work.
- Ponytail cannot be Off for a website code change. Minimum Light; Standard by default; Deep for complex features, refactors or cross-route work.
- QA must perform at least targeted verification for code changes. Standard for non-trivial changes; Deep for broad or high-risk work.
- Security may be Off only when no relevant security surface exists. Trust boundaries, permissions, private data, secrets, configuration or deployment risk require at least Light; high risk warrants Deep.
- Scrum scales from Light for tiny isolated tasks to Deep for major initiatives. It may coordinate throughout but never becomes a preliminary gate before Design.

Use natural language (“turn QA up to Deep”, “keep Security Light”, “turn Scrum down to Light”) or this compact task vector:

`Departments: Design=Standard | Ponytail=Standard | QA=Light | Security=Off (N/A) | Scrum=Light`

Unspecified levels are adapted to scope and risk. If an Off request conflicts with a mandatory floor or identified risk, apply the safe minimum and explain why.


## 2. Installed skills and methods

“Installed” means the skill file is present on the repository's `main` branch. PR #274 has been merged; those department skill files are installed on `main`. “Reference only” means a source or method is documented, but the complete upstream skill/tool is not installed.

| Skill / method | Department / function | Purpose | Repository status | Activation |
|---|---|---|---|---|
| Green Dream Design Studio | Design Package | Visual direction, design system, UX and visual review | Installed | First for every website change |
| Web Design Architect | Design Package | Information architecture, page hierarchy, navigation and responsive structure | Installed | Every website change where structural expertise is relevant; Design Package assesses first regardless |
| Unslop | Design Package | Remove generic AI-looking UI and improve visual craft | Installed | Visual audit/refinement |
| Taste Redesign | Design Package | Improve existing interfaces without unnecessary rewrites | Installed | Existing-page design review |
| Ponytail Full | Ponytail Engineering | Default engineering workflow; smallest complete safe implementation | Installed | **Second department for every website change** |
| Green Dream Execution Lead | Ponytail Engineering | Hands-on implementation, integration, tests and authorized delivery | Installed | Implementation work |
| Green Dream Debugger | Debugging & QA | Reproduction, root-cause analysis and regression verification | Installed | Defects, regressions and failed checks |
| Ponytail Review | Debugging & QA | Review changed code, callers, tests, safety and complexity | Installed | Code/PR review |
| Ponytail Audit | Debugging & QA | Whole-repository quality and risk audit | Installed | Explicit repository audit |
| Ponytail Debt | Engineering governance | Inventory deliberate shortcuts and upgrade triggers | Installed | Debt review |
| Ponytail Gain | Engineering metrics | Display published Ponytail benchmark data | Installed | On request |
| Ponytail Help | Engineering support | Explain Ponytail levels and commands | Installed | On request |
| Green Dream Scrum Master | Scrum & Delivery Management | Scope, sequencing, dependencies, blockers and definition of done | Installed | Multi-step work; lightweight use for small tasks |
| Green Dream Delivery Team | Coordination | Routes work to the relevant departments and checks the handoffs | Installed | Always-on for non-trivial work |
| Reframe | Task discovery | Clarify ambiguous problems and identify expert vocabulary | Installed | Explicitly requested or genuinely unclear task |
| Sharpen | Task specification | Deepen a specification without broadening scope | Installed | Explicitly requested or consequential specification |
| Reference Component Replication | Design / Engineering | Reverse-engineer a public reference component | Installed | Explicit replication requests |
| EGM | Independent planning review | Independent review of substantial plans | Documented method; plugin/reviewer availability not guaranteed | Major features or consequential architecture |
| Trail of Bits: differential-review | Security & Risk | Security-focused diff/PR review | Reference only; full upstream package not vendored | Security-sensitive or substantial changes |
| Trail of Bits: insecure-defaults | Security & Risk | Detect unsafe defaults and fail-open configurations | Reference only; full upstream package not vendored | Auth, permissions, configuration and deployment |
| Trail of Bits: static-analysis | Security & Risk | Static vulnerability analysis | Reference only; full upstream package not vendored | When risk and available tooling justify it |
| Playwright | Quality Assurance | Real-browser journeys, responsive and interaction checks | Not installed in repository | When already available and authorized |
| 3DViz Pro Max | Design / Engineering | 3D and spatial visualization | Optional external reference | Only when 3D materially serves the experience |
| Anthropic Web Application Testing | Quality Assurance | Browser testing procedures | External reference; requires Playwright | Only when available and approved |
| Chrome DevTools MCP | Quality / Performance | Browser inspection and performance diagnosis | Optional external tool; not configured by default | Only when connected and authorized |

### Design Package — curated upstream disciplines

These are the sources documented by the Design Studio. They are curated disciplines, **not claims that every upstream repository has been copied into Green Dream**.

| Discipline | Upstream source | Contribution |
|---|---|---|
| Design vocabulary and critique | [Impeccable](https://github.com/pbakaus/impeccable) | Precise critique and design refinement |
| Distinctive frontend design | [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) | Art direction and frontend craft |
| Visual composition | [UI Visual Composition](https://github.com/hueyexe/frontend-agent-skills/tree/main/ui-visual-composition) | Composition, balance and alignment |
| Design systems | [Design Systems & Frontend Architecture](https://github.com/hueyexe/frontend-agent-skills/tree/main/design-systems-frontend-architecture) | Tokens, components and design architecture |
| Product design | [Product Design](https://github.com/mblode/agent-skills/tree/main/skills/product-design) | User needs and product experience |
| Interaction patterns | [Interaction Patterns & Components](https://github.com/hueyexe/frontend-agent-skills/tree/main/interaction-patterns-components) | Component states and interaction behavior |
| Typography | [Typography Audit](https://github.com/mblode/agent-skills/tree/main/skills/typography-audit) | Type hierarchy and readability |
| Accessibility | [Accessibility & Inclusive Design](https://github.com/hueyexe/frontend-agent-skills/tree/main/accessibility-inclusive-design) | Inclusive and accessible interfaces |
| Motion | [UI Animation](https://github.com/mblode/agent-skills/tree/main/skills/ui-animation) | Motion, timing and transitions |
| Web standards | [Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | Interface quality standards; unrelated to Green Dream hosting |

## 3. Mandatory handoffs

### Design Package → Ponytail Engineering

The Design Package must produce a concise Design Handoff containing, as applicable:

1. Intended user outcome and page purpose.
2. Affected routes, pages, components and user journeys.
3. Information architecture, content hierarchy and structural blueprint.
4. Visual direction, layout, grid, typography, spacing and component rules.
5. Interaction states, responsive behavior, accessibility and motion requirements.
6. Existing behavior, brand assets, content, IDs and architecture to preserve.
7. Design acceptance criteria and known constraints.
8. Or, for technical-only work, an explicit **No design change required** decision and relevant user-facing constraints.

### Ponytail Engineering → Quality Assurance

Ponytail provides:

1. Files and components changed.
2. Design requirements mapped to implementation.
3. Technical decisions and constraints.
4. Tests and checks run, with exact results.
5. Known limitations and areas requiring independent verification.

### Quality Assurance → Scrum & Delivery Management

QA provides:

1. Acceptance criteria marked passed, failed or unverified.
2. Reproductions, root causes and regression coverage.
3. CI/security/browser evidence where actually available.
4. Remaining defects, blockers and risks.

Scrum & Delivery Management closes the task only when the evidence supports the definition of done and all required user approvals are respected.

## 4. Rules that govern every department

1. The user's latest instruction, approved scope and decisions take precedence.
2. Design Package is first; Ponytail Engineering is second for every website change.
3. Ponytail Full is the engineering method, not a substitute for the Design Package.
4. Design is not a request for decoration alone: structure, hierarchy, interaction and responsive behavior are part of the design handoff.
5. Ponytail must implement the handoff within the existing architecture; it must not silently invent a competing design.
6. If technical constraints require a material design change, Ponytail returns the issue to Design for a revised handoff.
7. Use only specialists relevant to the task. Avoid unnecessary ceremony and duplicated work.
8. Preserve the official logo, exact `#EFF000` accent, available Brand Identity & Experience Guide (if discoverable; otherwise verified identity baseline and current site), active Crystal Mode, established routes, content, IDs, media, accessibility and privacy boundaries.
9. Keep the current static HTML/CSS/JavaScript architecture. Do not introduce frameworks, dependencies, services, databases, hosting or costs without approval.
10. Reframe and Sharpen are on-demand discovery/specification methods; they do not reorder the Design → Ponytail sequence.
11. Security is risk-based and cross-cutting. Do not claim a full upstream Trail of Bits package is installed when it is only referenced.
12. Browser verification is only claimed when an actual browser session was used. Playwright is not installed by default.
13. Status 0 means passed within the stated check's scope; status 1 means failed, incomplete or requiring rework. Unrun checks are unverified, never passed.
14. Production merge/deployment, destructive changes, material scope expansion and other protected actions remain subject to the user's explicit authorization rules.
15. A plan, mockup, code draft, green-looking CI badge or open PR is not by itself completion.

## 5. Source of truth and maintenance

- [Root repository rules](../AGENTS.md)
- [Project instruction copy](CHATGPT_PROJECT_INSTRUCTIONS.md)
- [Development methods](DEVELOPMENT_METHODS.md)
- [Design Studio source register](AI-DESIGN-STUDIO.md)
- [Department responsibilities](AI-DEPARTMENTS.md)
- [Delivery-team skill](../.agents/skills/green-dream-delivery-team/SKILL.md)

Keep this matrix aligned with the actual skill files and their branch status. Do not label PR-only skills as installed on `main` until the PR is merged.