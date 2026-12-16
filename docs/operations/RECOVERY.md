# Recovery runbook

This runbook covers the public static website deployed from `main`. It is not a backup system for the private CMS companion repository or external accounts.

## Roll back a bad website change

1. Identify the commit that introduced the regression and the last known-good commit.
2. Create a revert commit or a focused revert pull request. Do not reset or force-push `main`.
3. Revert only the affected files where possible. Preserve unrelated content, record IDs and media references.
4. Run the normal CI and static-site checks.
5. Merge the approved revert.
6. Confirm the GitHub Pages deployment and its smoke-test job.
7. Recheck the affected live routes.

For an urgent redeployment of the current `main` state without a new code change, use the existing **Deploy GitHub Pages** workflow's manual dispatch from the `main` branch.

## Restore published content or media

- Restore canonical content JSON and its referenced media files together when both were changed.
- Preserve record IDs, media-manifest entries and local paths.
- Do not mark missing media as recovered or verified.
- Keep private drafts, private media, favourites and sequence state in the private CMS companion repository; do not copy them into the public repository.
- Do not run a bulk migration or overwrite content records as part of an emergency rollback unless separately reviewed.

## Verification and limitations

A successful deployment is not proof that every historical record or media asset is recoverable. This runbook documents the safe Git-based rollback path; a full restore drill and private-CMS backup/recovery test have not been performed by this change.
