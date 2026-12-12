# Corgi Game
## A game of fetch across the universe

A child throws a tennis ball over the garden path. A small corgi gives chase. Seven transformations later, a creature large enough to swallow galaxies still wants to bring that same ball home.

**Player promise**  
Within seconds, understand what to chase. During the run, learn to play the soundtrack, turn fear into power and discover how much bigger the dog has become. At the end, recognize the same dog who left the garden.

**Product boundaries**  
Ship one offline HTML game with original canvas drawings and synthesized audio. Support touch, keyboards, silent play, reduced motion, pause, practice and a saved personal best. Keep the red scarf, the hand-lettered title style, expressive faces and all 49 costumes. Preserve the gentle speed curve, three encounters per stage and readable move cues. A regular run takes about seven minutes. No accounts, analytics, art downloads or compulsory tutorial.

## 0 · Preserve the playable game

Archive the existing file before editing it. The original remains playable from the first commit. Publish the source, license, this plan and a progress page. Every subsequent review stop must be directly playable from that page.

## 1 · The throw

Open on an original animated backyard. Establish the child, a corgi, a ball with two cream seams and a red scarf. Wind up the throwing arm, release the ball on a gravity arc, open a portal and hand control to the player. Let experienced players skip the sequence. Glimpse the ball escaping again at world boundaries. Its path should lead the eye toward each exit.

- The story clock freezes on pause. A retry can return to the action immediately.
- No obstacle reaches the player during the opening. No missed portal can strand a runner in a world.
- The first and last shots share the same camera, characters, yard and musical phrase.

## 2 · Living worlds

Direct a set piece around the final encounter in each stage. Keep the existing collision envelopes, letting spectacle predict the move. Give the world a visible response when a player gets through. Scale the encounter with the dog. Background actors loom over the corgi, race the middle evolutions and become tiny companions or celestial objects for the eaters.

| World | On approach | On the crossing |
| --- | --- | --- |
| Candy Forest | A loose frosted wheel rolls into the lane. | Leap through the hole and shake loose the sprinkles. |
| The Underworld | A sleeping dragon opens its eye and gives chase. | Dodge the fire and falling rock as the cliffs break up. |
| Cloud Heaven | The cloud path falls away. | Cross the gap on passing winged creatures. |
| Starfall Galaxy | Gravity bends the star field and pulls at the score. | Escape an accretion disk and its debris. |
| Bubble Reef | The track opens a giant eye. | Ride the back of a breathing sea creature. |
| Linkin Park | An original concert builds to a downbeat. | Cross an equalizer stage as lights and speakers pulse in time. |
| Arizona | A fracture spreads through the canyon. | Run over the backs of a stampeding herd. |

**Fairness**  
Give players advance cues. Keep the input windows independent of device width. Use a single simulation clock for the encounter, picture and sound. Skip shake and large peripheral motion when reduced motion is on. In each stage the normal route still requires one jump, one double jump and one duck. Keep the magic star as a separate seven-second benefit.

## 3 · The scarf and the score

Turn clean moves, close calls and consecutive treats into charge. Show the charge in the scarf itself and in a large touch target. Let the player choose when to spend it with F or a tap. Keep the payoff short, powerful and mechanically distinct for each evolution. A test hit breaks the combo. Practice starts charged and cannot change the best score.

| Form | Power | Playable effect |
| --- | --- | --- |
| Corgi | Rainbow Rush | Four echoes join the dog and sweep treats across several heights. |
| Dire Hound | Thunder Pack | Lightning wolves race ahead and intercept rivals. |
| Grizzly | Earthbreaker | A heavy landing sends a fault line through ground hazards. |
| T-Rex | Primal Roar | Expanding sound waves shatter incoming obstacles. |
| Sky Titan | Dragon Ascension | Fly above the track, collecting airborne treasure. |
| World Eater | Gravity Feast | Draw food and enemies into the mouth. |
| Galaxy Eater | Big Bang | Collapse the field into a singularity and release a new sky. |

Use the current world's tuning for a responsive musical score. Treats play melody notes, a second jump answers the first and a timed slide drops the bass. Layer percussion, bass and harmony as the streak grows. Concert lights lock to its beat. Never require audio to judge timing. Mute, pause, backgrounding and retry must silence pending music.

## 4 · Home

Let the existing final feast swallow the sky, then drop the music to silence. Reveal the yellow ball in the void. Wait for the player's last jump. Catch it without a fail state. Travel back through all seven shapes and the worlds, land in the same garden and return the ball. Give the child a moment to pick it up before offering **Again?** Preserve the score and replay loop.

## 5 · Release checks

- Clear all 147 encounters with scripted normal inputs and no shield. Repeat the campaign in practice and verify hit reporting and score isolation.
- Exercise all seven powers, the seven set pieces, stage selection, star, pause, sound, skip, catch, retry and replay. Verify a missed bone, a resized screen and an interrupted ending.
- Inspect actual rendered frames in desktop, phone and short landscape layouts. Check input targets and the visibility of the next obstacle at each scale.
- Keep review shortcuts separate from scored runs. Link the finished game and PRD from the HTML review page. Push verified work directly to main.

## 6 · Hall of Legends

Let friends play from a link with no account. Offer a public nickname or private play, remember the choice, and allow switching between local players. Tell the player before posting that GitHub preserves public results. Show the active name on the title screen, highlight the player’s rank and provide a shareable result with a link back to the game.

- Sort by best score and report treats on that run, furthest evolution and completed games. Give each browser profile an independent identity and preserve guest bests.
- Verify runs against the game’s physics. Carry the successful part of a campaign across retries. Exclude practice even if the shield is switched off. Ordinary stars and scarf powers stay eligible.
- Keep score updates on the scores branch. Keep write credentials on the server. Recover gracefully from simultaneous finishes and network interruptions. Downloaded copies must remain independently playable.
