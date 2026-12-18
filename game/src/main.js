// Emberfall Duels — wiring: input, turn flow, animation, screenshot poses.
import { newGame, beginMatch, playCard, canPlay, instantiate, startTurn } from "./state.js";
import { takeWardenTurn, resolveYourStrikes } from "./ai.js";
import { heroBarHtml, tableHtml, handHtml, titleHtml, endHtml } from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261218);
let game = newGame(seed);
const ui = { selected: null, busy: false, anim: {}, muted: false, dealt: true };

function render() {
  if (game.phase === "title") { app.innerHTML = titleHtml(); bindTitle(); return; }
  app.innerHTML =
    heroBarHtml(game, "foe") +
    tableHtml(game, ui) +
    heroBarHtml(game, "you") +
    handHtml(game, ui) +
    (game.phase === "over" ? endHtml(game) : "");
  bindPlay();
  if (game.phase === "over") {
    document.getElementById("again")?.addEventListener("click", restart);
    if (!ui.celebrated) { ui.celebrated = true; celebrate(game.winner === "you"); }
  }
}

function restart() {
  game = newGame(Date.now() % 100000000);
  ui.selected = null; ui.busy = false; ui.anim = {}; ui.celebrated = false; ui.dealt = true;
  beginMatch(game);
  sfx.turn();
  render();
}

function bindTitle() {
  document.getElementById("start")?.addEventListener("click", () => {
    beginMatch(game);
    sfx.play();
    render();
  });
}

function bindPlay() {
  app.querySelectorAll("[data-hand]").forEach((el) => {
    el.addEventListener("click", () => pickCard(Number(el.dataset.hand)));
  });
  app.querySelectorAll("[data-slot]").forEach((el) => {
    el.addEventListener("click", () => dropOnLane(Number(el.dataset.slot)));
  });
  document.getElementById("end-turn")?.addEventListener("click", endTurn);
  document.getElementById("mute")?.addEventListener("click", () => {
    ui.muted = !ui.muted;
    setMuted(ui.muted);
    render();
  });
}

function pickCard(index) {
  if (game.phase !== "play" || ui.busy) return;
  const id = game.you.hand[index];
  if (!id) return;
  ui.selected = ui.selected === index ? null : index;
  sfx.pick();
  render();
}

function dropOnLane(lane) {
  if (game.phase !== "play" || ui.busy || ui.selected === null) return;
  if (!canPlay(game, "you", ui.selected, lane)) { sfx.hit(); return; }
  const unit = playCard(game, "you", ui.selected, lane);
  ui.selected = null;
  if (unit) { ui.anim[unit.uid] = "anim-pop"; sfx.play(); }
  render();
  setTimeout(() => { ui.anim = {}; }, 350);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function animateSteps(steps, attacker) {
  for (const step of steps) {
    for (const ev of step.events) {
      if (ev.type === "lunge") {
        ui.anim[ev.uid] = attacker === "you" ? "anim-lunge-up" : "anim-lunge-down";
        sfx.lunge();
      }
      if (ev.type === "hit" || ev.type === "death") { ui.anim[ev.uid] = "anim-shake"; sfx.hit(); }
      if (ev.type === "shieldPop") { ui.anim[ev.uid] = "anim-shake"; sfx.shield(); }
      if (ev.type === "heroHit") sfx.hero();
      if (ev.type === "heal") sfx.heal();
      if (ev.type === "play") sfx.play();
    }
    render();
    floatNumbers(step.events);
    await wait(480);
    ui.anim = {};
    render();
    if (game.phase === "over") return;
  }
}

function floatNumbers(events) {
  for (const ev of events) {
    if (!["hit", "heroHit", "heal"].includes(ev.type)) continue;
    const anchor = ev.type === "heroHit"
      ? document.getElementById(`hp-${ev.who}`)
      : app.querySelector(`[data-unit="${ev.uid}"]`);
    if (!anchor) continue;
    const rect = anchor.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "float-num";
    el.textContent = ev.type === "heal" ? `+${ev.amount} ♥` : `-${ev.amount}`;
    el.style.color = ev.type === "heal" ? "#8dff9a" : "#ffdf6b";
    el.style.left = `${rect.left + rect.width / 2 - 22}px`;
    el.style.top = `${rect.top + 8}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 980);
  }
}

async function endTurn() {
  if (game.phase !== "play" || ui.busy) return;
  ui.busy = true;
  ui.selected = null;
  ui.dealt = false;
  render();
  await animateSteps(resolveYourStrikes(game), "you");
  if (game.phase !== "over") {
    game.phase = "ai";
    game.log.push("The Warden moves…");
    render();
    await wait(420);
    await animateSteps(takeWardenTurn(game), "foe");
  }
  if (game.phase !== "over") {
    game.turn += 1;
    game.phase = "play";
    startTurn(game, "you");
    game.log.push(`Turn ${game.turn} — aether refills, a new card arrives.`);
    ui.dealt = true;
    sfx.turn();
  }
  ui.busy = false;
  render();
}

function celebrate(won) {
  if (won) sfx.win(); else sfx.lose();
  if (!won) return;
  for (let i = 0; i < 46; i++) {
    const ember = document.createElement("div");
    ember.className = "ember";
    const size = 4 + Math.random() * 8;
    ember.style.width = ember.style.height = `${size}px`;
    ember.style.left = `${Math.random() * 100}vw`;
    ember.style.animationDuration = `${2.4 + Math.random() * 2.6}s`;
    ember.style.animationDelay = `${Math.random() * 0.9}s`;
    document.body.appendChild(ember);
    setTimeout(() => ember.remove(), 6200);
  }
}

document.addEventListener("keydown", (event) => {
  if (game.phase === "title" && (event.key === "Enter" || event.key === " ")) {
    beginMatch(game); render(); return;
  }
  if (game.phase === "over" && event.key === "Enter") { restart(); return; }
  if (game.phase !== "play" || ui.busy) return;
  if (event.key >= "1" && event.key <= "7") pickCard(Number(event.key) - 1);
  const laneKeys = { q: 0, w: 1, e: 2, Q: 0, W: 1, E: 2 };
  if (event.key in laneKeys) dropOnLane(laneKeys[event.key]);
  if (event.key === " " || event.key === "Enter") { event.preventDefault(); endTurn(); }
  if (event.key === "Escape") { ui.selected = null; render(); }
  if (event.key === "m" || event.key === "M") { ui.muted = !isMuted(); setMuted(ui.muted); render(); }
});

// ---- deterministic poses for screenshots (?shot=table|title|victory|defeat) ----
// These are real renders of this same code with a fixed mid-game position.
function poseTable() {
  beginMatch(game);
  game.turn = 5;
  game.you.hp = 17; game.foe.hp = 14;
  game.you.maxAether = 5; game.you.aether = 3;
  game.foe.maxAether = 5; game.foe.aether = 1;
  const place = (who, lane, id, hp, ready = true) => {
    const unit = instantiate(id, who);
    unit.hp = hp; unit.ready = ready; unit.justPlayed = false;
    game[who].board[lane] = unit;
  };
  place("foe", 0, "pyre-knight", 3);
  place("foe", 1, "venom-archer", 2);
  place("foe", 2, "reef-golem", 5);
  place("you", 0, "foam-serpent", 2);          // ● douses ▲: +2 counter in lane 1
  place("you", 1, "moon-bard", 4);             // rally centre buffs both neighbours
  place("you", 2, "comet-fox", 2);
  game.you.hand = ["magma-giant", "briar-sprite", "tide-oracle", "nova-phoenix"];
  game.foe.hand = ["ash-hound", "thorn-wall", "comet-fox"];
  game.log = [
    "Turn 5 — the Warden's Reef Golem still holds lane 3 behind its shield.",
    "Your Foam Serpent douses the Pyre Knight for +2 (● beats ▲).",
    "Moon Bard's Rally gives both neighbours +1 🔥.",
    "Pick a card, fill a lane after a kill, then End Turn to strike.",
  ];
  ui.selected = 1;
}

function poseEnd(won) {
  poseTable();
  game.phase = "over";
  game.winner = won ? "you" : "foe";
  game.you.hp = won ? 9 : 0;
  game.foe.hp = won ? 0 : 11;
  game.turn = 9;
  game.you.discard = ["cinder-imp", "ash-hound", "briar-sprite", "foam-serpent", "comet-fox"];
  game.foe.discard = ["thorn-wall", "venom-archer", "pyre-knight", "tide-oracle", "reef-golem", "magma-giant"];
  ui.celebrated = true; // still frame: no ember rain in the screenshot
}

const shot = params.get("shot");
if (shot === "table") poseTable();
else if (shot === "victory") poseEnd(true);
else if (shot === "defeat") poseEnd(false);
render();
