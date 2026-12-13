// hud.js — the DOM side of Emberfin Cove: top pills, the day ledger,
// bait buttons, the tackle shop, help and the end-of-day summary.
// It renders state and forwards clicks; game.js owns the rules.

import { BAITS, GEAR } from './species.js';

const $ = (id) => document.getElementById(id);

export function createHud(handlers) {
  const els = {
    clock: $('clock-pill'), coins: $('coin-pill'), catches: $('catch-pill'),
    prompt: $('prompt'), logRows: $('log-rows'), logTotal: $('log-total'),
    baitBar: $('bait-bar'), shop: $('shop'), shopCoins: $('shop-coins'),
    shopItems: $('shop-items'), help: $('help'), dayend: $('dayend'),
    dayendSheet: $('dayend-sheet'),
  };

  document.querySelectorAll('#spot-bar .spot').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSpot(Number(btn.dataset.spot)));
  });
  $('btn-shop').addEventListener('click', () => handlers.onToggleShop());
  $('shop-close').addEventListener('click', () => handlers.onToggleShop(false));
  $('btn-help').addEventListener('click', () => handlers.onToggleHelp());
  $('help-close').addEventListener('click', () => handlers.onToggleHelp(false));
  $('btn-pause').addEventListener('click', () => handlers.onPause());

  function renderBaitBar(g) {
    els.baitBar.innerHTML = '';
    BAITS.forEach((bait, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bait' + (g.baitIndex === i ? ' active' : '');
      const stock = bait.price === 0 ? '∞' : `×${g.baitStock[bait.id]}`;
      btn.innerHTML = `${bait.icon} ${bait.name} <span class="count">${stock}</span> <kbd>${bait.key}</kbd>`;
      btn.title = bait.blurb;
      btn.addEventListener('click', () => handlers.onBait(i));
      els.baitBar.appendChild(btn);
    });
  }

  function renderLog(g) {
    if (g.log.length === 0) {
      els.logRows.innerHTML = '<p class="log-empty">No fish yet.<br>The cove is listening…</p>';
    } else {
      els.logRows.innerHTML = g.log.slice(-7).map((c) => `
        <div class="log-row ${c.species.rarity}">
          <span class="dot" style="background:${c.species.body}"></span>
          <span class="name">${c.trophy ? '★ ' : ''}${c.species.name}</span>
          <span class="meta">${c.kg.toFixed(2)} kg</span>
          <span class="worth">+${c.coins}◍</span>
        </div>`).join('');
    }
    els.logTotal.textContent = `Day's worth · ${g.earned} coins`;
  }

  function renderTop(g) {
    const left = Math.max(0, g.dayLength - g.dayElapsed);
    const mm = Math.floor(left / 60), ss = String(Math.floor(left % 60)).padStart(2, '0');
    const phase = g.dayT < 0.18 ? '🌅 Dawn' : g.dayT < 0.45 ? '☀ Morning' : g.dayT < 0.75 ? '🌤 Afternoon' : g.dayT < 0.95 ? '🌇 Golden hour' : '🌆 Dusk';
    els.clock.textContent = `${phase} · ${mm}:${ss} left`;
    els.coins.textContent = `◍ ${g.coins} coins · goal ${g.goal}`;
    els.catches.textContent = `🧺 ${g.log.length} caught`;
    document.querySelectorAll('#spot-bar .spot').forEach((btn, i) => {
      btn.classList.toggle('active', g.spotIndex === i);
    });
  }

  function renderShop(g) {
    els.shopCoins.textContent = g.coins;
    const rows = [];
    for (const gear of GEAR) {
      const level = g.gear[gear.id];
      const current = gear.tiers[level];
      const next = gear.tiers[level + 1];
      rows.push(`
        <div class="shop-item">
          <div class="icon">${gear.icon}</div>
          <div class="info">
            <strong>${gear.name}: ${current.label}</strong>
            <span class="lvl"> ${'●'.repeat(level + 1)}${'○'.repeat(gear.tiers.length - level - 1)}</span>
            <p>${gear.blurb}${next ? ` Next: <b>${next.label}</b>.` : ' Fully upgraded.'}</p>
          </div>
          ${next
            ? `<button type="button" data-buy="gear:${gear.id}" ${g.coins < next.price ? 'disabled' : ''}>Buy · ${next.price}◍</button>`
            : '<button type="button" disabled>Maxed</button>'}
        </div>`);
    }
    for (const bait of BAITS) {
      if (bait.price === 0) continue;
      rows.push(`
        <div class="shop-item">
          <div class="icon">${bait.icon}</div>
          <div class="info">
            <strong>${bait.name} ×5</strong>
            <span class="lvl"> in box: ${g.baitStock[bait.id]}</span>
            <p>${bait.blurb}</p>
          </div>
          <button type="button" data-buy="bait:${bait.id}" ${g.coins < bait.price * 5 ? 'disabled' : ''}>Buy 5 · ${bait.price * 5}◍</button>
        </div>`);
    }
    els.shopItems.innerHTML = rows.join('');
    els.shopItems.querySelectorAll('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => handlers.onBuy(btn.dataset.buy));
    });
  }

  function renderDayEnd(g) {
    const best = g.log.reduce((a, c) => (!a || c.coins > a.coins ? c : a), null);
    const heaviest = g.log.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null);
    const speciesCount = new Set(g.log.map((c) => c.species.id)).size;
    const won = g.earned >= g.goal;
    els.dayendSheet.innerHTML = `
      <h2>${won ? '🏆 The cove pays out!' : '🌆 Dusk over Emberfin Cove'}</h2>
      <p class="sheet-sub">The lanterns come on, the ledger closes, and the fish keep their secrets until tomorrow.</p>
      <div class="dayend-stats">
        <span>Fish caught <b>${g.log.length}</b></span>
        <span>Species found <b>${speciesCount} / 12</b></span>
        <span>Day's worth <b>${g.earned}◍</b></span>
        <span>Goal <b>${g.goal}◍</b></span>
        <span>Best catch <b>${best ? `${best.species.name} · ${best.coins}◍` : '—'}</b></span>
        <span>Heaviest <b>${heaviest ? `${heaviest.kg.toFixed(2)} kg` : '—'}</b></span>
        <span>Lines snapped <b>${g.stats.snapped}</b></span>
        <span>Got away <b>${g.stats.escaped}</b></span>
      </div>
      <p class="verdict">${won
        ? 'Goal smashed — the dockside crown is yours tonight. 👑'
        : g.earned >= g.goal * 0.6
          ? 'A respectable day. One more rare fish and the goal was yours.'
          : 'The cove was stingy today. Better bait, deeper water, dusk bites…'}</p>
      <button type="button" class="big-btn" id="dayend-again">Fish a new day <kbd>R</kbd></button>`;
    $('dayend-again').addEventListener('click', () => handlers.onRestart());
  }

  return {
    setPrompt(html) { els.prompt.innerHTML = html || ''; },
    refresh(g) { renderTop(g); renderLog(g); renderBaitBar(g); },
    showShop(g, open) { els.shop.classList.toggle('hidden', !open); if (open) renderShop(g); },
    refreshShop(g) { if (!els.shop.classList.contains('hidden')) renderShop(g); },
    showHelp(open) { els.help.classList.toggle('hidden', !open); },
    showDayEnd(g, open) { els.dayend.classList.toggle('hidden', !open); if (open) renderDayEnd(g); },
    isShopOpen: () => !els.shop.classList.contains('hidden'),
    isHelpOpen: () => !els.help.classList.contains('hidden'),
  };
}
