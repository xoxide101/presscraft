/* PressCraft Unified Pro DTP Platform Bridge (js/presscraft-studio-hook.js)
 * Microsoft Publisher + DesignCraft / QuarkXPress UI layer:
 * - Flush Control Bar with panel toggles, live Bleed & Column guides, Templates/Spirograph Studio,
 *   live 3D Canvas Preview, and 386-Icon Border Lab
 * - Live Top & Left Inch Rulers on the neutral DTP pasteboard
 * - Unified "Pick What You Want to Make" Start Hub */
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
    ov.id = 'pc-3d-ov';
    ov.className = 'pc-3d-ov';

    const stage = document.createElement('div');
    stage.className = 'pc-3d-stage oak';
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = 'Live 3D Page Preview';
    img.className = 'pc-3d-sheet desk-angle';
    stage.appendChild(img);

    const bar = document.createElement('div');
    bar.className = 'pc-3d-bar';
    const mk = (txt, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pc-pro-btn'; b.textContent = txt;
      b.onclick = fn; return b;
    };
    bar.append(
      mk('📐 Flat', () => { img.className = 'pc-3d-sheet'; }),
      mk('🪵 Desk Tilt', () => { img.className = 'pc-3d-sheet desk-angle'; }),
      mk('🧊 Fold Angle', () => { img.className = 'pc-3d-sheet fold-angle'; }),
      mk('🌑 Dark', () => { stage.className = 'pc-3d-stage'; }),
      mk('🪵 Oak', () => { stage.className = 'pc-3d-stage oak'; }),
      mk('🧵 Linen', () => { stage.className = 'pc-3d-stage linen'; }),
      mk('✕ Close', () => ov.remove()),
    );

    ov.append(stage, bar);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }

  function buildRulers(desk) {
    if (document.getElementById('pc-ruler-top')) return;
    const corner = document.createElement('div');
    corner.className = 'pc-ruler-corner';
    corner.textContent = 'in';

    const topR = document.createElement('div');
    topR.id = 'pc-ruler-top';
    topR.className = 'pc-ruler-top';
    let topTicks = '';
    for (let i = 0; i <= 18; i++) {
      const x = i * 96;
      topTicks += `<line x1="${x}" y1="0" x2="${x}" y2="20" stroke="currentColor" stroke-width="1" opacity=".55"/>`
        + `<text x="${x + 3}" y="10" fill="currentColor" font-size="9" font-family="Segoe UI,system-ui,sans-serif">${i}</text>`;
      for (let q = 1; q < 4; q++) {
        const qx = x + q * 24;
        const h = q === 2 ? 10 : 6;
        topTicks += `<line x1="${qx}" y1="${20 - h}" x2="${qx}" y2="20" stroke="currentColor" stroke-width="0.8" opacity=".4"/>`;
      }
    }
    topR.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 20" preserveAspectRatio="none" style="color:var(--ruler-ink)">${topTicks}</svg>`;

    const leftR = document.createElement('div');
    leftR.id = 'pc-ruler-left';
    leftR.className = 'pc-ruler-left';
    let leftTicks = '';
    for (let i = 0; i <= 14; i++) {
      const y = i * 96;
      leftTicks += `<line x1="0" y1="${y}" x2="20" y2="${y}" stroke="currentColor" stroke-width="1" opacity=".55"/>`
        + `<text x="2" y="${y + 10}" fill="currentColor" font-size="8.5" font-family="Segoe UI,system-ui,sans-serif">${i}</text>`;
      for (let q = 1; q < 4; q++) {
        const qy = y + q * 24;
        const w = q === 2 ? 10 : 6;
        leftTicks += `<line x1="${20 - w}" y1="${qy}" x2="20" y2="${qy}" stroke="currentColor" stroke-width="0.8" opacity=".4"/>`;
      }
    }
    leftR.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 1400" preserveAspectRatio="none" style="color:var(--ruler-ink)">${leftTicks}</svg>`;

    desk.prepend(leftR, topR, corner);
  }

  function buildControlBar() {
    const desk = document.getElementById('desk');
    const work = document.querySelector('.work');
    const frame = document.getElementById('frame');
    if (!desk || !work || document.getElementById('pc-pro-bar')) return;

    let guides = null;
    if (frame) {
      guides = document.createElement('div');
      guides.className = 'pc-guides-overlay';
      guides.innerHTML = '<div class="pc-guide-bleed"></div><div class="pc-guide-cols"><span></span><span></span><span></span></div>';
      frame.appendChild(guides);
    }

    buildRulers(desk);

    const bar = document.createElement('div');
    bar.id = 'pc-pro-bar';
    bar.className = 'pc-pro-bar';

    const btnL = document.createElement('button');
    btnL.type = 'button'; btnL.className = 'pc-pro-btn on'; btnL.textContent = '◧ Pages & Art';
    btnL.title = 'Toggle left Pages, Pictures & Borders pane';
    btnL.onclick = () => { const h = work.classList.toggle('pc-hide-left'); btnL.classList.toggle('on', !h); };

    const sep1 = document.createElement('span'); sep1.className = 'pc-pro-sep';

    const btnBleed = document.createElement('button');
    btnBleed.type = 'button'; btnBleed.className = 'pc-pro-btn'; btnBleed.textContent = '📏 Bleed & Safe';
    btnBleed.title = 'Toggle print bleed & safe-margin guides';
    btnBleed.onclick = () => { if (guides) btnBleed.classList.toggle('on', guides.classList.toggle('show-bleed')); };

    const btnCols = document.createElement('button');
    btnCols.type = 'button'; btnCols.className = 'pc-pro-btn'; btnCols.textContent = '📊 3-Col / Fold';
    btnCols.title = 'Toggle 3-column / tri-fold guides';
    btnCols.onclick = () => { if (guides) btnCols.classList.toggle('on', guides.classList.toggle('show-cols')); };

    const sep2 = document.createElement('span'); sep2.className = 'pc-pro-sep';

    const btnStudio = document.createElement('button');
    btnStudio.type = 'button'; btnStudio.className = 'pc-pro-btn pri'; btnStudio.textContent = '🎨 Templates & Spirograph';
    btnStudio.title = 'Open Templates, Content Packs, Spirograph Borders, Stamps & Stationery Suite';
    btnStudio.onclick = () => openStudio();

    const btn3D = document.createElement('button');
    btn3D.type = 'button'; btn3D.className = 'pc-pro-btn'; btn3D.textContent = '🧊 3D Preview';
    btn3D.title = 'Preview your live page on a 3D desk or folded angle';
    btn3D.onclick = openLive3DPreview;

    const btnBlab = document.createElement('button');
    btnBlab.type = 'button'; btnBlab.className = 'pc-pro-btn'; btnBlab.textContent = '✦ 386-Icon Border Lab';
    btnBlab.title = 'Open 16-spot ShiftCraft/PressCraft Border Designer';
    btnBlab.onclick = () => {
      const tab = document.querySelector('.tab[data-tab="borders"]');
      if (tab) tab.click();
      const ownBtn = document.querySelector('#my-borders button');
      if (ownBtn) ownBtn.click();
      else window.open('border/border_lab.html', '_blank');
    };

    const sp = document.createElement('div'); sp.className = 'pc-pro-sp';

    const readout = document.createElement('span');
    readout.className = 'pc-pro-readout';
    readout.textContent = '150 DPI Model · Vector Print';

    const btnR = document.createElement('button');
    btnR.type = 'button'; btnR.className = 'pc-pro-btn on'; btnR.textContent = '◨ Inspector';
    btnR.title = 'Toggle right Properties & Copy Desk inspector';
    btnR.onclick = () => { const h = work.classList.toggle('pc-hide-right'); btnR.classList.toggle('on', !h); };

    bar.append(btnL, sep1, btnBleed, btnCols, sep2, btnStudio, btn3D, btnBlab, sp, readout, btnR);
    desk.prepend(bar);
  }

  function wireStartAndBorders() {
    const bordersTab = document.getElementById('tab-borders');
    if (bordersTab && !document.getElementById('pc-open-studio-btn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:8px 10px 4px;display:flex;gap:6px';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'pc-open-studio-btn'; btn.className = 'btn primary';
      btn.style.cssText = 'width:100%;font-size:11.5px';
      btn.textContent = '🎨 Spirograph, Panel Borders & Templates';
      btn.onclick = () => openStudio();
      wrap.appendChild(btn);
      bordersTab.prepend(wrap);
    }

    const startIn = document.querySelector('.start-in');
    const kindsEl = document.getElementById('kinds');
    if (startIn && kindsEl && !document.getElementById('pc-start-hero')) {
      const hero = document.createElement('div');
      hero.id = 'pc-start-hero';
      hero.className = 'pc-start-hero';
      hero.innerHTML = '<h3>✨ Pick What You Want to Make (Templates, Spirograph Borders, Stamps &amp; 3D Visualizer)</h3><div class="pc-start-pills"></div>';
      const pills = hero.querySelector('.pc-start-pills');
      [
        ['invitation', '💌 Invitation'],
        ['announcement', '📣 Announcement'],
        ['postcard', '✉️ Postcard'],
        ['card', '🎂 Folded Greeting Card'],
        ['bcard', '💼 Business Card (10-Up)'],
        ['brochure', '📖 Tri-Fold Brochure'],
        ['newsletter', '📰 Newsletter / News'],
        ['stationery', '🖋️ Matching Stationery Suite'],
      ].forEach(([fid, lbl]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl;
        b.onclick = () => openStudio(fid);
        pills.appendChild(b);
      });
      startIn.insertBefore(hero, kindsEl.previousElementSibling || kindsEl);
    }

    const startSub = document.querySelector('.start-head p');
    if (startSub) {
      startSub.textContent = 'Unified Desktop Publishing & Card Studio — postcards, newsletters, brochures, invitations, announcements, business cards, stationery sets, and custom borders.';
    }
  }

  function init() {
    buildControlBar();
    wireStartAndBorders();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
