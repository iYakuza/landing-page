# Crystal Lab — Experiment 01

This is an isolated, unlisted prototype for exploring a new Crystal button.

- Route: `/landing-page/crystal-lab/`
- The page is marked `noindex,nofollow` and is not added to the main navigation or sitemap.
- It reuses the existing Crystal runtime, constellation, radio, mood tools and route definitions.
- The production Crystal button and all existing production files remain unchanged. The lab namespaces its local/session storage keys so constellation positions, mood selection and radio cache do not overwrite the live site's saved settings.
- The sphere artwork is a clean-room Canvas 2D study based on the public behaviour description of OriginKit's Wobbling Lattice Sphere. It uses no OriginKit source, external sphere scripts, fonts, media, APIs or packages. The shared V/A Radio retains the site's existing YouTube/Google playback integration; no new provider or account is added.
- Official Green Dream accent: `#EFF000`.

## Prototype behaviour

- Six-face cube lattice.
- Directional cube-to-sphere morph.
- Quaternion-based pointer drag.
- Tap ripple across the sphere.
- Seeded outer particle shell and beaded rim.
- Soft halo and depth-faded lattice strokes.
- Reduced-motion static presentation.
- Original SVG fallback if Canvas 2D is unavailable.

The exact live `preset=base` values and frame-by-frame appearance still need direct visual comparison. This page is for feedback and iteration, not a claim of pixel-perfect parity or approval to replace the live Crystal.


## Starfield Close

A second isolated visual experiment renders the Crystal-open background with native WebGL 1.

- No Three.js, imported libraries, third-party scripts, remote assets or scene network requests.
- 4,200 procedural point stars in a wrapped 3D volume, tinted mint, jade and bone.
- Custom vertex/fragment shaders for depth, twinkle, additive light and cursor repulsion.
- Native framebuffer passes for separable bloom and final corner-flame compositing.
- Scroll-driven forward travel, mouse parallax, barrel rotation and pointer steering.
- The full-window scene is inserted behind the existing constellation only while Crystal mode is open; the existing Crystal button, route nodes and tools remain in place.
- Reduced-motion, hidden-tab pause, resize and WebGL failure fallback are supported.

The reference describes a Three.js torus pass but defines no torus geometry. The native implementation therefore keeps that intermediate texture empty and applies the visible starfield, bloom and halo passes. Browser-level shader compilation and visual comparison remain required before calling this pixel-perfect.
