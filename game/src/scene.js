// scene.js — paints Emberfin Cove itself: sky through the day, layered
// hills and pines, animated water, the dock, the angler, and the meters.
// It reads game state; it never changes it.

import { drawFish } from './fish-art.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 430;          // surface line
export const DOCK_X = 250;           // angler stands here
export const ROD_TIP = { x: 372, y: 268 };

const lerp = (a, b, t) => a + (b - a) * t;
function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const a = p(c1), b = p(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

// Day palette stops: dawn -> morning -> afternoon -> dusk (t = 0..1).
const SKY = [
  { t: 0.0, top: '#3a4a7d', mid: '#c96f4a', low: '#f7c873', water: '#2b6a72', deep: '#173f4d', sun: '#ffd98a' },
  { t: 0.3, top: '#4a90c4', mid: '#8fc7dd', low: '#e8f2d8', water: '#2e8a8f', deep: '#1a5a66', sun: '#fff3c4' },
  { t: 0.65, top: '#3d7ab5', mid: '#7fb2cf', low: '#f2e3b8', water: '#2a7d84', deep: '#18505e', sun: '#ffe9a8' },
  { t: 1.0, top: '#2c2a55', mid: '#8a4a63', low: '#f08a4b', water: '#274b63', deep: '#12293d', sun: '#ff9d5c' },
];
export function paletteAt(dayT) {
  let i = 0;
  while (i < SKY.length - 2 && dayT > SKY[i + 1].t) i++;
  const a = SKY[i], b = SKY[i + 1];
  const t = Math.min(1, Math.max(0, (dayT - a.t) / (b.t - a.t)));
  const out = {};
  for (const k of ['top', 'mid', 'low', 'water', 'deep', 'sun']) out[k] = mixColor(a[k], b[k], t);
  return out;
}

function hill(ctx, baseY, amp, color, seed, wobble) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - amp * (0.55 + 0.45 * Math.sin(x * 0.004 + seed) * Math.cos(x * 0.0017 + seed * 2 + wobble));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y + 4);
  ctx.lineTo(0, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - s * 0.05, y - s * 0.35, s * 0.1, s * 0.35);
  for (let i = 0; i < 3; i++) {
    const wdt = s * (0.62 - i * 0.15), top = y - s * (0.3 + i * 0.3);
    ctx.beginPath();
    ctx.moveTo(x - wdt / 2, top);
    ctx.lineTo(x, top - s * 0.42);
    ctx.lineTo(x + wdt / 2, top);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSky(ctx, g, pal) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.55, pal.mid);
  grad.addColorStop(1, pal.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // Sun travelling its arc; bigger and warmer near both horizons.
  const sunX = lerp(180, 1100, g.dayT);
  const sunY = 330 - Math.sin(Math.PI * Math.min(1, g.dayT * 1.04)) * 235;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, pal.sun);
  glow.addColorStop(0.25, 'rgba(255,210,130,0.55)');
  glow.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();

  // Drifting clouds + a few distant birds.
  ctx.fillStyle = 'rgba(255,250,240,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 293 + g.time * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 62 + i * 34 + Math.sin(g.time * 0.3 + i) * 4;
    for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.5, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(30,40,60,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 347 + g.time * 22) % (W + 120)) - 60;
    const by = 96 + i * 26 + Math.sin(g.time * 2 + i * 2) * 5;
    const flap = Math.sin(g.time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }

  hill(ctx, 392, 130, 'rgba(70,100,110,0.55)', 1.7, 0);
  hill(ctx, 418, 84, 'rgba(44,84,74,0.8)', 4.2, 0);
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7.3) * 14;
    pine(ctx, x, 436, 46 + (i % 5) * 9, 'rgba(26,58,48,0.92)');
  }
}

function drawWater(ctx, g, pal) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, pal.water);
  grad.addColorStop(1, pal.deep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Sun glitter path.
  const sunX = lerp(180, 1100, g.dayT);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 6.2;
    const spread = 26 + i * 3.4;
    const x = sunX + Math.sin(g.time * 2.2 + i * 1.93) * spread;
    ctx.fillStyle = `rgba(255,214,140,${0.34 - i * 0.006})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + i * 0.9, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Rolling wave strokes.
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = WATER_Y + 16 + row * 31;
    ctx.strokeStyle = `rgba(230,248,245,${0.16 - row * 0.012})`;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.018 + g.time * (1.4 + row * 0.14) + row * 2.2) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Lily pads near the reeds, bobbing.
  for (let i = 0; i < 7; i++) {
    const x = 470 + i * 58 + Math.sin(i * 5.1) * 22;
    const y = 486 + (i % 3) * 34 + Math.sin(g.time * 1.6 + i * 2) * 2.4;
    ctx.fillStyle = i % 2 ? '#3d7d4e' : '#4c9459';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 8.5, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y);
    ctx.closePath(); ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = '#f2a7c3';
      ctx.beginPath(); ctx.ellipse(x + 8, y - 6, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath(); ctx.arc(x + 8, y - 7, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawSpotProps(ctx, g) {
  if (g.spotIndex === 0) {
    // Reed beds left and right.
    ctx.strokeStyle = '#2f6e46';
    ctx.lineWidth = 4;
    for (let i = 0; i < 30; i++) {
      const side = i < 15 ? 356 + i * 9 : 1052 + (i - 15) * 13;
      const sway = Math.sin(g.time * 1.3 + i * 1.4) * 6;
      const top = WATER_Y - 66 - (i % 5) * 13;
      ctx.beginPath();
      ctx.moveTo(side, WATER_Y + 42);
      ctx.quadraticCurveTo(side + sway * 0.4, (top + WATER_Y) / 2, side + sway, top);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = '#7a4d24';
        ctx.beginPath(); ctx.ellipse(side + sway, top + 12, 4.5, 15, sway * 0.02, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (g.spotIndex === 1) {
    // Sunken pier pilings marching into the cove.
    for (let i = 0; i < 5; i++) {
      const x = 560 + i * 128, hgt = 96 - i * 10;
      ctx.fillStyle = '#5d4630';
      ctx.fillRect(x, WATER_Y - hgt, 20, hgt + 60);
      ctx.fillStyle = '#75593c';
      ctx.fillRect(x, WATER_Y - hgt, 20, 9);
      ctx.strokeStyle = 'rgba(240,250,245,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x + 10, WATER_Y + 8, 30 + Math.sin(g.time * 2 + i) * 4, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(93,70,48,0.85)';
    ctx.save();
    ctx.translate(566, WATER_Y - 92);
    ctx.rotate(0.06);
    ctx.fillRect(0, 0, 470, 13);
    ctx.restore();
  } else {
    // Lantern buoys glowing over the deep hole.
    for (let i = 0; i < 4; i++) {
      const x = 600 + i * 150;
      const y = WATER_Y + 26 + Math.sin(g.time * 1.8 + i * 2.2) * 4;
      const glow = ctx.createRadialGradient(x, y - 26, 2, x, y - 26, 62);
      glow.addColorStop(0, 'rgba(255,196,96,0.85)');
      glow.addColorStop(1, 'rgba(255,196,96,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 64, y - 90, 128, 128);
      ctx.fillStyle = '#8a3b2a';
      ctx.beginPath(); ctx.ellipse(x, y, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3d2c14';
      ctx.fillRect(x - 3, y - 40, 6, 34);
      ctx.fillStyle = '#ffcf7d';
      ctx.beginPath(); ctx.ellipse(x, y - 46, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a5a24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y - 46, 11, 14, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawDockAndAngler(ctx, g) {
  // Dock planks + posts.
  ctx.fillStyle = '#6e4f30';
  ctx.fillRect(0, 512, 360, 20);
  ctx.fillStyle = '#86643e';
  for (let x = 6; x < 356; x += 44) ctx.fillRect(x, 512, 38, 7);
  ctx.fillStyle = '#54391f';
  for (const x of [36, 168, 318]) ctx.fillRect(x, 528, 18, 120);
  // Bucket + tackle box.
  ctx.fillStyle = '#b8c4cc';
  ctx.beginPath();
  ctx.moveTo(96, 478); ctx.lineTo(140, 478); ctx.lineTo(134, 512); ctx.lineTo(102, 512);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fa3ad'; ctx.fillRect(94, 472, 48, 8);
  ctx.fillStyle = '#a83f2e'; ctx.fillRect(150, 486, 52, 26);
  ctx.fillStyle = '#7d2c20'; ctx.fillRect(150, 486, 52, 8);

  // Angler: boots, coat, hat; arms and rod bend with the fight.
  const ax = DOCK_X, ay = 512;
  const lean = g.state === 'reeling' ? Math.min(0.16, g.tension / 620) : (g.state === 'charging' ? -g.power * 0.12 : 0.02);
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-lean);
  ctx.fillStyle = '#33475e'; // legs
  ctx.fillRect(-13, -58, 11, 58);
  ctx.fillRect(4, -58, 11, 58);
  ctx.fillStyle = '#22252b'; // boots
  ctx.fillRect(-16, -8, 17, 8);
  ctx.fillRect(2, -8, 17, 8);
  ctx.fillStyle = '#c65f33'; // coat
  ctx.beginPath();
  ctx.moveTo(-19, -58); ctx.lineTo(-15, -128); ctx.quadraticCurveTo(0, -140, 17, -128);
  ctx.lineTo(21, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84c26';
  ctx.fillRect(-19, -76, 40, 7);
  ctx.fillStyle = '#f0c39a'; // head
  ctx.beginPath(); ctx.arc(3, -150, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d4630'; // beard
  ctx.beginPath(); ctx.ellipse(12, -140, 10, 13, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c96a'; // straw hat
  ctx.beginPath(); ctx.ellipse(2, -163, 30, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, -168, 17, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#c65f33';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -118); ctx.quadraticCurveTo(38, -106, 56, -92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -104); ctx.quadraticCurveTo(30, -92, 44, -80); ctx.stroke();
  ctx.fillStyle = '#f0c39a';
  ctx.beginPath(); ctx.arc(57, -92, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod: grip to a tip that bends under load.
  const grip = { x: ax + 56 - lean * 120, y: ay - 92 };
  const bend = g.state === 'reeling' ? g.tension * 0.55 : (g.state === 'charging' ? -g.power * 46 : Math.sin(g.time * 1.4) * 3);
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend };
  g.rodTipNow = tip;
  ctx.strokeStyle = '#4a3421';
  ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 22, grip.y + 16); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2 + 14, (grip.y + tip.y) / 2 - 26 + bend * 0.4, tip.x, tip.y);
  ctx.stroke();
  // Reel drum.
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 13, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a24';
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 13, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, g) {
  const tip = g.rodTipNow || ROD_TIP;
  const b = g.bobber;
  if (!b.visible) {
    // Idle: hook dangles from the tip.
    ctx.strokeStyle = 'rgba(245,245,235,0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 6, tip.y + 34, tip.x + Math.sin(g.time * 2) * 5, tip.y + 58);
    ctx.stroke();
    ctx.fillStyle = '#e2603c';
    ctx.beginPath(); ctx.arc(tip.x + Math.sin(g.time * 2) * 5, tip.y + 62, 5, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const leapLift = g.fight && g.fight.leap > 0 ? Math.sin(Math.min(1, g.fight.leap) * Math.PI) * 74 : 0;
  const target = g.state === 'reeling' && g.fight
    ? { x: g.fight.fishPos.x - 46, y: g.fight.fishPos.y - leapLift }
    : b;
  ctx.strokeStyle = g.state === 'reeling' && g.tension > 78 ? 'rgba(255,120,90,0.95)' : 'rgba(245,245,235,0.9)';
  ctx.lineWidth = g.state === 'reeling' ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = g.state === 'reeling' ? 6 : 42;
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.min(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();

  if (g.state !== 'reeling') {
    // Bobber: red top, white belly, ripple rings.
    const dip = b.dip || 0;
    ctx.strokeStyle = 'rgba(240,250,245,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const r = 14 + ((g.time * 26 + i * 17) % 34);
      ctx.globalAlpha = Math.max(0, 0.55 - r / 80);
      ctx.beginPath(); ctx.ellipse(b.x, WATER_Y + 6, r, r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4f1e6';
    ctx.beginPath(); ctx.ellipse(b.x, b.y + dip, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d63c2e';
    ctx.beginPath(); ctx.ellipse(b.x, b.y - 5 + dip, 9, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(b.x - 1.6, b.y - 24 + dip, 3.2, 13);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(b.x, b.y - 26 + dip, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawShadows(ctx, g) {
  for (const sh of g.shadows) {
    drawFish(ctx, sh.species, sh.x, sh.y, sh.len, {
      silhouette: true, flip: sh.vx < 0, wiggle: Math.sin(g.time * 6 + sh.phase),
    });
  }
}

function drawParticles(ctx, g) {
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const r of g.ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.6;
    ctx.strokeStyle = '#eafaf2';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r.x, WATER_Y + 7, r.r, r.r * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Power meter while charging; tension meter + distance while reeling.
function drawMeters(ctx, g) {
  if (g.state === 'charging') {
    const x = 420, y = 596, w = 440, h = 26;
    ctx.fillStyle = 'rgba(8,20,34,0.82)';
    roundRect(ctx, x - 12, y - 34, w + 24, h + 48, 14); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 17px Trebuchet MS, sans-serif';
    ctx.fillText('CAST POWER — release to throw!', x, y - 12);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#57b06a'); grad.addColorStop(0.65, '#e8c96a'); grad.addColorStop(1, '#e2603c');
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, y, w, h, 8); ctx.fill();
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, w * g.power, h, 8); ctx.fill();
    // Sweet-spot marker for deep water.
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + w * 0.78, y - 4, 3, h + 8);
    ctx.font = '700 13px Trebuchet MS, sans-serif';
    ctx.fillText('deep', x + w * 0.78 - 12, y + h + 18);
  }
  if (g.state === 'reeling' && g.fight) {
    const x = 400, y = 584, w = 480, h = 30;
    ctx.fillStyle = 'rgba(8,20,34,0.85)';
    roundRect(ctx, x - 14, y - 40, w + 28, h + 66, 14); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 17px Trebuchet MS, sans-serif';
    const label = g.fight.surging ? '⚠ IT SURGES — EASE OFF!' : 'LINE TENSION — hold to reel, release to ease';
    ctx.fillText(label, x, y - 16);
    // Zones: slack (blue) / safe (green) / danger (red).
    ctx.fillStyle = '#4a90c4'; roundRect(ctx, x, y, w * 0.18, h, 8); ctx.fill();
    ctx.fillStyle = '#57b06a'; ctx.fillRect(x + w * 0.18, y, w * 0.6, h);
    ctx.fillStyle = '#d63c2e'; roundRect(ctx, x + w * 0.78, y, w * 0.22, h, 8); ctx.fill();
    const nx = x + w * Math.min(1, g.tension / 100);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(nx, y - 7); ctx.lineTo(nx - 9, y - 20); ctx.lineTo(nx + 9, y - 20);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(nx - 2, y - 4, 4, h + 8);
    ctx.font = '700 14px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#d9e4d2';
    ctx.fillText(`slack`, x + 6, y + h + 20);
    const stamina = g.fight.stamina ?? 1;
    const pips = '●'.repeat(Math.max(1, Math.round(stamina * 5))) + '○'.repeat(5 - Math.max(1, Math.round(stamina * 5)));
    ctx.fillText(`fish stamina ${pips}`, x + w / 2 - 74, y + h + 20);
    ctx.fillText(`fish ${Math.max(0, g.fight.distance).toFixed(1)} m out`, x + w - 118, y + h + 20);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// The caught-fish card: big portrait, weight, worth — the counted catch.
function drawCatchCard(ctx, g) {
  const c = g.lastCatch;
  if (!c || g.state !== 'caught') return;
  const pop = Math.min(1, g.stateTime * 3.2);
  const scale = 0.7 + 0.3 * (1 - Math.pow(1 - pop, 3));
  ctx.save();
  ctx.translate(620, 300);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(8,20,34,0.45)';
  roundRect(ctx, -252, -128, 504, 256, 22); ctx.fill();
  const grad = ctx.createLinearGradient(0, -128, 0, 128);
  grad.addColorStop(0, '#fdf3d8'); grad.addColorStop(1, '#f3dfae');
  ctx.fillStyle = grad;
  roundRect(ctx, -260, -136, 504, 256, 22); ctx.fill();
  ctx.strokeStyle = c.species.rarity === 'legendary' ? '#e8b93c' : '#8a5a24';
  ctx.lineWidth = c.species.rarity === 'legendary' ? 6 : 3.5;
  roundRect(ctx, -260, -136, 504, 256, 22); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a4d1d';
  ctx.font = '700 17px Trebuchet MS, sans-serif';
  ctx.fillText(c.trophy ? '★ TROPHY CATCH ★' : `${c.species.rarity.toUpperCase()} CATCH`, -8, -104);
  ctx.fillStyle = '#3d2c14';
  ctx.font = '700 40px Georgia, serif';
  ctx.fillText(c.species.name, -8, -62);
  drawFish(ctx, c.species, -8, 14, 238, { wiggle: Math.sin(g.time * 5) * 0.7, seed: c.seed });
  ctx.font = '700 24px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#3d2c14';
  ctx.fillText(`${c.kg.toFixed(2)} kg · ${c.cm} cm`, -8, 74);
  ctx.fillStyle = '#9c6418';
  ctx.font = '800 30px Trebuchet MS, sans-serif';
  ctx.fillText(`+${c.coins} coins`, -8, 110);
  const bonuses = [
    c.perfect ? '⚡ perfect strike +25%' : '',
    c.streakBonus ? `🔥 streak bonus +${c.streakBonus}` : '',
  ].filter(Boolean).join('   ');
  if (bonuses) {
    ctx.fillStyle = '#a84c26';
    ctx.font = '700 16px Trebuchet MS, sans-serif';
    ctx.fillText(bonuses, -8, -84);
  }
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawBiteMark(ctx, g) {
  if (g.state !== 'bite') return;
  const b = g.bobber;
  const pulse = 1 + Math.sin(g.time * 18) * 0.16;
  ctx.save();
  ctx.translate(b.x, b.y - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#d63c2e';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 40px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 15);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawScene(ctx, g) {
  const pal = paletteAt(g.dayT);
  drawSky(ctx, g, pal);
  drawWater(ctx, g, pal);
  drawShadows(ctx, g);
  drawSpotProps(ctx, g);
  drawDockAndAngler(ctx, g);
  drawLineAndBobber(ctx, g);
  if (g.state === 'reeling' && g.fight) {
    const f = g.fight;
    const leap = f.leap > 0 ? Math.sin(Math.min(1, f.leap) * Math.PI) * 74 : 0;
    drawFish(ctx, f.catch.species, f.fishPos.x, f.fishPos.y - leap,
      64 + Math.cbrt(f.catch.kg) * 34,
      { flip: true, wiggle: Math.sin(g.time * 13) * (f.surging ? 1 : 0.55), seed: f.catch.seed });
  }
  drawParticles(ctx, g);
  // Fireflies rise as the light goes — the cove's dusk lanterns.
  if (g.dayT > 0.62) {
    const fade = Math.min(1, (g.dayT - 0.62) / 0.2);
    for (let i = 0; i < 26; i++) {
      const fx = 380 + ((i * 173) % 840) + Math.sin(g.time * 0.7 + i * 2.4) * 26;
      const fy = 380 + ((i * 97) % 150) + Math.cos(g.time * 0.9 + i * 1.7) * 16;
      const blink = Math.max(0, Math.sin(g.time * 2.2 + i * 2.9));
      ctx.globalAlpha = fade * blink * 0.9;
      ctx.fillStyle = '#ffe98a';
      ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = fade * blink * 0.25;
      ctx.beginPath(); ctx.arc(fx, fy, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawBiteMark(ctx, g);
  drawMeters(ctx, g);
  drawCatchCard(ctx, g);
  if (g.paused) {
    ctx.fillStyle = 'rgba(6,14,24,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff6dd';
    ctx.font = '700 52px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused — the fish wait with you', W / 2, H / 2);
    ctx.textAlign = 'left';
  }
}
