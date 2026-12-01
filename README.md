# WICKKEEPER — the last lantern of Cinder Quay

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/oxrhein/best-arcade-game-20261201-2000-r2/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/oxrhein/best-arcade-game-20261201-2000-r2/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original arcade game for the [make.fun best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

You are the Keeper of the last lantern on Cinder Quay, an old pier drowned in
night. Your flame is your life and your weapon: it burns away the dark, and
the dark is full of wisps.

## How to play

- **Move** with WASD / arrow keys, or hold the mouse to walk toward the cursor.
- **Feed the flame:** pick up embers (+10 points, +16 fuel). The flame drains
  every second, faster as the waves rise — let it die and the light goes out.
- **Burn the wisps:** a wisp that wanders into your circle of light burns
  (+15 points). A wisp that touches you in the dark takes one of your three
  lanterns.
- **Risk pays:** grab an ember while a wisp lurks within reach (+25 bonus)
  and chain pickups inside 4 seconds to grow your combo.
- **Waves:** burn enough wisps and the next wave comes — more wisps, faster
  wisps, a hungrier flame.
- **Game over** when the lanterns run out or the flame dies. Press **R** to
  play again, **P** to pause.

## Play it

Open `game/index.html` from any static server — no build step, no network
request, no libraries. `node serve.ts` serves it on http://localhost:8080.

`?seed=N` fixes the quay's pattern; `?shot=start|play|risk|end` stages a
deterministic scene for screenshots.
