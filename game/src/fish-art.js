// fish-art.js — paints each species from its catalogue entry: body curve,
// tail, fins, pattern and eye. One painter, twelve recognisable fish.

function bodyPath(ctx, len, hgt, snout) {
  const nose = len * (0.5 + snout * 0.06);
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.bezierCurveTo(-len * 0.28, -hgt * 0.62, len * 0.18, -hgt * 0.58, nose, -hgt * 0.08);
  ctx.quadraticCurveTo(nose + len * 0.03, 0, nose, hgt * 0.1);
  ctx.bezierCurveTo(len * 0.15, hgt * 0.6, -len * 0.3, hgt * 0.6, -len / 2, 0);
  ctx.closePath();
}

function tailPath(ctx, len, hgt, tail) {
  const x = -len / 2;
  const spread = hgt * (0.4 + tail * 0.24);
  ctx.beginPath();
  ctx.moveTo(x + 2, 0);
  ctx.quadraticCurveTo(x - len * 0.16 * tail, -spread, x - len * 0.2 * tail, -spread * 1.05);
  ctx.quadraticCurveTo(x - len * 0.1 * tail, 0, x - len * 0.2 * tail, spread * 1.05);
  ctx.quadraticCurveTo(x - len * 0.16 * tail, spread, x + 2, 0);
  ctx.closePath();
}

function paintPattern(ctx, s, len, hgt, seed) {
  ctx.save();
  bodyPath(ctx, len, hgt, s.snout);
  ctx.clip();
  if (s.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(30,60,25,0.45)';
    for (let i = 0; i < 5; i++) {
      const x = -len * 0.32 + i * len * 0.15;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.035, hgt * 0.62, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.pattern === 'spots') {
    const warm = s.id === 'koi' || s.id === 'trout';
    ctx.fillStyle = warm ? 'rgba(226,96,60,0.85)' : 'rgba(20,40,35,0.5)';
    let n = seed;
    const rand = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
    for (let i = 0; i < 16; i++) {
      const x = (rand() - 0.5) * len * 0.85;
      const y = (rand() - 0.5) * hgt * 0.85;
      ctx.beginPath();
      ctx.ellipse(x, y, len * (0.03 + rand() * 0.05), hgt * (0.12 + rand() * 0.16), rand(), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (s.pattern === 'scales') {
    ctx.strokeStyle = 'rgba(60,40,15,0.35)';
    ctx.lineWidth = Math.max(1, hgt * 0.03);
    const r = hgt * 0.24;
    for (let row = -2; row <= 2; row++) {
      for (let col = 0; col < 9; col++) {
        const x = -len * 0.42 + col * len * 0.1 + (row % 2 ? r * 0.5 : 0);
        ctx.beginPath();
        ctx.arc(x, row * r * 0.9, r, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    }
  } else if (s.pattern === 'glow') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.6);
    g.addColorStop(0, 'rgba(255,240,170,0.9)');
    g.addColorStop(1, 'rgba(255,180,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-len / 2, -hgt, len, hgt * 2);
    ctx.fillStyle = 'rgba(255,255,220,0.95)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.35 + i * len * 0.12, Math.sin(i * 2.1) * hgt * 0.22, hgt * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Draw a fish centred at (x, y), head toward +x, `len` pixels nose-to-tail-base.
// opts: { flip, wiggle (tail sway -1..1), silhouette, seed, alpha }
export function drawFish(ctx, s, x, y, len, opts = {}) {
  const hgt = len / s.long;
  ctx.save();
  ctx.translate(x, y);
  if (opts.flip) ctx.scale(-1, 1);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  ctx.rotate((opts.wiggle || 0) * 0.08);

  if (opts.silhouette) {
    ctx.fillStyle = 'rgba(8,26,34,0.55)';
    tailPath(ctx, len, hgt, s.tail); ctx.fill();
    bodyPath(ctx, len, hgt, s.snout); ctx.fill();
    ctx.restore();
    return;
  }

  // Tail + dorsal fin behind the body.
  ctx.fillStyle = s.fin;
  ctx.save();
  ctx.translate(-len / 2, 0);
  ctx.rotate((opts.wiggle || 0) * 0.35);
  ctx.translate(len / 2, 0);
  tailPath(ctx, len, hgt, s.tail); ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.22, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.42);
  ctx.fill();

  // Body with a belly gradient.
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, s.body);
  grad.addColorStop(0.62, s.body);
  grad.addColorStop(1, s.belly);
  bodyPath(ctx, len, hgt, s.snout);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,25,0.35)';
  ctx.lineWidth = Math.max(1, len * 0.008);
  ctx.stroke();

  paintPattern(ctx, s, len, hgt, opts.seed || 12345);

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, hgt * 0.22, len * 0.09, hgt * 0.16, 0.7 + (opts.wiggle || 0) * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,25,0.45)';
  ctx.lineWidth = Math.max(1.2, len * 0.01);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.42, -1.1, 1.1);
  ctx.stroke();
  const eyeX = len * (0.38 + s.snout * 0.05), eyeY = -hgt * 0.14, eyeR = Math.max(2, hgt * 0.065);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.25, eyeY, eyeR * 0.55, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,25,0.6)';
  ctx.beginPath();
  ctx.arc(len * (0.47 + s.snout * 0.05), hgt * 0.08, hgt * 0.13, 0.4, 2.2);
  ctx.stroke();

  if (s.whiskers) {
    ctx.strokeStyle = 'rgba(230,238,248,0.9)';
    ctx.lineWidth = Math.max(1.4, len * 0.012);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, side * hgt * 0.08);
      ctx.quadraticCurveTo(len * 0.72, side * hgt * 0.3, len * 0.86, side * hgt * 0.12);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(len * 0.48, side * hgt * 0.16);
      ctx.quadraticCurveTo(len * 0.66, side * hgt * 0.48, len * 0.8, side * hgt * 0.42);
      ctx.stroke();
    }
  }
  ctx.restore();
}
