/* PressCraft Pro Studio Bridge (js/presscraft-studio-hook.js)
 * Unifies PressCraft into an all-in-one Web Studio:
 * DesignCraft / QuarkXPress · OfficeCraft · News Studio · Hallmark Card Studio · Retro 1980s
 * Adds: collapsible panels, 5-in-1 Studio Mode Switcher, live Bleed/Column print guides,
 * 1-click Stationery/Spirograph/3D Fold Visualizer, and Start Screen quick-launch pills. */
(function () {
  'use strict';

  const STUDIO_KEY = 'presscraft-pro-studio-mode';
  const MODES = [
    { id: 'design', label: '📐 Design', title: 'DesignCraft / QuarkXPress pro dark drafting workspace' },
    { id: 'office', label: '💼 Office', title: 'OfficeCraft clean Fluent 2 business publishing workspace' },
    { id: 'news', label: '📰 News', title: 'News Studio multi-column editorial workspace' },
    { id: 'hallmark', label: '💌 Cards', title: 'Hallmark Card & Stationery boutique workspace' },
    { id: 'retro', label: '🕹️ Classic', title: 'Original PressCraft warm studio look' },
  ];

  function applyStudioMode(modeId) {
    if (modeId === 'retro') document.documentElement.removeAttribute('data-studio');
    else document.documentElement.setAttribute('data-studio', modeId);
    try { localStorage.setItem(STUDIO_KEY, modeId); } catch {}
    document.querySelectorAll('.pc-mode-btn').forEach((b) => b.classList.toggle('on', b.dataset.mode === modeId));
  }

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

  function buildWorkspaceBar() {
    const desk = document.getElementById('desk');
    const work = document.querySelector('.work');
    const frame = document.getElementById('frame');
    if (!desk || !work || document.getElementById('pc-pro-bar')) return;

    // 1. Live Bleed & Column Guides Overlay on the active Fabric sheet
    let guides = null;
    if (frame) {
      guides = document.createElement('div');
      guides.className = 'pc-guides-overlay';
      guides.innerHTML = '<div class="pc-guide-bleed"></div><div class="pc-guide-cols"><span></span><span></span><span></span></div>';
      frame.appendChild(guides);
    }

    // 2. Floating Space-Smart Pro Command Bar at the top of .desk
    const bar = document.createElement('div');
    bar.id = 'pc-pro-bar';
    bar.className = 'pc-pro-bar';

    const btnL = document.createElement('button');
    btnL.type = 'button'; btnL.className = 'pc-pro-btn on'; btnL.textContent = '◧ Left';
    btnL.title = 'Collapse/expand left Pages, Pictures & Borders rail for more canvas space';
    btnL.onclick = () => {
      const hidden = work.classList.toggle('pc-hide-left');
      btnL.classList.toggle('on', !hidden);
    };

    const modeSeg = document.createElement('div');
    modeSeg.className = 'pc-pro-seg';
    MODES.forEach((m) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pc-mode-btn'; b.dataset.mode = m.id;
      b.textContent = m.label; b.title = m.title;
      b.onclick = () => applyStudioMode(m.id);
      modeSeg.appendChild(b);
    });

    const btnBleed = document.createElement('button');
    btnBleed.type = 'button'; btnBleed.className = 'pc-pro-btn'; btnBleed.textContent = '📏 Bleed';
    btnBleed.title = 'Toggle QuarkXPress / Print Bleed & Safe-Margin guides';
    btnBleed.onclick = () => {
      if (!guides) return;
      const on = guides.classList.toggle('show-bleed');
      btnBleed.classList.toggle('on', on);
    };

    const btnCols = document.createElement('button');
    btnCols.type = 'button'; btnCols.className = 'pc-pro-btn'; btnCols.textContent = '📊 3-Col / Fold';
    btnCols.title = 'Toggle 3-Column News / Tri-Fold Brochure layout guides';
    btnCols.onclick = () => {
      if (!guides) return;
      const on = guides.classList.toggle('show-cols');
      btnCols.classList.toggle('on', on);
    };

    const btnStudio = document.createElement('button');
    btnStudio.type = 'button'; btnStudio.className = 'pc-pro-btn on'; btnStudio.textContent = '🎨 Templates, Spirograph & 3D';
    btnStudio.title = 'Open Hallmark / Stationery / Brochure / Spirograph Border & 3D Fold Studio';
    btnStudio.onclick = () => openStudio();

    const sp = document.createElement('div'); sp.className = 'pc-pro-sp';

    const btnR = document.createElement('button');
    btnR.type = 'button'; btnR.className = 'pc-pro-btn on'; btnR.textContent = '◨ Props';
    btnR.title = 'Collapse/expand right Properties & Copy Desk inspector';
    btnR.onclick = () => {
      const hidden = work.classList.toggle('pc-hide-right');
      btnR.classList.toggle('on', !hidden);
    };

    bar.append(btnL, modeSeg, btnBleed, btnCols, btnStudio, sp, btnR);
    desk.prepend(bar);

    const saved = localStorage.getItem(STUDIO_KEY) || 'design';
    applyStudioMode(saved);
  }

  function wireExtraEntryPoints() {
    // Borders tab quick button
    const bordersTab = document.getElementById('tab-borders');
    if (bordersTab && !document.getElementById('pc-open-studio-btn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:8px 10px 4px;display:flex;gap:6px';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'pc-open-studio-btn'; btn.className = 'btn primary';
      btn.style.cssText = 'width:100%;font-size:11.5px';
      btn.textContent = '🎨 Spirograph, Panel Borders & 3D Studio';
      btn.onclick = () => openStudio();
      wrap.appendChild(btn);
      bordersTab.prepend(wrap);
    }

    // Start screen hero quick-launch strip (Invitations, Announcements, Stationery 3D Suite, etc.)
    const startIn = document.querySelector('.start-in');
    const kindsEl = document.getElementById('kinds');
    if (startIn && kindsEl && !document.getElementById('pc-start-hero')) {
      const hero = document.createElement('div');
      hero.id = 'pc-start-hero';
      hero.className = 'pc-start-hero';
      hero.innerHTML = '<h3>✨ All-in-One Studio Quick Launch (Design · Office · News · Hallmark · 3D Visualizer)</h3><div class="pc-start-pills"></div>';
      const pills = hero.querySelector('.pc-start-pills');
      [
        ['invitation', '💌 Invitation'],
        ['announcement', '📣 Announcement'],
        ['postcard', '✉️ Postcard (Front/Back)'],
        ['card', '🎂 Hallmark Folded Card'],
        ['bcard', '💼 Business Card (10-Up)'],
        ['brochure', '📖 Tri-Fold Brochure'],
        ['newsletter', '📰 News Studio'],
        ['stationery', '🖋️ Stationery Suite + 3D Desk'],
      ].forEach(([fid, lbl]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl;
        b.onclick = () => openStudio(fid);
        pills.appendChild(b);
      });
      startIn.insertBefore(hero, kindsEl.previousElementSibling || kindsEl);
    }

    // Update Start screen subtitle to reflect the unified studio vision
    const startSub = document.querySelector('.start-head p');
    if (startSub) {
      startSub.textContent = 'Pro Desktop Publishing, Office Layouts, News Studio, Hallmark Cards, Spirograph Borders & 3D Stationery Visualizer — 100% offline.';
    }
  }

  function init() {
    buildWorkspaceBar();
    wireExtraEntryPoints();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
