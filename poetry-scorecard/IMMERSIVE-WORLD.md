# Poetry Scorecard — Immersive World

**Status:** immersive Three.js environment with progressive WebXR entry point.

## Design direction

The Scorecard is presented as a navigable literary environment rather than a conventional dashboard. Six stations keep the existing capabilities discoverable: Compose, Diagnostics, Literary Profile, Versions & Archive, Editorial Lab, and Reader Assessment. The scene combines a faceted literary core, orbital structures, a procedural neon skyline, and six spatial station portals. It is an atmospheric layer around the existing DOM interface; it does not replace the evaluator or move manuscript data to a remote service.

The experience is viewport-locked. Workspace navigation is explicit and keyboard accessible; long poems may still require movement within the editor itself because arbitrary-length text cannot fit into a fixed viewport.

## Reference synthesis

- [Cyberpunk Redone](https://cyberpunkredone.webflow.io/): a coherent in-world terminal with multiple working stations, strong interface language, and controls that behave like real systems.
- [The Spark](https://spark.thedigitalpanda.com/): cinematic pacing and a world whose visual state supports the narrative. Its scroll-driven structure is deliberately translated into fixed-screen station navigation here.
- [UNESCO Virtual Museum](https://museum.unesco.org/): discovery-led exploration, object-level context, intelligent search, and personal curation. The Scorecard preserves the existing evidence and archive tools rather than replacing them with a generic gallery.
- [Audemars Piguet — House of Wonders](https://150years.audemarspiguet.com/en): a navigable world of crafted rooms, playful discovery, and a connected AR/VR/XR ambition.
- [For Honor — Scars](https://scars.forhonorgame.com/): character-led exploration and close inspection of meaningful details. Here, the equivalent is inspecting textual evidence, literary signals, and changes between versions.
- [Nomadic Tribe](https://2019.makemepulse.com/): an interactive poetic world built around exploration and chapter-like progression. The Scorecard uses spatial portals without requiring scrolling or a forced linear journey.

## Runtime architecture

- hud.js remains the DOM composition and workspace navigation layer.
- world.js is a separate ES module for the real-time environment, portal interaction, camera response, and optional WebXR session.
- vendor/three.module.js and vendor/three.core.js are the locally hosted Three.js r188 runtime. No runtime CDN request is required.
- vendor/THREE-LICENSE.txt preserves the upstream MIT license.
- The existing verse-evaluator.js, poem editor, language controls, scansion, metrics, reader ratings, version archive, and editorial proposals remain the source of truth.

## Spatial mode

The renderer enables Three.js WebXR. When the browser reports immersive VR support, the interface exposes an entry control that requests an immersive session with a DOM overlay. The six portals can be selected using a controller ray. The DOM overlay keeps the existing workspace controls available; manuscript editing remains the established browser text editor rather than a bespoke 3D keyboard.

WebXR support depends on a compatible secure browser, headset, and DOM-overlay implementation. If unavailable, the 3D desktop environment and all ordinary Scorecard tools remain available.

## Performance and accessibility

- Locally hosted runtime avoids third-party runtime availability and privacy dependencies.
- Renderer pixel ratio is capped; no real-time shadows or post-processing passes are used.
- Reduced-motion preference freezes scene animation while preserving the rendered environment.
- WebGL failure leaves the existing 2D Scorecard available.
- Existing HTML controls remain the primary accessible controls; the scene is an additional navigation surface.
- The editor remains usable without WebGL, WebXR, or a VR headset.
