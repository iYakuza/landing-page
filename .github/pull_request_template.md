## What and why

<!-- Describe the user-visible or engineering outcome. -->

## Scope and impact

- [ ] Existing architecture and public behavior are preserved unless explicitly changed.
- [ ] Private CMS data, credentials and unpublished media remain private.
- [ ] Shared post behavior has been checked across affected T-, S-, HA- and VAH- surfaces.
- [ ] Content IDs and media references are preserved where applicable.

## Verification

- [ ] JavaScript syntax checks
- [ ] `node --test tests/*.test.js`
- [ ] Static-site safety checks
- [ ] CodeQL / secret scanning / static security checks (where applicable)
- [ ] Browser verification performed and described, or explicitly marked not run
- [ ] Deployment smoke checks (for production-facing changes)

## Data, migration and rollback

<!-- Explain whether records, media, schema, permissions or deployment behavior change. State the rollback path. -->

## Evidence

<!-- Add workflow links, screenshots or concise test results. -->
