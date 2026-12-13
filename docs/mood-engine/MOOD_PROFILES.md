# Match My Mood — Mood Preset Catalogue

Eight profiles are predefined visual art directions based on Plutchik's primary emotions. Old School is an additional editorial visual direction, not an emotion. These are not psychological rules or claims that every person with a particular feeling wants the same visual treatment. A visitor chooses a direction and can reset the theme at any time.

## Preset tokens

| Emotion | Page / surface | Accent | Body / display font | Type scale | Line height | Gap | Radius |
|---|---|---|---|---:|---:|---:|---:|
| Joy | `#140F12` / `#24181C` | `#FFC078` | Humanist / Serif | 1.03 | 1.82 | 30px | 18px |
| Trust | `#071614` / `#102722` | `#84D9BE` | Humanist / Sans | 1.00 | 1.84 | 28px | 20px |
| Fear | `#0A1020` / `#141E34` | `#A9BDF7` | Sans / Monospace | 0.99 | 1.96 | 34px | 10px |
| Surprise | `#0A1320` / `#132A3A` | `#6BE7F2` | Sans / Monospace | 1.04 | 1.72 | 26px | 5px |
| Sadness | `#0D1420` / `#172535` | `#9DBCE0` | Sans / Serif | 1.02 | 2.00 | 36px | 14px |
| Disgust | `#10150D` / `#1C2616` | `#C1D98A` | Monospace / Humanist | 0.98 | 1.78 | 26px | 6px |
| Anger | `#1A0C0B` / `#2A1513` | `#FF9A78` | Sans / Sans | 1.01 | 1.72 | 22px | 4px |
| Anticipation | `#171125` / `#241B37` | `#D7A9FF` | Serif / Humanist | 1.02 | 1.90 | 32px | 16px |
| Old School | `#F1F1F1` / `#FFFFFF` | `#5C6000` | Noto Serif / Noto Sans (local fallbacks) | 1.02 | 1.82 | 24px | 4px |

## Visual intention

- **Joy:** warmth, openness and a little room to breathe.
- **Trust:** a grounded, steady atmosphere with soft edges.
- **Fear:** quiet, spacious and clear without pretending the dark is not there.
- **Surprise:** a crisp, bright shift of perspective and unexpected energy.
- **Sadness:** a slower, gentler space that does not ask the visitor to hurry.
- **Disgust:** earthy, direct and uncluttered; a boundary made visible.
- **Anger:** strong contrast, firm structure and space for intensity.
- **Anticipation:** a thoughtful, luminous atmosphere oriented toward what may come.
- **Old School:** a Twenty Fifteen-inspired site-wide layout: personal sidebar with a typographic monogram and local paper texture (the original 2020 avatar and sidebar artwork are pending local import), warm white editorial surfaces, serif reading text, sans-serif headings and deep chartreuse-ink links. The sidebar becomes a compact top navigation on smaller screens.

## Typography system

The presets use four local font stacks:

- **Serif:** Georgia, Times New Roman, serif.
- **Sans:** Arial, Helvetica, sans-serif.
- **Monospace:** ui-monospace, SFMono-Regular, Consolas, monospace.
- **Humanist:** Trebuchet MS, Arial, sans-serif.

No profile loads a remote font or requires a third-party font service.

## Palette guardrails

- Keep normal text and controls at a 4.5:1 contrast target.
- Keep borders and non-text visual indicators at a 3:1 target where applicable.
- Do not reduce contrast just to make a mood feel muted.
- Accent colours should not replace clear focus indicators.
- Keep link states and interactive states distinguishable without relying on hue alone.
- The renderer may adjust the authored colour tokens slightly to meet the contrast safeguards.

## Design boundary

A preset changes the visual atmosphere, not the meaning or content of the site. It must not hide navigation, alter published writing, or imply that one emotional state is better than another.
