# Green Dream AI Delivery Team

**Operating standard:** [AI Department Matrix](AI-DEPARTMENT-MATRIX.md) and [AI Departments Handbook](AI-DEPARTMENTS.md).
**Always-on coordinator:** `../.agents/skills/green-dream-delivery-team/SKILL.md`.

This document is the short entry point. The matrix is the authoritative inventory of skills and activation status; the handbook defines department missions, responsibilities, handoffs, boundaries and definition of done.

## Mandatory order

1. **Design Package — first:** Green Dream Design Studio; Web Design Architect when structural expertise is relevant. Every website change receives a design assessment and Design Handoff, or an explicit **No design change required** decision.
2. **Ponytail Engineering — second:** Ponytail Full receives the Design Handoff and integrates it into the existing codebase. Execution Lead owns hands-on implementation; architecture remains within project constraints.
3. **Debugging & Quality Assurance:** Debugger and Ponytail Review verify behavior, regressions and acceptance criteria.
4. **Security & Risk:** selected Trail of Bits methods when relevant; these are documented references, not claims that complete upstream packages are installed.
5. **Scrum & Delivery Management:** Scrum Master coordinates throughout, manages blockers and approvals, and owns closure. It does not precede Design or Ponytail.

## ChatGPT Project activation

GitHub cannot change ChatGPT Project settings. Manually paste [DELIVERY-TEAM-CHATGPT-INSTRUCTIONS.txt](DELIVERY-TEAM-CHATGPT-INSTRUCTIONS.txt) into the Project instructions and add the relevant skill files as Project sources.

## Department relationships and intensity

The delivery flow is a connected network: Design → Ponytail → QA; QA failures return to Ponytail; material experience conflicts return to Design; Security reviews risk at the point it appears; Scrum coordinates scope, blockers and approvals throughout. The user retains product direction and approval authority.

Departments can be independently scaled **Off / Light / Standard / Deep**. Off is permitted only when not applicable. Design cannot be Off for website changes; Ponytail cannot be Off for website code changes; QA must perform targeted verification for code changes; Security cannot be Off when relevant risk exists. Standard is the default for non-trivial Design and Ponytail work. Use natural-language controls or the task vector: \`Departments: Design=Standard | Ponytail=Standard | QA=Light | Security=Off (N/A) | Scrum=Light\`. Intensity adjusts depth, not responsibility or handoff order.

## Operational boundaries

- The user's scope, decisions and approval rules outrank specialist preferences.
- Preserve Green Dream's logo, exact `#EFF000`, active Crystal Mode, current architecture, accessibility, security and privacy.
- Do not add dependencies, browsers, paid services or external accounts without approval.
- Never claim unrun tests, unavailable browser reviews, unresolved blockers or failed checks as passed.
- An open PR, a written plan or a code draft is not completion.
