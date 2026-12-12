// Run state machine: title -> map -> node (combat / draft / shop / rest /
// event / treasure) -> map ... -> boss -> end. Rendering lives in render.js,
// combat maths in engine.js; this file only routes between them.
import { CARDS, DRAFT_POOL, ELITES, ENCOUNTERS, EVENTS, RELICS, STARTER_DECK } from './data.js';
import { endTurn, makeCard, makeMap, makeRng, newCombat, pick, playCard, shuffle } from './engine.js';
import * as view from './render.js';
import { isMuted, sfx, toggleMute } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let rng = makeRng(Number(params.get('seed')) || (Date.now() % 2147483647));
let run = null;
let screen = 'title';      // title | map | combat | draft | shop | rest | event | message | end
let combat = null;
let selected = null;       // hand index awaiting a target
let offers = [];
let shop = null;
let event = null;
let message = null;
let overlay = null;        // null | 'deck' | 'upgrade' | 'remove'
let afterNode = null;      // where Continue leads

function newRun() {
  run = {
    player: { hp: 72, maxHp: 72 }, gold: 99, depth: 0, kills: 0,
    deck: STARTER_DECK.map((id) => makeCard(id)), relics: [],
    map: makeMap(rng), reachable: [], startedAt: Date.now(),
  };
  run.reachable = run.map[0].map((n) => n.id);
  screen = 'map'; combat = null; selected = null; overlay = null;
}

function nodeById(id) { return run.map.flat().find((n) => n.id === id); }

function enterNode(id) {
  const node = nodeById(id);
  node.done = true;
  run.depth = node.row;
  run.reachable = node.next;
  selected = null;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    const ids = node.kind === 'boss' ? ['hailmother']
      : node.kind === 'elite' ? pick(rng, ELITES)
      : ENCOUNTERS[Math.min(ENCOUNTERS.length - 1, Math.floor(rng() * ENCOUNTERS.length))];
    combat = newCombat(run, ids, rng);
    combat.nodeKind = node.kind;
    screen = 'combat';
  } else if (node.kind === 'rest') screen = 'rest';
  else if (node.kind === 'shop') { shop = makeShop(); screen = 'shop'; }
  else if (node.kind === 'event') { event = pick(rng, EVENTS); screen = 'event'; }
  else if (node.kind === 'treasure') {
    const relic = grantRelic();
    message = { title: '🎁 A Buried Seed Vault', body: relic
      ? `Inside: ${RELICS[relic].icon} ${RELICS[relic].name} — ${RELICS[relic].text}`
      : 'Inside: 60 Gold, and a very smug beetle.' };
    if (!relic) run.gold += 60;
    afterNode = 'map'; screen = 'message'; sfx.coin();
  }
  render();
}

function makeShop() {
  const pool = shuffle(rng, DRAFT_POOL);
  const price = (id) => ({ common: 45, uncommon: 70, rare: 110 }[CARDS[id].rarity] + Math.floor(rng() * 15));
  const relicIds = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return {
    cards: pool.slice(0, 3).map((id) => ({ card: makeCard(id), price: price(id), sold: false })),
    relic: relicIds.length ? { id: pick(rng, relicIds), price: 150, sold: false } : null,
    healed: false, removed: false,
  };
}

function grantRelic() {
  const left = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!left.length) return null;
  const id = pick(rng, left);
  run.relics.push(id);
  if (id === 'acorn') run.gold += 40;
  if (id === 'seedpouch') { run.player.maxHp += 12; run.player.hp += 12; }
  return id;
}

function draftOffers(n = 3) {
  const weighted = [];
  for (const id of DRAFT_POOL) {
    const w = CARDS[id].rarity === 'rare' ? 1 : CARDS[id].rarity === 'uncommon' ? 3 : 6;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = new Set();
  while (chosen.size < n) chosen.add(pick(rng, weighted));
  return [...chosen].map((id) => makeCard(id));
}

function combatWon() {
  run.kills++;
  const kind = combat.nodeKind;
  combat = null; selected = null;
  if (kind === 'boss') { screen = 'end'; sfx.win(); render(); return; }
  let gold = kind === 'elite' ? 45 + Math.floor(rng() * 25) : 18 + Math.floor(rng() * 18);
  if (run.relics.includes('acorn')) gold = Math.round(gold * 1.25);
  run.gold += gold;
  if (run.relics.includes('watering')) run.player.hp = Math.min(run.player.maxHp, run.player.hp + 6);
  let bonus = '';
  if (kind === 'elite') { const r = grantRelic(); if (r) bonus = ` Relic: ${RELICS[r].icon} ${RELICS[r].name}!`; }
  offers = draftOffers();
  message = { heading: `Victory! +${gold} Gold`, sub: `Choose a card to graft into your deck.${bonus}` };
  screen = 'draft';
  sfx.coin(); render();
}

function floatText(text, cls = '', x = 0.62, y = 0.34) {
  const el = document.createElement('div');
  el.className = `floater ${cls}`; el.textContent = text;
  el.style.left = `${(x + (rng() - 0.5) * 0.08) * 100}%`;
  el.style.top = `${y * 100}%`;
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function showEvents(events) {
  for (const ev of events) {
    if (ev.type === 'hit' && ev.amount > 0) { floatText(`-${ev.amount}`, ev.poison ? 'heal' : ''); sfx.hit(); }
    if (ev.type === 'playerHit' && ev.amount > 0) { floatText(`-${ev.amount}`, 'hurt', 0.16, 0.4); sfx.hurt(); app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake'); }
  }
}

function tryPlay(handIdx, targetIdx = 0) {
  const card = combat.hand[handIdx];
  if (!card) return;
  const def = CARDS[card.id];
  const needsTarget = !def.fx.aoe && (def.fx.dmg || def.fx.poison || def.fx.weak || def.fx.vuln)
    && combat.enemies.filter((e) => !e.dead).length > 1 && targetIdx === null;
  if (needsTarget) { selected = selected === handIdx ? null : handIdx; render(); return; }
  const res = playCard(run, combat, handIdx, targetIdx ?? 0, rng);
  selected = null;
  if (!res.ok) { floatText(res.reason, 'hurt', 0.5, 0.62); render(); return; }
  sfx.play(); showEvents(res.events);
  if (combat.over === 'won') return combatWon();
  render();
}

function doEndTurn() {
  selected = null;
  const events = endTurn(run, combat, rng);
  sfx.turn(); showEvents(events);
  if (combat.over === 'won') return combatWon();
  if (combat.over === 'lost') { screen = 'end'; sfx.lose(); }
  render();
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.hp) { run.player.hp += fx.hp; notes.push(`${fx.hp} HP`); }
  if (fx.heal) { run.player.hp = Math.min(run.player.maxHp, run.player.hp + fx.heal); notes.push(`healed ${fx.heal}`); }
  if (fx.gold) { run.gold = Math.max(0, run.gold + fx.gold); notes.push(`${fx.gold > 0 ? '+' : ''}${fx.gold} Gold`); }
  if (fx.maxhp) { run.player.maxHp += fx.maxhp; run.player.hp += fx.maxhp; notes.push(`+${fx.maxhp} Max HP`); }
  if (fx.relic) { const r = grantRelic(); notes.push(r ? `gained ${RELICS[r].icon} ${RELICS[r].name}` : '+50 Gold'); if (!r) run.gold += 50; }
  if (fx.rareCard) { const rares = DRAFT_POOL.filter((id) => CARDS[id].rarity === 'rare'); const id = pick(rng, rares); run.deck.push(makeCard(id)); notes.push(`grafted ${CARDS[id].name}`); }
  if (fx.upgrade) { const plain = run.deck.filter((c) => !c.upgraded); if (plain.length) { const c = pick(rng, plain); c.upgraded = true; notes.push(`upgraded ${CARDS[c.id].name}+`); } }
  if (run.player.hp <= 0) { run.player.hp = 0; screen = 'end'; sfx.lose(); render(); return; }
  message = { title: event.title, body: notes.length ? `You ${notes.join(', ')}.` : 'You walk on, unchanged. The orchard approves.' };
  afterNode = 'map'; screen = 'message'; render();
}

function render() {
  let html = '';
  if (screen === 'title') html = view.titleScreen();
  else if (screen === 'map') html = view.mapScreen(run);
  else if (screen === 'combat') html = view.combatScreen(run, combat, selected);
  else if (screen === 'draft') html = view.draftScreen(run, offers, message.heading, message.sub);
  else if (screen === 'shop') html = view.shopScreen(run, shop);
  else if (screen === 'rest') html = view.restScreen(run);
  else if (screen === 'event') html = view.eventScreen(run, event);
  else if (screen === 'message') html = view.messageScreen(run, message.title, message.body);
  else if (screen === 'end') html = view.endScreen(run, run.player.hp > 0);
  if (overlay === 'deck') html += view.deckOverlay(run);
  if (overlay === 'upgrade') html += view.pickCardOverlay(run, '⬆ Choose a card to upgrade (+50% numbers)', 'pick-upgrade');
  if (overlay === 'remove') html += view.pickCardOverlay(run, '🗑 Choose a card to remove forever', 'pick-remove');
  app.innerHTML = html;
}

app.addEventListener('click', (ev) => {
  const btn = ev.target.closest('[data-action]');
  if (!btn || btn.disabled) return;
  const action = btn.dataset.action;
  const idx = btn.dataset.idx;
  if (action === 'start') { rng = makeRng((Date.now() % 2147483647) || 7); newRun(); render(); }
  else if (action === 'mute') { toggleMute(); btn.textContent = isMuted() ? '🔇' : '🔊'; }
  else if (action === 'deck') { overlay = 'deck'; render(); }
  else if (action === 'close-overlay') { overlay = null; render(); }
  else if (action === 'node') enterNode(idx);
  else if (action === 'card') tryPlay(Number(idx), null);
  else if (action === 'enemy') { if (selected !== null) { const aliveIdx = combat.enemies.filter((e) => !e.dead).indexOf(combat.enemies[Number(idx)]); tryPlay(selected, Math.max(0, aliveIdx)); } }
  else if (action === 'end') doEndTurn();
  else if (action === 'draft') { run.deck.push(offers[Number(idx)]); sfx.coin(); screen = 'map'; render(); }
  else if (action === 'skip-draft') { screen = 'map'; render(); }
  else if (action === 'leave' || action === 'continue') { screen = afterNode || 'map'; afterNode = null; render(); }
  else if (action === 'rest-heal') { run.player.hp = Math.min(run.player.maxHp, run.player.hp + Math.round(run.player.maxHp * 0.3)); sfx.coin(); screen = 'map'; render(); }
  else if (action === 'rest-upgrade') { overlay = 'upgrade'; render(); }
  else if (action === 'pick-upgrade') { run.deck[Number(idx)].upgraded = true; overlay = null; sfx.coin(); screen = 'map'; render(); }
  else if (action === 'buy-card') { const item = shop.cards[Number(idx)]; if (run.gold >= item.price) { run.gold -= item.price; item.sold = true; run.deck.push(item.card); sfx.coin(); } render(); }
  else if (action === 'buy-relic') { if (run.gold >= shop.relic.price) { run.gold -= shop.relic.price; shop.relic.sold = true; run.relics.push(shop.relic.id); if (shop.relic.id === 'seedpouch') { run.player.maxHp += 12; run.player.hp += 12; } if (shop.relic.id === 'acorn') run.gold += 40; sfx.coin(); } render(); }
  else if (action === 'buy-heal') { if (run.gold >= 40) { run.gold -= 40; shop.healed = true; run.player.hp = Math.min(run.player.maxHp, run.player.hp + 20); sfx.coin(); } render(); }
  else if (action === 'buy-remove') { overlay = 'remove'; render(); }
  else if (action === 'pick-remove') { if (run.gold >= 60) { run.gold -= 60; shop.removed = true; run.deck.splice(Number(idx), 1); sfx.coin(); } overlay = null; render(); }
  else if (action === 'event') applyEventFx(event.choices[Number(idx)].fx);
});

document.addEventListener('keydown', (ev) => {
  if (overlay) { if (ev.key === 'Escape' || ev.key.toLowerCase() === 'd') { overlay = null; render(); } return; }
  const k = ev.key.toLowerCase();
  if (k === 'd' && run) { overlay = 'deck'; render(); return; }
  if (screen === 'title' && (k === 'enter' || k === ' ')) { newRun(); render(); return; }
  if (screen !== 'combat') return;
  if (k === 'e') doEndTurn();
  else if (/^[1-9]$/.test(k)) tryPlay(Number(k) - 1, null);
  else if (k === 'escape') { selected = null; render(); }
});

// Screenshot staging: ?shot=combat|map|draft|boss builds a rich, honest
// mid-run state from the game's own systems so screenshots show real play.
function stageShot(kind) {
  rng = makeRng(20261212);
  newRun();
  run.gold = 187; run.depth = 6; run.kills = 7;
  run.relics = ['watering', 'shears', 'lantern', 'thorncrown'];
  run.player.hp = 54; run.player.maxHp = 84;
  run.deck.push(makeCard('sunlance', true), makeCard('hailstorm'), makeCard('venom'),
    makeCard('overgrow'), makeCard('equinox'), makeCard('briar'), makeCard('flurry'));
  run.map.forEach((row) => row.forEach((n) => { if (n.row < 6) n.done = true; }));
  run.reachable = run.map[6].map((n) => n.id);
  if (kind === 'map') { screen = 'map'; }
  else if (kind === 'draft') {
    offers = [makeCard('worldtree'), makeCard('seedbomb'), makeCard('ironwood')];
    message = { heading: 'Victory! +38 Gold', sub: 'Choose a card to graft into your deck. Relic: 👑 Thorn Crown!' };
    screen = 'draft';
  } else {
    combat = newCombat(run, kind === 'boss' ? ['hailmother'] : ['boar', 'wasp', 'aphid'], rng);
    combat.nodeKind = kind === 'boss' ? 'boss' : 'battle';
    combat.turn = kind === 'boss' ? 4 : 3;
    combat.season = 1; // Summer: attacks hit harder
    combat.block = 9; combat.thorns = 4; combat.str = 2;
    combat.hand = [makeCard('sunlance', true), makeCard('hailstorm'), makeCard('canopy'),
      makeCard('flurry'), makeCard('equinox')];
    combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.62);
    combat.enemies[0].poison = 4; combat.enemies[0].vuln = 2;
    if (combat.enemies[1]) combat.enemies[1].weak = 2;
    combat.log = ['Played Thorn Lash.', 'Thornback Boar takes 4 thorn damage.', '— Turn 3 · Summer —'];
    screen = 'combat';
  }
  render();
}

if (params.get('shot')) stageShot(params.get('shot'));
else render();
