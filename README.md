# Emberfin Cove — a one-day fishing ledger

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/shim76688/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/shim76688/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

You have one day on the dock at Emberfin Cove — dawn to dusk, three
minutes of light — to bank **350 coins** of fish in the day ledger.
The cove is painted entirely in canvas code: a sun that travels,
glitter on the water, reed beds, a sunken pier, lantern buoys over the
deep hole, and fireflies when the light goes.

## How it plays

- **Cast** — hold `Space` or the mouse to charge power (the needle
  swings, so timing matters), release to throw. Farther casts reach
  deeper water where rarer fish hold.
- **Read the bite** — a shadow circles your bobber and nibbles lie to
  you. Strike only when the bobber dives and **!** flashes; striking
  inside the first blink is a *perfect strike* worth +25%.
- **Fight on the needle** — hold to reel, release to ease. Keep line
  tension in the green: red snaps the line, long slack lets the fish
  spit the hook. Surges are telegraphed with splashes — let go, let it
  run, then win the line back. Every metre gained tires the fish.
- **Choose your water** — three spots (Reed Shallows, Sunken Pier,
  Lantern Deep), three baits (Garden Worm, Glow Grub, Silver Minnow),
  and a tackle shop (`B`) selling rods, line and a luck charm. Dusk
  itself changes the table: the Sunken King Koi only truly wakes in
  the golden hour.
- **Twelve species**, from Pebble Perch to the legendary king koi,
  each drawn from its own catalogue entry, weighed, measured and
  entered in the ledger with its coin worth. Landing streaks pay a
  bonus; losing a fish resets them.

Keyboard and mouse both play. `1–3` switch spots, `Q/W/E` switch bait,
`B` shop, `H` help, `P` pause, `R` a new day. All sound is synthesised
with WebAudio — no files, no network.

## Run it

Play in a desktop browser:

```sh
node serve.ts          # then open http://localhost:8080
```

Any static file server pointed at `game/` works just as well;
`game/index.html` needs nothing outside its own folder. Screenshot
states are built in, e.g. `?shot=reel&seed=7` (also `cover`, `log`,
`shop`).

Hand the entry in (copies `game/` and `screenshots/` out and writes
`dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page chrome: top bar, day
  ledger, spot/bait bars, shop/help/day-end sheets.
- `game/src/game.js` — rules and the state machine (cast → wait →
  bite → fight → ledger).
- `game/src/scene.js` — paints the cove: sky, water, dock, angler,
  meters, catch card.
- `game/src/fish-art.js` — one painter, twelve recognisable fish.
- `game/src/species.js` — the catalogue: species, spots, baits, gear,
  and the catch roller that bends odds by depth, bait and dusk.
- `game/src/hud.js` — DOM ledger, shop and summaries.
- `game/src/audio.js` — synthesised splashes, strikes and coin chimes.
- `game/src/shots.js` — deterministic screenshot states.
- `game/src/rng.js` — seeded randomness so a day can be replayed.
- `main.ts` — the hand-in; `serve.ts` — a tiny local static server.
- `vendor/makefun-game.ts` — the competition kit's dossier library,
  unchanged.

MIT licensed; see `LICENSE`.
