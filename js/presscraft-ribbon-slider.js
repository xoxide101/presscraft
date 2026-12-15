/* PressCraft 3-Layer Ribbon Profile Slider (js/presscraft-ribbon-slider.js)
 * Adds a smooth horizontal Office <-> Publisher <-> QuarkXPress (+ All) command-layer slider
 * directly onto the Ribbon tab bar so EVERY ribbon tab can dynamically switch between:
 *   0: Office / Word commands
 *   1: Microsoft Publisher commands
 *   2: QuarkXPress Pro commands
 *   3 (All): Show all command layers side-by-side */
(function () {
  'use strict';

  const KEY = 'presscraft-ribbon-layer-v1';
  const LAYERS = ['office', 'publisher', 'quark', 'designcraft', 'all'];
  const LABELS = { office: 'Office', publisher: 'Publisher', quark: 'QuarkXPress', designcraft: 'DesignCraft', all: 'All' };

  let activeLayer = 'all';
  try {
    const sv = localStorage.getItem(KEY);
    if (LAYERS.includes(sv)) activeLayer = sv;
  } catch {}

  // Classify each ribbon group name into Office / Publisher / QuarkXPress / DesignCraft (InDesign) layer(s)
  function classifyGroup(name) {
    const n = String(name || '').toLowerCase();
    // Explicit DesignCraft / Adobe InDesign groups
    if (/^(designcraft|boolean mask)/.test(n)) return ['designcraft'];
    // Explicit Office / Word groups
    if (/^(clipboard|word font|paragraph|editing|office |font$|text box|file$|view$|pages$)/.test(n)) return ['office'];
    // Explicit Publisher groups
    if (/^(publisher|picture layouts|templates & proof|look$|title styles|curved text|for this project|special$)/.test(n)) {
      if (/^(templates & proof|picture layouts)/.test(n)) return ['publisher', 'designcraft'];
      return ['publisher'];
    }
    // Explicit QuarkXPress & shared pro DTP groups
    if (/^(quark|boolean|transform|guides & units|typography & content|studio$|kerning|char width|super \/ sub|weight & slant|order & lock|align & distribute|print$)/.test(n)) {
      if (/^(order & lock|align & distribute|print$|weight & slant|super \/ sub|studio$|kerning|char width)/.test(n)) return ['office', 'publisher', 'quark', 'designcraft'];
      if (/^(guides & units|typography & content|transform)/.test(n)) return ['publisher', 'quark', 'designcraft'];
      return ['quark'];
    }
    return ['office', 'publisher', 'quark', 'designcraft'];
  }

  function applyRibbonLayer() {
    const panels = document.querySelectorAll('.crb-panel');
    if (!panels.length) return;

    panels.forEach((panel) => {
      const list = [...panel.querySelectorAll('.crb-group')];
      if (!list.length) return;
      if (activeLayer === 'all') {
        list.forEach((g) => { g.style.display = ''; });
        return;
      }
      let shown = 0;
      list.forEach((g) => {
        const gName = (g.getAttribute('aria-label') || g.dataset.groupName || '').trim();
        g.dataset.groupName = gName;
        const tags = classifyGroup(gName);
        const match = tags.includes(activeLayer);
        g.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      // Safety fallback: if a tab has 0 matching groups for this layer, show all groups in that tab
      if (shown === 0) list.forEach((g) => { g.style.display = ''; });
    });

    // Sync slider UI
    const sl = document.getElementById('pc-rib-slider');
    if (sl) sl.value = String(LAYERS.indexOf(activeLayer));
    document.querySelectorAll('#pc-rib-switcher .pc-rs-pill').forEach((b) => {
      const on = b.dataset.layer === activeLayer;
      b.style.background = on ? '#077568' : 'transparent';
      b.style.color = on ? '#ffffff' : 'var(--fg, #334155)';
      b.style.borderColor = on ? '#0d9488' : 'transparent';
    });
  }

  function setLayer(layer) {
    if (!LAYERS.includes(layer)) return;
    activeLayer = layer;
    try { localStorage.setItem(KEY, layer); } catch {}
    applyRibbonLayer();
    setTimeout(updateRibbonScrollArrows, 20);
    if (window.PC && window.PC.ui && window.PC.ui.toast) {
      window.PC.ui.toast(`Ribbon Layer: ${LABELS[layer]}`);
    }
  }

  function mountSlider() {
    const tabBar = document.querySelector('.crb-tabs');
    if (!tabBar || document.getElementById('pc-rib-switcher')) return;

    const wrap = document.createElement('div');
    wrap.id = 'pc-rib-switcher';
    wrap.title = 'Slide left to right to switch Ribbon command layers: Office · Publisher · QuarkXPress · All';
    wrap.style.cssText = 'margin-left:auto;display:inline-flex;align-items:center;gap:4px;padding:1px 6px;border-radius:5px;border:1px solid var(--line,#cbd5e1);background:var(--bg,#eef2f6);font:600 10.5px/1.2 "Segoe UI",system-ui,sans-serif';

    const mkPill = (id) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'pc-rs-pill'; b.dataset.layer = id;
      b.textContent = LABELS[id];
      b.style.cssText = 'border:1px solid transparent;border-radius:3px;padding:2px 6px;cursor:pointer;font:inherit;transition:background .12s';
      b.onclick = () => setLayer(id);
      return b;
    };

    const sl = document.createElement('input');
    sl.id = 'pc-rib-slider'; sl.type = 'range'; sl.min = '0'; sl.max = '4'; sl.step = '1';
    sl.value = String(LAYERS.indexOf(activeLayer));
    sl.style.cssText = 'width:68px;accent-color:#077568;cursor:pointer;margin:0 2px';
    sl.setAttribute('aria-label', 'Ribbon command layer slider: Office, Publisher, QuarkXPress, DesignCraft, All');
    sl.oninput = () => setLayer(LAYERS[Number(sl.value)] || 'all');

    wrap.append(mkPill('office'), mkPill('publisher'), mkPill('quark'), mkPill('designcraft'), sl, mkPill('all'));
    tabBar.appendChild(wrap);

    // Re-apply whenever user clicks any ribbon tab
    tabBar.addEventListener('click', (e) => {
      if (e.target.closest('#pc-rib-switcher')) return;
      setTimeout(() => { applyRibbonLayer(); updateRibbonScrollArrows(); }, 15);
    });
    mountRibbonScrollArrows();
    applyRibbonLayer();
    setTimeout(updateRibbonScrollArrows, 20);
    updateRibbonScrollArrows();
  }

  /* --- Microsoft Office < > Horizontal Ribbon Scroll Chevrons --- */
  function getActivePanel() {
    return [...document.querySelectorAll('.crb-panel')].find((p) => !p.hidden && p.offsetParent !== null) || null;
  }

  function updateRibbonScrollArrows() {
    const L = document.getElementById('pc-rib-scroll-l');
    const R = document.getElementById('pc-rib-scroll-r');
    const p = getActivePanel();
    if (!L || !R) return;
    if (!p) { L.hidden = true; R.hidden = true; return; }
    const overflow = p.scrollWidth > p.clientWidth + 4;
    L.hidden = !overflow || p.scrollLeft <= 2;
    R.hidden = !overflow || p.scrollLeft + p.clientWidth >= p.scrollWidth - 2;
  }

  function mountRibbonScrollArrows() {
    const crb = document.querySelector('.crb');
    if (!crb || document.getElementById('pc-rib-scroll-l')) return;
    crb.style.position = crb.style.position || 'relative';

    const mkArrow = (id, dir, glyph, title) => {
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.className = 'pc-rib-scroll';
      b.textContent = glyph; b.title = title; b.hidden = true;
      b.style.cssText = `position:absolute;${dir < 0 ? 'left:0' : 'right:0'};bottom:0;height:66px;width:22px;z-index:25;border:0;${dir < 0 ? 'border-right' : 'border-left'}:1px solid var(--line,#cbd5e1);background:linear-gradient(${dir < 0 ? '90deg' : '270deg'},var(--panel,#f1f3f6) 70%,rgba(241,243,246,0.7));color:var(--fg,#0f172a);font:700 16px/1 "Segoe UI",sans-serif;cursor:pointer;display:grid;place-items:center;box-shadow:0 0 8px rgba(15,23,42,0.14)`;
      b.onclick = () => {
        const p = getActivePanel();
        if (!p) return;
        p.scrollBy({ left: dir * 240, behavior: 'smooth' });
        setTimeout(updateRibbonScrollArrows, 220);
      };
      crb.appendChild(b);
      return b;
    };

    mkArrow('pc-rib-scroll-l', -1, '‹', 'Scroll ribbon left');
    mkArrow('pc-rib-scroll-r', 1, '›', 'Scroll ribbon right');

    document.querySelectorAll('.crb-panel').forEach((p) => {
      p.style.overflowX = 'auto';
      p.style.scrollbarWidth = 'none';
      p.addEventListener('scroll', updateRibbonScrollArrows);
    });
    window.addEventListener('resize', updateRibbonScrollArrows);
  }

  let tries = 0;
  const iv = setInterval(() => {
    mountSlider();
    if (document.getElementById('pc-rib-switcher') || ++tries > 30) clearInterval(iv);
  }, 200);

  window.PressCraftRibbonSlider = { setLayer, apply: () => { applyRibbonLayer(); updateRibbonScrollArrows(); }, getLayer: () => activeLayer, updateArrows: updateRibbonScrollArrows };
})();
