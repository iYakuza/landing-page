# Green Dream AI Delivery Team

**Status:** v1 operating package  
**Always-on coordinator:** `.agents/skills/green-dream-delivery-team/SKILL.md`

This package adds four complementary specialists around the existing Green Dream Design Studio and Ponytail Full engineering method. It is designed to replace improvised task handling with a repeatable, evidence-led delivery process.

## The team

| Specialist | Responsibility | Primary output |
|---|---|---|
| [Web Design Architect](../.agents/skills/web-design-architect/SKILL.md) | Information architecture, page structure, navigation, layout systems, responsive structure, component boundaries | Site/page maps, structural blueprint, component model, acceptance criteria |
| [Green Dream Scrum Master](../.agents/skills/green-dream-scrum-master/SKILL.md) | Scope, sequencing, dependencies, blockers, delivery tracking, definition of done | Small delivery plan, acceptance criteria, verified completion report |
| [Green Dream Execution Lead](../.agents/skills/green-dream-execution-lead/SKILL.md) | Hands-on implementation, integration, tests, documentation and authorized delivery | Complete integrated code changes and PR |
| [Green Dream Debugger](../.agents/skills/green-dream-debugger/SKILL.md) | Reproduction, root-cause analysis, regression tests, failed CI and deployment investigation | Confirmed diagnosis, minimal fix, regression evidence |

The existing [Green Dream Design Studio](../.agents/skills/green-dream-design-studio/SKILL.md) remains responsible for art direction and visual quality. [Ponytail Full](../skills/ponytail-full/SKILL.md) remains the default engineering discipline.

## How work flows

1. Scrum Master clarifies the outcome, scope and pass/fail acceptance criteria.
2. Web Design Architect maps structure when the task affects information architecture or page composition.
3. Design Studio defines visual direction when the task affects the user experience.
4. Execution Lead implements the agreed solution across all required layers.
5. Debugger & Quality Engineer reproduces and resolves defects, then verifies regression coverage.
6. Scrum Master closes only when evidence supports the definition of done.

For a small task, the coordinator uses only the relevant specialists and keeps the process lightweight.

## Activation

Compatible coding agents should load the coordinator for every non-trivial Green Dream task. Root `AGENTS.md` routes work to the specialist skills automatically. For ChatGPT Project conversations, add the short routing instruction in [DELIVERY-TEAM-CHATGPT-INSTRUCTIONS.txt](DELIVERY-TEAM-CHATGPT-INSTRUCTIONS.txt) to the Project's instructions and add the relevant skill files as Project sources. GitHub cannot change ChatGPT Project settings.

## Operational boundaries

- No specialist can override the user's scope or repository security, privacy, accessibility, architecture, and brand requirements.
- No new dependencies, browsers, paid services, or external accounts without approval.
- No production merge or deployment without explicit user authorization.
- Never mark an unrun test, unavailable browser review, unresolved blocker, or failed check as passed.
- A written plan or open PR is not a completed implementation.
