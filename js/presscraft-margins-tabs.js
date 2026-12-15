/* PressCraft Interactive Page Margins (1-4), Indents & Tab Stops (js/presscraft-margins-tabs.js)
 * Classic QuarkXPress / PageMaker / Word / WordPerfect ruler & margin markers:
 * - Page Border / Margin Points 1 (Top), 2 (Right), 3 (Bottom), 4 (Left) shown on rulers & page
 * - Draggable First-Line Indent (▽), Left/Hanging Indent (△), and Right Indent (▲) on top ruler
 * - Draggable, clickable Tab Stop Points (L Left, ⊥ Center, ⅃ Right, ⊥. Decimal) on top ruler
 *   (drag to move, click to cycle alignment, double-click to remove, Shift+Click ruler to add)
 * - Synced numeric Margins, Indents & Tabs Studio panel (supports in/mm) */
(function () {
  'use strict';

  const notify = (m) => (window.PC && window.PC.ui && window.PC.ui.toast ? window.PC.ui.toast(m) : console.log('[PressCraft Margins]', m));
  const TAB_TYPES = [
    { id: 'left', glyph: 'L', name: 'Left Tab' },
    { id: 'center', glyph: '⊥', name: 'Center Tab' },
    { id: 'right', glyph: '⅃', name: 'Right Tab' },
    { id: 'decimal', glyph: '⊥.', name: 'Decimal Tab' },
  ];

  const UNITS = [
    { id: 'in', label: 'Inches (in)', mmPerUnit: 25.4, dec: 2 },
    { id: 'mm', label: 'Millimeters (mm)', mmPerUnit: 1, dec: 1 },
    { id: 'cm', label: 'Centimeters (cm)', mmPerUnit: 10, dec: 2 },
    { id: 'cc', label: 'Ciceros (cc)', mmPerUnit: 4.51165812456, dec: 2 },
    { id: 'pc', label: 'Picas (pc)', mmPerUnit: 25.4 / 6, dec: 2 },
    { id: 'pt', label: 'Points (pt)', mmPerUnit: 25.4 / 72, dec: 1 },
  ];
  let activeUnit = 'in';
  try { const su = localStorage.getItem('presscraft-margin-unit'); if (UNITS.some((u) => u.id === su)) activeUnit = su; } catch {}
  const unitMeta = () => UNITS.find((u) => u.id === activeUnit) || UNITS[0];
  const fmtUnit = (mm) => { const u = unitMeta(); return `${(mm / u.mmPerUnit).toFixed(u.dec)} ${u.id}`; };
  function setUnit(id) {
    if (!UNITS.some((u) => u.id === id)) return;
    activeUnit = id;
    try { localStorage.setItem('presscraft-margin-unit', id); } catch {}
    const corner = document.querySelector('.pc-ruler-corner');
    if (corner) corner.textContent = id;
    if (typeof window.PressCraftRedrawRulers === 'function') window.PressCraftRedrawRulers();
    renderMarkers();
    notify(`Ruler & margin units: ${unitMeta().label}`);
  }

  function openUnitContextMenu(x, y) {
    document.querySelectorAll('.pc-unit-ctx').forEach((e) => e.remove());
    const d = ensureDocMetrics();
    const menu = document.createElement('div');
    menu.className = 'pc-unit-ctx';
    menu.style.cssText = `position:fixed;left:${Math.min(innerWidth - 210, x)}px;top:${Math.min(innerHeight - 310, y)}px;width:196px;z-index:2147483030;background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:6px;box-shadow:0 12px 30px rgba(15,23,42,0.3);padding:5px;display:grid;gap:2px;font:12px/1.3 "Segoe UI",system-ui,sans-serif`;

    const addHdr = (t) => { const h = document.createElement('div'); h.style.cssText = 'font:700 10px/1.3 inherit;text-transform:uppercase;color:#077568;padding:3px 6px;letter-spacing:.04em'; h.textContent = t; menu.appendChild(h); };
    const addBtn = (lbl, active, fn) => {
      const b = document.createElement('button'); b.type = 'button';
      b.style.cssText = `text-align:left;padding:4px 8px;border:0;border-radius:4px;background:${active ? 'rgba(13,148,136,0.16)' : 'transparent'};color:var(--fg);font:${active ? '700' : '400'} 12px/1.3 inherit;cursor:pointer`;
      b.textContent = (active ? '✓ ' : '') + lbl;
      b.onmouseenter = () => { if (!active) b.style.background = 'rgba(13,148,136,0.1)'; };
      b.onmouseleave = () => { if (!active) b.style.background = 'transparent'; };
      b.onclick = () => { menu.remove(); fn(); };
      menu.appendChild(b);
    };

    addHdr('Measurement Units');
    UNITS.forEach((u) => addBtn(u.label, u.id === activeUnit, () => setUnit(u.id)));

    const hr = document.createElement('hr'); hr.style.cssText = 'border:0;border-top:1px solid var(--line);margin:3px 0'; menu.appendChild(hr);
    addHdr('Quick All-Margins');
    [['0.25 in (6.4 mm)', 6.35], ['0.50 in (12.7 mm)', 12.7], ['0.75 in (19.1 mm)', 19.05], ['1.00 in (25.4 mm)', 25.4]].forEach(([lbl, mm]) => {
      addBtn(lbl, false, () => {
        if (!d) return;
        d.margins = { top: mm, right: mm, bottom: mm, left: mm };
        window.PC.changed(); renderMarkers();
        notify(`All margins set to ${fmtUnit(mm)}.`);
      });
    });
    addBtn('Margins & Tabs Studio…', false, openMarginsTabsPanel);

    document.body.appendChild(menu);
  }

  let showMarginPoints = true;

  function ensureDocMetrics() {
    const d = window.PC && window.PC.doc;
    if (!d) return null;
    if (!d.margins) d.margins = { top: 12.7, right: 12.7, bottom: 12.7, left: 12.7 };
    if (!d.indents) d.indents = { first: 6.35, left: 0, right: 0 };
    if (!Array.isArray(d.tabStops)) {
      d.tabStops = [
        { posMm: 38.1, align: 'left' },
        { posMm: 88.9, align: 'center' },
        { posMm: 152.4, align: 'right' },
      ];
    }
    return d;
  }

  function applyIndentsToSelection() {
    const d = ensureDocMetrics();
    const c = window.PC && window.PC.canvas;
    const o = c && c.getActiveObject();
    if (!d || !o) return;
    if (o.kind === 'art' && o.art && d.stories && d.stories[o.art.story]) {
      d.stories[o.art.story].indent = Math.max(0, d.indents.first || 0);
      if (window.PC.flow) window.PC.flow(c, window.PC.cur);
      c.requestRenderAll();
    }
  }

  function clearOverlay() {
    document.querySelectorAll('#pc-margin-pts-ov, #pc-ruler-markers-h, #pc-ruler-markers-v').forEach((e) => e.remove());
  }

  function renderMarkers() {
    const d = ensureDocMetrics();
    const frame = document.getElementById('frame');
    const desk = document.getElementById('desk');
    const topR = document.querySelector('.pc-ruler-top');
    const leftR = document.querySelector('.pc-ruler-left');
    if (!d || !frame || !desk || !topR || !leftR || !showMarginPoints) {
      clearOverlay();
      return;
    }

    const pan = d.panels[window.PC.cur];
    if (!pan) return;
    const fr = frame.getBoundingClientRect();
    const W = fr.width > 10 ? fr.width : (pan.w * (window.PC.DPI / 25.4) * (window.PC.zoom || 1));
    const H = fr.height > 10 ? fr.height : (pan.h * (window.PC.DPI / 25.4) * (window.PC.zoom || 1));
    const pxPerMm = W / Math.max(0.001, pan.w);
    const z = W / Math.max(1, window.PC.px(pan.w));
    const m = d.margins;

    // 1. Page Border / Margin Points Overlay (1=Top, 2=Right, 3=Bottom, 4=Left) directly on #frame
    let ov = document.getElementById('pc-margin-pts-ov');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'pc-margin-pts-ov';
      ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:14;overflow:visible';
      frame.appendChild(ov);
    }
    ov.innerHTML = '';

    const mTop = Math.max(0, Math.min(H * 0.45, m.top * pxPerMm));
    const mRight = Math.max(0, Math.min(W * 0.45, m.right * pxPerMm));
    const mBot = Math.max(0, Math.min(H * 0.45, m.bottom * pxPerMm));
    const mLeft = Math.max(0, Math.min(W * 0.45, m.left * pxPerMm));

    // Inner printable margin frame
    const box = document.createElement('div');
    box.className = 'pc-margin-box';
    box.style.cssText = `position:absolute;left:${mLeft}px;top:${mTop}px;right:${mRight}px;bottom:${mBot}px;border:1px dashed rgba(7,117,104,0.68);pointer-events:none;box-sizing:border-box`;
    ov.appendChild(box);

    // Draggable Page Border Points: 1 (Top), 2 (Right), 3 (Bottom), 4 (Left)
    const mkEdgePt = (num, side, x, y, cursor, title) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'pc-margin-pt';
      b.dataset.marginSide = side;
      b.textContent = String(num);
      b.title = `${title} — drag to resize margin`;
      b.style.cssText = `position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%);width:17px;height:17px;border-radius:50%;border:1.5px solid #fff;background:#077568;color:#fff;font:700 9.5px/14px "Segoe UI",system-ui,sans-serif;padding:0;cursor:${cursor};pointer-events:auto;box-shadow:0 1px 4px rgba(0,0,0,0.35);z-index:16`;
      b.addEventListener('mousedown', (e) => {
        e.preventDefault(); e.stopPropagation();
        const startX = e.clientX, startY = e.clientY;
        const startVal = m[side];
        const onMove = (ev) => {
          const dx = (ev.clientX - startX) / pxPerMm;
          const dy = (ev.clientY - startY) / pxPerMm;
          let nv = startVal;
          if (side === 'top') nv = startVal + dy;
          else if (side === 'bottom') nv = startVal - dy;
          else if (side === 'left') nv = startVal + dx;
          else if (side === 'right') nv = startVal - dx;
          m[side] = Math.round(Math.max(2, Math.min(Math.min(pan.w, pan.h) * 0.4, nv)) * 10) / 10;
          renderMarkers();
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          window.PC.changed();
          notify(`Margin ${num} (${side}): ${fmtUnit(m[side])} (${m[side].toFixed(1)} mm)`);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
      b.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); openUnitContextMenu(e.clientX, e.clientY); });
      ov.appendChild(b);
    };

    mkEdgePt(1, 'top', W / 2, mTop, 'ns-resize', `Border 1 · Top Margin (${fmtUnit(m.top)})`);
    mkEdgePt(2, 'right', W - mRight, H / 2, 'ew-resize', `Border 2 · Right Margin (${fmtUnit(m.right)})`);
    mkEdgePt(3, 'bottom', W / 2, H - mBot, 'ns-resize', `Border 3 · Bottom Margin (${fmtUnit(m.bottom)})`);
    mkEdgePt(4, 'left', mLeft, H / 2, 'ew-resize', `Border 4 · Left Margin (${fmtUnit(m.left)})`);

    // 1b. Selected Object Margin-Projection Highlight Lines (shows exact Top/Bottom/Left/Right hits on margins & rulers!)
    const c = window.PC && window.PC.canvas;
    const selObj = c && c.getActiveObject();
    let vLayer = document.getElementById('pc-ruler-markers-v');
    if (!vLayer) {
      vLayer = document.createElement('div');
      vLayer.id = 'pc-ruler-markers-v';
      vLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:35;overflow:visible';
      leftR.appendChild(vLayer);
    }
    vLayer.innerHTML = '';

    const tr = topR.getBoundingClientRect();
    const lr = leftR.getBoundingClientRect();
    const pageLeftInRuler = fr.left - tr.left;
    const pageTopInRuler = fr.top - lr.top;

    let hLayer = document.getElementById('pc-ruler-markers-h');
    if (!hLayer) {
      hLayer = document.createElement('div');
      hLayer.id = 'pc-ruler-markers-h';
      hLayer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:35;overflow:visible';
      topR.appendChild(hLayer);
    }
    hLayer.innerHTML = '';

    if (selObj && selObj.visible !== false) {
      const ob = selObj.getBoundingRect(true, true);
      const sx1 = ob.left * z, sy1 = ob.top * z;
      const sx2 = (ob.left + ob.width) * z, sy2 = (ob.top + ob.height) * z;
      const col = '#f59e0b';

      // Horizontal & vertical projection hairlines hitting all 4 page margins
      const mkLine = (css) => { const d2 = document.createElement('div'); d2.className = 'pc-sel-proj'; d2.style.cssText = css; ov.appendChild(d2); };
      mkLine(`position:absolute;left:0;right:0;top:${sy1}px;height:0;border-top:1px dashed ${col};pointer-events:none`);
      mkLine(`position:absolute;left:0;right:0;top:${sy2}px;height:0;border-top:1px dashed ${col};pointer-events:none`);
      mkLine(`position:absolute;top:0;bottom:0;left:${sx1}px;width:0;border-left:1px dashed ${col};pointer-events:none`);
      mkLine(`position:absolute;top:0;bottom:0;left:${sx2}px;width:0;border-left:1px dashed ${col};pointer-events:none`);

      // Highlight bars directly on Top & Left margins showing exact span
      mkLine(`position:absolute;left:${sx1}px;width:${Math.max(2, sx2 - sx1)}px;top:${mTop - 1}px;height:3px;background:${col};border-radius:2px;pointer-events:none`);
      mkLine(`position:absolute;left:${sx1}px;width:${Math.max(2, sx2 - sx1)}px;top:${H - mBot - 1}px;height:3px;background:${col};border-radius:2px;pointer-events:none`);
      mkLine(`position:absolute;top:${sy1}px;height:${Math.max(2, sy2 - sy1)}px;left:${mLeft - 1}px;width:3px;background:${col};border-radius:2px;pointer-events:none`);
      mkLine(`position:absolute;top:${sy1}px;height:${Math.max(2, sy2 - sy1)}px;left:${W - mRight - 1}px;width:3px;background:${col};border-radius:2px;pointer-events:none`);

      // Highlight span bands on Top & Left Rulers
      const hSpan = document.createElement('div');
      hSpan.className = 'pc-ruler-sel-span';
      hSpan.style.cssText = `position:absolute;left:${pageLeftInRuler + sx1}px;width:${Math.max(2, sx2 - sx1)}px;top:0;bottom:0;background:rgba(245,158,11,0.32);border-left:1.5px solid ${col};border-right:1.5px solid ${col};pointer-events:none`;
      hLayer.appendChild(hSpan);

      const vSpan = document.createElement('div');
      vSpan.className = 'pc-ruler-sel-span';
      vSpan.style.cssText = `position:absolute;top:${pageTopInRuler + sy1}px;height:${Math.max(2, sy2 - sy1)}px;left:0;right:0;background:rgba(245,158,11,0.32);border-top:1.5px solid ${col};border-bottom:1.5px solid ${col};pointer-events:none`;
      vLayer.appendChild(vSpan);
    }

    // Draggable Indent Markers on Top Ruler
    const mkIndent = (id, glyph, posMm, topPx, color, tip) => {
      const x = pageLeftInRuler + posMm * pxPerMm;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'pc-indent-pt';
      el.dataset.indent = id;
      el.textContent = glyph;
      el.title = tip;
      el.style.cssText = `position:absolute;left:${x}px;top:${topPx}px;transform:translateX(-50%);border:0;background:transparent;color:${color};font:700 11px/1 "Segoe UI",sans-serif;padding:0 2px;cursor:ew-resize;pointer-events:auto;text-shadow:0 0 2px #fff`;
      el.addEventListener('mousedown', (e) => {
        e.preventDefault(); e.stopPropagation();
        const sx = e.clientX;
        const startMm = id === 'first' ? d.indents.first : id === 'left' ? d.indents.left : d.indents.right;
        const onMove = (ev) => {
          const dMm = (ev.clientX - sx) / pxPerMm;
          if (id === 'first') d.indents.first = Math.round(Math.max(0, Math.min(pan.w * 0.4, startMm + dMm)) * 10) / 10;
          else if (id === 'left') d.indents.left = Math.round(Math.max(0, Math.min(pan.w * 0.4, startMm + dMm)) * 10) / 10;
          else d.indents.right = Math.round(Math.max(0, Math.min(pan.w * 0.4, startMm - dMm)) * 10) / 10;
          renderMarkers();
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          applyIndentsToSelection();
          window.PC.changed();
          const curVal = id === 'first' ? d.indents.first : id === 'left' ? d.indents.left : d.indents.right;
          notify(`${tip.split(' —')[0]}: ${(curVal / 25.4).toFixed(2)} in (${curVal.toFixed(1)} mm)`);
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
      hLayer.appendChild(el);
    };

    mkIndent('first', '▼', m.left + (d.indents.first || 0), 0, '#077568', 'First-Line Indent — drag horizontally');
    mkIndent('left', '▲', m.left + (d.indents.left || 0), 8, '#0284c7', 'Left / Hanging Indent — drag horizontally');
    mkIndent('right', '▲', pan.w - m.right - (d.indents.right || 0), 8, '#7c3aed', 'Right Indent — drag horizontally');

    // Draggable & Clickable Tab Stop Points on Top Ruler
    d.tabStops.forEach((tab, idx) => {
      const tm = TAB_TYPES.find((t) => t.id === tab.align) || TAB_TYPES[0];
      const x = pageLeftInRuler + tab.posMm * pxPerMm;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'pc-tab-pt';
      el.dataset.tabIdx = String(idx);
      el.textContent = tm.glyph;
      el.title = `Tab ${idx + 1} (${tm.name} @ ${(tab.posMm / 25.4).toFixed(2)}") — drag to move, click to cycle type, dbl-click to remove`;
      el.style.cssText = `position:absolute;left:${x}px;top:3px;transform:translateX(-50%);border:0;background:rgba(15,23,42,0.85);color:#2dd4bf;border-radius:2px;font:700 9.5px/12px "Segoe UI",sans-serif;padding:0 3px;cursor:ew-resize;pointer-events:auto`;

      let dragged = false;
      el.addEventListener('mousedown', (e) => {
        e.preventDefault(); e.stopPropagation();
        dragged = false;
        const sx = e.clientX, startMm = tab.posMm;
        const onMove = (ev) => {
          if (Math.abs(ev.clientX - sx) > 3) dragged = true;
          tab.posMm = Math.round(Math.max(4, Math.min(pan.w - 4, startMm + (ev.clientX - sx) / pxPerMm)) * 10) / 10;
          renderMarkers();
        };
        const onUp = () => {
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          if (dragged) {
            window.PC.changed();
            notify(`Tab ${idx + 1} (${tm.name}) moved to ${(tab.posMm / 25.4).toFixed(2)} in (${tab.posMm.toFixed(1)} mm)`);
          }
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
      el.onclick = (e) => {
        e.stopPropagation();
        if (dragged) return;
        const curIdx = TAB_TYPES.findIndex((t) => t.id === tab.align);
        const next = TAB_TYPES[(curIdx + 1) % TAB_TYPES.length];
        tab.align = next.id;
        window.PC.changed();
        renderMarkers();
        notify(`Tab ${idx + 1} changed to ${next.name} (${next.glyph}).`);
      };
      el.ondblclick = (e) => {
        e.stopPropagation();
        d.tabStops.splice(idx, 1);
        window.PC.changed();
        renderMarkers();
        notify(`Removed Tab Stop #${idx + 1}.`);
      };
      hLayer.appendChild(el);
    });
  }

  /* --- Numeric Margins (1-4), Indents & Tab Stops Studio Panel --- */
  function openMarginsTabsPanel() {
    const old = document.getElementById('pc-mt-pop');
    if (old) { old.remove(); return; }
    const d = ensureDocMetrics();
    if (!d) return;

    const pop = document.createElement('div');
    pop.id = 'pc-mt-pop';
    pop.className = 'pc-dtp-pop';
    pop.style.cssText = 'position:fixed;right:268px;top:114px;width:352px;max-height:78vh;overflow:auto;z-index:2147483020;background:var(--panel);border:1px solid var(--line);border-radius:7px;box-shadow:0 16px 40px rgba(15,23,42,0.3);font:12px/1.35 "Segoe UI",system-ui,sans-serif;color:var(--fg)';

    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:linear-gradient(90deg,#075e54,#14363a);color:#fff';
    hd.innerHTML = '<div><strong style="font-size:12.5px">Page Margins (1–4), Indents &amp; Tabs</strong><div style="font-size:10.5px;color:#b7d4d2">QuarkXPress / WordPerfect Ruler &amp; Border Points</div></div>';
    const bX = document.createElement('button'); bX.type = 'button'; bX.className = 'pc-pro-btn';
    bX.style.cssText = 'color:#fff;background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.3)'; bX.textContent = '✕';
    bX.onclick = () => pop.remove();
    hd.appendChild(bX);

    const body = document.createElement('div');
    body.style.cssText = 'padding:10px 12px;display:grid;gap:9px';

    function renderBody() {
      body.innerHTML = '';
      const evalMm = (txt) => (window.PC && window.PC.parseToMm ? window.PC.parseToMm(txt, activeUnit) : parseFloat(txt) * 25.4);

      // Toggle visibility
      const chk = document.createElement('label');
      chk.style.cssText = 'display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = showMarginPoints;
      cb.onchange = () => { showMarginPoints = cb.checked; renderMarkers(); };
      chk.append(cb, document.createTextNode('Show Page Border Points (1–4), Indents & Tab Stops'));

      // 1. Page Border / Margin Points 1-4
      const mGrid = document.createElement('div');
      mGrid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px;border:1px solid var(--line);border-radius:5px;background:var(--bg)';
      [['1 · Top Margin', 'top'], ['2 · Right Margin', 'right'], ['3 · Bottom Margin', 'bottom'], ['4 · Left Margin', 'left']].forEach(([lbl, k]) => {
        const w = document.createElement('label'); w.style.cssText = 'display:grid;gap:2px;font-size:11px;color:var(--muted)';
        w.textContent = lbl;
        const inp = document.createElement('input'); inp.className = 'input'; inp.value = (d.margins[k] / 25.4).toFixed(2) + ' in';
        inp.onchange = () => {
          const v = evalMm(inp.value);
          if (isFinite(v) && v >= 0) { d.margins[k] = Math.round(v * 10) / 10; window.PC.changed(); renderMarkers(); renderBody(); }
        };
        w.appendChild(inp); mGrid.appendChild(w);
      });

      // 2. Paragraph Indents
      const iGrid = document.createElement('div');
      iGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:8px;border:1px solid var(--line);border-radius:5px;background:var(--bg)';
      [['First-Line ▼', 'first'], ['Left ▲', 'left'], ['Right ▲', 'right']].forEach(([lbl, k]) => {
        const w = document.createElement('label'); w.style.cssText = 'display:grid;gap:2px;font-size:10.5px;color:var(--muted)';
        w.textContent = lbl;
        const inp = document.createElement('input'); inp.className = 'input'; inp.value = ((d.indents[k] || 0) / 25.4).toFixed(2) + ' in';
        inp.onchange = () => {
          const v = evalMm(inp.value);
          if (isFinite(v) && v >= 0) { d.indents[k] = Math.round(v * 10) / 10; applyIndentsToSelection(); window.PC.changed(); renderMarkers(); renderBody(); }
        };
        w.appendChild(inp); iGrid.appendChild(w);
      });

      // 3. Tab Stops List + Add New Tab Stop
      const tBox = document.createElement('div');
      tBox.style.cssText = 'display:grid;gap:5px;padding:8px;border:1px solid var(--line);border-radius:5px;background:var(--bg)';
      tBox.innerHTML = '<div style="font-weight:700;font-size:10.5px;text-transform:uppercase;color:#077568;letter-spacing:.04em">Tab Stops (L · ⊥ · ⅃ · ⊥.)</div>';
      d.tabStops.forEach((tab, idx) => {
        const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:5px';
        const pos = document.createElement('input'); pos.className = 'input'; pos.style.width = '76px'; pos.value = (tab.posMm / 25.4).toFixed(2) + ' in';
        pos.onchange = () => { const v = evalMm(pos.value); if (isFinite(v) && v > 0) { tab.posMm = Math.round(v * 10) / 10; window.PC.changed(); renderMarkers(); } };
        const sel = document.createElement('select'); sel.className = 'input'; sel.style.flex = '1';
        TAB_TYPES.forEach((tt) => { const o = document.createElement('option'); o.value = tt.id; o.textContent = `${tt.glyph} ${tt.name}`; if (tt.id === tab.align) o.selected = true; sel.appendChild(o); });
        sel.onchange = () => { tab.align = sel.value; window.PC.changed(); renderMarkers(); };
        const del = document.createElement('button'); del.type = 'button'; del.className = 'pc-pro-btn'; del.textContent = '✕';
        del.onclick = () => { d.tabStops.splice(idx, 1); window.PC.changed(); renderMarkers(); renderBody(); };
        r.append(pos, sel, del);
        tBox.appendChild(r);
      });

      const addRow = document.createElement('div'); addRow.style.cssText = 'display:flex;gap:5px;margin-top:3px';
      const newPos = document.createElement('input'); newPos.className = 'input'; newPos.placeholder = 'e.g. 2.5 in or 65 mm'; newPos.style.flex = '1';
      const bAdd = document.createElement('button'); bAdd.type = 'button'; bAdd.className = 'pc-pro-btn pri'; bAdd.textContent = '+ Add Tab';
      bAdd.onclick = () => {
        const v = evalMm(newPos.value || '2.0 in');
        if (!isFinite(v) || v <= 0) return;
        d.tabStops.push({ posMm: Math.round(v * 10) / 10, align: 'left' });
        d.tabStops.sort((a, b) => a.posMm - b.posMm);
        window.PC.changed(); renderMarkers(); renderBody();
        notify(`Added Tab Stop at ${(v / 25.4).toFixed(2)} in.`);
      };
      addRow.append(newPos, bAdd);
      tBox.appendChild(addRow);

      body.append(chk, mGrid, iGrid, tBox);
    }

    pop.append(hd, body);
    document.body.appendChild(pop);
    renderBody();
    renderMarkers();
  }

  // Re-sync markers on zoom, scroll, resize, selection, object move, or panel switch
  let tries = 0;
  const iv = setInterval(() => {
    const c = window.PC && window.PC.canvas;
    const desk = document.getElementById('desk');
    if (c && !c.__pcMarginPtsHooked) {
      c.__pcMarginPtsHooked = true;
      ['after:render', 'selection:created', 'selection:updated', 'selection:cleared', 'object:moving', 'object:scaling'].forEach((ev) => {
        c.on(ev, () => { if (!window.PC.exporting) renderMarkers(); });
      });
      if (window.PC.on) window.PC.on('panel', renderMarkers);
      if (desk) desk.addEventListener('scroll', renderMarkers);
      window.addEventListener('resize', renderMarkers);

      // Right-click on Top Ruler, Left Ruler, or Ruler Corner opens Unit & Margin Menu (in/mm/cm/cc/pc/pt)
      document.querySelectorAll('.pc-ruler-top, .pc-ruler-left, .pc-ruler-corner').forEach((el) => {
        el.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); openUnitContextMenu(e.clientX, e.clientY); });
      });
      document.addEventListener('mousedown', (e) => {
        if (!e.target.closest('.pc-unit-ctx')) document.querySelectorAll('.pc-unit-ctx').forEach((m) => m.remove());
      });
      const corner = document.querySelector('.pc-ruler-corner');
      if (corner) corner.textContent = activeUnit;
      renderMarkers();
    }
    if (++tries > 40) clearInterval(iv);
  }, 300);

  window.PressCraftMarginsTabs = {
    open: openMarginsTabsPanel,
    renderMarkers,
    setUnit,
    openUnitContextMenu,
    toggle() { showMarginPoints = !showMarginPoints; renderMarkers(); notify(showMarginPoints ? 'Page Margin Points (1–4), Indents & Tabs ON.' : 'Margin & Tab Markers OFF.'); },
  };
})();
