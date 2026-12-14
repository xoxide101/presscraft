/* PressCraft Pro Studio UI Bridge (js/presscraft-studio-hook.js)
 * DesignCraft + Photoshop + FlowCraft compact layout:
 * - 38px Vertical Left Tool Strip (Select, Text, Picture, Borders/Spirograph, Border Lab, 3D Preview, Guides, Panel toggles)
 * - 26px Top Concise Measurement Strip (live cursor X/Y in inches, sheet W x H, Ribbon collapse)
 * - 18px Top & Left Precision Rulers with live crosshair trackers */
(function () {
  'use strict';

  document.documentElement.removeAttribute('data-studio');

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

    const stage = document.createElement('div'); stage.className = 'pc-3d-stage oak';
    const img = document.createElement('img');
    img.src = dataUrl; img.alt = 'Live 3D Page Preview'; img.className = 'pc-3d-sheet desk-angle';
    stage.appendChild(img);

    const bar = document.createElement('div'); bar.className = 'pc-3d-bar';
    const mk = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.textContent = txt; b.onclick = fn; return b; };
    bar.append(
      mk('Flat', () => { img.className = 'pc-3d-sheet'; }),
      mk('Desk Tilt', () => { img.className = 'pc-3d-sheet desk-angle'; }),
      mk('Fold Angle', () => { img.className = 'pc-3d-sheet fold-angle'; }),
      mk('Dark', () => { stage.className = 'pc-3d-stage'; }),
      mk('Oak', () => { stage.className = 'pc-3d-stage oak'; }),
      mk('Linen', () => { stage.className = 'pc-3d-stage linen'; }),
      mk('✕ Close', () => ov.remove()),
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

    // 1. Live Bleed & Column Guides on Sheet
    let guides = null;
    if (frame) {
      guides = document.createElement('div');
      guides.className = 'pc-guides-overlay';
      guides.innerHTML = '<div class="pc-guide-bleed"></div><div class="pc-guide-cols"><span></span><span></span><span></span></div>';
      frame.appendChild(guides);
    }

    // 2. Slim 18px Precision Rulers + Live Crosshair Trackers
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

    // 3. Photoshop / DesignCraft Vertical 38px Left Tool Strip
    const strip = document.createElement('div');
    strip.className = 'pc-toolstrip';
    const addTool = (icon, title, fn, cls) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = icon; b.title = title;
      if (cls) b.className = cls;
      b.onclick = () => fn(b);
      strip.appendChild(b); return b;
    };
    const addHr = () => strip.appendChild(document.createElement('hr'));

    addTool('◧', 'Toggle Left Pages & Assets Pane', (b) => { const h = work.classList.toggle('pc-hide-left'); b.classList.toggle('on', !h); }, 'on');
    addTool('◨', 'Toggle Right Properties Inspector', (b) => { const h = work.classList.toggle('pc-hide-right'); b.classList.toggle('on', !h); }, 'on');
    addHr();
    addTool('📄', 'Pages Panel', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="pages"]')?.click(); });
    addTool('🖼️', 'Pictures & Clip Art', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="art"]')?.click(); });
    addTool('⊞', 'Borders Panel', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="borders"]')?.click(); });
    addTool('✨', 'Screen Magic Patterns', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="magic"]')?.click(); });
    addTool('Ω', 'Symbols & Emoji', () => { work.classList.remove('pc-hide-left'); document.querySelector('.tab[data-tab="dingbats"]')?.click(); });
    addHr();
    addTool('🎨', 'Templates, Spirograph & Stationery Studio', () => openStudio());
    addTool('✦', '386-Icon 16-Spot Border Lab', () => {
      const tab = document.querySelector('.tab[data-tab="borders"]'); if (tab) tab.click();
      const ownBtn = document.querySelector('#my-borders button');
      if (ownBtn) ownBtn.click(); else window.open('border/border_lab.html', '_blank');
    });
    addTool('🧊', 'Live 3D Desk / Fold Preview', openLive3DPreview);
    addHr();
    addTool('📏', 'Toggle Bleed & Safe-Zone Guides', (b) => { if (guides) b.classList.toggle('on', guides.classList.toggle('show-bleed')); });
    addTool('📊', 'Toggle 3-Column / Tri-Fold Guides', (b) => { if (guides) b.classList.toggle('on', guides.classList.toggle('show-cols')); });

    // 4. Concise 26px Top Measurement & Control Strip
    const bar = document.createElement('div');
    bar.id = 'pc-pro-bar'; bar.className = 'pc-pro-bar';

    const xy = document.createElement('div');
    xy.className = 'pc-xy';
    xy.innerHTML = '<span>X <b id="pc-mx">0.00"</b></span><span>Y <b id="pc-my">0.00"</b></span><span>Sheet <b id="pc-msz">—</b></span>';

    const sep = document.createElement('span'); sep.className = 'pc-pro-sep';

    const bTpl = document.createElement('button');
    bTpl.type = 'button'; bTpl.className = 'pc-pro-btn pri'; bTpl.textContent = '🎨 Templates & Spirograph';
    bTpl.onclick = () => openStudio();

    const b3d = document.createElement('button');
    b3d.type = 'button'; b3d.className = 'pc-pro-btn'; b3d.textContent = '🧊 3D Preview';
    b3d.onclick = openLive3DPreview;

    const sp = document.createElement('div'); sp.className = 'pc-pro-sp';

    const bRib = document.createElement('button');
    bRib.type = 'button'; bRib.className = 'pc-pro-btn'; bRib.textContent = '▴ Compact Ribbon';
    bRib.title = 'Collapse/expand top ribbon for maximum project area';
    bRib.onclick = () => {
      if (!app) return;
      const c = app.classList.toggle('pc-compact-ribbon');
      bRib.textContent = c ? '▾ Show Ribbon' : '▴ Compact Ribbon';
      bRib.classList.toggle('on', c);
    };

    bar.append(xy, sep, bTpl, b3d, sp, bRib);
    desk.prepend(leftR, topR, corner, strip, bar);

    // 5. Live Mouse X/Y Measurement & Ruler Crosshair Tracker
    const tickX = document.getElementById('pc-tick-x');
    const tickY = document.getElementById('pc-tick-y');
    const mx = document.getElementById('pc-mx');
    const my = document.getElementById('pc-my');
    const msz = document.getElementById('pc-msz');

    const updateSheetSize = () => {
      const c = document.getElementById('c');
      if (c && msz && c.width > 0) {
        msz.textContent = `${(c.width / 150).toFixed(2)}" × ${(c.height / 150).toFixed(2)}"`;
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
          const ix = ((e.clientX - cr.left) / cr.width) * (c.width / 150);
          const iy = ((e.clientY - cr.top) / cr.height) * (c.height / 150);
          mx.textContent = ix.toFixed(2) + '"';
          my.textContent = iy.toFixed(2) + '"';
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
      btn.textContent = '🎨 Spirograph, Panel Borders & Templates';
      btn.onclick = () => openStudio();
      wrap.appendChild(btn);
      bordersTab.prepend(wrap);
    }

    const startIn = document.querySelector('.start-in');
    const kindsEl = document.getElementById('kinds');
    if (startIn && kindsEl && !document.getElementById('pc-start-hero')) {
      const hero = document.createElement('div');
      hero.id = 'pc-start-hero'; hero.className = 'pc-start-hero';
      hero.innerHTML = '<h3>✨ Pick What You Want to Make (Templates, Spirograph Borders, Stamps &amp; 3D Visualizer)</h3><div class="pc-start-pills"></div>';
      const pills = hero.querySelector('.pc-start-pills');
      [
        ['invitation', '💌 Invitation'],
        ['announcement', '📣 Announcement'],
        ['postcard', '✉️ Postcard'],
        ['card', '🎂 Folded Card'],
        ['bcard', '💼 Business Card (10-Up)'],
        ['brochure', '📖 Tri-Fold Brochure'],
        ['newsletter', '📰 Newsletter'],
        ['stationery', '🖋️ Stationery Suite'],
      ].forEach(([fid, lbl]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl;
        b.onclick = () => openStudio(fid);
        pills.appendChild(b);
      });
      startIn.insertBefore(hero, kindsEl.previousElementSibling || kindsEl);
    }

    const startSub = document.querySelector('.start-head p');
    if (startSub) {
      startSub.textContent = 'Compact DTP & Card Studio — postcards, newsletters, brochures, invitations, announcements, business cards, stationery sets, and custom borders.';
    }
  }

  function init() {
    buildPrecisionChrome();
    wireStartAndBorders();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
