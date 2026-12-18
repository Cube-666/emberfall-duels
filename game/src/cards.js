// Emberfall Duels — the card pool: four suits told apart by colour AND shape.
export const SUITS = {
  ember: { name: "Ember", glyph: "▲", color: "#ff7a3c", deep: "#7a2b12", beats: "thorn" },
  thorn: { name: "Thorn", glyph: "◆", color: "#7ed957", deep: "#27551c", beats: "tide" },
  tide:  { name: "Tide",  glyph: "●", color: "#4cc3ff", deep: "#174a6b", beats: "ember" },
  star:  { name: "Star",  glyph: "★", color: "#ffd84d", deep: "#6b5410", beats: null },
};

// cost = aether, atk = flame (damage), hp = heart (health).
// trait: shield (blocks first hit), surge (attacks the turn it lands),
// drain (heals your hero for damage dealt), pierce (overflow hits the hero),
// rally (adjacent allies +1 flame while it lives).
export const CARD_POOL = [
  { id: "cinder-imp",     name: "Cinder Imp",     suit: "ember", cost: 1, atk: 2, hp: 1, trait: "surge",  art: "imp",     text: "Surge — strikes at once." },
  { id: "ash-hound",      name: "Ash Hound",      suit: "ember", cost: 2, atk: 3, hp: 2, trait: null,     art: "hound",   text: "It smells fear and toast." },
  { id: "pyre-knight",    name: "Pyre Knight",    suit: "ember", cost: 3, atk: 3, hp: 4, trait: "shield", art: "knight",  text: "Shield — first hit melts away." },
  { id: "magma-giant",    name: "Magma Giant",    suit: "ember", cost: 5, atk: 6, hp: 6, trait: "pierce", art: "giant",   text: "Pierce — overflow burns the hero." },
  { id: "briar-sprite",   name: "Briar Sprite",   suit: "thorn", cost: 1, atk: 1, hp: 2, trait: "drain",  art: "sprite",  text: "Drain — its bites mend you." },
  { id: "thorn-wall",     name: "Thornwall Elk",  suit: "thorn", cost: 2, atk: 1, hp: 5, trait: "shield", art: "elk",     text: "Shield — a hedge with antlers." },
  { id: "venom-archer",   name: "Venom Archer",   suit: "thorn", cost: 3, atk: 4, hp: 2, trait: "pierce", art: "archer",  text: "Pierce — arrows find the gaps." },
  { id: "elder-oak",      name: "Elder Oak",      suit: "thorn", cost: 5, atk: 4, hp: 8, trait: "rally",  art: "oak",     text: "Rally — neighbours gain +1 flame." },
  { id: "foam-serpent",   name: "Foam Serpent",   suit: "tide",  cost: 1, atk: 2, hp: 2, trait: null,     art: "serpent", text: "Half wave, half grudge." },
  { id: "tide-oracle",    name: "Tide Oracle",    suit: "tide",  cost: 2, atk: 2, hp: 3, trait: "drain",  art: "oracle",  text: "Drain — the sea gives back." },
  { id: "reef-golem",     name: "Reef Golem",     suit: "tide",  cost: 4, atk: 3, hp: 7, trait: "shield", art: "golem",   text: "Shield — coral over granite." },
  { id: "storm-leviathan",name: "Storm Leviathan",suit: "tide",  cost: 6, atk: 7, hp: 7, trait: "pierce", art: "leviathan",text: "Pierce — the tide takes its due." },
  { id: "comet-fox",      name: "Comet Fox",      suit: "star",  cost: 2, atk: 3, hp: 2, trait: "surge",  art: "fox",     text: "Surge — faster than its tail." },
  { id: "moon-bard",      name: "Moon Bard",      suit: "star",  cost: 3, atk: 2, hp: 4, trait: "rally",  art: "bard",    text: "Rally — a song that sharpens." },
  { id: "nova-phoenix",   name: "Nova Phoenix",   suit: "star",  cost: 5, atk: 5, hp: 5, trait: "drain",  art: "phoenix", text: "Drain — rebirth, billed to you." },
  { id: "void-dragon",    name: "Void Dragon",    suit: "star",  cost: 7, atk: 8, hp: 8, trait: "pierce", art: "dragon",  text: "Pierce — it eats the horizon." },
];

export const TRAIT_LABEL = {
  shield: "🛡 Shield", surge: "⚡ Surge", drain: "♥ Drain",
  pierce: "➶ Pierce", rally: "✦ Rally",
};

export function cardById(id) {
  return CARD_POOL.find((c) => c.id === id);
}

// A 24-card deck: every pool card once, cheap cards doubled for a smooth curve.
export function buildDeckList() {
  const list = [];
  for (const card of CARD_POOL) {
    list.push(card.id);
    if (card.cost <= 3) list.push(card.id);
  }
  return list;
}

// Suit advantage: Ember burns Thorn, Thorn drinks Tide, Tide douses Ember.
// Star is wild — it never gains or suffers the bonus. +2 flame when it applies.
export function suitBonus(attackerSuit, defenderSuit) {
  if (!attackerSuit || !defenderSuit) return 0;
  return SUITS[attackerSuit].beats === defenderSuit ? 2 : 0;
}
