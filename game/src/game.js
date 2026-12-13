// game.js — Emberfin Cove's rules and state machine.
// One day, dawn to dusk: charge a cast, read the nibbles, strike on the
// dive, then fight the fish on a tension needle that punishes both
// mashing and daydreaming. Coins buy gear; the ledger keeps score.

import { makeRng, seedFromUrl, shotFromUrl } from './rng.js';
import { SPECIES, SPOTS, BAITS, GEAR, rollCatch } from './species.js';
import { drawScene, WATER_Y, ROD_TIP } from './scene.js';
import { createHud } from './hud.js';
import { ensureAudio, sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('pond');
const ctx = canvas.getContext('2d');

const g = {
  rng: makeRng(seedFromUrl()),
  time: 0,
  state: 'ready',
  stateTime: 0,
  paused: false,
  shotMode: shotFromUrl(),
  dayLength: 180,
  dayElapsed: 0,
  dayT: 0,
  goal: 350,
  coins: 40,
  earned: 0,
  log: [],
  lastCatch: null,
  spotIndex: 0,
  baitIndex: 0,
  baitStock: { grub: 3, minnow: 1 },
  gear: { rod: 0, line: 0, charm: 0 },
  stats: { casts: 0, snapped: 0, escaped: 0, missed: 0 },
  streak: 0,          // consecutive landed fish; feeds a coin bonus
  biteAge: 0,         // seconds since the ! flashed (perfect-strike window)
  power: 0,
  powerDir: 1,
  castDepth: 0,
  bobber: { visible: false, x: 0, y: 0, dip: 0 },
  flight: null,
  waitTimer: 0,
  nibbleAt: [],
  pendingCatch: null,
  biteTimer: 0,
  fight: null,
  tension: 0,
  holding: false,
  shadows: [],
  particles: [],
  ripples: [],
  rodTipNow: ROD_TIP,
  message: '',
  messageUntil: 0,
};

const spot = () => SPOTS[g.spotIndex];
const bait = () => BAITS[g.baitIndex];
const gearTier = (id) => GEAR.find((x) => x.id === id).tiers[g.gear[id]];

const hud = createHud({
  onSpot(i) { ensureAudio(); setSpot(i); },
  onBait(i) { ensureAudio(); setBait(i); },
  onToggleShop(force) { toggleShop(force); },
  onToggleHelp(force) { toggleHelp(force); },
  onPause() { togglePause(); },
  onBuy(what) { buy(what); },
  onRestart() { restart(); },
});

function setState(state) {
  g.state = state;
  g.stateTime = 0;
  updatePrompt();
}

function say(html, seconds = 2.2) {
  g.message = html;
  g.messageUntil = g.time + seconds;
  updatePrompt();
}

function updatePrompt() {
  if (g.time < g.messageUntil && g.message) {
    hud.setPrompt(g.message);
    return;
  }
  const prompts = {
    ready: `Hold to charge your cast<span class="sub">${spot().name} · ${bait().name} on the hook</span>`,
    charging: '',
    flying: '',
    waiting: `Watch the shadow…<span class="sub">nibbles lie — strike only on the dive</span>`,
    bite: `STRIKE!<span class="sub">space / click — now!</span>`,
    reeling: '',
    caught: '',
    dayend: '',
  };
  hud.setPrompt(prompts[g.state] ?? '');
}

function splash(x, count = 16, power = 1) {
  for (let i = 0; i < count; i++) {
    g.particles.push({
      x: x + g.rng.range(-14, 14), y: WATER_Y + 4,
      vx: g.rng.range(-70, 70) * power, vy: g.rng.range(-190, -60) * power,
      r: g.rng.range(1.6, 4.2), life: 0, maxLife: g.rng.range(0.4, 0.85),
      color: g.rng.chance(0.3) ? '#ffffff' : '#cfeee8',
    });
  }
  g.ripples.push({ x, r: 12, life: 1 });
}

function coinBurst(x, y) {
  for (let i = 0; i < 18; i++) {
    g.particles.push({
      x, y, vx: g.rng.range(-130, 130), vy: g.rng.range(-220, -40),
      r: g.rng.range(2.4, 5), life: 0, maxLife: g.rng.range(0.6, 1.1),
      color: g.rng.chance(0.5) ? '#ffd98a' : '#e8b93c',
    });
  }
}

function setSpot(i) {
  if (g.state !== 'ready') { say('Reel in first — then move spots.'); return; }
  g.spotIndex = i;
  say(`${spot().name}<span class="sub">${spot().blurb}</span>`, 2.6);
  hud.refresh(g);
}

function setBait(i) {
  const b = BAITS[i];
  if (b.price > 0 && g.baitStock[b.id] <= 0) {
    sfx.denied();
    say(`No ${b.name} left<span class="sub">the tackle shop (B) sells more</span>`);
    return;
  }
  g.baitIndex = i;
  say(`${b.icon} ${b.name}<span class="sub">${b.blurb}</span>`, 2.2);
  hud.refresh(g);
}

function toggleShop(force) {
  ensureAudio();
  const open = force !== undefined ? force : !hud.isShopOpen();
  hud.showShop(g, open);
  if (open) hud.showHelp(false);
}

function toggleHelp(force) {
  const open = force !== undefined ? force : !hud.isHelpOpen();
  hud.showHelp(open);
  if (open) hud.showShop(g, false);
}

function togglePause() {
  if (g.state === 'dayend') return;
  g.paused = !g.paused;
}

function buy(what) {
  ensureAudio();
  const [kind, id] = what.split(':');
  if (kind === 'gear') {
    const gear = GEAR.find((x) => x.id === id);
    const next = gear.tiers[g.gear[id] + 1];
    if (!next || g.coins < next.price) { sfx.denied(); return; }
    g.coins -= next.price;
    g.gear[id] += 1;
    sfx.buy();
    say(`${gear.icon} ${next.label} equipped!`, 2);
  } else {
    const b = BAITS.find((x) => x.id === id);
    const cost = b.price * 5;
    if (g.coins < cost) { sfx.denied(); return; }
    g.coins -= cost;
    g.baitStock[id] += 5;
    sfx.buy();
    say(`${b.icon} +5 ${b.name}`, 2);
  }
  hud.refresh(g);
  hud.refreshShop(g);
}

function startCharge() {
  if (g.state !== 'ready' || hud.isShopOpen() || hud.isHelpOpen() || g.paused) return;
  g.power = 0;
  g.powerDir = 1;
  setState('charging');
}

function releaseCast() {
  if (g.state !== 'charging') return;
  const b = bait();
  if (b.price > 0) {
    if (g.baitStock[b.id] <= 0) { setBait(0); }
    else g.baitStock[b.id] -= 1;
  }
  const reach = Math.min(1, g.power * gearTier('rod').cast);
  g.castDepth = reach;
  const targetX = 470 + reach * 640;
  g.flight = {
    t: 0, dur: 0.55 + reach * 0.5,
    fromX: g.rodTipNow.x, fromY: g.rodTipNow.y,
    toX: targetX, toY: WATER_Y + 14 + reach * 46,
  };
  g.bobber.visible = true;
  g.stats.casts += 1;
  sfx.cast();
  setState('flying');
  hud.refresh(g);
}

function landBobber() {
  g.bobber.x = g.flight.toX;
  g.bobber.y = g.flight.toY;
  g.bobber.dip = 0;
  splash(g.bobber.x, 14, 0.8);
  sfx.splash(false);
  const [lo, hi] = spot().wait;
  g.waitTimer = g.rng.range(lo, hi) / bait().biteSpeed;
  g.nibbleAt = [0.35, 0.62, 0.84].filter(() => g.rng.chance(0.75))
    .map((f) => g.waitTimer * f);
  setState('waiting');
}

function startBite() {
  g.pendingCatch = rollCatch(g.rng, {
    spot: spot(), bait: bait(),
    charmLuck: gearTier('charm').luck,
    castDepth: g.castDepth,
    dusk: Math.max(0, (g.dayT - 0.6) / 0.4),
  });
  g.pendingCatch.seed = g.rng.int(1, 999999);
  g.biteTimer = g.pendingCatch.species.rarity === 'legendary' ? 0.7 : 0.95;
  g.biteAge = 0;
  splash(g.bobber.x, 22, 1.1);
  sfx.bite();
  setState('bite');
}

function strike() {
  if (g.state === 'waiting') {
    g.stats.missed += 1;
    splash(g.bobber.x, 10, 0.7);
    sfx.escape();
    g.bobber.visible = false;
    say('Too soon — you scared it off!<span class="sub">wait for the dive and the !</span>');
    setState('ready');
    return;
  }
  if (g.state !== 'bite') return;
  const c = g.pendingCatch;
  // Striking inside the first blink is a perfect strike: the hook sets
  // deep, the fish starts calmer, and the ledger pays a bonus.
  c.perfect = g.biteAge <= 0.3;
  if (c.perfect) c.coins = Math.round(c.coins * 1.25) + 4;
  g.fight = {
    catch: c,
    stamina: 1,       // drains as you gain line; tired fish surge weaker
    distance: 7 + g.castDepth * 13,
    surging: false,
    surgeTimer: g.rng.range(1.1, 2.2),
    telegraph: 0,
    slackTime: 0,
    leap: 0,
    fishPos: { x: g.bobber.x, y: WATER_Y + 26 },
    clickTimer: 0,
  };
  g.tension = c.perfect ? 24 : 38;
  splash(g.bobber.x, 30, 1.3);
  sfx.hook();
  sfx.splash(true);
  say(c.perfect
    ? `⚡ PERFECT STRIKE!<span class="sub">deep hook set · +25% ledger bonus</span>`
    : `Hooked — something ${c.species.fight > 0.9 ? 'heavy' : 'lively'}!<span class="sub">hold to reel · release when it surges</span>`, 2.4);
  setState('reeling');
}

function loseFish(kind) {
  const c = g.fight.catch;
  g.streak = 0;
  g.bobber.visible = false;
  g.fight = null;
  g.tension = 0;
  if (kind === 'snap') {
    g.stats.snapped += 1;
    sfx.snap();
    say(`💥 The line snapped!<span class="sub">the ${c.species.name} keeps your ${bait().name} — ease off in the red</span>`, 3);
  } else {
    g.stats.escaped += 1;
    sfx.escape();
    say(`It shook free…<span class="sub">too much slack lets a ${c.species.name} spit the hook</span>`, 3);
  }
  setState('ready');
  hud.refresh(g);
}

function landFish() {
  const c = g.fight.catch;
  // A landing streak pays a small bonus per fish in the run — losing
  // one resets it, so the third fish in a row is worth protecting.
  g.streak += 1;
  c.streakBonus = g.streak >= 2 ? (g.streak - 1) * 3 : 0;
  c.coins += c.streakBonus;
  g.fight = null;
  g.bobber.visible = false;
  g.tension = 0;
  g.coins += c.coins;
  g.earned += c.coins;
  g.log.push(c);
  g.lastCatch = c;
  splash(392, 34, 1.4);
  coinBurst(620, 250);
  sfx.caught(c.species.rarity === 'rare' || c.species.rarity === 'legendary');
  sfx.coin();
  setState('caught');
  hud.refresh(g);
}

function endDay() {
  setState('dayend');
  g.bobber.visible = false;
  hud.showShop(g, false);
  hud.showHelp(false);
  hud.showDayEnd(g, true);
  if (g.earned >= g.goal) sfx.fanfare();
  hud.refresh(g);
}

function restart() {
  const seed = g.shotMode ? seedFromUrl() : (Date.now() % 2147483647);
  g.rng = makeRng(seed);
  g.dayElapsed = 0; g.dayT = 0;
  g.coins = 40; g.earned = 0;
  g.log = []; g.lastCatch = null;
  g.spotIndex = 0; g.baitIndex = 0;
  g.baitStock = { grub: 3, minnow: 1 };
  g.gear = { rod: 0, line: 0, charm: 0 };
  g.stats = { casts: 0, snapped: 0, escaped: 0, missed: 0 };
  g.fight = null; g.bobber.visible = false; g.tension = 0; g.paused = false;
  hud.showDayEnd(g, false);
  say('🌅 A new day on Emberfin Cove<span class="sub">bank 350 coins before dusk</span>', 3);
  setState('ready');
  hud.refresh(g);
}

// Ambient fish shadows cruising under the surface.
function seedShadows() {
  g.shadows = [];
  for (let i = 0; i < 6; i++) {
    g.shadows.push({
      species: g.rng.pick(SPECIES.slice(0, 8)),
      x: g.rng.range(420, 1180),
      y: WATER_Y + g.rng.range(46, 190),
      len: g.rng.range(56, 118),
      vx: g.rng.range(14, 34) * (g.rng.chance(0.5) ? -1 : 1),
      phase: g.rng.range(0, 6),
    });
  }
}

function updateShadows(dt) {
  for (const sh of g.shadows) {
    // While waiting, one shadow homes in on the bobber.
    if (g.state === 'waiting' && sh === g.shadows[0]) {
      const dx = g.bobber.x - sh.x;
      sh.vx += Math.sign(dx) * dt * 60;
      sh.vx = Math.max(-70, Math.min(70, sh.vx));
      sh.y += ((WATER_Y + 52) - sh.y) * dt * 1.4;
    }
    sh.x += sh.vx * dt;
    sh.y += Math.sin(g.time * 1.7 + sh.phase) * dt * 7;
    if (sh.x < 390) sh.vx = Math.abs(sh.vx);
    if (sh.x > 1230) sh.vx = -Math.abs(sh.vx);
    sh.y = Math.max(WATER_Y + 34, Math.min(688, sh.y));
  }
}

function updateParticles(dt) {
  for (const p of g.particles) {
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
  }
  g.particles = g.particles.filter((p) => p.life < p.maxLife);
  for (const r of g.ripples) { r.r += dt * 66; r.life -= dt * 0.9; }
  g.ripples = g.ripples.filter((r) => r.life > 0);
}

function update(dt) {
  g.time += dt;
  g.stateTime += dt;
  updateShadows(dt);
  updateParticles(dt);
  if (g.message && g.time >= g.messageUntil) { g.message = ''; updatePrompt(); }
  // Screenshot states hold their staged moment: water and particles
  // still move, but the fight, card and clock stay as dressed.
  if (g.shotMode) return;

  const frozen = g.paused || hud.isShopOpen() || hud.isHelpOpen() || g.state === 'dayend';
  if (!frozen && !g.shotMode) {
    g.dayElapsed += dt;
    g.dayT = Math.min(1, g.dayElapsed / g.dayLength);
    if (g.dayElapsed >= g.dayLength && g.state !== 'reeling' && g.state !== 'caught') {
      endDay();
      return;
    }
  }

  switch (g.state) {
    case 'charging': {
      g.power += g.powerDir * dt / 1.05;
      if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
      if (g.power <= 0.04 && g.powerDir < 0) { g.power = 0.04; g.powerDir = 1; }
      break;
    }
    case 'flying': {
      const f = g.flight;
      f.t += dt / f.dur;
      const t = Math.min(1, f.t);
      g.bobber.x = f.fromX + (f.toX - f.fromX) * t;
      g.bobber.y = f.fromY + (f.toY - f.fromY) * t - Math.sin(t * Math.PI) * 150;
      if (f.t >= 1) landBobber();
      break;
    }
    case 'waiting': {
      g.bobber.y = WATER_Y + 14 + g.castDepth * 46 + Math.sin(g.time * 2.6) * 2.6;
      g.bobber.dip = Math.max(0, (g.bobber.dip || 0) - dt * 26);
      g.waitTimer -= dt;
      while (g.nibbleAt.length && g.waitTimer <= g.nibbleAt[0]) {
        g.nibbleAt.shift();
        g.bobber.dip = 9;
        splash(g.bobber.x, 5, 0.45);
        sfx.nibble();
      }
      if (g.waitTimer <= 0) startBite();
      break;
    }
    case 'bite': {
      g.bobber.dip = 20 + Math.sin(g.time * 26) * 4;
      g.biteAge += dt;
      g.biteTimer -= dt;
      if (g.biteTimer <= 0) {
        g.stats.missed += 1;
        g.bobber.visible = false;
        sfx.escape();
        say('It spat the hook…<span class="sub">strike the instant the ! flashes</span>');
        setState('ready');
      }
      break;
    }
    case 'reeling': {
      const f = g.fight;
      const c = f.catch;
      // Surge cycle: calm -> telegraph (splashes) -> surge.
      f.surgeTimer -= dt;
      if (f.surgeTimer <= 0) {
        if (!f.surging && f.telegraph <= 0) {
          f.telegraph = 0.5;
          splash(f.fishPos.x, 18, 1.1);
          sfx.splash(true);
          f.surgeTimer = 0.5;
        } else if (f.telegraph > 0) {
          f.telegraph = 0;
          f.surging = true;
          f.surgeTimer = g.rng.range(0.75, 1.3) * (0.7 + c.species.fight * 0.45);
          if (g.rng.chance(0.55)) f.leap = 0.001;
        } else {
          f.surging = false;
          f.surgeTimer = g.rng.range(1.2, 2.4) / (0.7 + c.species.fight * 0.4);
        }
      }
      if (f.leap > 0) {
        f.leap += dt * 1.7;
        if (f.leap >= 1) { f.leap = 0; splash(f.fishPos.x, 20, 1.15); sfx.splash(true); }
      }
      const strength = gearTier('line').strength;
      // Every metre gained tires the fish: late surges pull softer, so a
      // long fight you survive gets easier to close out.
      f.stamina = Math.max(0.35, f.stamina - dt * 0.045);
      const surgePower = 0.55 + f.stamina * 0.45;
      if (g.holding) {
        const reelRate = 2.5 * gearTier('rod').reel / (0.65 + c.species.fight * 0.55);
        f.distance -= reelRate * dt * (f.surging ? 0.35 : 1);
        g.tension += (f.surging ? 58 * surgePower : 25) * c.species.fight / strength * dt;
        f.clickTimer -= dt;
        if (f.clickTimer <= 0) { sfx.reelClick(); f.clickTimer = 0.09; }
        if (g.tension > 80 && g.rng.chance(dt * 6)) sfx.strain();
      } else {
        g.tension -= 46 * dt;
        f.distance += (f.surging ? 1.5 * surgePower : 0.22) * dt;
      }
      g.tension = Math.max(0, Math.min(112, g.tension));
      if (g.tension < 12) f.slackTime += dt; else f.slackTime = Math.max(0, f.slackTime - dt * 2);
      f.fishPos.x = 386 + Math.max(0, f.distance) * 38;
      f.fishPos.y = WATER_Y + 30 + Math.sin(g.time * 5.2) * 7;
      if (g.rng.chance(dt * (f.surging ? 9 : 2.5))) splash(f.fishPos.x, 7, 0.8);
      if (g.tension >= 100) { loseFish('snap'); break; }
      if (f.slackTime > 1.7) { loseFish('slack'); break; }
      if (f.distance <= 0.4) { landFish(); break; }
      break;
    }
    case 'caught': {
      if (g.stateTime > 3.1) {
        if (g.dayElapsed >= g.dayLength && !g.shotMode) endDay();
        else setState('ready');
      }
      break;
    }
    default:
      break;
  }
  hud.refresh(g);
}

// ---- input -------------------------------------------------------------
function pressDown() {
  ensureAudio();
  if (g.paused || hud.isShopOpen() || hud.isHelpOpen() || g.state === 'dayend') return;
  g.holding = true;
  if (g.state === 'ready') startCharge();
  else if (g.state === 'waiting' || g.state === 'bite') strike();
  else if (g.state === 'caught' && g.stateTime > 0.7) setState('ready');
}

function pressUp() {
  g.holding = false;
  if (g.state === 'charging') releaseCast();
}

canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); pressDown(); });
window.addEventListener('pointerup', pressUp);
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); pressDown(); }
  else if (k === '1' || k === '2' || k === '3') { ensureAudio(); setSpot(Number(k) - 1); }
  else if (k === 'q') setBait(0);
  else if (k === 'w') setBait(1);
  else if (k === 'e') setBait(2);
  else if (k === 'b') toggleShop();
  else if (k === 'h') toggleHelp();
  else if (k === 'p') togglePause();
  else if (k === 'r') restart();
  else if (k === 'escape') { toggleShop(false); toggleHelp(false); }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ') { e.preventDefault(); pressUp(); }
});

// ---- boot ---------------------------------------------------------------
seedShadows();
if (g.shotMode) applyShot(g, hud, { splash, say, setState });
hud.refresh(g);
updatePrompt();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!g.paused) update(dt);
  drawScene(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Small handle for automated verification (headless catch simulation).
window.__emberfin = {
  game: g,
  pressDown, pressUp, restart,
  forceBite() {
    if (g.state === 'ready') {
      g.castDepth = 0.7;
      g.bobber.visible = true;
      g.bobber.x = 900;
      g.bobber.y = WATER_Y + 40;
      setState('waiting');
    }
    if (g.state === 'waiting') startBite();
    return g.state;
  },
};
