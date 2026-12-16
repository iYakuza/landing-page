# Crystal Lab — Experiment 03: Faceted Gateway

- Route: `/landing-page/crystal-lab/faceted/`
- Separate, unlisted, `noindex,nofollow` experiment; it is not linked from the live site, the existing Crystal Lab index, or the sitemap.
- Reuses the production Crystal loader, constellation renderer, real webpage routes, draggable stars, Star Patterns selector, mood controls and radio.
- Does not load or modify Experiment 01's sphere renderer or Experiment 02's cinematic treatment.
- The large faceted gemstone is rendered in Canvas 2D and mounted on the existing shared Crystal navigation button. Clicking it invokes the same control and opens the actual website constellation; it does not create a parallel navigation system.
- Browser storage is isolated under `crystal-faceted-lab::`, separate from production and the other experiments.
- Official Green Dream accent: `#EFF000`.

## Visual and interaction study

The gemstone uses a low-poly cut with a pointed crown, broad girdle, pavilion and triangular facets. It has restrained internal light, bright edges, slow idle rotation, pointer drag and a small orbiting star field. The model is deliberately faceted rather than spherical.

The existing constellation remains the navigation. Its webpage stars, connections, drag behavior, route links and Star Patterns control are loaded from the shared production modules without copying or changing them. The central crystal is hidden while the constellation is open so it does not cover destination stars.

Canvas 2D is used instead of WebGL or a new dependency. Reduced-motion mode renders a stable still; visibility and resize observers manage the animation lifecycle. The original shared SVG control remains as a fallback if Canvas 2D is unavailable.

## Review checklist

1. Confirm the gemstone reads as a cut crystal rather than a sphere.
2. Drag to rotate; click, tap, Enter or Space to open the existing constellation.
3. Confirm real webpage stars remain clickable and Star Patterns still changes their arrangement.
4. Close the constellation with Escape or by clicking outside it.
5. Check desktop, tablet portrait and phone layouts.
6. Check keyboard focus, reduced motion, Canvas fallback and storage isolation.

This experiment is for comparison and feedback only. It does not authorise changes to production Crystal.
