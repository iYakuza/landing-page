# Green Dream AI development workflow

This document connects the project's permanent instructions with optional task-framing skills and always-on specialist routing. It does not replace `AGENTS.md`, Ponytail Full, or the user's decisions.

## Sources of truth

- **ChatGPT Green Dream Project instructions:** conversational operating rules for ChatGPT in this Project.
- **`AGENTS.md`:** canonical repository instructions for coding agents working in this repository.
- **`.agents/skills/`:** reusable, version-controlled Agent Skills for compatible coding agents such as Codex.
- **`docs/DEVELOPMENT_METHODS.md`:** when and how specialist methods complement the default engineering workflow.
- **`docs/DELIVERY-TEAM.md`:** the Green Dream specialist responsibilities and delivery sequence.

Keep the same intent across these locations, but do not assume that one location automatically updates or installs the others.


## Department relationship map

The workflow is a connected system with explicit handoffs, feedback and cross-cutting coordination:

\`\`\`mermaid
flowchart TD
  U[User intent and approval] --> S[Scrum: intake, scope, coordination]
  S -. coordinates throughout .-> D[01 Design Package]
  D -->|Design Handoff| P[02 Ponytail Engineering]
  P -->|Implementation Handoff| Q[03 Debugging and QA]
  Q -->|Pass and evidence| S
  Q -->|Fail or regression| P
  P -->|Material design conflict| D
  D -. risk .-> R[04 Security and Risk]
  P -. risk .-> R
  Q -. risk .-> R
  R -->|Findings and mitigation| P
  R -. assurance .-> S
  S --> O[Closure and authorized release]
\`\`\`

Design defines what should be experienced; Ponytail integrates it; QA challenges and verifies it; failures loop back to the responsible owner; Security joins at the point of risk; Scrum coordinates all work and closes only on evidence. The user retains scope and approval authority.

## Adjustable department intensity

For each task, set every department to **Off / Light / Standard / Deep**. This is a dial for involvement, not a switch that removes accountability:

- **Off:** no dedicated pass, only when genuinely not applicable.
- **Light:** focused, minimum useful contribution.
- **Standard:** complete task-appropriate workflow; default for non-trivial work.
- **Deep:** expanded inspection, alternatives, edge cases and evidence.

Design must never be Off for a website change; Ponytail must never be Off for a website code change. Both have a Light minimum and Standard default. QA must perform targeted verification for code changes. Security can be Off only when no relevant risk exists; real security exposure overrides Off. Scrum scales with complexity but may coordinate throughout without becoming a gate before Design.

Use: \`Departments: Design=Standard | Ponytail=Standard | QA=Light | Security=Off (N/A) | Scrum=Light\`. The user can also say “turn QA up to Deep” or “turn Scrum down to Light.” Unspecified levels are adapted to scope and risk. If a requested setting violates a mandatory floor, use the safe minimum and explain why.


## Mandatory department order

For every Green Dream website change, **Design Package acts first and Ponytail Engineering acts second**. This order applies even to technical-only fixes: Design assesses user-facing implications and records **No design change required** when appropriate; Ponytail then receives that handoff and integrates the change into the existing code.

1. **Design Package:** Green Dream Design Studio is the design authority; Web Design Architect is used for information architecture, page structure, navigation, hierarchy, responsive layout and component boundaries.
2. **Ponytail Engineering:** Ponytail Full is the default implementation method. Green Dream Execution Lead performs hands-on implementation, integration, tests and documentation.
3. **Debugging & Quality Assurance:** Debugger & Quality Engineer and Ponytail Review reproduce, diagnose, fix and verify regressions.
4. **Security & Risk:** selected Trail of Bits methods are engaged for relevant security-sensitive changes.
5. **Scrum & Delivery Management:** Scrum Master coordinates scope, sequencing, dependencies, blockers, approvals and closure throughout the work. It does not precede Design or Ponytail in the mandatory sequence.

The coordinator skill is `.agents/skills/green-dream-delivery-team/SKILL.md`. Keep trivial tasks lightweight and use only relevant specialists. Read [the AI Department Matrix](../AI-DEPARTMENT-MATRIX.md) for the full skill inventory and [the Department Handbook](../AI-DEPARTMENTS.md) for responsibilities, handoffs and operating rules.

The Design Handoff is the contract Ponytail implements. If a technical constraint requires a material change to the intended experience, return it to Design for a revised handoff rather than silently changing the design.

For ChatGPT Project conversations, manually add the department-order rule from `docs/DELIVERY-TEAM-CHATGPT-INSTRUCTIONS.txt` to Project settings and add the relevant skill files as Project sources. GitHub cannot change ChatGPT Project settings, and Project chats do not automatically load repository skill files.

## Task framing

Use the following conversational requests in the ChatGPT Green Dream Project:

- **"Reframe this" / "Use Reframe":** apply the project copy of the pstack Reframe skill. First inspect relevant project files and the user's actual description. If multiple problem interpretations are plausible, distinguish them and identify the evidence that would separate them. Teach 8–12 ranked expert terms, connect them to verified real projects/papers/systems, compare 2–3 neighboring disciplines, identify missing considerations, and rewrite the request using the more precise language. Verify every cited source before including it. Do not implement merely because Reframe was requested.
- **"Sharpen this" / "Use Sharpen":** apply the project copy of the pstack Sharpen skill. Identify what a top professional would add, the primary/raw source material, the methods and tools, and an independent acceptance check. Return a deeper, not broader, task prompt. Prototype experimentally decidable choices and recommend based on observations; leave genuine product/preference choices to the user. Do not implement merely because Sharpen was requested.
- **"Reframe and sharpen":** Reframe first, then Sharpen the resulting task. Stop before implementation and present the refined task for the user's direction.
- **"Replicate this component" / "Use reference-component-replication":** apply `.agents/skills/reference-component-replication/SKILL.md`. Inspect the external component in its actual states, distinguish observed behaviour from assumptions, inspect the Green Dream insertion point, and write an implementation plan with acceptance criteria. The skill is explicit and on-demand; it does not authorise production changes. Do not fetch protected source or introduce accounts, API keys, paid services or dependencies.
- **Normal development request:** do not force Reframe or Sharpen onto every task. Use judgment; Ponytail Full remains the default. Invoke a framing skill when the problem is unclear or when a consequential task would benefit from a more rigorous specification.

## Codex skill installation and invocation

The repository includes:

- `.agents/skills/reframe/SKILL.md`
- `.agents/skills/sharpen/SKILL.md`
- `.agents/skills/reference-component-replication/SKILL.md`
- `.agents/skills/green-dream-delivery-team/SKILL.md`
- `.agents/skills/web-design-architect/SKILL.md`
- `.agents/skills/green-dream-scrum-master/SKILL.md`
- `.agents/skills/green-dream-execution-lead/SKILL.md`
- `.agents/skills/green-dream-debugger/SKILL.md`
- `.agents/skills/green-dream-design-studio/SKILL.md`

Skill discovery depends on the active agent and repository being opened in a supported way. A ChatGPT Project chat does not automatically load this directory or expose native slash commands.

## Always-on design routing

For every visual or experience-related task, use `.agents/skills/green-dream-design-studio/SKILL.md` and the source register in `docs/AI-DESIGN-STUDIO.md`. This includes requests to create, change, align, polish, redesign, or review any webpage, component, layout, typography, responsive behavior, visual styling, interaction, or motion. The skill is automatic for visual work; it is not an optional on-demand method. Keep it out of unrelated routine coding tasks.

The repository skill is discoverable by compatible coding agents that load project skills. ChatGPT Project conversations do not automatically load repository files. Paste the short routing instruction from `docs/AI-DESIGN-STUDIO-CHATGPT-INSTRUCTIONS.txt` into the ChatGPT Project's instructions and make the skill file available in that Project's sources if you want the same behavior there. GitHub changes cannot modify ChatGPT Project settings.

## ChatGPT Green Dream Project instructions

Add the following short routing rule to the Green Dream Project's instructions. This is a manual ChatGPT Project setting; a GitHub commit cannot edit that setting:

> **Task framing and reference replication:** For unclear problem statements, use Reframe before proposing a solution. For complex or consequential tasks, use Sharpen to produce a deeper—not broader—task specification. For requests to reproduce an external interactive component, use `.agents/skills/reference-component-replication/SKILL.md`: inspect the public reference and the existing implementation, document observed behaviour and unknowns, and present a plan and acceptance criteria before implementation unless explicitly authorized. These are explicit, on-demand methods, not mandatory ceremony for every task. They do not override the user's scope or approval rules. Ponytail Full remains the default engineering method.

The ChatGPT Project instruction is deliberately concise: the full, versioned skill definitions remain in GitHub. If the ChatGPT Project cannot access the repository during a conversation, use the skill text supplied in the Project's files or ask the user to attach it; do not pretend the repository skill was loaded.

## License and provenance

The two skill definitions are copied from `backnotprop/pstack` and retain their upstream wording and metadata. The upstream MIT license is included at `docs/development/PSTACK-LICENSE.txt`. Review upstream changes before updating the local copies.

- Upstream: https://github.com/backnotprop/pstack
- Reframe: https://github.com/backnotprop/pstack/tree/main/skills/reframe
- Sharpen: https://github.com/backnotprop/pstack/tree/main/skills/sharpen
