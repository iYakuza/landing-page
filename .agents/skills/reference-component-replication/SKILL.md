---
name: reference-component-replication
description: "Reverse-engineer and faithfully recreate an external interactive visual component inside Green Dream's existing static website. Use when the user asks to replicate, reproduce, adapt, or study a specific web component or animation."
disable-model-invocation: true
---

# Reference Component Replication

Recreate what a reference component **does and looks like**, not merely its broad idea. Work from observable evidence, distinguish facts from inference, and adapt the result to the host project's architecture and design identity.

This skill is explicitly invoked. It does not authorise changing the live website until the user approves an implementation plan.

## Project constraints

For Green Dream:

- Read the repository's root `AGENTS.md`, `docs/CHATGPT_PROJECT_INSTRUCTIONS.md`, `docs/DEVELOPMENT_METHODS.md`, and the relevant Crystal implementation before proposing code.
- The site is a static GitHub Pages project using its existing HTML, CSS and vanilla JavaScript. There is no root package manifest or framework build step.
- Reuse the current Crystal runtime and existing button. Do not introduce React, Next.js, Vite, a new build system, dependencies, paid services, API keys, remote component loaders, Vercel, or another host.
- Keep the official Green Dream accent exactly **`#EFF000`**. Preserve the official emblem and current Crystal design direction.
- The current Crystal is production functionality. Do not replace its behaviour, move its control, alter navigation routes, or redesign the wider navigation as part of a component experiment.
- Keep the component self-contained in repository-owned files. No runtime request to OriginKit or another component CDN.
- A design experiment must be isolated from production. Never overwrite the live Crystal just to show a prototype.

## Reference to study

Primary reference:
https://www.originkit.dev/components/wobbling-lattice-sphere?preset=base

The public component description documents the following features:

- A corner-facing wireframe cube whose lattice transitions sector-by-sector into a sphere.
- The lattice points blend from cube positions to sphere positions, with a sector sweep around the viewing axis.
- Hand-rolled 3D rotation, perspective projection and depth-aware strokes, with distant edges fading.
- A tap ripple that travels over the surface and illuminates the edges and nodes it crosses.
- Drag-to-rotate using quaternions.
- A deterministic, jittered particle shell between two radii, revealed from the inside outward.
- Static visual layers (dot grid, dashed rays and light bands) rendered to an offscreen canvas and reused.
- A soft wobble / halo that gives the object its breathing motion.

The reference page lists these layout defaults: background `#000000`, baseColor `#D9D9D9`, size `100`, wobble `20`, detail `8`, showGrid `false`, showRays `false`, rayCount `1`, hover `50`, and animation speed `50`. It also exposes advanced controls. These documented defaults are **not proof** that the URL's selected `base` preset uses exactly those values. Inspect the selected preset and live editor before claiming exact settings.

Reference description and property documentation:
https://www.originkit.dev/components/wobbling-lattice-sphere

## Required workflow

### 1. Inspect the host project first

Before touching code:

1. Read root instructions and any discoverable Brand Identity & Experience Guide. If none is available, proceed using verified logo/color/Crystal facts, the user's explicit direction and the existing implementation; absence of the guide is not a blocker.
2. Inspect the actual Crystal button markup, its listeners, the navigation open/close state, CSS stacking, and all code that depends on the existing SVG.
3. Identify the exact insertion point and the smallest affected file set.
4. Record the current behaviour that must remain unchanged.
5. Check existing tests and CI. Do not assume a framework or browser automation is installed.

For the current Crystal, start by examining:

- `index.html` and the shared page markup for `.vha-map-toggle`.
- `shared/crystal/crystal.js` and `shared/crystal/runtime.js`.
- `shared/crystal/crystal-loader.js`.
- `shared/crystal/crystal.css` and `game-ui.css`.
- Any constellation/map code that handles `vha-crystal-mode-change` and the map-open state.

Treat these as likely entry points, not a complete list. Search actual callers before editing.

### 2. Inspect the reference, not just its description

Open the exact URL, preserving query parameters such as `preset=base`.

When a real browser or screenshot capability is available, inspect and record:

- Initial frame and settled idle state.
- The cube-to-sphere transition from beginning to completion.
- Rotation direction, speed, wobble amplitude and resting orientation.
- Pointer hover response.
- Drag response, including diagonal movement and release momentum.
- Tap / click ripple shape, travel speed, falloff and repeated taps.
- Particle-shell density, distribution, reveal order and opacity.
- Rim, halo, grid, ray and light-band visibility.
- Colour, line thickness, node size, perspective and background.
- Responsive behaviour at desktop and mobile widths.
- Behaviour with reduced motion and when the component is off screen.

Use consistent viewport sizes for reference and local comparison. Capture multiple frames for motion; a single screenshot cannot establish animation behaviour.

Read visible editor values for the selected preset. If a browser is unavailable or the preset cannot be inspected, state exactly what evidence is missing. Do not claim to have seen, tested or measured what was not observable.

### 3. Build an evidence-based behaviour specification

Create a concise table with these columns:

| State / input | Observed reference behaviour | Required recreation behaviour | Evidence / confidence |
|---|---|---|---|

At minimum cover:

- Initial / idle.
- Cube-to-sphere morph.
- Continuous rotation and wobble.
- Hover.
- Pointer drag and release.
- Tap ripple.
- Resize.
- Reduced motion.
- Hidden tab / off-screen pause.
- Canvas or graphics fallback.

Separate each statement into one of three classes:

- **Observed:** directly visible or tested.
- **Documented:** stated in the component description or API.
- **Inferred:** a proposed implementation detail needed to reproduce the effect.

Never present an inference as a verified fact.

### 4. Explain the technical work before coding

For the Wobbling Lattice Sphere, investigate and plan the smallest implementation capable of reproducing the observed result:

1. **Lattice generation:** construct a repeatable grid on the six cube faces; deduplicate shared edge/corner points and build neighbour/edge relationships.
2. **Cube-to-sphere mapping:** calculate a sphere destination for each lattice point. Choose and justify a mapping that avoids obvious density distortion or seams.
3. **Sector reveal:** calculate a stable angular sector for each point and edge; use eased per-sector progress so the transition sweeps around the viewing axis rather than appearing everywhere at once.
4. **3D transform:** rotate points, project them through a perspective camera, and retain depth for sorting and opacity.
5. **Depth treatment:** draw far edges/nodes more quietly than near ones; avoid a flat, uniformly bright wireframe.
6. **Quaternion drag:** use a trackball-style quaternion rotation to avoid Euler-angle gimbal lock. Handle pointer capture, release and optional inertia deliberately.
7. **Surface ripple:** convert a tap into a sphere-surface position, propagate a time-based crest over the sphere, and brighten nearby edges/nodes with a smooth falloff.
8. **Particle shell:** use seeded deterministic points in a bounded shell; reveal them in a stable inside-out sequence without random flicker between frames.
9. **Wobble and halo:** use restrained periodic motion and smooth easing, not arbitrary random movement.
10. **Cached layers:** render static grid, rays and light bands to an offscreen canvas; rebuild only when dimensions or relevant settings change.

Do not implement every documented feature blindly. Reproduce the selected base preset first; optional grid/rays/advanced modes are not required unless they are visibly enabled or the user requests them.

Choose Canvas 2D with hand-rolled 3D projection if that matches the observed result and performs well. Use WebGL only if evidence shows the effect needs it and explain why. Do not choose a technology merely because it sounds more advanced.

### 5. Integrate with Crystal safely

The likely design intent is to replace the appearance of the simple SVG **inside the existing Crystal button**, not replace the button itself.

Preserve:

- The existing `.vha-map-toggle` button element, its position and hit target.
- Its accessible name, focus styling, keyboard activation and navigation event behaviour.
- Existing open/close state and constellation navigation.
- The active Crystal experience outside the icon.

Important pointer rule: distinguish a tap/click from a drag. A tap may trigger the visual ripple and must still activate the existing Crystal button. A drag rotates the sphere and must not accidentally open the navigation. Set a small movement threshold, and suppress the click only when an actual drag occurred. Keyboard activation must continue to work without pointer input.

Do not put a second button or other interactive control inside the existing button. Keep visual animation and navigation activation as separate responsibilities.

For the design-lab experiment, put prototypes behind an isolated page or explicit experiment route. Do not change the production button until a variant is selected and approved.

### 6. Performance, resilience and accessibility

- Use `requestAnimationFrame`; avoid timers that compete with the render loop.
- Cap canvas device-pixel ratio at 2 unless measured evidence justifies another value.
- Pause work when the page is hidden or the component is outside the viewport.
- Use deterministic seeds so screenshots and tests are reproducible.
- Resize without stretching geometry or causing layout shifts.
- Avoid unbounded particle/edge counts and repeated allocations inside the animation loop.
- Respect `prefers-reduced-motion`: show a stable, attractive frame and avoid automatic morphing / continuous rotation. Keep user-controlled navigation available.
- Preserve visible keyboard focus and the native button's Space / Enter behaviour.
- Provide a graceful fallback to the current SVG if Canvas 2D is unavailable or initialisation fails.
- Clean up observers, pointer handlers and animation frames when the component is removed or disabled.
- Do not let pointer interaction block the rest of the Crystal controls.

### 7. Check licensing and provenance

The public description is evidence of observable behaviour, not permission to copy component source code.

- Do not fetch, scrape, copy or paste private/protected source code.
- Do not assume the MIT license on the separate OriginKit AI-skill repository also licenses OriginKit's individual components.
- If the user supplies legitimately obtained source code, inspect the applicable component license and preserve required notices before considering reuse.
- Otherwise make a clean-room implementation from observable behaviour, public descriptions and independently written code.
- Do not claim the result is the original OriginKit component. Describe it as a Green Dream recreation inspired by the public reference.

### 8. Present the plan before implementation

Unless the user has already approved implementation, stop after inspection and provide:

1. What the reference demonstrably does.
2. What the `base` preset appears to include, with unknown values clearly marked.
3. A behaviour/state map.
4. Proposed rendering and interaction architecture.
5. Exact files likely to change.
6. Performance, accessibility, browser-compatibility and integration risks.
7. A test plan and objective acceptance criteria.
8. A clear distinction between prototype-only work and production integration.

Do not ask the user to make technical decisions that can be resolved by inspecting the reference or testing a prototype. Make a recommendation and explain it simply. Leave aesthetic preference decisions to the user.

## Acceptance criteria

A recreation is not complete because it merely looks like a sphere. Verify all of the following against the reference at matching viewport sizes:

- The initial composition, silhouette, density, perspective, colour and glow are recognisably close.
- The lattice morphs from cube to sphere in a directional sector sweep.
- Rotation and wobble are smooth and stable.
- Dragging rotates naturally in two dimensions without jumps or gimbal lock.
- A tap produces a visible, travelling surface ripple.
- Depth treatment makes near and far geometry distinct.
- The particle shell is stable between frames and reveals in the intended order.
- Resize, mobile touch, reduced motion and hidden-tab behaviour work.
- The existing Crystal button still opens the exact same navigation and does not misfire during a drag.
- No new runtime dependency, service, login, API key or remote asset is introduced.
- Existing repository checks pass; report browser checks only if they were actually run.

Finish with changed files, tests actually run, checks not run, and remaining differences from the reference.
