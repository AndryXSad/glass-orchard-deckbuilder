# glass-orchard-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/AndryXSad/glass-orchard-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/AndryXSad/glass-orchard-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**The Glass Orchard** — a complete roguelike deckbuilder in the browser. The Hailmother is freezing the last orchard under glass: climb a branching 12-floor map of battles, elites, shops, rests, events and treasure, draft from 26 cards, collect 8 relics, and ride the turning seasons — Spring strengthens Skills, Summer empowers Attacks, Autumn draws deeper, Winter frosts every enemy — before pruning the boss's crown.

- Turn-based combat with readable enemy intents, Sap (energy), Block, Poison, Weak, Vulnerable, Thorns, Strength and Regen
- A hand, draw/discard piles and a deck viewer; cards upgrade, exhaust and combine into plans
- Keyboard + mouse (1–5 play, E end turn, D deck), synthesized sound, no network, no libraries

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Hand in / verify the dossier locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
