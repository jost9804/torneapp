# Google Play release

Android ships through the Ingeniotech organization account in Play Console, so there is no
closed-testing requirement. iOS is not planned yet.

| | |
|---|---|
| Package | `app.torneapp.mobile` (permanent) |
| Privacy policy | https://torneapp.app/privacidad |
| Account deletion | https://torneapp.app/eliminar-cuenta |
| Terms of use | https://torneapp.app/terminos |
| Listing texts and graphics | [`store/play/`](../store/play) |

## Before a release

1. Set `SUPPORT_EMAIL` in the server's `.env`: content reports are emailed there.
2. Deploy the API and the web app first; the store build talks to `https://api.torneapp.app`.
3. Create the reviewer account. It prints a new random password each time:

   ```bash
   docker compose exec api node dist/scripts/reviewer.js
   ```

4. Raise `version` in `apps/mobile/app.json` when native code changes. EAS numbers the builds.

## Build and upload

```bash
cd apps/mobile
npx eas-cli build --platform android --profile production
```

Upload the `.aab` to the internal testing track, install it from Play on a real phone, and then
promote the same build to production. An APK signed by EAS and the Play version cannot be
installed over each other: uninstall one first.

JavaScript-only fixes go out without a review:

```bash
npm run update:production
```

## Play Console declarations

- **App access:** restricted parts need an account; give the reviewer credentials.
- **Ads:** none. **Advertising ID:** not used.
- **Target audience:** 18 and over.
- **Content rating (IARC):** users interact and share content; it can be reported, and people can be blocked.
- **Data safety:** encrypted in transit, deletion available, nothing shared with third parties.
  - Required: name, email, user IDs, other user-generated content.
  - Optional: photos (tournament, team and profile pictures).
  - Purpose: app functionality and account management.

## Moderation

Reports must be reviewed. From the server:

```bash
docker compose exec api node dist/scripts/moderate.js list
docker compose exec api node dist/scripts/moderate.js remove-tournament <tournamentId>
docker compose exec api node dist/scripts/moderate.js clear-club <clubId>
docker compose exec api node dist/scripts/moderate.js suspend <userId>
docker compose exec api node dist/scripts/moderate.js resolve <reportId>
```
