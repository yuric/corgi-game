# Running the score service

The game is self-contained. The live leaderboard uses a Cloudflare Worker and a public JSON file in the same GitHub repository. No database or browser-side GitHub token is required.

## README standings

The README embeds `GET /leaderboard.svg`. The Worker draws up to five rows from the same ordered results as the game. It leaves out player IDs and submission metadata. GitHub may briefly cache the image. The link opens `#scores` for the full board. Score updates require no changes to `main`.

## Verification

A ranked submission includes a random course seed, the reduced-motion setting and one list of inputs per level. Each integer packs a simulation tick and an action code. The game generates the same course on every display size. The Worker checks movement, collisions, pickups, powers and score with the game’s own 120 Hz functions. The build script extracts them from the single HTML file into an ignored module. Update the extraction list when changing gameplay dependencies.

The browser sends one level per request. Signed checkpoints bind cleared levels to a player and course. Only a matching terminal loss or win can change a row. The Worker derives a public ID from the private browser key, rejects old sequence numbers, and retries conflicting GitHub updates against a fresh file. A successful check with `check: true` never writes.

This is a casual leaderboard. Replay validation rejects invented scores but cannot distinguish a skilled player from automated inputs. The service rate-limits submissions, caches reads briefly, and stops before the JSON file exceeds 950,000 bytes. Watch the size and GitHub write volume if traffic grows. Keep an eye on user-selected nicknames. Editing a name out of the current file does not remove earlier Git history.

## Deployment

1. Create a separate `scores` branch containing `leaderboard.json` with `{"version":1,"players":[]}`. Keep Pages on `main`.
2. Create a private GitHub App with repository contents read/write and install it only on the game repository. Disable webhooks. The app permission covers the repository. The Worker fixes the write destination to the scores file and requests installation tokens scoped to the repository ID.
3. If forking, change the repository path, numeric owner and repository IDs in `github.mjs`, the Pages origin in `index.mjs`, the worker name and rate limiter namespace in `wrangler.toml`, and the live URLs in the game and tests.
4. From this directory, use Wrangler 4 to deploy. Set encrypted secrets with `wrangler secret put` for `APP_ID` (numeric app ID), `APP_KEY` (base64 PKCS#8 DER RSA key), and `RUN_KEY` (a separate random signing key). Keep all credentials out of the repository. Run `wrangler deploy` again after changing game physics or verification code.
5. From the repository root, run `node tests/leaderboard.cjs` for browser-to-Worker tests with simulated GitHub storage. Run `VERIFY_LIVE=1 node tests/campaign.cjs` for a full published verification pass without creating any public scores.
