# Salt & Starlight — The Keeper's Last Tide

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/abyc2255/escape-room-1222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/abyc2255/escape-room-1222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An escape room in a flooded lighthouse observatory, built for the
[make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).
Repository: https://github.com/abyc2255/escape-room-1222

The storm took the stair and the tide is rising through the floorboards.
One room, three locks, and every answer hidden in plain sight: the keeper's
logbook names the night the tide cabinet's dials want; the brass crank inside
wakes the orrery, whose lamp lights three constellations on the window glass
— count the gull, the hook and the lantern for the safe's keypad; the safe
holds the iron key and a chart that teaches the door its spoken order.
Inventory, escalating hints, a twelve-minute tide clock, synthesized sea
ambience and lock sounds. Plain canvas and DOM, static files, no network.

## Play

Serve `game/` with any static server, or:

```sh
node serve.ts        # http://localhost:8080/
```

- **Click** the room to examine, open and use
- **Click an inventory item** to select or read it
- **H** or the hint button when the room goes quiet · **Esc** steps back

## Layout

- `game/` — the playable game (`index.html` + `src/`: room, puzzles, audio, controller)
- `screenshots/` — real renders of the game (see `shots.json` for the poses)
- `main.ts` — hand-in program: copies the game out and writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier builder, unchanged

MIT licensed.
