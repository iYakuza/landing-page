# Green Dream Universe — Crystal Lab experiment

An isolated, unlisted 3D navigation prototype. It reads the public route list from the site's `sitemap.xml`, then renders one interactive star for each public page. It uses native WebGL 1, custom GLSL shaders and browser APIs only; no Three.js, GSAP, p5.js, external scripts, fonts, assets or runtime services.

Drag to orbit, scroll to zoom, select a star to inspect its destination, and use the travel link to open the corresponding page. The page has a restrictive self-only Content Security Policy, `noindex,nofollow`, a keyboard-accessible route list and a reduced-motion static mode.

This prototype is deliberately separate from the existing Crystal Lab Starfield Close and production Crystal. It is not linked from navigation or the sitemap.
