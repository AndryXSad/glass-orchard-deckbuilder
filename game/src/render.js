// All screens as HTML strings: title, map, combat, draft, shop, rest,
// event and the end of a run. main.js owns state and wires the buttons.
import { CARDS, RELICS, SEASONS } from './data.js';
import { NODE_META, cardCost, cardText, intentLabel } from './engine.js';
import { creatureSVG, gardenerSVG } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHTML(card, opts = {}) {
  const d = CARDS[card.id];
  const cost = cardCost(card);
  const playable = opts.energy === undefined || cost <= opts.energy;
  return `<button class="card rarity-${d.rarity} ${playable ? '' : 'unplayable'} ${opts.selected ? 'selected' : ''}"
    style="--hue:${d.hue}" data-action="${opts.action || 'card'}" data-idx="${opts.idx ?? ''}" ${opts.disabled ? 'disabled' : ''}
    title="${esc(d.name)} — ${esc(cardText(card))}">
    <span class="card-cost">${cost}</span>
    <span class="card-name">${esc(d.name)}${card.upgraded ? '+' : ''}</span>
    <span class="card-art">${d.art}</span>
    <span class="card-type">${d.type} · ${d.rarity}</span>
    <span class="card-text">${esc(cardText(card))}</span>
    ${opts.price !== undefined ? `<span class="card-price">🪙 ${opts.price}</span>` : ''}
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function statusPills(e) {
  const pills = [];
  if (e.block) pills.push(`<span class="pill block">🛡 ${e.block}</span>`);
  if (e.poison) pills.push(`<span class="pill poison">☠ ${e.poison}</span>`);
  if (e.weak) pills.push(`<span class="pill weak">⬇ Weak ${e.weak}</span>`);
  if (e.vuln) pills.push(`<span class="pill vuln">◎ Vuln ${e.vuln}</span>`);
  if (e.str) pills.push(`<span class="pill str">⬆ Str ${e.str}</span>`);
  return pills.join('');
}

export function topBar(run, extra = '') {
  const p = run.player;
  const relics = run.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  return `<header class="topbar">
    <div class="brand">🌿 The Glass Orchard</div>
    <div class="stat hp">❤ ${p.hp}/${p.maxHp}<span class="hpbar"><i style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%"></i></span></div>
    <div class="stat gold">🪙 ${run.gold}</div>
    <div class="stat">🃏 Deck ${run.deck.length}</div>
    <div class="stat">🏔 Floor ${run.depth + 1}/12</div>
    <div class="relics">${relics}</div>
    ${extra}
    <button class="ghost" data-action="deck">Deck (D)</button>
    <button class="ghost" data-action="mute" title="Sound on/off">🔊</button>
  </header>`;
}

export function titleScreen() {
  return `<main class="screen title-screen">
    <div class="title-glass">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1>The Glass<br>Orchard</h1>
      <p class="tagline">The Hailmother is freezing the last orchard under glass.
      Climb 12 floors of branching rooms, draft a deck of grafts and storms,
      ride the turning seasons — and prune her crown.</p>
      <div class="title-features">
        <span>🃏 26 cards to draft</span><span>❀ Seasons turn every turn</span>
        <span>🗺 Branching map</span><span>👑 One frozen boss</span>
      </div>
      <button class="big-btn" data-action="start">▶ &nbsp;Begin the climb</button>
      <p class="howto">Mouse: click a card, then click an enemy. Keys: <b>1–5</b> play card · <b>E</b> end turn · <b>D</b> deck · <b>M</b> map</p>
    </div>
  </main>`;
}

export function mapScreen(run) {
  const rows = [...run.map].reverse();
  const reachable = new Set(run.reachable);
  const rowHTML = rows.map((row) => {
    const nodes = row.map((n) => {
      const meta = NODE_META[n.kind];
      const state = n.done ? 'done' : reachable.has(n.id) ? 'open' : 'locked';
      return `<button class="node kind-${n.kind} ${state}" data-action="node" data-idx="${n.id}"
        ${state !== 'open' ? 'disabled' : ''} title="${meta.label}">
        <span class="node-icon">${n.done ? '✓' : meta.icon}</span>
        <span class="node-label">${meta.label}</span></button>`;
    }).join('');
    return `<div class="map-row">${nodes}</div>`;
  }).join('<div class="map-link">⋮</div>');
  return `${topBar(run)}<main class="screen map-screen">
    <h2>Choose your path <span class="sub">— every road ends at the Hailmother 👑</span></h2>
    <div class="map">${rowHTML}</div>
    <p class="hint">⚔ battle &nbsp; 💀 elite (relic!) &nbsp; 🔥 rest &nbsp; 🛒 shop &nbsp; ❓ event &nbsp; 🎁 treasure</p>
  </main>`;
}

export function combatScreen(run, c, selected) {
  const p = run.player;
  const season = SEASONS[c.season];
  const seasonWheel = SEASONS.map((s, i) =>
    `<span class="season ${i === c.season ? 'now' : ''}" style="--sc:${s.hue}" title="${s.name}: ${s.rule}">${s.icon}</span>`).join('');
  const enemies = c.enemies.map((e, i) => {
    if (e.dead) return `<div class="enemy dead"><div class="tomb">🥀</div><div class="enemy-name">${esc(e.name)}</div></div>`;
    const intent = intentLabel(e);
    return `<button class="enemy ${e.boss ? 'boss' : ''} ${selected !== null ? 'targetable' : ''}" data-action="enemy" data-idx="${i}">
      <span class="intent intent-${intent.kind}" title="Next move">${intent.icon} ${intent.text}</span>
      ${creatureSVG(e)}
      <span class="enemy-name">${esc(e.name)}${e.elite ? ' 💀' : ''}</span>
      <span class="enemy-hp"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i><b>${e.hp}/${e.maxHp}</b></span>
      <span class="pills">${statusPills(e)}</span>
    </button>`;
  }).join('');
  const hand = c.hand.map((card, i) =>
    cardHTML(card, { idx: i, energy: c.energy, selected: selected === i, key: i + 1 })).join('');
  const log = c.log.slice(-4).map((l) => `<div>${esc(l)}</div>`).join('');
  return `${topBar(run)}<main class="screen combat-screen">
    <section class="battlefield">
      <div class="hero-side">
        <div class="hero-art">${gardenerSVG()}</div>
        <div class="enemy-name">You, the Gardener</div>
        <div class="enemy-hp hero-hp"><i style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%"></i><b>${p.hp}/${p.maxHp}</b></div>
        <div class="pills">${statusPills({ block: c.block, poison: c.poison, weak: c.weak, str: c.str })}
          ${c.thorns ? `<span class="pill thorns">🌵 Thorns ${c.thorns}</span>` : ''}
          ${c.regen ? `<span class="pill regen">✚ Regen ${c.regen}</span>` : ''}</div>
        <div class="season-box">
          <div class="season-wheel">${seasonWheel}</div>
          <div class="season-name" style="color:${season.hue}">${season.icon} ${season.name}</div>
          <div class="season-rule">${season.rule}</div>
        </div>
      </div>
      <div class="enemies">${enemies}</div>
      <div class="combat-log">${log}</div>
    </section>
    <section class="hand-zone">
      <div class="pile draw-pile" title="Draw pile">🃏<b>${c.drawPile.length}</b><small>draw</small></div>
      <div class="energy" title="Sap — energy for cards"><span class="energy-orb">${c.energy}</span><small>Sap / ${c.maxEnergy}</small></div>
      <div class="hand">${hand || '<div class="empty-hand">No cards — end your turn (E)</div>'}</div>
      <div class="turn-box">
        <div class="turn-label">Turn ${c.turn}</div>
        <button class="end-turn" data-action="end">End Turn ⏭<small>E</small></button>
        <div class="pile discard-pile" title="Discard pile">♻<b>${c.discard.length}</b><small>discard</small></div>
      </div>
    </section>
    ${selected !== null ? '<div class="target-hint">Choose a target enemy — or press the card again to cancel</div>' : ''}
  </main>`;
}

export function draftScreen(run, offers, heading, sub) {
  return `${topBar(run)}<main class="screen choice-screen">
    <h2>${esc(heading)}</h2><p class="sub">${esc(sub)}</p>
    <div class="offer-row">${offers.map((card, i) => cardHTML(card, { idx: i, action: 'draft' })).join('')}</div>
    <button class="ghost big" data-action="skip-draft">Skip — keep the deck lean</button>
  </main>`;
}

export function shopScreen(run, shop) {
  const cards = shop.cards.map((item, i) => item.sold
    ? '<div class="card sold">SOLD</div>'
    : cardHTML(item.card, { idx: i, action: 'buy-card', price: item.price, disabled: run.gold < item.price })).join('');
  const relic = shop.relic && !shop.relic.sold
    ? `<button class="relic-offer" data-action="buy-relic" ${run.gold < shop.relic.price ? 'disabled' : ''}>
        <span class="relic-icon">${RELICS[shop.relic.id].icon}</span>
        <b>${esc(RELICS[shop.relic.id].name)}</b><small>${esc(RELICS[shop.relic.id].text)}</small>
        <span class="card-price">🪙 ${shop.relic.price}</span></button>`
    : '<div class="card sold">SOLD</div>';
  return `${topBar(run)}<main class="screen choice-screen">
    <h2>🛒 The Potting Shed</h2><p class="sub">“Mind the glass. Everything's priced to move.”</p>
    <div class="offer-row">${cards}${relic}</div>
    <div class="choice-row">
      <button class="big-btn small" data-action="buy-heal" ${run.gold < 40 || shop.healed ? 'disabled' : ''}>✚ Heal 20 HP — 🪙 40</button>
      <button class="big-btn small" data-action="buy-remove" ${run.gold < 60 || shop.removed ? 'disabled' : ''}>🗑 Remove a card — 🪙 60</button>
      <button class="ghost big" data-action="leave">Leave shop →</button>
    </div>
  </main>`;
}

export function restScreen(run) {
  return `${topBar(run)}<main class="screen choice-screen">
    <h2>🔥 A Warm Clearing</h2><p class="sub">Sunlight through cracked glass. The storm waits, politely.</p>
    <div class="choice-row">
      <button class="big-btn" data-action="rest-heal">✚ Rest — heal ${Math.round(run.player.maxHp * 0.3)} HP</button>
      <button class="big-btn" data-action="rest-upgrade">⬆ Graft — upgrade a card</button>
    </div>
  </main>`;
}

export function eventScreen(run, ev) {
  return `${topBar(run)}<main class="screen choice-screen">
    <div class="event-art">${ev.art}</div>
    <h2>${esc(ev.title)}</h2><p class="sub event-body">${esc(ev.body)}</p>
    <div class="choice-col">
      ${ev.choices.map((ch, i) => `<button class="big-btn small wide" data-action="event" data-idx="${i}">${esc(ch.label)}</button>`).join('')}
    </div>
  </main>`;
}

export function messageScreen(run, title, body, btn = 'Continue →') {
  return `${topBar(run)}<main class="screen choice-screen">
    <h2>${esc(title)}</h2><p class="sub event-body">${esc(body)}</p>
    <button class="big-btn" data-action="continue">${esc(btn)}</button>
  </main>`;
}

export function endScreen(run, won) {
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return `<main class="screen title-screen">
    <div class="title-glass">
      <div class="title-kicker">${won ? 'THE ORCHARD THAWS' : 'THE FROST TAKES ANOTHER'}</div>
      <h1>${won ? '☀ Spring<br>Returns' : '❄ Frozen<br>Mid-Bloom'}</h1>
      <p class="tagline">${won
        ? 'The Hailmother shatters into a thousand kind rains. Every graft you drafted sings at once.'
        : `You fell on floor ${run.depth + 1} of 12. The orchard keeps your seeds for the next gardener.`}</p>
      <div class="title-features">
        <span>🏔 Floors ${run.depth + 1}/12</span><span>🃏 Deck ${run.deck.length} cards</span>
        <span>🪙 ${run.gold} gold</span><span>⏱ ${mins} min</span><span>⚔ ${run.kills} battles won</span>
      </div>
      <button class="big-btn" data-action="start">↻ &nbsp;New run</button>
    </div>
  </main>`;
}

export function deckOverlay(run, title = 'Your Deck') {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay" data-action="close-overlay"><div class="overlay-box">
    <h2>${esc(title)} <span class="sub">(${run.deck.length} cards — click anywhere to close)</span></h2>
    <div class="deck-grid">${sorted.map((card) => cardHTML(card, { disabled: true })).join('')}</div>
  </div></div>`;
}

export function pickCardOverlay(run, title, action) {
  return `<div class="overlay"><div class="overlay-box">
    <h2>${esc(title)}</h2>
    <div class="deck-grid">${run.deck.map((card, i) => cardHTML(card, { idx: i, action })).join('')}</div>
    <button class="ghost big" data-action="close-overlay">Cancel</button>
  </div></div>`;
}
