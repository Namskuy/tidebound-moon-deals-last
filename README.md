[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Namskuy/tidebound-moon-deals-last/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Namskuy/tidebound-moon-deals-last/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# PRISMFALL — Duel of the Shattered Sky

An original tactical card duel for the make.fun bounty
"Make the best card game" (`best-card-game-20261218-0000`), rebuilt
to Dani's v2 spec after TIDEBOUND placed 2956 of 9,960 in round 1.

The sky broke, and the Wardens kept the pieces. You are the little
prism knight duelling them across **three floating lanes** under the
great prism. The twist: **the Warden's next plays are telegraphed
openly** — card, lane, and from turn 3 a second card too — so every
hand is a read: counter the foretold suit, block the open lane, or
chain a Resonance combo and race the hero damage.

## How to play

Open `game/index.html` in a desktop browser. Fully offline, no
network, no external assets — every card, creature, shard and sound
is drawn or synthesized in code (Web Audio).

- **Click a card, click a lane** — or **1–7** select, **←/→** lane,
  **Enter** play, **Space** end turn, **H** help, **M** mute, **R** restart
- Four suits told apart by **colour and shape**: Ember ▲ burns
  Thorn ◆ grounds Bolt ★ shatters Tide ● douses Ember. Counter
  matchups deal **+2 damage**
- **Mana** grows every turn; **Resonance**: chain one suit in a turn
  and the next card enters +2/+2
- Keywords: **Rush** strikes at once, **Mend** heals 3, **Pierce**
  spills excess damage to the hero, **Aegis** negates the first hit
- After your turn the Warden plays its foretold cards, then every
  lane clashes at once; an empty lane lets a creature hit the hero
- Beat three Wardens (20 / 24 / 28 health) to reforge the sky

Cards slide and flip into lanes, hover-lift in hand, lunge on the
clash, and burst into prism shards; aurora ribbons, orbiting crown
shards, floating islands and a breathing masked Warden keep the
arena alive. Source is split into twelve single-job modules under
`game/src/` (config, rng, card-data, engine, ai, audio, art,
card-art, effects, render, input, main).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR` outside the grader)
and writes `dossier.json` via `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed.
