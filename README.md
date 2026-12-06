# Wren & the Lantern of Lowtide — a point and click game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jibulbulish/point-and-click-20261207-v2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jibulbulish/point-and-click-20261207-v2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point and click adventure for make.fun's **best point and click game** bounty. Wren, the keeper's apprentice, must relight the lighthouse lamp before the ship *Meridian* founders on the rocks — find the spare key in the old rowboat, fetch the oil can from the jetty, unlock the lighthouse door, and climb to the lamp before the 8:00 storm clock runs out. No libraries, no network requests: plain canvas and ES modules under `game/`, all art drawn in code, all sound synthesised.

## How to play

Serve it and open http://localhost:8080:

```
node serve.ts
```

- **Explore:** click a glowing gold ring — the old rowboat, the oil can, the lighthouse door, the lamp, the tide pool. Wren walks there and does the thing.
- **Inventory:** click an object in the strip to select it (1 / 2), then click a hotspot to use it. The key opens the door; the oil lights the lamp.
- **Keyboard:** Tab cycles the hotspots, Enter uses the focused one, P or Esc pauses, R restarts after the ending, M mutes.
- **The storm clock:** 8:00 on the clock in the top bar. If it runs out before the lamp is lit, the *Meridian* strikes the rocks.

## The bay

A painted dusk scene: low sun, drifting clouds, gulls, a restless sea with the *Meridian* creeping toward the rocks, the keeper's cottage with its lit window, a jetty with a rowboat and an oil can, tide pools with a very smug crab, and the striped lighthouse itself. Rain thickens as the storm clock runs down; the beam sweeps the bay once the lamp is lit.

## Sound

Synthesised WebAudio only — wind over the bay, a pickup chime, the lock's clunk, the lamp catching, and a small fanfare when the light goes up. M mutes.
