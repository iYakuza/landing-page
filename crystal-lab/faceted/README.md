# Crystal Lab — Experiment 03: Energy Fibres

- Route: `/landing-page/crystal-lab/faceted/`
- Separate, unlisted, `noindex,nofollow` experiment; it is not linked from the live site, the Crystal Lab index, or the sitemap.
- Replaces the former Faceted Gateway visual with the Ambrel Grid scroll-driven story supplied in the project brief.
- The stage remains fixed while a 4.96-viewport scroll track drives the narrative from the opening fibre fan through the brush, beam, hourglass, looping tube, radial iris and product dashboard.
- The renderer uses WebGL2 instanced fibre ribbons, additive light accumulation, two reduced-resolution Gaussian bloom levels, monotone camera interpolation and a reduced-motion mode.
- The dashboard and all copy are DOM/CSS, so they remain available if WebGL2 cannot initialise.
- No external images, videos, runtime services, remote fonts or dependencies are loaded. Geist is requested from a locally installed font when present; otherwise the page falls back to system sans-serif because the repository does not currently contain the three Geist font files mentioned in the brief.
- The production Crystal runtime, shared constellation, radio, navigation and browser storage are not loaded or changed.

## Verification notes

Repository CI checks JavaScript syntax and Node regression tests. A real browser pass is still required to assess the WebGL shader output, bloom quality, scroll timing, mobile dashboard and reduced-motion behavior at desktop and portrait sizes. Treat this branch as an isolated visual experiment until that review is complete.
