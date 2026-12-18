// Emberfall Duels — DOM rendering: hero bars, the three lanes, both hands.
import { SUITS, TRAIT_LABEL, cardById } from "./cards.js";
import { effectiveAtk, LANES } from "./state.js";
import { creatureSvg, lanternSvg } from "./art.js";
import { wardenIntent } from "./ai.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
}

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const atk = opts.atk ?? card.atk;
  const hp = opts.hp ?? card.hp;
  const classes = ["card", opts.extraClass || ""].join(" ");
  return `<div class="${classes}" ${opts.attrs || ""}
    style="--suit:${suit.color};--suit-deep:${suit.deep}" title="${esc(card.name)} — ${esc(card.text)}">
    <div class="cost"><span>${card.cost}</span></div>
    <div class="suit-badge">${suit.glyph} ${suit.name}</div>
    <div class="name">${esc(card.name)}</div>
    <div class="art">${creatureSvg(card.art, suit.color)}</div>
    <div class="trait">${card.trait ? TRAIT_LABEL[card.trait] : "&nbsp;"}</div>
    <div class="text">${esc(card.text)}</div>
    <div class="stats">
      <div class="stat atk ${atk > card.atk ? "buffed" : ""}">🔥${atk}</div>
      <div class="stat hp ${hp < (card.maxHp ?? card.hp) ? "hurt" : ""}">♥${hp}</div>
    </div>
    ${opts.shieldUp ? '<div class="shield-ring"></div>' : ""}
    ${opts.keyLabel ? `<div class="key">${opts.keyLabel}</div>` : ""}
  </div>`;
}

function cardBackHtml(small = false) {
  return `<div class="card back ${small ? "" : ""}"><div class="glyph">▲◆</div><small>EMBERFALL</small><div class="glyph">●★</div></div>`;
}

function aetherHtml(side) {
  let gems = "";
  for (let i = 0; i < 8; i++) gems += `<div class="gem ${i < side.aether ? "full" : ""}"></div>`;
  return `<div class="aether" title="Aether: spend it to play cards">${gems}<span>${side.aether}/${side.maxAether} aether</span></div>`;
}

export function heroBarHtml(game, who) {
  const side = game[who];
  const isYou = who === "you";
  const foeHand = isYou ? "" : `<div class="foe-hand" title="The Warden's hand">${side.hand.map(() => cardBackHtml(true)).join("")}</div>`;
  return `<div class="hero-bar">
    <div class="hp-orb ${isYou ? "" : "foe"}" id="hp-${who}" title="Life total">${side.hp}</div>
    <div class="who">${isYou ? "You, the Lantern-Keeper" : "The Warden"}<small>${isYou ? "♥ life · keep your lantern lit" : "♥ life · snuff its lantern"}</small></div>
    ${aetherHtml(side)}
    ${isYou ? "" : `<div class="intent">${esc(wardenIntent(game))}</div>`}
    ${foeHand}
    <div class="piles"><span>🂠 deck <b>${side.deck.length}</b></span><span>discard <b>${side.discard.length}</b></span><span>hand <b>${side.hand.length}</b></span></div>
  </div>`;
}

function slotHtml(game, who, lane, ui) {
  const unit = game[who].board[lane];
  if (!unit) {
    const dropOk = who === "you" && ui.selected !== null && game.phase === "play" && !ui.busy;
    const key = ["Q", "W", "E"][lane];
    return `<div class="slot ${dropOk ? "drop-ok" : ""}" data-slot="${lane}">
      ${dropOk ? `▶ play here<br><b>${key}</b>` : who === "you" ? "your lane<br>is empty" : "Warden lane<br>is empty"}</div>`;
  }
  const anim = ui.anim[unit.uid] || "";
  const glow = who === "you" && unit.ready && game.phase === "play" ? "ready-glow" : "";
  const tired = !unit.ready ? "exhausted" : "";
  return cardHtml(unit, {
    atk: effectiveAtk(game, who, lane), hp: unit.hp,
    shieldUp: unit.shieldUp, extraClass: `${anim} ${glow} ${tired}`,
    attrs: `data-unit="${unit.uid}" data-who="${who}" data-lane="${lane}"`,
  });
}

export function tableHtml(game, ui) {
  let lanes = "";
  for (let lane = 0; lane < LANES; lane++) {
    lanes += `<div class="lane" data-lane-col="${lane}">
      <div class="lane-label">Lane ${lane + 1}</div>
      ${slotHtml(game, "foe", lane, ui)}
      <div class="vs">⚔</div>
      ${slotHtml(game, "you", lane, ui)}
    </div>`;
  }
  return `<div class="table">${lanes}</div>`;
}

export function handHtml(game, ui) {
  const cards = game.you.hand.map((id, i) => {
    const card = cardById(id);
    const afford = card.cost <= game.you.aether && game.phase === "play" && !ui.busy;
    return cardHtml(card, {
      extraClass: `${ui.selected === i ? "selected" : ""} ${afford ? "" : "unaffordable"} ${ui.dealt ? "anim-deal" : ""}`,
      attrs: `data-hand="${i}" style="--suit:${SUITS[card.suit].color};--suit-deep:${SUITS[card.suit].deep};animation-delay:${i * 60}ms"`,
      keyLabel: String(i + 1),
    });
  }).join("");
  const log = game.log.slice(-5).map((line) => `<div>${esc(line)}</div>`).join("");
  return `<div class="hand-row">
    <div class="hand">${cards || '<div class="hint">No cards in hand — end the turn to draw.</div>'}</div>
    <div class="controls">
      <div class="turn-banner">— Turn ${game.turn} · ${game.phase === "ai" ? "Warden's move" : "your move"} —</div>
      <button class="end-turn" id="end-turn" ${game.phase !== "play" || ui.busy ? "disabled" : ""}>⚔ End Turn &amp; Strike</button>
      <div class="log">${log}</div>
      <button class="small-btn" id="mute">${ui.muted ? "🔇 sound off" : "🔊 sound on"}</button>
    </div>
  </div>
  <div class="hint">Click a card (or press <b>1–7</b>), then click a glowing lane (or <b>Q W E</b>). <b>Space</b> ends the turn: your ready cards strike across their lane.
  Suit wheel: <b>▲ Ember burns ◆ Thorn · ◆ Thorn drinks ● Tide · ● Tide douses ▲ Ember</b> (+2 🔥). ★ Star is wild.</div>`;
}

export function titleHtml() {
  const showcase = ["magma-giant", "elder-oak", "storm-leviathan"].map((id) => cardHtml(cardById(id))).join("");
  const chips = Object.values(SUITS).map((s) =>
    `<span class="suit-chip" style="background:${s.color}">${s.glyph} ${s.name}</span>`).join("");
  return `<div class="overlay"><div class="panel">
    ${lanternSvg(true, "#ffb03a")}
    <h1>EMBERFALL<br>DUELS</h1>
    <h2>a lane-battling card duel against the Warden</h2>
    <div class="suit-wheel">${chips}</div>
    <p>Both lanterns start at <b>♥ 24</b>. Each turn your aether grows: play creatures into
    <b>three lanes</b>, then end the turn and they strike straight across — through the card
    facing them, or into the Warden itself. <b>▲ burns ◆, ◆ drinks ●, ● douses ▲</b> for +2 🔥;
    ★ is wild. Shield, Surge, Drain, Pierce and Rally bend every lane. The Warden telegraphs
    its intent — read it, counter it, snuff its lantern first.</p>
    <div class="showcase">${showcase}</div>
    <button class="big-btn" id="start">🕯 Light your lantern — Play</button>
    <p style="font-size:15px;color:var(--muted)">Mouse or keys 1–7 + Q/W/E · Space ends the turn · fully offline</p>
  </div></div>`;
}

export function endHtml(game) {
  const won = game.winner === "you";
  const showcase = ["nova-phoenix", "void-dragon", "comet-fox"].map((id) => cardHtml(cardById(id))).join("");
  return `<div class="overlay"><div class="panel">
    ${lanternSvg(won, won ? "#ffd84d" : "#8b93a7")}
    <h1>${won ? "VICTORY!" : "DEFEAT"}</h1>
    <h2>${won ? "the Warden's lantern gutters out — the pass is yours" : "your lantern gutters out — the Warden keeps the pass"}</h2>
    <div class="end-stats">
      <span><b>${Math.max(0, game.you.hp)} ♥</b>your life</span>
      <span><b>${Math.max(0, game.foe.hp)} ♥</b>Warden life</span>
      <span><b>${game.turn}</b>turns</span>
      <span><b>${game.you.discard.length + game.foe.discard.length}</b>cards fallen</span>
    </div>
    <p>${won
      ? "Suit counters, a centre Rally and one well-timed Pierce did it. Shuffle up — the Warden adapts its blocks to your biggest threat every game."
      : "The Warden blocked your biggest lane and raced the open one. Guard open lanes, counter its suit, and save Pierce for the killing overflow."}</p>
    <div class="showcase">${showcase}</div>
    <button class="big-btn" id="again">↻ Duel again</button>
  </div></div>`;
}
