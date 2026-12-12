# Corgi Game

One tennis ball, seven evolutions and a game of fetch that crosses 49 worlds.

**[Play on your phone or computer](https://yuric.github.io/corgi-game/)**

[![Hall of Legends · Current leaders by score, with their highest evolution, wins and treats](https://corgi-game-scores.yuric.workers.dev/leaderboard.svg)](https://yuric.github.io/corgi-game/#scores)

[See all players](https://yuric.github.io/corgi-game/#scores) · [How rankings work](#hall-of-legends)

**[Download the game](https://github.com/yuric/corgi-game/raw/refs/heads/main/index.html)** and open `index.html` in a browser. The entire game runs offline from that one file. It draws every character and landscape on canvas and synthesizes the music with Web Audio.

![The red-scarfed corgi in Candy Forest on the Corgi Game title screen](docs/preview.jpg)

## How to play

| Move | Keyboard | Touch |
| --- | --- | --- |
| Start or jump | Space or ↑ | Tap the game |
| Double jump | Jump again in the air | Tap twice |
| Slide | ↓ or S | Duck |
| Use a charged scarf | F | Tap the full scarf |
| Pause or resume | P or Escape | Pause |
| Sound | M | Speaker |
| Practice shield | I | Shield |

Follow the yellow tennis ball. Jump over bouncing rivals, slide under flyers and double jump over towers. String together treats and clean moves to bring in extra instruments and charge the red scarf. Each evolution gives it a different power. A star protects you for seven seconds.

**Explore** lets you try any form in any world. **Test Here** starts a shielded run with a full scarf. The shield counts hits that would have ended your run. Practice scores stay separate from your best, even after you turn the shield off. A real attempt can retry from the start of its current level.

## Hall of Legends

On the live site, choose a nickname to rank worldwide or select **Play privately** to keep your runs on this device. **Scores** opens the board and lets friends switch players on a shared phone. The results screen includes a share button.

The board ranks players by best score. Each row shows the treats from that run, the highest form reached and the number of completed campaigns. Ties favor more wins, then the higher form. Stars and scarf powers are fair play. The practice shield and stage previews are unranked.

- Use a made-up name. Public results, a pseudonymous player ID and update metadata persist in [GitHub history](https://github.com/yuric/corgi-game/blob/scores/leaderboard.json). A nickname is a display name. Two devices can use the same name independently.
- The browser keeps the player key, preferences, local bests and pending submissions. Anyone sharing the browser can switch to a saved player. Clearing site data loses access to that player. Scores already published remain public.
- New records, higher forms and wins send game controls to a [small verification service](worker/README.md). It replays the course before updating GitHub. Inputs and private player keys stay out of the public file. Interrupted submissions retry online, including after reloading.
- A downloaded copy plays offline and keeps its own local board. It never submits to the public board.

## Review the milestones

Download the repository and open [progress.html](progress.html) alongside [index.html](index.html). Choose a milestone to play it. The last story preview contains spoilers. The first milestone opens the cast viewer and links to the [preserved original](https://github.com/yuric/corgi-game/tree/f0729a3cfde716cb2359195b2bb91aed6add5e0c).

The [product requirements](PRD.md) describe the world events, powers, music and story. The game stores your sound preference and best score in local browser storage when available. Scenery snapshots for the ending exist only in memory during the run.

## Check a change

Playing requires no build or installation. For the optional campaign test, install Node.js 22 or newer and Google Chrome, then run these commands from the repository root.

```sh
npm install --no-save --no-package-lock playwright-core
node tests/campaign.cjs
node tests/leaderboard.cjs
```

Set `CHROME_PATH` to use another Chromium executable. The test drives the simulation in a browser with a repeatable obstacle order. It checks the three movement types over 147 encounters, all seven powers, 49 stage memories, the ending and practice score isolation.

## License

[MIT](LICENSE). The concert stage is a fan tribute with an original score. No affiliation or endorsement is implied.
