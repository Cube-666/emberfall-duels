# Emberfall Duels

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Cube-666/emberfall-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Cube-666/emberfall-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original lane-battling card game for the desktop browser, built for the
make.fun "best card game" bounty. You are the Lantern-Keeper; across a
candlelit table sits the Warden. Both lanterns start at ♥ 24.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step, no dependencies.

- Each turn your **aether** grows by one (max 8) and you draw a card.
- Click a hand card (or press **1–7**), then click a glowing lane (or **Q/W/E**)
  to play it. Cards show cost (blue gem), suit, 🔥 flame (attack) and ♥ heart (health).
- **End Turn & Strike** (or **Space**): your ready cards strike straight across
  their lane — through the facing card, or into the Warden. Then the Warden plays.
- **Suit wheel:** ▲ Ember burns ◆ Thorn, ◆ Thorn drinks ● Tide, ● Tide douses
  ▲ Ember (+2 🔥). ★ Star is wild. Suits differ by colour *and* shape.
- **Traits:** 🛡 Shield blocks the first hit · ⚡ Surge strikes the turn it lands ·
  ♥ Drain heals your hero · ➶ Pierce spills overflow onto the hero ·
  ✦ Rally gives neighbours +1 🔥.
- The Warden **telegraphs its intent** every turn and blocks your biggest
  threat, counters your suit, and races open lanes — read it and counter it.
- First lantern to ♥ 0 loses. Victory and defeat screens show the final tally.

## Structure

- `game/index.html` — the page; loads only files under `game/`
- `game/src/cards.js` — the 16-card pool, four suits, suit wheel
- `game/src/state.js` — pure rules: turns, lanes, combat, traits
- `game/src/ai.js` — the Warden: intent telegraph + scored plays
- `game/src/render.js` — hero bars, lanes, hands, title/end screens
- `game/src/art.js` — original inline-SVG creature art
- `game/src/audio.js` — procedural WebAudio sound effects
- `game/src/main.js` — input, animation, turn flow, screenshot poses
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — 1 table (cover), 2 title, 3 victory, 4 defeat

Run the hand-in locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

<sub>Entered on [make.fun](https://make.fun/?ref=k11s2hyb&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
