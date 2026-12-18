// Emberfall Duels — game state and rules. Pure logic, no DOM.
import { buildDeckList, cardById, suitBonus } from "./cards.js";

export const LANES = 3;
export const HERO_HP = 24;
export const MAX_AETHER = 8;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(ids, rng) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let uidCounter = 1;
export function instantiate(cardId, owner) {
  const base = cardById(cardId);
  return {
    uid: uidCounter++, cardId, owner,
    name: base.name, suit: base.suit, cost: base.cost,
    atk: base.atk, hp: base.hp, maxHp: base.hp,
    trait: base.trait, art: base.art, text: base.text,
    shieldUp: base.trait === "shield",
    ready: base.trait === "surge",
    justPlayed: true,
  };
}

function makeSide(name, rng) {
  const deck = shuffled(buildDeckList(), rng);
  return {
    name, hp: HERO_HP, maxHp: HERO_HP,
    aether: 0, maxAether: 0,
    deck, hand: [], board: [null, null, null], discard: [],
  };
}

export function newGame(seed = Date.now()) {
  uidCounter = 1;
  const rng = makeRng(seed);
  const game = {
    seed, rng, turn: 1, phase: "title", // title | play | ai | over
    winner: null, log: [], selected: null, lastEvents: [],
    you: makeSide("You", rng),
    foe: makeSide("The Warden", rng),
  };
  for (let i = 0; i < 4; i++) { drawCard(game, "you"); drawCard(game, "foe"); }
  return game;
}

export function drawCard(game, who) {
  const side = game[who];
  if (side.deck.length === 0) {
    side.hp -= 2;
    game.log.push(`${side.name} is out of cards and takes 2 fatigue.`);
    return null;
  }
  const id = side.deck.pop();
  if (side.hand.length >= 7) {
    side.discard.push(id);
    game.log.push(`${side.name}'s hand is full — a card burns away.`);
    return null;
  }
  side.hand.push(id);
  return id;
}

export function startTurn(game, who) {
  const side = game[who];
  side.maxAether = Math.min(MAX_AETHER, side.maxAether + 1);
  side.aether = side.maxAether;
  for (const unit of side.board) if (unit) { unit.ready = true; unit.justPlayed = false; }
  drawCard(game, who);
}

export function canPlay(game, who, handIndex, lane) {
  const side = game[who];
  const id = side.hand[handIndex];
  if (!id || lane < 0 || lane >= LANES || side.board[lane]) return false;
  return cardById(id).cost <= side.aether;
}

export function playCard(game, who, handIndex, lane) {
  if (!canPlay(game, who, handIndex, lane)) return null;
  const side = game[who];
  const [id] = side.hand.splice(handIndex, 1);
  const unit = instantiate(id, who);
  side.aether -= unit.cost;
  side.board[lane] = unit;
  game.log.push(`${side.name} plays ${unit.name} to lane ${lane + 1}.`);
  game.lastEvents.push({ type: "play", who, lane, uid: unit.uid });
  return unit;
}

// Rally: a unit beside a rally ally hits for +1.
export function effectiveAtk(game, who, lane) {
  const board = game[who].board;
  const unit = board[lane];
  if (!unit) return 0;
  let atk = unit.atk;
  for (const near of [lane - 1, lane + 1]) {
    if (board[near] && board[near].trait === "rally") atk += 1;
  }
  return atk;
}

function dealDamage(game, targetSide, lane, amount, source) {
  const defender = game[targetSide].board[lane];
  const events = [];
  if (!defender) {
    game[targetSide].hp -= amount;
    events.push({ type: "heroHit", who: targetSide, lane, amount });
    game.log.push(`${source.name} hits ${game[targetSide].name} for ${amount}.`);
    return events;
  }
  if (defender.shieldUp && amount > 0) {
    defender.shieldUp = false;
    events.push({ type: "shieldPop", who: targetSide, lane, uid: defender.uid });
    game.log.push(`${defender.name}'s shield shatters, blocking ${amount}.`);
    return events;
  }
  defender.hp -= amount;
  events.push({ type: "hit", who: targetSide, lane, uid: defender.uid, amount });
  game.log.push(`${source.name} deals ${amount} to ${defender.name}.`);
  if (defender.hp <= 0) {
    const overflow = -defender.hp;
    game[targetSide].board[lane] = null;
    game[targetSide].discard.push(defender.cardId);
    events.push({ type: "death", who: targetSide, lane, uid: defender.uid, name: defender.name });
    game.log.push(`${defender.name} falls.`);
    if (source.trait === "pierce" && overflow > 0) {
      game[targetSide].hp -= overflow;
      events.push({ type: "heroHit", who: targetSide, lane, amount: overflow });
      game.log.push(`Pierce: ${overflow} spills onto ${game[targetSide].name}.`);
    }
  }
  return events;
}

// One lane's unit attacks straight across. Returns animation events.
export function attackLane(game, who, lane) {
  const foe = who === "you" ? "foe" : "you";
  const unit = game[who].board[lane];
  if (!unit || !unit.ready) return [];
  unit.ready = false;
  const defender = game[foe].board[lane];
  let amount = effectiveAtk(game, who, lane);
  if (defender) amount += suitBonus(unit.suit, defender.suit);
  const events = [{ type: "lunge", who, lane, uid: unit.uid }];
  events.push(...dealDamage(game, foe, lane, amount, unit));
  if (unit.trait === "drain" && amount > 0) {
    game[who].hp = Math.min(game[who].maxHp, game[who].hp + amount);
    events.push({ type: "heal", who, lane, amount });
  }
  checkEnd(game);
  return events;
}

export function checkEnd(game) {
  if (game.phase === "over") return;
  if (game.foe.hp <= 0 && game.you.hp > 0) endGame(game, "you");
  else if (game.you.hp <= 0) endGame(game, "foe");
}

function endGame(game, winner) {
  game.phase = "over";
  game.winner = winner;
  game.log.push(winner === "you" ? "The Warden's lantern gutters out. You win!" : "Your lantern gutters out.");
}

export function beginMatch(game) {
  game.phase = "play";
  game.turn = 1;
  game.you.maxAether = 0; game.foe.maxAether = 0;
  startTurn(game, "you");
  game.log.push("Turn 1 — spend aether, fill lanes, then End Turn to strike.");
}
