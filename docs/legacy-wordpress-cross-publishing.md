# Legacy WordPress cross-publishing

The Transmission editor can opt a post into cross-publishing on the legacy site. The public site writes the choice into `content/transmissions.json`; this GitHub Actions workflow then creates or updates the matching WordPress post.

## One-time connection

The WordPress access token must be stored as a GitHub Actions secret. It must never be placed in website JavaScript, in this repository, or in a ChatGPT message.

1. Open the [WordPress.com Applications Manager](https://developer.wordpress.com/apps/) and register an application for Green Dream. Set its redirect URI to exactly:

   `https://iyakuza.github.io/landing-page/`

2. Copy the application Client ID and Client Secret. In Windows PowerShell, build and open a one-time authorization URL. Replace the Client ID first:

   ```powershell
   $clientId = "PASTE_CLIENT_ID"
   $redirectUri = "https://iyakuza.github.io/landing-page/"
   $state = [guid]::NewGuid().ToString("N")
   $encodedRedirectUri = [uri]::EscapeDataString($redirectUri)
   $authorizationUrl = "https://public-api.wordpress.com/oauth2/authorize?client_id=$clientId&redirect_uri=$encodedRedirectUri&response_type=code&scope=posts&blog=emanuelstefancu.wordpress.com&state=$state"
   $authorizationUrl
   Start-Process $authorizationUrl
   ```

   Approve access to the legacy blog. When WordPress redirects back to the landing page, check that the returned `state` value matches the PowerShell value, then copy only the value of the `code` query parameter.

3. Exchange that single-use authorization code for an access token in Windows PowerShell:

   ```powershell
   $clientId = "PASTE_CLIENT_ID"
   $clientSecret = "PASTE_CLIENT_SECRET"
   $authorizationCode = "PASTE_CODE_FROM_REDIRECT_URL"
   $redirectUri = "https://iyakuza.github.io/landing-page/"

   $tokenResponse = Invoke-RestMethod -Method Post `
     -Uri "https://public-api.wordpress.com/oauth2/token" `
     -Body @{
       client_id = $clientId
       client_secret = $clientSecret
       code = $authorizationCode
       grant_type = "authorization_code"
       redirect_uri = $redirectUri
     }

   $tokenResponse.access_token | Set-Clipboard
   ```

   The authorization code is single-use. The token response should include an access token and the blog ID. The requested scope is `posts` for the one legacy blog; this workflow links to existing public media on the Green Dream site rather than uploading media to WordPress.

4. In GitHub, open the repository **Settings → Secrets and variables → Actions → New repository secret**. Set the name to `WP_ACCESS_TOKEN` and paste the token from your clipboard as its value. Do not add the Client Secret or the WordPress account password to GitHub.

5. Open **Actions → Sync legacy WordPress posts → Run workflow** once to process any opted-in posts that were waiting for the connection.

## How it behaves

- The checkbox is off by default. Only published Transmissions with the checkbox enabled are sent to WordPress.
- Re-publishing an opted-in Transmission updates its matching WordPress post; it does not create a new copy each time.
- The worker stores WordPress post IDs and sync results in `.github/legacy-wordpress-sync.json`, not in public post metadata.
- Media referenced by the Transmission is linked from the public Green Dream site. The workflow does not upload duplicate media files to WordPress.
- The cross-post uses the legacy site's existing **Fără categorie** category and suppresses WordPress subscriber emails for that post.
- If the checkbox is turned off while the Transmission remains published, the existing WordPress copy is left untouched and stops receiving updates. If the Transmission is unpublished from Green Dream, its linked WordPress copy is changed to draft.
- If WordPress rejects a post, the GitHub Actions run reports the error and can be rerun after the issue is fixed.

## Revoking access

You can revoke the application in WordPress.com under **Account → Security → Connected applications**. If the access token is revoked, replace the `WP_ACCESS_TOKEN` GitHub secret with a newly authorized token.
