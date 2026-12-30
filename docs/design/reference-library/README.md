# Green Dream Design Reference Library

A shared research shelf for visual inspiration and design decisions. Put screenshots, images, short recordings, links and notes here so the Green Dream Design Studio can analyse them before proposing or implementing a design.

This library is **reference material, not a set of instructions to copy blindly**. A reference can contribute one detail (for example, a button shape or hover effect) without deciding the design of an entire page. The Green Dream brand, the user's current direction and the existing product remain authoritative.

## Quick start

**Not sure where something belongs?** Upload it to [00-INBOX](00-INBOX/README.md). It can be sorted later.

| What you found | Put it here |
|---|---|
| An entire website or its overall visual identity | [01-WEBSITES](01-WEBSITES/README.md) |
| One webpage, landing page or screen | [02-PAGES](02-PAGES/README.md) |
| A button, card, menu, navigation, form or other UI component | [03-COMPONENTS](03-COMPONENTS/README.md) |
| Hover states, transitions, animation, scroll or other effects | [04-MOTION-AND-EFFECTS](04-MOTION-AND-EFFECTS/README.md) |
| A grid, section arrangement, composition or page structure | [05-LAYOUTS](05-LAYOUTS/README.md) |
| Typography, colours, lighting, imagery, textures or icons | [06-VISUAL-LANGUAGE](06-VISUAL-LANGUAGE/README.md) |
| Anything that does not fit | [07-OTHER](07-OTHER/README.md) |

## Add a reference

### A picture, screenshot, GIF or video
1. Open the most relevant folder (or `00-INBOX`).
2. Choose **Add file → Upload files** on GitHub.
3. Upload the asset. Give it a useful name, ideally including a reference ID, for example `REF-0001-hover-state.gif`.
4. Add a short note beside it using [REFERENCE-TEMPLATE.md](REFERENCE-TEMPLATE.md). The note tells me what to notice and what you want to use it for.

### A website or page link
1. Open the most relevant folder.
2. Choose **Add file → Create new file**.
3. Create a Markdown note such as `REF-0002-editorial-homepage.md`.
4. Copy the contents of [REFERENCE-TEMPLATE.md](REFERENCE-TEMPLATE.md), paste the URL and describe what caught your attention.
5. Add a screenshot as well when a specific visual detail matters. A URL alone may change over time.

### A quick idea without paperwork
Drop the image or link note into `00-INBOX` and write one sentence about **what you like and where you imagine using it**. I can help classify and document it later.

## The most useful context to include

You do not need to fill every field. The three most valuable things are:

1. **What caught your eye?** For example: the shape of the button, the restrained glow, the page composition, or the way a menu opens.
2. **What should it influence?** Name a Green Dream route, page, section or component if you know it. Otherwise write `not decided`.
3. **What should I take from it?** Borrow only the relevant qualities; say what should not be copied if that is important.

For effects, describe the trigger and sequence where possible: for example, `hover → underline grows from the centre → settles in 180ms`. A short GIF or screen recording is even better.

## Reference IDs and filenames

- Use IDs such as `REF-0001`, `REF-0002`, and so on. Use the next unused number; do not reuse an ID.
- Give the note and its related assets the same ID: `REF-0003.md`, `REF-0003-desktop.png`, `REF-0003-hover.gif`.
- One note can describe several related screenshots or states.
- Choose one main folder. Add extra tags in the note when a reference spans categories (for example, a button that also uses a glow effect).
- The [REFERENCE-INDEX.md](REFERENCE-INDEX.md) is a catalogue. You do not need to maintain it while quickly uploading; the design assistant can update it when processing new references.

## How the Design Studio should use this library

Before visual design work, inspect this guide and the index, then look through the folders relevant to the requested page or element. Check the inbox too. Open the actual image/video and follow relevant URLs when possible. Record which references informed the design handoff and exactly which qualities are being borrowed. Do not treat every reference as relevant to every task.

## Important: repository visibility

This repository is public. **Anything uploaded here—including images, screenshots, notes and filenames can be viewed by anyone.** Do not upload passwords, private personal information, confidential work material, unreleased client designs, or assets you do not have permission to publish. For sensitive or licensed material, keep it outside this repository and share an appropriate public URL or a written description instead.

This folder lives under `docs/`, which the GitHub Pages deployment excludes. Reference uploads here are research material; they do not appear on the live website.
