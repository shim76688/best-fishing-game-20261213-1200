// shots.js — deterministic screenshot states (?shot=cover|reel|log|shop).
// Each one dresses the real game into a photogenic moment using the same
// state the player reaches by playing: a counted catch, a fight on the
// tension needle, a full ledger, and the tackle shop.

import { SPECIES } from './species.js';
import { WATER_Y } from './scene.js';

const byId = (id) => SPECIES.find((s) => s.id === id);

function caught(id, kg, coins, cm, trophy = false) {
  return { species: byId(id), kg, coins, cm, trophy, seed: 4242 + coins };
}

function dressLedger(g, rows, coins, earned) {
  g.log = rows;
  g.coins = coins;
  g.earned = earned;
  g.stats.casts = rows.length + 3;
}

export function applyShot(g, hud, { splash, setState }) {
  const mode = g.shotMode;
  g.dayLength = 180;

  if (mode === 'cover') {
    // Golden hour, the legendary king koi just landed, ledger filling up.
    g.dayT = 0.86;
    g.dayElapsed = 155;
    g.spotIndex = 2;
    g.baitIndex = 1;
    g.baitStock = { grub: 4, minnow: 2 };
    g.gear = { rod: 1, line: 1, charm: 1 };
    dressLedger(g, [
      caught('carp', 2.41, 16, 52),
      caught('trout', 1.86, 31, 55),
      caught('catfish', 5.92, 74, 78),
      caught('koi', 2.97, 96, 61),
      caught('kingkoi', 7.34, 412, 88, true),
    ], 512, 629);
    g.lastCatch = g.log[g.log.length - 1];
    splash(392, 30, 1.3);
    setState('caught');
    g.stateTime = 0.55;
  } else if (mode === 'reel') {
    // Mid-fight: an aurora salmon surging, needle in the danger zone.
    g.dayT = 0.42;
    g.dayElapsed = 76;
    g.spotIndex = 1;
    g.baitIndex = 2;
    g.baitStock = { grub: 2, minnow: 3 };
    g.gear = { rod: 1, line: 0, charm: 0 };
    dressLedger(g, [
      caught('perch', 0.62, 8, 31),
      caught('pike', 3.18, 44, 82),
      caught('trout', 2.05, 34, 57),
    ], 96, 86);
    const c = caught('salmon', 5.41, 118, 84);
    g.fight = {
      catch: c,
      stamina: 0.78,
      distance: 8.4,
      surging: true,
      surgeTimer: 99,
      telegraph: 0,
      slackTime: 0,
      leap: 0.42,
      fishPos: { x: 386 + 8.4 * 38, y: WATER_Y + 30 },
      clickTimer: 0,
    };
    g.tension = 74;
    g.bobber.visible = true;
    g.bobber.x = g.fight.fishPos.x;
    g.bobber.y = WATER_Y + 30;
    splash(g.fight.fishPos.x, 26, 1.25);
    setState('reeling');
  } else if (mode === 'log') {
    // Morning, a fat ledger and an ember koi on the card.
    g.dayT = 0.24;
    g.dayElapsed = 43;
    g.spotIndex = 0;
    g.baitIndex = 1;
    g.baitStock = { grub: 5, minnow: 1 };
    g.gear = { rod: 0, line: 1, charm: 1 };
    dressLedger(g, [
      caught('roach', 0.44, 6, 29),
      caught('perch', 0.71, 9, 33),
      caught('dace', 0.38, 9, 30),
      caught('carp', 2.88, 19, 56),
      caught('eel', 1.42, 34, 74),
      caught('trout', 2.2, 38, 58, true),
      caught('koi', 3.11, 101, 63),
    ], 238, 216);
    g.lastCatch = g.log[g.log.length - 1];
    splash(392, 26, 1.2);
    setState('caught');
    g.stateTime = 0.55;
  } else if (mode === 'shop') {
    // The tackle shop over a dusk cove, purse heavy enough to upgrade.
    g.dayT = 0.7;
    g.dayElapsed = 126;
    g.spotIndex = 2;
    g.baitIndex = 2;
    g.baitStock = { grub: 2, minnow: 4 };
    g.gear = { rod: 1, line: 1, charm: 0 };
    dressLedger(g, [
      caught('carp', 1.97, 14, 49),
      caught('pike', 4.02, 52, 90),
      caught('catfish', 6.35, 81, 82),
      caught('salmon', 4.77, 104, 80),
    ], 287, 251);
    setState('ready');
    hud.showShop(g, true);
  } else {
    setState('ready');
  }
}
