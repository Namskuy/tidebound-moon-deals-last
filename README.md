[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Namskuy/tidebound-moon-deals-last/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Namskuy/tidebound-moon-deals-last/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# TIDEBOUND — The Moon Deals Last

An original trick-taking card game for the make.fun bounty
"Make the best card game" (`best-card-game-20261218-0000`).

You duel three ferrymen on a night ferry — Pip the deck mouse, Madame
Vesper the owl cartomancer, and Captain Nocturne the fox of the last
ferry. The twist: **the Moon Wheel in the middle of the table rotates
the trump suit every single trick**, in an order you can see coming.
Every fourth trick is a **Low Moon**, where the lowest card wins
instead of the highest, and the wild **Eclipse** always takes its
trick, scores nothing, and reverses the wheel's direction. Saving the
right suit for the moon that is coming is the whole game.

## How to play

Open `game/index.html` in a desktop browser. Fully offline, no
network, no external assets — every card, character and lantern is
drawn in code, and the music-box plucks are synthesized.

- **Click a glowing card**, or **1–8 / arrow keys + Enter**, to play
- Follow the led suit if you can; trump (the suit burning on the Moon
  Wheel) beats the led suit; the Eclipse beats everything
- Card gems are points: 7–9 = 1, 10/J = 2, Q/K = 3, A = 4
- Win 3 tricks in a row for a +3 Lantern Streak bonus
- First to 40 lanterns wins the crossing; beat all three rivals to
  become Champion of the Last Ferry
- **H** help · **P** pause · **M** mute · **R** restart match

Layered parchment cards with suit emblems (Lanterns, Tides, Reeds,
Stars), a compass-rose ferry table, hanging lanterns, fireflies, a
lighthouse beam, moon glitter on the river, a steaming teapot and a
sleeping cat keep the deck alive while the wheel turns.

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader)
and writes `dossier.json` via `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
