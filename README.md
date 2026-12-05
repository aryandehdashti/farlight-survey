# Farlight Survey

[![make.fun space exploration bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Farlight Survey rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/aryandehdashti/farlight-survey/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Farlight Survey reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/aryandehdashti/farlight-survey/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Farlight Survey is an original offline browser game about charting the unmapped Farlight cluster for the Cartographers' Guild. Fly an asymmetric survey skiff with Newtonian drift, choose routes under fuel and contract-deadline pressure, scan distinctive planets, and fill the ship's logbook with discoveries.

## Play locally

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step and no network assets are used by the game.

## Entry hand-in

```sh
mkdir out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The hand-in program copies `game/` and `screenshots/`, then writes `dossier.json` with the make.fun dossier library in `vendor/`.

Bounty page: https://make.fun/bounty/best-space-exploration-game-20261204-1200
