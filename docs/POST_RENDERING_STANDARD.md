# Universal post rendering standard

**Status:** project-wide requirement  
**Applies to:** every newly created and existing post rendered by the Green Dream website or edited through its CMS.

This document defines shared rendering and interaction requirements. It does not require every post to have identical content, layout, or media. Each post keeps its own identity and authored structure while using the established shared components and behaviors.

## Scope

Apply this standard to all relevant post types and entry points:

- Transmissions (`T-`)
- Signals (`S-`)
- Human Archive (`HA-`)
- Verse After Hours (`VAH-`) when it renders post-like authored content
- Every new post, every edited post, and every public/private preview of those posts

A post-specific conversation or fix does not narrow this scope. Once a rendering requirement is established as shared behavior, it is the default for all applicable posts unless the user explicitly approves a documented exception.

## Required baseline

1. **No unintended horizontal overflow.** Long URLs, unbroken strings, code, prompts, embeds, images and other wide content must remain usable within the viewport and their content container. Do not solve this by shrinking the whole page or hiding meaningful content. Code may have its own intentional horizontal scrolling only where that is the correct accessible presentation.
2. **Semantic code and prompt blocks.** Content authored or identified as code, lyrics-with-code formatting, technical prompts, or other preformatted text must use the project's actual code/preformatted block component and semantics (currently the established `ha-code-block` pattern where applicable), not a visually similar generic `div`. Preserve line breaks and whitespace; wrap long lines safely without creating page-level overflow.
3. **Preserve authored structure.** Keep paragraph breaks, headings, lists, emphasis, links, language-specific characters, intentional whitespace and other supported formatting. Do not flatten or silently reinterpret content during rendering, editing, saving, or migration.
4. **Consistent media behavior.** Images, audio, video, embeds and attachments must use the established media components and retain their supported controls, opening/viewer behavior, responsive sizing, captions/metadata and accessibility. Do not replace an interactive media component with a static image or bare link unless explicitly requested.
5. **Responsive and accessible presentation.** Shared post content must work on narrow mobile screens and desktop, remain keyboard-operable, expose meaningful accessible names/alternative text, and respect reduced-motion preferences. Text must remain readable and controls must not be clipped or overlap.
6. **No regressions between collections.** A change to shared post rendering must be checked against every affected collection and entry point, not only the post that exposed the issue. Preserve collection-specific identity, metadata, permissions, status and layout decisions.
7. **Reuse the canonical implementation.** Prefer the existing shared renderer, post components, media handlers and styles. Human Archive is the reference for shared post/card behavior where the architecture documentation specifies it; do not copy its collection-specific layout wholesale into other collections.

## Authoring, editing and publishing

- The standard applies at creation time, during editing and preview, and after publication. A post must not depend on a one-off manual correction to render correctly.
- The CMS must preserve the authored content and supported block semantics when loading, saving and publishing.
- When a user reports a defect in one post, inspect whether the root cause is in a shared renderer, block component, stylesheet or media handler. Fix the shared cause where appropriate rather than patching only that record.
- Do not rewrite existing records or mass-convert stored content merely to make it conform. Any migration must be separately scoped, preserve IDs and media references, and be validated before execution.

## Verification checklist

For a rendering change, identify the affected post types and shared callers, then verify the applicable cases:

- [ ] No page-level horizontal scrollbar at mobile and desktop widths.
- [ ] Long unbroken text, URLs and prompts wrap or scroll within the intended component only.
- [ ] Code/preformatted content uses the real semantic code block and preserves line breaks.
- [ ] Images and media retain their established controls and viewer behavior.
- [ ] Existing formatting, links, embeds and post metadata remain intact.
- [ ] Keyboard access, accessible labels and reduced-motion behavior remain intact.
- [ ] At least one representative post from every affected collection is checked, including the record that exposed the issue.
- [ ] Save, preview and published rendering agree where those flows are affected.

Record checks that could not be run and any remaining risk. Do not claim a collection or viewport was verified unless it was actually checked.
