# Green Dream Universe — Crystal Lab experiment

An isolated, unlisted 3D navigation prototype. It reads public destinations from the site's `sitemap.xml` and uses the existing Green Dream Storybook route configuration to distinguish main pages from the five Transmissions movements. It uses native WebGL 1, custom GLSL shaders and browser APIs only; no Three.js, GSAP, p5.js, external scripts, fonts, assets or runtime services.

## Brand identity\n\nThe experiment uses the unmodified official Green Dream emblem, the exact `#EFF000` accent, near-black space, light Avenir Next / Segoe UI / Arial typography, and restrained chartreuse light. The navigation constellation remains the same; only its visual presentation is branded.\n\n## Navigation

- Choose **Ursa Major**, **Scorpius**, **Heart**, or **Green Dream** to rearrange the same website destinations into a different constellation.
- Select a star to fly the camera toward that page, inspect its details, and follow its travel link.
- Start **Cinematic Tour** for a guided camera journey through the main pages.
- Drag with one finger (or the mouse) to orbit; pinch with two fingers to zoom on touchscreens. Use the mouse wheel or on-screen + / − controls on desktop, and reset the view at any time.
- Main pages are numbered in sitemap order and connected as a single predecessor/next-page route. A yellow pulse travels forward along that route to show its direction. Transmissions movements remain quieter child nodes connected only to their parent. The automated camera tour is paused when the device requests reduced motion.

## Visual hierarchy

Main website pages form the brighter, more prominent constellation skeleton. The five Transmissions movements orbit their parent Transmissions node and use smaller stars, quieter labels, and low-opacity connecting lines. This is a navigation hierarchy, not a real astronomical chart: the constellation presets are authored arrangements of Green Dream pages, not real star coordinates or a licensed star catalogue.

The page has a restrictive self-only Content Security Policy, `noindex,nofollow`, a keyboard-accessible route list and a reduced-motion mode. It remains separate from the existing Crystal Lab Starfield Close and production Crystal, and is not linked from navigation or the sitemap.
