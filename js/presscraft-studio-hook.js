/* PressCraft bridge for CraftStationeryStudio (js/presscraft-studio-hook.js)
   Adds "🎨 Templates, Borders & 3D Visualizer" buttons in PressCraft's Borders tab and Start screen,
   and inserts generated SVG/PNG templates & borders straight onto the active PressCraft canvas. */
(function () {
  'use strict';

  function openStudio() {
    if (!window.CraftStationeryStudio) return;
    window.CraftStationeryStudio.open({
      target: 'presscraft',
      onInsert: async ({ pngBlob, cfg }) => {
        try {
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

  function wireButtons() {
    const bordersTab = document.getElementById('tab-borders');
    if (bordersTab && !document.getElementById('pc-open-studio-btn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:8px 10px 4px;display:flex;gap:6px';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pc-open-studio-btn';
      btn.className = 'btn primary';
      btn.style.cssText = 'width:100%;font-size:12px';
      btn.textContent = '🎨 Templates, Spirograph Borders & 3D Visualizer';
      btn.onclick = openStudio;
      wrap.appendChild(btn);
      bordersTab.prepend(wrap);
    }

    const startFoot = document.querySelector('.start-foot');
    if (startFoot && !document.getElementById('pc-start-studio-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pc-start-studio-btn';
      btn.className = 'btn primary';
      btn.textContent = '🎨 Stationery & 3D Fold Visualizer';
      btn.onclick = openStudio;
      startFoot.appendChild(btn);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireButtons);
  else wireButtons();
})();
