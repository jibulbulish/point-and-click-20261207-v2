[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jibulbulish/point-and-click-20261207-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jibulbulish/point-and-click-20261207-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Wren & the Lantern of Lowtide

A small point-and-click adventure set on a dusk bay. Wren, the lighthouse
keeper's apprentice, has eight minutes before the storm hits: the lamp is
dark, and the ship *Meridian* is drifting toward the rocks. Find the brass
key in the old rowboat, fetch the oil can from the jetty, unlock the
lighthouse door, and climb to the lamp before the clock runs out.

Everything is drawn in code and every sound is synthesised — no image,
audio, or library files, and no network requests. The game runs offline
from its own static files in any desktop browser.

## How to play

- **Click** the scene to walk there; **click a glowing ring** to use it.
  Wren answers back in the dialogue bar, and she thinks aloud when you
  leave her standing still.
- **Click an inventory slot** (or press `1` / `2`) to pick up the brass key
  or the oil can, then click the lighthouse door or the lamp to use it.
- **Tab** cycles the hotspots, **Enter** uses the focused one. **P** or
  **Esc** pauses, **R** restarts, **M** mutes.
- The tide pool is only for looking — a starfish, two whelks, and one
  very smug crab live there.

## The puzzle

Rowboat → brass key · Jetty → oil can · Door (needs the key) → lamp
(needs the door open and the oil). Use things in the wrong order and
Wren will tell you why. Light the lamp and the beam sweeps the bay, the
*Meridian* turns for open water, and your rank is scored on the storm
time you have left — up to Master Keeper.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

To build the entry dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/main.js` — boot, fixed-step loop, click routing
- `game/src/config.js` — tuning, colours, hotspot geometry, dialogue
- `game/src/random.js` — seeded generator for the ambient scene
- `game/src/world.js` — puzzle state machine, inventory, storm clock
- `game/src/render.js` — the painted bay, Wren, hotspots, HUD, screens
- `game/src/input.js` — pointer and keyboard
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/shots.js` — deterministic screenshot scenes

Made for the make.fun bounty `best-point-and-click-game-20261206-2000`.
