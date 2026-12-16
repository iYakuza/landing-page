# Release and branch protection

## Release path

1. Make a focused branch and pull request against `main`.
2. Review the complete diff, acceptance criteria and affected callers.
3. Wait for the applicable GitHub Actions checks.
4. Merge only after the user/maintainer has approved the production change.
5. For public-site changes, confirm the GitHub Pages deployment and its post-deployment smoke-test job.
6. Check the live routes affected by the change.

## Recommended protection for `main`

The repository's branch-protection endpoint was not readable through the connected GitHub integration during the engineering audit. Do not assume these settings are already enabled. Verify them manually in GitHub **Settings → Rules → Rulesets** or **Settings → Branches**.

Recommended controls:

- Require changes to enter through a pull request.
- Require these checks before merging:
  - `CI / Verify JavaScript and regression tests`
  - `Static-site safety checks / Validate static site`
  - `CodeQL security analysis / Analyze JavaScript`
  - `Static security posture checks / Check static security controls`
  - `Secret scanning / Scan repository history for secrets`
- Block force pushes and branch deletion on `main`.
- Require the branch to be up to date before merging if that setting does not create an impractical queue for this single-maintainer project.
- Do not require an approval count that prevents the repository owner from merging their own reviewed work.

The secret-scanning check is being narrowed to allow only the explicitly public Supabase `sb_publishable_` key format. It does not allowlist Supabase secret keys or legacy `service_role` keys. Confirm the scheduled full-history scan after this change before making that check a required merge gate.

## Workflow ownership

- `.github/workflows/ci.yml`: JavaScript syntax and Node regression tests.
- `.github/workflows/site-safety.yml`: project-specific static-site invariants.
- `.github/workflows/codeql.yml`: CodeQL analysis.
- `.github/workflows/secret-scan.yml`: Gitleaks history scanning.
- `.github/workflows/static-security-posture.yml`: static security controls and content/media integrity.
- `.github/workflows/deploy-pages.yml`: GitHub Pages build, deployment and HTTP smoke checks.
- `.github/workflows/changelog.yml`: visitor-facing changelog generation.

Keep each workflow's responsibility narrow. Avoid duplicating the same test suite in multiple workflows.
