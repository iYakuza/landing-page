# Green Dream AI development workflow

This document connects the project's permanent instructions with optional task-framing skills and always-on specialist routing. It does not replace `AGENTS.md`, Ponytail Full, or the user's decisions.

## Sources of truth

- **ChatGPT Green Dream Project instructions:** conversational operating rules for ChatGPT in this Project.
- **`AGENTS.md`:** canonical repository instructions for coding agents working in this repository.
- **`.agents/skills/`:** reusable, version-controlled Agent Skills for compatible coding agents such as Codex.
- **`docs/DEVELOPMENT_METHODS.md`:** when and how specialist methods complement the default engineering workflow.
- **`docs/DELIVERY-TEAM.md`:** the Green Dream specialist responsibilities and delivery sequence.

Keep the same intent across these locations, but do not assume that one location automatically updates or installs the others.

## Always-on delivery routing

For every non-trivial Green Dream request, use `.agents/skills/green-dream-delivery-team/SKILL.md` as the coordinator. It routes work to:
- **Web Design Architect** — `.agents/skills/web-design-architect/SKILL.md` for information architecture, page structure, navigation, content hierarchy, responsive layout systems and component boundaries.
- **Scrum Master** — `.agents/skills/green-dream-scrum-master/SKILL.md` for scope, acceptance criteria, sequencing, dependencies, blockers, progress and definition of done.
- **Execution Lead** — `.agents/skills/green-dream-execution-lead/SKILL.md` for hands-on implementation, integration, testing, documentation and approved delivery.
- **Debugger & Quality Engineer** — `.agents/skills/green-dream-debugger/SKILL.md` for reproductions, root-cause analysis, regression tests, failed CI/deployment diagnosis and verification.
- **Green Dream Design Studio** — `.agents/skills/green-dream-design-studio/SKILL.md` for visual art direction, composition, typography, styling, motion and visual review.

Use only the specialists relevant to the task. Keep trivial changes lightweight. The Scrum Master coordinates; Execution Lead implements; Debugger verifies; Web Design Architect handles structural decisions; Design Studio handles visual direction. Do not claim that separate agents or specialist tools ran unless they actually did.

For ChatGPT Project conversations, add the text in `docs/DELIVERY-TEAM-CHATGPT-INSTRUCTIONS.txt` to the Project's instructions and add the specialist skill files as Project sources. GitHub cannot change ChatGPT Project settings, and a ChatGPT Project chat does not automatically load repository skill files.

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
