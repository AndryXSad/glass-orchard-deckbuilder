// The Glass Orchard: every card, enemy, relic and season the run can meet.
// A card's fx is a small declarative bundle the combat engine interprets,
// so new cards are data, not new code paths.

export const SEASONS = [
  { id: 'spring', name: 'Spring', icon: '❀', hue: '#7ee2a0', rule: 'Skills gain +4 Block' },
  { id: 'summer', name: 'Summer', icon: '☀', hue: '#ffd166', rule: 'Attacks deal +3 damage' },
  { id: 'autumn', name: 'Autumn', icon: '🍂', hue: '#ff9e64', rule: 'Draw +1 card each turn' },
  { id: 'winter', name: 'Winter', icon: '❄', hue: '#9fd8ff', rule: 'Enemies take 3 Frost; keep half your Block' },
];

export const CARDS = {
  cut:      { name: 'Pruning Cut', cost: 1, type: 'Attack', rarity: 'starter', art: '✂', hue: 145, text: 'Deal 6 damage.', fx: { dmg: 6 } },
  bark:     { name: 'Bark Guard', cost: 1, type: 'Skill', rarity: 'starter', art: '🪵', hue: 95, text: 'Gain 5 Block.', fx: { block: 5 } },
  surge:    { name: 'Sap Surge', cost: 0, type: 'Skill', rarity: 'starter', art: '💧', hue: 160, text: 'Gain 1 Sap. Draw 1 card.', fx: { energy: 1, draw: 1 } },
  thornlash:{ name: 'Thorn Lash', cost: 1, type: 'Attack', rarity: 'starter', art: '🌵', hue: 120, text: 'Deal 4 damage. Gain 3 Thorns.', fx: { dmg: 4, thorns: 3 } },

  graft:    { name: 'Wild Graft', cost: 1, type: 'Attack', rarity: 'common', art: '🌱', hue: 130, text: 'Deal 8 damage.', fx: { dmg: 8 } },
  canopy:   { name: 'Canopy Veil', cost: 1, type: 'Skill', rarity: 'common', art: '🍃', hue: 110, text: 'Gain 8 Block.', fx: { block: 8 } },
  pollen:   { name: 'Pollen Veil', cost: 1, type: 'Skill', rarity: 'common', art: '🌼', hue: 50, text: 'Apply 2 Weak to ALL enemies.', fx: { weak: 2, aoe: true } },
  roots:    { name: 'Root Snare', cost: 1, type: 'Skill', rarity: 'common', art: '🪢', hue: 85, text: 'Apply 2 Vulnerable. Gain 4 Block.', fx: { vuln: 2, block: 4 } },
  venom:    { name: 'Venom Sap', cost: 1, type: 'Skill', rarity: 'common', art: '🧪', hue: 275, text: 'Apply 5 Poison.', fx: { poison: 5 } },
  flurry:   { name: 'Petal Flurry', cost: 1, type: 'Attack', rarity: 'common', art: '🌸', hue: 330, text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 } },
  harvest:  { name: 'Harvest Moon', cost: 1, type: 'Skill', rarity: 'common', art: '🌙', hue: 45, text: 'Gain 12 Gold. Draw 1 card. Exhaust.', fx: { gold: 12, draw: 1, exhaust: true } },
  mend:     { name: 'Photosynthesis', cost: 1, type: 'Skill', rarity: 'common', art: '☀', hue: 60, text: 'Heal 4 HP. Gain 4 Block.', fx: { heal: 4, block: 4 } },
  briar:    { name: 'Briar Wall', cost: 2, type: 'Skill', rarity: 'common', art: '🌿', hue: 100, text: 'Gain 11 Block and 4 Thorns.', fx: { block: 11, thorns: 4 } },

  sunlance: { name: 'Sunlance', cost: 2, type: 'Attack', rarity: 'uncommon', art: '🔱', hue: 40, text: 'Deal 14 damage.', fx: { dmg: 14 } },
  hailstorm:{ name: 'Hailstorm', cost: 2, type: 'Attack', rarity: 'uncommon', art: '🌨', hue: 205, text: 'Deal 7 damage to ALL enemies.', fx: { dmg: 7, aoe: true } },
  deepRoots:{ name: 'Deep Roots', cost: 2, type: 'Power', rarity: 'uncommon', art: '🌳', hue: 90, text: 'Gain 2 Strength.', fx: { str: 2 } },
  glasswing:{ name: 'Glasswing', cost: 0, type: 'Skill', rarity: 'uncommon', art: '🦋', hue: 190, text: 'Draw 2 cards. Exhaust.', fx: { draw: 2, exhaust: true } },
  leechvine:{ name: 'Leechvine', cost: 1, type: 'Attack', rarity: 'uncommon', art: '🩸', hue: 350, text: 'Deal 7 damage. Heal 3 HP.', fx: { dmg: 7, heal: 3 } },
  frostbite:{ name: 'Frostbite Bloom', cost: 1, type: 'Attack', rarity: 'uncommon', art: '❄', hue: 200, text: 'Deal 5 damage. Apply 4 Poison.', fx: { dmg: 5, poison: 4 } },
  overgrow: { name: 'Overgrowth', cost: 2, type: 'Skill', rarity: 'uncommon', art: '🍀', hue: 140, text: 'Gain 6 Block. Draw 2 cards.', fx: { block: 6, draw: 2 } },
  amber:    { name: 'Amber Heart', cost: 2, type: 'Power', rarity: 'uncommon', art: '🟠', hue: 30, text: 'Gain 3 Regen (heal each turn).', fx: { regen: 3 } },

  worldtree:{ name: 'Worldtree Swing', cost: 3, type: 'Attack', rarity: 'rare', art: '🌍', hue: 150, text: 'Deal 24 damage to ALL enemies.', fx: { dmg: 24, aoe: true } },
  equinox:  { name: 'Equinox', cost: 1, type: 'Skill', rarity: 'rare', art: '☯', hue: 265, text: 'Gain 2 Sap. Draw 2 cards. Exhaust.', fx: { energy: 2, draw: 2, exhaust: true } },
  seedbomb: { name: 'Seedbomb', cost: 2, type: 'Attack', rarity: 'rare', art: '💣', hue: 75, text: 'Deal 10 damage. Apply 8 Poison to ALL.', fx: { dmg: 10, poison: 8, aoe: true } },
  ironwood: { name: 'Ironwood Aegis', cost: 2, type: 'Skill', rarity: 'rare', art: '🛡', hue: 170, text: 'Gain 18 Block and 6 Thorns.', fx: { block: 18, thorns: 6 } },
  blossom:  { name: 'Thousand Blossoms', cost: 2, type: 'Attack', rarity: 'rare', art: '🏵', hue: 315, text: 'Deal 2 damage 6 times.', fx: { dmg: 2, hits: 6 } },
  timeprune:{ name: 'Time Pruning', cost: 0, type: 'Skill', rarity: 'rare', art: '⏳', hue: 285, text: 'Apply 3 Weak and 3 Vulnerable to ALL. Exhaust.', fx: { weak: 3, vuln: 3, aoe: true, exhaust: true } },
};

export const STARTER_DECK = ['cut', 'cut', 'cut', 'cut', 'bark', 'bark', 'bark', 'bark', 'surge', 'thornlash'];
export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Enemy intent cycles: atk = damage (x hits), block, buff = +strength,
// debuff = weaken the player, poison = poison the player, heal.
export const ENEMIES = {
  hound:  { name: 'Bramble Hound', hp: 34, hue: 105, kind: 'hound', moves: [{ atk: 7 }, { atk: 5, hits: 2 }, { block: 8 }, { atk: 10 }] },
  aphid:  { name: 'Aphid Swarm', hp: 22, hue: 80, kind: 'swarm', moves: [{ atk: 4, hits: 2 }, { debuff: 1 }, { atk: 6 }] },
  wasp:   { name: 'Frost Wasp', hp: 28, hue: 200, kind: 'wasp', moves: [{ poison: 3 }, { atk: 8 }, { atk: 4, hits: 2 }] },
  golem:  { name: 'Rust Golem', hp: 52, hue: 25, kind: 'golem', moves: [{ block: 12 }, { atk: 12 }, { buff: 2 }, { atk: 9 }] },
  moth:   { name: 'Gloom Moth', hp: 30, hue: 270, kind: 'moth', moves: [{ debuff: 2 }, { atk: 9 }, { heal: 8 }, { atk: 6, hits: 2 }] },
  boar:   { name: 'Thornback Boar', hp: 44, hue: 340, kind: 'boar', moves: [{ atk: 11 }, { atk: 6 }, { buff: 2 }, { atk: 7, hits: 2 }] },
  sprite: { name: 'Hail Sprite', hp: 26, hue: 190, kind: 'sprite', moves: [{ atk: 6 }, { block: 7 }, { atk: 5, hits: 2 }] },
  keeper: { name: 'The Pruned Keeper', hp: 78, hue: 150, kind: 'keeper', elite: true, moves: [{ atk: 13 }, { debuff: 2 }, { atk: 8, hits: 2 }, { heal: 10 }, { buff: 2 }] },
  widow:  { name: 'Widow of Vines', hp: 68, hue: 300, kind: 'widow', elite: true, moves: [{ poison: 5 }, { atk: 12 }, { atk: 6, hits: 3 }, { block: 14 }] },
  hailmother: { name: 'HAILMOTHER', hp: 150, hue: 205, kind: 'boss', boss: true,
    moves: [{ atk: 14 }, { atk: 7, hits: 3 }, { debuff: 2 }, { block: 20 }, { atk: 18 }, { buff: 3 }, { poison: 6 }] },
};

export const ENCOUNTERS = [
  ['hound'], ['aphid', 'aphid'], ['wasp'], ['hound', 'sprite'], ['moth'],
  ['boar'], ['wasp', 'aphid'], ['golem'], ['sprite', 'sprite'], ['hound', 'moth'],
  ['boar', 'aphid'], ['golem', 'sprite'],
];
export const ELITES = [['keeper'], ['widow'], ['golem', 'wasp']];

export const RELICS = {
  watering: { name: 'Brass Watering Can', icon: '🫖', text: 'Heal 6 HP after every battle.' },
  shears:   { name: 'Moonsteel Shears', icon: '✂', text: 'Your first Attack each combat deals +6.' },
  acorn:    { name: 'Golden Acorn', icon: '🌰', text: 'Gain 40 Gold now, +25% gold from battles.' },
  lantern:  { name: 'Firefly Jar', icon: '🫙', text: 'Draw +1 card on the first turn of combat.' },
  barkplate:{ name: 'Barkplate Charm', icon: '🪵', text: 'Start every combat with 8 Block.' },
  seedpouch:{ name: 'Seed Pouch', icon: '👝', text: 'Max HP +12 and heal 12.' },
  sundial:  { name: 'Glass Sundial', icon: '⏱', text: '+1 Sap on the first turn of combat.' },
  thorncrown:{ name: 'Thorn Crown', icon: '👑', text: 'Start every combat with 4 Thorns.' },
};

export const EVENTS = [
  { title: 'The Singing Well', art: '🕳', body: 'A well hums a tune your grandmother planted. Something glints below.',
    choices: [
      { label: 'Reach in (−6 HP, gain a relic)', fx: { hp: -6, relic: true } },
      { label: 'Drink deep (heal 14 HP)', fx: { heal: 14 } },
      { label: 'Walk on (+30 Gold)', fx: { gold: 30 } },
    ] },
  { title: 'A Merchant of Seasons', art: '🧺', body: '“I buy winters,” she says, “and sell springs, slightly used.”',
    choices: [
      { label: 'Sell a winter (−40 Gold, upgrade a random card)', fx: { gold: -40, upgrade: true } },
      { label: 'Buy a spring (heal 18 HP, −25 Gold)', fx: { gold: -25, heal: 18 } },
      { label: 'Politely decline', fx: {} },
    ] },
  { title: 'The Fallen Greenhouse', art: '🏚', body: 'Cracked panes, brave seedlings. One pane still holds the storm out.',
    choices: [
      { label: 'Salvage glass (gain a rare card, −5 HP)', fx: { hp: -5, rareCard: true } },
      { label: 'Tend the seedlings (+8 Max HP)', fx: { maxhp: 8 } },
      { label: 'Take the tools (+45 Gold)', fx: { gold: 45 } },
    ] },
];
