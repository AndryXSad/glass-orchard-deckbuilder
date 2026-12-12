// Combat engine: pure state transitions for a fight. No DOM here, so the
// whole battle loop can be simulated headlessly in tests.
import { CARDS, ENEMIES, SEASONS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export function shuffle(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

let uid = 1;
export const makeCard = (id, upgraded = false) => ({ uid: uid++, id, upgraded });
export const cardDef = (card) => CARDS[card.id];
export function cardCost(card) { return Math.max(0, CARDS[card.id].cost - (card.upgraded ? 0 : 0)); }
export function cardText(card) {
  const d = CARDS[card.id];
  if (!card.upgraded) return d.text;
  return d.text.replace(/\d+/g, (n) => String(Math.ceil(Number(n) * 1.5)));
}
function fxOf(card) {
  const fx = { ...CARDS[card.id].fx };
  if (card.upgraded) for (const k of ['dmg', 'block', 'poison', 'heal', 'thorns', 'gold']) if (fx[k]) fx[k] = Math.ceil(fx[k] * 1.5);
  return fx;
}

export function spawnEnemy(id, depth, rng) {
  const d = ENEMIES[id];
  const scale = 1 + depth * 0.045;
  return {
    id, name: d.name, kind: d.kind, hue: d.hue, boss: !!d.boss, elite: !!d.elite,
    hp: Math.round(d.hp * scale), maxHp: Math.round(d.hp * scale),
    block: 0, poison: 0, weak: 0, vuln: 0, str: 0,
    moves: d.moves, moveIdx: Math.floor(rng() * d.moves.length),
  };
}
export const intentOf = (e) => e.moves[e.moveIdx % e.moves.length];
export function intentLabel(e) {
  const m = intentOf(e);
  if (m.atk) return { icon: '⚔', text: `${m.atk + e.str}${m.hits ? `×${m.hits}` : ''}`, kind: 'atk' };
  if (m.block) return { icon: '🛡', text: `Block ${m.block}`, kind: 'block' };
  if (m.buff) return { icon: '⬆', text: `+${m.buff} Str`, kind: 'buff' };
  if (m.debuff) return { icon: '⬇', text: `Weaken ${m.debuff}`, kind: 'debuff' };
  if (m.poison) return { icon: '☠', text: `Poison ${m.poison}`, kind: 'poison' };
  if (m.heal) return { icon: '✚', text: `Heal ${m.heal}`, kind: 'heal' };
  return { icon: '?', text: '…', kind: '?' };
}

export function newCombat(run, enemyIds, rng) {
  const p = run.player;
  const c = {
    turn: 1, season: Math.floor(rng() * 4), energy: 3, maxEnergy: 3,
    drawPile: shuffle(rng, run.deck.map((card) => ({ ...card }))),
    hand: [], discard: [], exhaustPile: [],
    enemies: enemyIds.map((id) => spawnEnemy(id, run.depth, rng)),
    block: run.relics.includes('barkplate') ? 8 : 0,
    thorns: run.relics.includes('thorncrown') ? 4 : 0,
    str: 0, regen: 0, weak: 0, poison: 0, firstAttack: true,
    log: [], over: null,
  };
  if (run.relics.includes('sundial')) c.energy += 1;
  drawCards(c, 5 + (run.relics.includes('lantern') ? 1 : 0), rng);
  c.log.push(`${c.enemies.map((e) => e.name).join(' & ')} blocks the path!`);
  return c;
}

export function drawCards(c, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(rng, c.discard); c.discard = [];
      c.log.push('Discard shuffled into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function damageEnemy(run, c, e, amount, events) {
  let dmg = amount;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  events.push({ type: 'hit', target: e, amount: dmg, blocked });
  if (e.hp <= 0 && !e.dead) { e.dead = true; c.log.push(`${e.name} withers away.`); }
}
function damagePlayer(run, c, amount, events, source) {
  let dmg = amount;
  if (c.weak > 0 && source) dmg = Math.floor(dmg * 0.75);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked; dmg -= blocked;
  run.player.hp -= dmg;
  events.push({ type: 'playerHit', amount: dmg, blocked });
  if (source && c.thorns > 0 && !source.dead) damageEnemy(run, c, source, c.thorns, events);
  if (run.player.hp <= 0) { run.player.hp = 0; c.over = 'lost'; }
}

export function playCard(run, c, handIdx, targetIdx, rng) {
  const card = c.hand[handIdx];
  if (!card || c.over) return { ok: false, reason: 'no card' };
  const def = cardDef(card);
  const cost = cardCost(card);
  if (cost > c.energy) return { ok: false, reason: 'not enough Sap' };
  const fx = fxOf(card);
  const season = SEASONS[c.season].id;
  const events = [];
  c.energy -= cost;
  c.hand.splice(handIdx, 1);

  const alive = c.enemies.filter((e) => !e.dead);
  const targets = fx.aoe ? alive : [alive[targetIdx] ?? alive[0]].filter(Boolean);

  if (fx.dmg) {
    let per = fx.dmg + c.str + (season === 'summer' && def.type === 'Attack' ? 3 : 0);
    if (def.type === 'Attack' && c.firstAttack && run.relics.includes('shears')) per += 6;
    for (const t of targets) for (let h = 0; h < (fx.hits || 1); h++) if (!t.dead) damageEnemy(run, c, t, per, events);
    if (def.type === 'Attack') c.firstAttack = false;
  }
  for (const t of targets) {
    if (fx.poison) t.poison += fx.poison;
    if (fx.weak) t.weak += fx.weak;
    if (fx.vuln) t.vuln += fx.vuln;
  }
  if (fx.block) c.block += fx.block + (season === 'spring' && def.type === 'Skill' ? 4 : 0);
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.str) c.str += fx.str;
  if (fx.regen) c.regen += fx.regen;
  if (fx.heal) run.player.hp = Math.min(run.player.maxHp, run.player.hp + fx.heal);
  if (fx.gold) run.gold += fx.gold;
  if (fx.energy) c.energy += fx.energy;
  if (fx.draw) drawCards(c, fx.draw, rng);

  (fx.exhaust ? c.exhaustPile : c.discard).push(card);
  c.log.push(`Played ${def.name}${card.upgraded ? '+' : ''}.`);
  if (c.enemies.every((e) => e.dead)) c.over = 'won';
  return { ok: true, events };
}

export function endTurn(run, c, rng) {
  const events = [];
  if (c.over) return events;
  c.discard.push(...c.hand); c.hand = [];
  // Enemy phase: poison ticks first, then each living enemy acts on its intent.
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.poison > 0) { e.hp -= e.poison; events.push({ type: 'hit', target: e, amount: e.poison, poison: true }); e.poison--; if (e.hp <= 0) { e.dead = true; c.log.push(`${e.name} succumbs to poison.`); continue; } }
    e.block = 0;
    const m = intentOf(e);
    if (m.atk) for (let h = 0; h < (m.hits || 1); h++) { damagePlayer(run, c, m.atk + e.str, events, e); if (c.over) return events; }
    if (m.block) e.block += m.block;
    if (m.buff) e.str += m.buff;
    if (m.debuff) c.weak += m.debuff;
    if (m.poison) c.poison += m.poison;
    if (m.heal) e.hp = Math.min(e.maxHp, e.hp + m.heal);
    e.moveIdx++;
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (c.enemies.every((e) => e.dead)) { c.over = 'won'; return events; }
  // Player upkeep: poison, regen, season turns.
  if (c.poison > 0) { run.player.hp -= c.poison; events.push({ type: 'playerHit', amount: c.poison, poison: true }); c.poison--; if (run.player.hp <= 0) { run.player.hp = 0; c.over = 'lost'; return events; } }
  if (c.regen) run.player.hp = Math.min(run.player.maxHp, run.player.hp + c.regen);
  if (c.weak > 0) c.weak--;
  c.season = (c.season + 1) % 4;
  c.turn++;
  const season = SEASONS[c.season].id;
  if (season === 'winter') {
    for (const e of c.enemies) if (!e.dead) damageEnemy(run, c, e, 3, events);
    c.block = Math.floor(c.block / 2);
    if (c.enemies.every((e) => e.dead)) { c.over = 'won'; return events; }
  } else c.block = 0;
  c.energy = c.maxEnergy;
  drawCards(c, 5 + (season === 'autumn' ? 1 : 0), rng);
  c.log.push(`— Turn ${c.turn} · ${SEASONS[c.season].name} —`);
  return events;
}

// Branching map: 12 rows, each row 2-4 nodes, edges to the next row, boss on top.
export function makeMap(rng) {
  const rows = [];
  const kinds = ['battle', 'battle', 'battle', 'event', 'shop', 'rest', 'treasure', 'elite'];
  for (let r = 0; r < 11; r++) {
    const n = r === 0 ? 3 : 2 + Math.floor(rng() * 3);
    const row = [];
    for (let i = 0; i < n; i++) {
      let kind = pick(rng, kinds);
      if (r < 2) kind = 'battle';
      if (r === 5) kind = pick(rng, ['rest', 'treasure', 'shop']);
      if (r === 10) kind = 'rest';
      row.push({ id: `${r}-${i}`, row: r, col: i, kind, next: [], done: false });
    }
    rows.push(row);
  }
  rows.push([{ id: '11-0', row: 11, col: 0, kind: 'boss', next: [], done: false }]);
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const targets = rows[r + 1];
      const near = targets.filter((t) => Math.abs(t.col / Math.max(1, targets.length - 1) - node.col / Math.max(1, rows[r].length - 1)) < 0.65);
      node.next = (near.length ? near : targets).map((t) => t.id);
    }
    // guarantee every node above is reachable
    for (const t of rows[r + 1]) if (!rows[r].some((n) => n.next.includes(t.id))) rows[r][0].next.push(t.id);
  }
  return rows;
}
export const NODE_META = {
  battle: { icon: '⚔', label: 'Battle' }, elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' }, shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Event' }, treasure: { icon: '🎁', label: 'Treasure' },
  boss: { icon: '👑', label: 'HAILMOTHER' },
};
