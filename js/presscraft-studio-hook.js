/* PressCraft Pro DTP Bridge (js/presscraft-studio-hook.js)
 * Authoritative QuarkXPress + Microsoft Publisher + DesignCraft UI:
 * - Zero emojis in workspace chrome; crisp monochrome SVG tool strip icons
 * - 26px Concise Measurement Bar (X, Y in inches, Document W x H, Templates, 3D Proof, Compact Ribbon)
 * - 18px Precision Rulers with live crosshair trackers
 * - Structured "New Publication" preset grid with exact print dimensions */
(function () {
  'use strict';

  document.documentElement.removeAttribute('data-studio');

  const ICO = {
    leftPane: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="1"/><line x1="5.5" y1="2.5" x2="5.5" y2="13.5"/></svg>',
    rightPane: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="1"/><line x1="10.5" y1="2.5" x2="10.5" y2="13.5"/></svg>',
    pages: '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="8" height="10" rx="1"/><path d="M5 14h8V5"/></svg>',
    assets: '<svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="1"/><circle cx="5.5" cy="6.5" r="1.2"/><path d="M2.5 11.5l3.2-3 2.5 2.2 2.2-2.2 3.1 3"/></svg>',
    borders: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="1"/><rect x="4.8" y="4.8" width="6.4" height="6.4"/></svg>',
    pattern: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2.2"/><line x1="8" y1="1.5" x2="8" y2="14.5"/><line x1="1.5" y1="8" x2="14.5" y2="8"/></svg>',
    glyphs: '<svg viewBox="0 0 16 16"><path d="M3 4h10M8 4v9M5.5 13h5"/></svg>',
    studio: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/></svg>',
    borderLab: '<svg viewBox="0 0 16 16"><path d="M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3"/><rect x="5" y="5" width="6" height="6"/></svg>',
    proof3d: '<svg viewBox="0 0 16 16"><polygon points="8,1.5 14,5 14,11 8,14.5 2,11 2,5"/><polyline points="2,5 8,8.5 14,5"/><line x1="8" y1="8.5" x2="8" y2="14.5"/></svg>',
    bleed: '<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" stroke-dasharray="2 2"/><path d="M1.5 3.5h1M1.5 12.5h1M13.5 3.5h1M13.5 12.5h1M3.5 1.5v1M12.5 1.5v1M3.5 13.5v1M12.5 13.5v1"/></svg>',
    cols: '<svg viewBox="0 0 16 16"><rect x="2" y="2.5" width="12" height="11" rx="1"/><line x1="6" y1="2.5" x2="6" y2="13.5"/><line x1="10" y1="2.5" x2="10" y2="13.5"/></svg>',
  };

  function openStudio(formatId) {
    if (!window.CraftStationeryStudio) return;
    window.CraftStationeryStudio.open({
      target: 'presscraft',
      format: formatId || 'invitation',
      onInsert: async ({ pngBlob, cfg }) => {
        try {
          const startEl = document.getElementById('start');
          if (startEl && !startEl.hidden) startEl.hidden = true;
          const inp = document.getElementById('image-input');
          if (inp && typeof DataTransfer !== 'undefined') {
            const dt = new DataTransfer();
            dt.items.add(new File([pngBlob], `${cfg.format}-${cfg.border}.png`, { type: 'image/png', lastModified: Date.now() }));
            inp.files = dt.files;
            inp.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } catch (err) {
          console.error('[PressCraft Studio Hook]', err);
        }
      },
    });
  }

  function openLive3DPreview() {
    const canvas = document.getElementById('c');
    if (!canvas) return;
    let dataUrl = '';
    try { dataUrl = canvas.toDataURL('image/png'); } catch { return; }

    const old = document.getElementById('pc-3d-ov');
    if (old) old.remove();

    const ov = document.createElement('div');
    ov.id = 'pc-3d-ov'; ov.className = 'pc-3d-ov';

    const stage = document.createElement('div'); stage.className = 'pc-3d-stage';
    const img = document.createElement('img');
    img.src = dataUrl; img.alt = 'Live Print Proof Preview'; img.className = 'pc-3d-sheet desk-angle';
    stage.appendChild(img);

    const bar = document.createElement('div'); bar.className = 'pc-3d-bar';
    const mk = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.textContent = txt; b.onclick = fn; return b; };
    bar.append(
      mk('Flat Proof', () => { img.className = 'pc-3d-sheet'; }),
      mk('Desk Angle', () => { img.className = 'pc-3d-sheet desk-angle'; }),
      mk('Fold Angle', () => { img.className = 'pc-3d-sheet fold-angle'; }),
      mk('Dark Pasteboard', () => { stage.className = 'pc-3d-stage'; }),
      mk('Oak Surface', () => { stage.className = 'pc-3d-stage oak'; }),
      mk('Linen Surface', () => { stage.className = 'pc-3d-stage linen'; }),
      mk('Close', () => ov.remove()),
    );
    ov.append(stage, bar);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }

  function buildPrecisionChrome() {
    const desk = document.getElementById('desk');
    const work = document.querySelector('.work');
    const frame = document.getElementById('frame');
    const app = document.getElementById('app');
    if (!desk || !work || document.getElementById('pc-pro-bar')) return;

    let guides = null;
    if (frame) {
      guides = document.createElement('div');
      guides.className = 'pc-guides-overlay';
      guides.innerHTML = '<div class="pc-guide-bleed"></div><div class="pc-guide-cols"><span></span><span></span><span></span></div>';
      frame.appendChild(guides);
    }

    // 18px Precision Rulers + Live Crosshair Trackers
    const corner = document.createElement('div'); corner.className = 'pc-ruler-corner'; corner.textContent = 'in';
    const topR = document.createElement('div'); topR.className = 'pc-ruler-top';
    let topTicks = '';
    for (let i = 0; i <= 18; i++) {
      const x = i * 96;
      topTicks += `<line x1="${x}" y1="0" x2="${x}" y2="18" stroke="currentColor" stroke-width="1" opacity=".5"/>`
        + `<text x="${x + 3}" y="9" fill="currentColor" font-size="8.5" font-family="Segoe UI,system-ui,sans-serif">${i}</text>`;
      for (let q = 1; q < 4; q++) {
        const qx = x + q * 24, h = q === 2 ? 9 : 5;
        topTicks += `<line x1="${qx}" y1="${18 - h}" x2="${qx}" y2="18" stroke="currentColor" stroke-width="0.7" opacity=".38"/>`;
      }
    }
    topR.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 18" preserveAspectRatio="none" style="color:var(--ruler-ink)">${topTicks}</svg><div class="pc-tick-x" id="pc-tick-x"></div>`;

    const leftR = document.createElement('div'); leftR.className = 'pc-ruler-left';
    let leftTicks = '';
    for (let i = 0; i <= 14; i++) {
      const y = i * 96;
      leftTicks += `<line x1="0" y1="${y}" x2="18" y2="${y}" stroke="currentColor" stroke-width="1" opacity=".5"/>`
        + `<text x="2" y="${y + 9}" fill="currentColor" font-size="8" font-family="Segoe UI,system-ui,sans-serif">${i}</text>`;
      for (let q = 1; q < 4; q++) {
        const qy = y + q * 24, w = q === 2 ? 9 : 5;
        leftTicks += `<line x1="${18 - w}" y1="${qy}" x2="18" y2="${qy}" stroke="currentColor" stroke-width="0.7" opacity=".38"/>`;
      }
    }
    leftR.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 1400" preserveAspectRatio="none" style="color:var(--ruler-ink)">${leftTicks}</svg><div class="pc-tick-y" id="pc-tick-y"></div>`;

    // Monochrome Vector 38px Left Tool Strip
    const strip = document.createElement('div');
    strip.className = 'pc-toolstrip';
    const addTool = (svg, title, fn, cls) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = svg; b.title = title;
      if (cls) b.className = cls;
      b.onclick = () => fn(b);
      strip.appendChild(b); return b;
    };
    const addHr = () => strip.appendChild(document.createElement('hr'));

    addTool(ICO.leftPane, 'Toggle Left Pages & Assets Pane', (b) => { const h = work.classList.toggle('pc-hide-left'); b.classList.toggle('on', !h); }, 'on');
    addTool(ICO.rightPane, 'Toggle Right Properties Inspector', (b) => { const h = work.classList.toggle('pc-hide-right'); b.classList.toggle('on', !h); }, 'on');
    addHr();
    addTool(ICO.pages, 'Pages & Spreads', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="pages"]')?.click(); });
    addTool(ICO.assets, 'Picture & Graphic Assets', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="art"]')?.click(); });
    addTool(ICO.borders, 'Page & Frame Borders', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="borders"]')?.click(); });
    addTool(ICO.pattern, 'Geometric & Procedural Patterns', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="magic"]')?.click(); });
    addTool(ICO.glyphs, 'Glyphs & Symbols', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="dingbats"]')?.click(); });
    addHr();
    addTool(ICO.studio, 'Publication Templates, Spirograph & Stationery', () => openStudio());
    addTool(ICO.borderLab, 'Border Designer (16-Spot / 386 Vector Icons)', () => {
      const tab = document.querySelector('.tab[data-tab="borders"]'); if (tab) tab.click();
      const ownBtn = document.querySelector('#my-borders button');
      if (ownBtn) ownBtn.click(); else window.open('border/border_lab.html', '_blank');
    });
    addTool(ICO.proof3d, '3D Print Proof Preview', openLive3DPreview);
    addHr();
    addTool(ICO.bleed, 'Toggle Bleed & Safe-Margin Guides', (b) => { if (guides) b.classList.toggle('on', guides.classList.toggle('show-bleed')); });
    addTool(ICO.cols, 'Toggle 3-Column / Tri-Fold Guides', (b) => { if (guides) b.classList.toggle('on', guides.classList.toggle('show-cols')); });

    // Concise 26px Top Measurement & Control Strip
    const bar = document.createElement('div');
    bar.id = 'pc-pro-bar'; bar.className = 'pc-pro-bar';

    const xy = document.createElement('div');
    xy.className = 'pc-xy';
    xy.innerHTML = '<span>X <b id="pc-mx">0.00 in</b></span><span>Y <b id="pc-my">0.00 in</b></span><span>Page <b id="pc-msz">—</b></span>';

    const sep = document.createElement('span'); sep.className = 'pc-pro-sep';

    const bTpl = document.createElement('button');
    bTpl.type = 'button'; bTpl.className = 'pc-pro-btn pri'; bTpl.textContent = 'Templates & Frames';
    bTpl.onclick = () => openStudio();

    const b3d = document.createElement('button');
    b3d.type = 'button'; b3d.className = 'pc-pro-btn'; b3d.textContent = '3D Proof';
    b3d.onclick = openLive3DPreview;

    const sp = document.createElement('div'); sp.className = 'pc-pro-sp';

    const bRib = document.createElement('button');
    bRib.type = 'button'; bRib.className = 'pc-pro-btn'; bRib.textContent = 'Collapse Ribbon';
    bRib.onclick = () => {
      if (!app) return;
      const c = app.classList.toggle('pc-compact-ribbon');
      bRib.textContent = c ? 'Expand Ribbon' : 'Collapse Ribbon';
      bRib.classList.toggle('on', c);
    };

    bar.append(xy, sep, bTpl, b3d, sp, bRib);
    desk.prepend(leftR, topR, corner, strip, bar);

    // Live X/Y & Sheet Dimension Readout
    const tickX = document.getElementById('pc-tick-x');
    const tickY = document.getElementById('pc-tick-y');
    const mx = document.getElementById('pc-mx');
    const my = document.getElementById('pc-my');
    const msz = document.getElementById('pc-msz');

    const updateSheetSize = () => {
      const c = document.getElementById('c');
      if (c && msz && c.width > 0) {
        msz.textContent = `${(c.width / 150).toFixed(2)} × ${(c.height / 150).toFixed(2)} in`;
      }
    };
    setInterval(updateSheetSize, 1200);
    updateSheetSize();

    desk.addEventListener('mousemove', (e) => {
      const dr = desk.getBoundingClientRect();
      if (tickX) tickX.style.left = Math.max(0, Math.round(e.clientX - dr.left - 56)) + 'px';
      if (tickY) tickY.style.top = Math.max(0, Math.round(e.clientY - dr.top - 44)) + 'px';
      const c = document.getElementById('c');
      if (c && mx && my) {
        const cr = c.getBoundingClientRect();
        if (cr.width > 0 && cr.height > 0) {
          mx.textContent = (((e.clientX - cr.left) / cr.width) * (c.width / 150)).toFixed(2) + ' in';
          my.textContent = (((e.clientY - cr.top) / cr.height) * (c.height / 150)).toFixed(2) + ' in';
        }
      }
    });
  }

  function wireStartAndBorders() {
    const bordersTab = document.getElementById('tab-borders');
    if (bordersTab && !document.getElementById('pc-open-studio-btn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:6px 8px 2px;display:flex;gap:4px';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'pc-open-studio-btn'; btn.className = 'btn primary';
      btn.style.cssText = 'width:100%;font-size:11px';
      btn.textContent = 'Templates, Frames & Spirograph';
      btn.onclick = () => openStudio();
      wrap.appendChild(btn);
      bordersTab.prepend(wrap);
    }

    const startIn = document.querySelector('.start-in');
    const kindsEl = document.getElementById('kinds');
    if (startIn && kindsEl && !document.getElementById('pc-start-hero')) {
      const hero = document.createElement('div');
      hero.id = 'pc-start-hero'; hero.className = 'pc-start-hero';
      hero.innerHTML = '<h3>New Publication — Structured Print &amp; Stationery Presets</h3><div class="pc-preset-grid"></div>';
      const grid = hero.querySelector('.pc-preset-grid');
      [
        ['newsletter', 'Newsletter / Editorial', '8.5 × 11 in · Multi-Column'],
        ['brochure', 'Tri-Fold Brochure', '11 × 8.5 in · 3-Panel Fold'],
        ['bcard', 'Business Card', '3.5 × 2 in · 10-Up Sheet'],
        ['stationery', 'Stationery Suite', 'Letter + #10 Env + Card'],
        ['postcard', 'Postcard (2-Sided)', '6 × 4 in · 4-Up Print'],
        ['invitation', 'Formal Invitation', '5 × 7 in · A7 Standard'],
        ['announcement', 'Announcement', '5 × 7 in · Print Ready'],
        ['card', 'Folded Greeting Card', '5 × 7 in · 4-Panel Fold'],
      ].forEach(([fid, title, spec]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-preset-card';
        b.innerHTML = `<strong>${title}</strong><span>${spec}</span>`;
        b.onclick = () => openStudio(fid);
        grid.appendChild(b);
      });
      startIn.insertBefore(hero, kindsEl.previousElementSibling || kindsEl);
    }

    const startH1 = document.querySelector('.start-head h1');
    if (startH1) startH1.textContent = 'PressCraft Publishing Studio';
    const startSub = document.querySelector('.start-head p');
    if (startSub) startSub.textContent = 'Desktop Publishing, Page Layout, Print Production & Stationery Suite — 100% Offline.';
    const startH2 = document.querySelector('.start-in > h2');
    if (startH2) startH2.textContent = 'Document Types & Print Layouts';
  }

  function init() {
    buildPrecisionChrome();
    wireStartAndBorders();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
