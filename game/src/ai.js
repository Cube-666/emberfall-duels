// Emberfall Duels — the Warden: a readable opponent. It telegraphs its
// intent ("Warden eyes lane 2") and follows rules you can counter:
// block your biggest threat, exploit suit advantage, race when ahead.
import { cardById, suitBonus } from "./cards.js";
import { canPlay, effectiveAtk, LANES, playCard, startTurn, attackLane } from "./state.js";

function laneThreat(game, lane) {
  const unit = game.you.board[lane];
  if (!unit) return 0;
  return effectiveAtk(game, "you", lane) + (unit.trait === "pierce" ? 2 : 0);
}

// Score one possible play; higher is better for the Warden.
export function scorePlay(game, handIndex, lane) {
  const card = cardById(game.foe.hand[handIndex]);
  const yours = game.you.board[lane];
  let score = card.atk * 2 + card.hp + card.cost;
  if (yours) {
    score += suitBonus(card.suit, yours.suit) * 3;      // counter your suit
    score += laneThreat(game, lane) * 1.6;              // block the big threat
    if (card.atk + suitBonus(card.suit, yours.suit) >= yours.hp) score += 6; // clean kill
    if (yours.atk >= card.hp && card.trait !== "shield") score -= 3;         // trades badly
  } else {
    score += 5;                                          // open lane = hero damage
    if (card.trait === "surge") score += 4;
  }
  if (card.trait === "rally" && lane === 1) score += 3;  // centre rally buffs two
  if (card.trait === "drain" && game.foe.hp < 12) score += 3;
  if (game.you.hp <= 8 && !yours) score += 6;            // race for lethal
  return score;
}

export function bestPlay(game) {
  let best = null;
  for (let h = 0; h < game.foe.hand.length; h++) {
    for (let lane = 0; lane < LANES; lane++) {
      if (!canPlay(game, "foe", h, lane)) continue;
      const score = scorePlay(game, h, lane);
      if (!best || score > best.score) best = { handIndex: h, lane, score };
    }
  }
  return best;
}

// The telegraph shown during your turn: where the Warden wants to strike.
export function wardenIntent(game) {
  const threats = [0, 1, 2].map((lane) => laneThreat(game, lane));
  const worst = threats.indexOf(Math.max(...threats));
  if (threats[worst] >= 4 && !game.foe.board[worst]) {
    return `⚠ The Warden eyes lane ${worst + 1} — it will try to block your ${game.you.board[worst].name}.`;
  }
  const open = [0, 1, 2].find((lane) => !game.you.board[lane] && !game.foe.board[lane]);
  if (open !== undefined && game.foe.hand.length > 0) {
    return `⚠ The Warden eyes open lane ${open + 1} — guard it or race it.`;
  }
  if (game.foe.hp < game.you.hp) return "⚠ The Warden is behind — expect Drain and Shield cards.";
  return "⚠ The Warden studies the suit wheel: ▲ burns ◆, ◆ drinks ●, ● douses ▲.";
}

// Plays the whole Warden turn, returning ordered steps for animation:
// [{kind:'play',...events}, {kind:'attack', lane, events}, ...]
export function takeWardenTurn(game) {
  const steps = [];
  startTurn(game, "foe");
  let guard = 0;
  while (guard++ < 6) {
    const move = bestPlay(game);
    if (!move || move.score < 4) break;
    const before = game.lastEvents.length;
    const unit = playCard(game, "foe", move.handIndex, move.lane);
    if (!unit) break;
    steps.push({ kind: "play", lane: move.lane, events: game.lastEvents.slice(before) });
  }
  for (let lane = 0; lane < LANES; lane++) {
    if (game.phase === "over") break;
    const unit = game.foe.board[lane];
    if (unit && unit.ready) steps.push({ kind: "attack", lane, events: attackLane(game, "foe", lane) });
  }
  return steps;
}

// Your units strike when you end the turn, lane by lane.
export function resolveYourStrikes(game) {
  const steps = [];
  for (let lane = 0; lane < LANES; lane++) {
    if (game.phase === "over") break;
    const unit = game.you.board[lane];
    if (unit && unit.ready) steps.push({ kind: "attack", lane, events: attackLane(game, "you", lane) });
  }
  return steps;
}
