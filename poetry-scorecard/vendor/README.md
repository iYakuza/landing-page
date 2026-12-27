# Three.js vendor files

- Version: **r188** (npm package version **0.188.0**)
- Source: https://github.com/mrdoob/three.js/tree/r188
- Files: three.module.js and its local dependency three.core.js
- License: MIT; see THREE-LICENSE.txt.

These files are vendored so the Poetry Scorecard does not depend on a third-party CDN at runtime. The local Three.js core applies one narrow security hardening patch: UUID generation uses Web Crypto rather than Math.random. Update both files together from the same upstream release and reapply/review this patch when upgrading.
