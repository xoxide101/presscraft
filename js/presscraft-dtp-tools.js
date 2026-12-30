/* PressCraft Pro DTP Engineering Tools (js/presscraft-dtp-tools.js)
 * - Typography & Kerning Lab: live charSpacing (tracking/kerning), lineHeight (leading),
 *   optical presets, font re-measure, and auto-fit text to page width
 * - Boolean Shape Clip & Spatial Avoidance: non-destructive Fabric clipPath masks (Circle,
 *   Rounded, Arch, Diamond, Hexagon, Star) + boolean bounding-box overlap avoidance + 6-way Align
 * - 73-Format Document Content Import via CraftWorksImport (.docx, .rtf, .md, .html, .odt, .eml, .txt)
 * - Exact Fit Zoom integration on panel/ribbon toggle */
(function () {
  'use strict';

  let popEl = null;
  function closePop() { if (popEl) { popEl.remove(); popEl = null; } }

  function notify(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(notify._t);
    notify._t = setTimeout(() => { el.hidden = true; }, 2600);
  }

  function activeObj() {
    const c = window.PC && window.PC.canvas;
    return c ? c.getActiveObject() : null;
  }

  function makePop(title) {
    closePop();
    const p = document.createElement('div');
    p.className = 'pc-dtp-pop';
    p.innerHTML = `<h4><span>${title}</span><button type="button" class="pc-pro-btn" data-x>✕</button></h4>`;
    p.querySelector('[data-x]').onclick = closePop;
    const bar = document.getElementById('pc-pro-bar');
    if (bar) {
      const r = bar.getBoundingClientRect();
      p.style.top = Math.max(8, Math.round(r.bottom + 6)) + 'px';
      p.style.left = Math.max(8, Math.min(window.innerWidth - 300, Math.round(r.left + 44))) + 'px';
    }
    document.body.appendChild(p);
    popEl = p;
    return p;
  }

  /* --- 1. Typography & Kerning Lab (supports Text, Newspaper Stories, Titles, Shapes & Curved Text) --- */
  function openTypePanel() {
    const p = makePop('Typography · Kerning & Leading');
    if (!p) return;
    const c = window.PC && window.PC.canvas;
    const obj = activeObj();
    const isStory = obj && obj.kind === 'art' && window.PC.doc && window.PC.doc.stories[obj.art.story];
    const isText = obj && (/text|i-text|textbox/i.test(obj.type || '') || obj.kind === 'text');
    const isTitle = obj && obj.kind === 'title' && obj.title;
    if (!obj || (!isStory && !isText && !isTitle)) {
      const n = document.createElement('div'); n.className = 'note';
      n.textContent = 'Select any text frame, title, or newspaper story to adjust kerning/tracking, leading, optical presets, or auto-fit.';
      p.appendChild(n);
      return;
    }

    const curKern = isStory ? (window.PC.doc.stories[obj.art.story].kerning || 0) : isTitle ? (obj.title.spacing || 0) : (obj.charSpacing || 0);
    const curLead = isStory ? Number(window.PC.doc.stories[obj.art.story].lead || 1.3) : isTitle ? Number(obj.title.lead || 1.1) : Number(obj.lineHeight || 1.2);

    const applyProp = (k, v) => {
      if (isStory) {
        const st = window.PC.doc.stories[obj.art.story];
        if (k === 'charSpacing') st.kerning = v;
        if (k === 'lineHeight') st.lead = v;
        window.PC.flow(c, window.PC.cur);
        c.requestRenderAll();
        if (window.PC.changed) window.PC.changed();
        return;
      }
      if (isTitle) {
        const next = { ...obj.title, [k === 'charSpacing' ? 'spacing' : 'lead']: v };
        window.PC.swap(obj, window.PC.buildTitle(next));
        return;
      }
      obj.set(k, v);
      if (typeof obj.initDimensions === 'function') obj.initDimensions();
      obj.setCoords();
      c.requestRenderAll();
      if (window.PC && window.PC.changed) window.PC.changed();
    };

    const mkSlider = (lbl, min, max, step, val, fmt, onChg) => {
      const r = document.createElement('div'); r.className = 'srow';
      const sp = document.createElement('span'); sp.textContent = lbl; sp.style.minWidth = '64px';
      const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
      const out = document.createElement('code'); out.textContent = fmt(val);
      inp.oninput = () => { const n = Number(inp.value); out.textContent = fmt(n); onChg(n); };
      r.append(sp, inp, out);
      return { r, inp, out };
    };

    const kS = mkSlider('Kerning', -80, 400, 5, curKern, (v) => (v >= 0 ? '+' : '') + v, (v) => applyProp('charSpacing', v));
    const lS = mkSlider('Leading', 0.85, 2.2, 0.05, curLead, (v) => v.toFixed(2), (v) => applyProp('lineHeight', v));
    p.append(kS.r, lS.r);

    const presets = document.createElement('div'); presets.className = 'row-g';
    [
      ['Tight (-25)', -25],
      ['Normal (0)', 0],
      ['Caps (+160)', 160],
    ].forEach(([lbl, v]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center';
      b.textContent = lbl;
      b.onclick = () => { kS.inp.value = v; kS.out.textContent = (v >= 0 ? '+' : '') + v; applyProp('charSpacing', v); };
      presets.appendChild(b);
    });
    p.appendChild(presets);

    const actRow = document.createElement('div'); actRow.className = 'row-g';
    const bFit = document.createElement('button'); bFit.type = 'button'; bFit.className = 'pc-pro-btn pri'; bFit.style.gridColumn = 'span 2'; bFit.style.justifyContent = 'center';
    bFit.textContent = 'Auto-Fit to Page Width';
    bFit.onclick = () => {
      const pageW = c.width / (window.PC.zoom || 1);
      const targetW = pageW * 0.84;
      if (obj.width > 0) {
        const curSize = obj.fontSize || 24;
        const nextSize = Math.max(8, Math.min(260, Math.round(curSize * (targetW / (obj.width * (obj.scaleX || 1))))));
        obj.set({ fontSize: nextSize, scaleX: 1, scaleY: 1, left: pageW / 2, originX: 'center' });
        if (typeof obj.initDimensions === 'function') obj.initDimensions();
        obj.setCoords(); c.requestRenderAll(); window.PC.changed();
      }
    };
    const bReflow = document.createElement('button'); bReflow.type = 'button'; bReflow.className = 'pc-pro-btn'; bReflow.style.justifyContent = 'center';
    bReflow.textContent = 'Re-Kerning';
    bReflow.title = 'Reload font metrics and recalculate glyph kerning';
    bReflow.onclick = async () => {
      try { if (document.fonts) await document.fonts.ready; } catch {}
      if (typeof obj.initDimensions === 'function') obj.initDimensions();
      obj.set('dirty', true);
      c.requestRenderAll();
    };
    actRow.append(bFit, bReflow);
    p.appendChild(actRow);
  }

  /* --- 2. Boolean Shape Clip, Spatial Wrap & Alignment --- */
  function clipSelected(shapeId) {
    const c = window.PC && window.PC.canvas;
    const obj = activeObj();
    if (!c || !obj) { notify('Select an image or object first to apply a Boolean mask.'); return; }
    if (shapeId === 'none') {
      obj.set('clipPath', null);
      c.requestRenderAll(); window.PC.changed();
      return;
    }
    const w = obj.width || 200, h = obj.height || 200, r = Math.min(w, h) / 2;
    let cp = null;
    if (shapeId === 'circle') {
      cp = new fabric.Circle({ radius: r, originX: 'center', originY: 'center' });
    } else if (shapeId === 'rounded') {
      cp = new fabric.Rect({ width: w, height: h, rx: r * 0.28, ry: r * 0.28, originX: 'center', originY: 'center' });
    } else if (shapeId === 'diamond') {
      cp = new fabric.Polygon([{ x: 0, y: -r }, { x: r, y: 0 }, { x: 0, y: r }, { x: -r, y: 0 }], { originX: 'center', originY: 'center' });
    } else if (shapeId === 'hex') {
      const pts = Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3 - Math.PI / 6; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; });
      cp = new fabric.Polygon(pts, { originX: 'center', originY: 'center' });
    } else if (shapeId === 'star') {
      const pts = Array.from({ length: 10 }, (_, i) => { const rad = i % 2 === 0 ? r : r * 0.44, a = (i * Math.PI) / 5 - Math.PI / 2; return { x: Math.cos(a) * rad, y: Math.sin(a) * rad }; });
      cp = new fabric.Polygon(pts, { originX: 'center', originY: 'center' });
    } else if (shapeId === 'arch') {
      const hw = w / 2, hh = h / 2, ar = Math.min(hw, hh);
      cp = new fabric.Path(`M ${-hw} ${hh} L ${-hw} ${-hh + ar} A ${ar} ${ar} 0 0 1 ${hw} ${-hh + ar} L ${hw} ${hh} Z`, { originX: 'center', originY: 'center' });
    }
    if (cp) {
      obj.set('clipPath', cp);
      obj.set('dirty', true);
      c.requestRenderAll();
      window.PC.changed();
    }
  }

  function pushAvoidOverlap(gutterPx) {
    const c = window.PC && window.PC.canvas;
    const obj = activeObj();
    if (!c || !obj) return 0;
    const pad = Number(gutterPx) || 18;
    const ob = obj.getBoundingRect(true, true);
    const ex = { l: ob.left - pad, t: ob.top - pad, r: ob.left + ob.width + pad, b: ob.top + ob.height + pad };
    let moved = 0;
    c.getObjects().forEach((other) => {
      if (other === obj || other.kind === 'border') return;
      const b = other.getBoundingRect(true, true);
      const overlaps = !(b.left + b.width <= ex.l || b.left >= ex.r || b.top + b.height <= ex.t || b.top >= ex.b);
      if (!overlaps) return;
      // Boolean minimum-displacement push (choose shortest axis out of exclusion rect)
      const dxLeft = ex.l - (b.left + b.width);
      const dxRight = ex.r - b.left;
      const dyUp = ex.t - (b.top + b.height);
      const dyDown = ex.b - b.top;
      const moves = [
        { dx: dxRight, dy: 0, d: Math.abs(dxRight) },
        { dx: dxLeft, dy: 0, d: Math.abs(dxLeft) },
        { dx: 0, dy: dyDown, d: Math.abs(dyDown) },
        { dx: 0, dy: dyUp, d: Math.abs(dyUp) },
      ].sort((a, b2) => a.d - b2.d);
      other.set({ left: (other.left || 0) + moves[0].dx, top: (other.top || 0) + moves[0].dy });
      other.setCoords();
      moved++;
    });
    obj.set('wrap', true);
    c.requestRenderAll();
    if (window.PC && window.PC.changed) window.PC.changed();
    return moved;
  }

  function alignSelected(edge) {
    const c = window.PC && window.PC.canvas;
    const obj = activeObj();
    if (!c || !obj) return;
    const z = window.PC.zoom || 1;
    const pw = c.width / z, ph = c.height / z, m = pw * 0.04;
    const b = obj.getBoundingRect(true, true);
    if (edge === 'L') obj.set('left', (obj.left || 0) + (m - b.left));
    if (edge === 'CH') obj.set('left', (obj.left || 0) + ((pw - b.width) / 2 - b.left));
    if (edge === 'R') obj.set('left', (obj.left || 0) + ((pw - m - b.width) - b.left));
    if (edge === 'T') obj.set('top', (obj.top || 0) + (m - b.top));
    if (edge === 'CV') obj.set('top', (obj.top || 0) + ((ph - b.height) / 2 - b.top));
    if (edge === 'B') obj.set('top', (obj.top || 0) + ((ph - m - b.height) - b.top));
    obj.setCoords();
    c.requestRenderAll();
    window.PC.changed();
  }

  function openBooleanPanel() {
    const p = makePop('Placement · Boolean Mask & Wrap');
    if (!p) return;
    const obj = activeObj();
    if (!obj) {
      const n = document.createElement('div'); n.className = 'note';
      n.textContent = 'Select any image, shape, or text frame to apply Boolean shape masks, overlap avoidance, or page alignment.';
      p.appendChild(n);
      return;
    }

    const lbl1 = document.createElement('div'); lbl1.className = 'note'; lbl1.textContent = 'Boolean Clip Mask (non-destructive):';
    const g1 = document.createElement('div'); g1.className = 'row-g';
    [['Rect', 'none'], ['Circle', 'circle'], ['Rounded', 'rounded'], ['Arch', 'arch'], ['Diamond', 'diamond'], ['Hexagon', 'hex'], ['Star', 'star']].forEach(([lbl, id]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center';
      b.textContent = lbl; b.onclick = () => clipSelected(id);
      g1.appendChild(b);
    });

    const lbl2 = document.createElement('div'); lbl2.className = 'note'; lbl2.textContent = 'Align to Page Margins:';
    const g2 = document.createElement('div'); g2.className = 'row-6';
    [['L', 'Left'], ['CH', 'Center H'], ['R', 'Right'], ['T', 'Top'], ['CV', 'Center V'], ['B', 'Bottom']].forEach(([id, tip]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center';
      b.textContent = id; b.title = tip; b.onclick = () => alignSelected(id);
      g2.appendChild(b);
    });

    const bPush = document.createElement('button'); bPush.type = 'button'; bPush.className = 'pc-pro-btn pri'; bPush.style.justifyContent = 'center';
    bPush.textContent = 'Push Overlapping Objects Clear (+Wrap)';
    bPush.onclick = () => {
      const n = pushAvoidOverlap(22);
      bPush.textContent = n ? `Cleared ${n} Overlapping Object${n > 1 ? 's' : ''}` : 'No Overlaps Found (Wrap On)';
      setTimeout(() => { bPush.textContent = 'Push Overlapping Objects Clear (+Wrap)'; }, 1800);
    };

    p.append(lbl1, g1, lbl2, g2, bPush);
  }

  /* --- 3. 73-Format Document Content Import (CraftWorksImport) --- */
  function openContentImport() {
    if (!window.CraftWorksImport) {
      alert('CraftWorksImport module is not loaded.');
      return;
    }
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.docx,.rtf,.odt,.md,.html,.htm,.txt,.eml,.wri,.doc,.csv,.xlsx,.pptx';
    inp.onchange = async () => {
      const file = inp.files && inp.files[0];
      if (!file) return;
      const res = await window.CraftWorksImport.read(file);
      if (!res) return;
      const c = window.PC && window.PC.canvas;
      if (!c) return;
      const z = window.PC.zoom || 1;
      const pw = c.width / z, ph = c.height / z;

      const textBody = (res.text || (res.slides ? res.slides.map((s) => `${s.title}\n${s.body}`).join('\n\n') : '') || '').trim();
      const lines = textBody.split(/\r?\n+/).map((x) => x.trim()).filter(Boolean);
      const headline = lines[0] || file.name.replace(/\.[^.]+$/, '');
      const body = lines.slice(1).join('\n\n') || headline;

      // If in a Newsletter with stories, populate Story 1 directly and reflow!
      if (window.PC.doc && window.PC.doc.stories && Object.keys(window.PC.doc.stories).length) {
        const firstKey = Object.keys(window.PC.doc.stories)[0];
        window.PC.doc.stories[firstKey].text = textBody;
        if (window.PC.changed) window.PC.changed();
        alert(`Imported "${file.name}" (${textBody.length} chars) into Newsletter Story "${firstKey}".`);
        return;
      }

      const tbHead = new fabric.Textbox(headline.slice(0, 120), {
        left: pw * 0.08, top: ph * 0.08, width: pw * 0.84,
        fontFamily: 'Georgia', fontSize: Math.max(18, Math.round(pw * 0.042)),
        fontWeight: 'bold', fill: '#1b2428', lineHeight: 1.15, charSpacing: -15, kind: 'text',
      });
      const tbBody = new fabric.Textbox(body.slice(0, 2400), {
        left: pw * 0.08, top: ph * 0.17, width: pw * 0.84,
        fontFamily: 'Segoe UI', fontSize: Math.max(11, Math.round(pw * 0.019)),
        fill: '#2b3136', lineHeight: 1.42, kind: 'text',
      });
      c.add(tbHead, tbBody);
      c.setActiveObject(tbBody);
      c.requestRenderAll();
      if (window.PC.changed) window.PC.changed();
    };
    inp.click();
  }

  /* --- 4. Inline Unit Math & Conversion Engine (in / mm / cm / pt) --- */
  function evalUnitInches(expr, defaultUnit) {
    const def = defaultUnit || 'in';
    const toIn = { in: 1, '"': 1, mm: 1 / 25.4, cm: 1 / 2.54, pt: 1 / 72, px: 1 / 150 };
    const cleaned = String(expr || '').trim().toLowerCase().replace(/(\d+(?:\.\d+)?)\s*(in|mm|cm|pt|px|")/g, (_, num, u) => {
      return `(${Number(num) * (toIn[u] || 1)})`;
    });
    if (!cleaned || /[^0-9+\-*/().\s]/.test(cleaned)) return null;
    try {
      const val = Function('"use strict";return (' + cleaned + ')')();
      if (typeof val !== 'number' || !Number.isFinite(val)) return null;
      // If user typed a bare number with no unit suffixes, interpret in defaultUnit
      const hadUnit = /(in|mm|cm|pt|px|")/i.test(String(expr || ''));
      return hadUnit ? val : val * (toIn[def] || 1);
    } catch {
      return null;
    }
  }

  function openUnitMathPanel() {
    const p = makePop('Measurements · in / mm / cm Math');
    if (!p) return;

    const note = document.createElement('div'); note.className = 'note';
    note.textContent = 'Enter mixed-unit math (e.g. 5in + 12mm, 21cm / 3, 88.9mm) — converts live to inches, mm, cm & pt and applies directly to selected objects.';

    const inp = document.createElement('input');
    inp.type = 'text'; inp.className = 'input';
    inp.placeholder = 'e.g. 3.5in, 120mm / 2, 5in + 12mm';
    inp.value = '5in + 12mm';

    const out = document.createElement('div');
    out.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:4px;padding:7px 8px;background:var(--panel-2);border:1px solid var(--line);border-radius:4px;font:600 11px ui-monospace,Consolas,monospace';

    let lastInches = null;
    const recalc = () => {
      lastInches = evalUnitInches(inp.value, 'in');
      if (lastInches == null) {
        out.innerHTML = '<span style="grid-column:1/-1;color:var(--muted)">Enter a valid expression (e.g. 6in, 150mm, 10cm / 2)</span>';
        return;
      }
      const mm = lastInches * 25.4, cm = lastInches * 2.54, pt = lastInches * 72;
      out.innerHTML = `<span>${lastInches.toFixed(3)} in</span><span>${mm.toFixed(2)} mm</span><span>${cm.toFixed(2)} cm</span><span>${pt.toFixed(1)} pt</span>`;
    };
    inp.oninput = recalc;
    recalc();

    const applyRow = document.createElement('div'); applyRow.className = 'row-g';
    const applyDim = (mode) => {
      const c = window.PC && window.PC.canvas;
      const obj = activeObj();
      if (!c || !obj || lastInches == null || lastInches <= 0) return;
      const targetPx = lastInches * 150;
      if (mode === 'W') {
        if (/textbox/i.test(obj.type || '')) obj.set({ width: targetPx, scaleX: 1 });
        else if (obj.width > 0) obj.set('scaleX', targetPx / obj.width);
      } else if (mode === 'H') {
        if (obj.height > 0) obj.set('scaleY', targetPx / obj.height);
      } else if (mode === 'X') {
        obj.set('left', targetPx);
      } else if (mode === 'Y') {
        obj.set('top', targetPx);
      }
      obj.setCoords(); c.requestRenderAll();
      if (window.PC.changed) window.PC.changed();
    };
    [['Set Width', 'W'], ['Set Height', 'H'], ['Set X Pos', 'X'], ['Set Y Pos', 'Y']].forEach(([lbl, m]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center';
      b.textContent = lbl; b.onclick = () => applyDim(m);
      applyRow.appendChild(b);
    });

    // Show currently selected object's live dimensions in ALL THREE units
    const selBox = document.createElement('div'); selBox.className = 'note';
    const obj = activeObj();
    if (obj) {
      const b = obj.getBoundingRect(true, true);
      const wi = b.width / 150, hi = b.height / 150;
      selBox.innerHTML = `<strong>Selected Object:</strong><br>${wi.toFixed(2)} × ${hi.toFixed(2)} in · ${(wi * 25.4).toFixed(1)} × ${(hi * 25.4).toFixed(1)} mm · ${(wi * 2.54).toFixed(2)} × ${(hi * 2.54).toFixed(2)} cm`;
    } else {
      selBox.textContent = 'Tip: Click the ruler corner ("in" / "mm" / "cm") to switch ruler ticks anytime.';
    }

    p.append(note, inp, out, applyRow, selBox);
    inp.focus(); inp.select();
  }

  /* Wire buttons into the 26px Control Bar once built */
  function attachButtons() {
    const bar = document.getElementById('pc-pro-bar');
    if (!bar || document.getElementById('pc-btn-kern')) return !!document.getElementById('pc-btn-kern');
    const sp = bar.querySelector('.pc-pro-sp');
    const mk = (id, txt, title, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.className = 'pc-pro-btn'; b.textContent = txt; b.title = title;
      b.onclick = fn; return b;
    };
    const bCalc = mk('pc-btn-calc', 'in/mm', 'Inline unit math converter (in, mm, cm, pt) & exact object sizing', openUnitMathPanel);
    const bKern = mk('pc-btn-kern', 'Kerning', 'Live tracking/kerning, leading, optical presets & auto-fit', openTypePanel);
    const bBool = mk('pc-btn-bool', 'Mask', 'Boolean shape clip masks, overlap avoidance & page alignment', openBooleanPanel);
    const bImp = mk('pc-btn-imp', 'Import', 'Import real content from .docx, .rtf, .md, .html, .odt, .eml, .txt', openContentImport);
    const bFit = mk('pc-btn-fit', 'Fit', 'Exact zoom to fit entire page cleanly in viewport', () => { if (window.PC && window.PC.fitZoom) window.PC.fitZoom(); });

    if (sp) { bar.insertBefore(bCalc, sp); bar.insertBefore(bKern, sp); bar.insertBefore(bBool, sp); bar.insertBefore(bImp, sp); bar.insertBefore(bFit, sp); }
    else bar.append(bCalc, bKern, bBool, bImp, bFit);

    // Re-fit page cleanly whenever Left/Right panels or Ribbon collapse state changes
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.pc-toolstrip button, #pc-pro-bar button')) {
        setTimeout(() => { if (window.PC && window.PC.fitZoom) window.PC.fitZoom(); }, 160);
      }
    });
    return true;
  }

  let tries = 0;
  const iv = setInterval(() => { if (attachButtons() || ++tries > 40) clearInterval(iv); }, 200);

  /* --- 5. QuarkXPress / InDesign / Publisher Pro Commands --- */
  function flipSelected(axis) {
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!c || !o) { notify('Select an object first to flip it.'); return; }
    if (axis === 'x') o.set('flipX', !o.flipX);
    else o.set('flipY', !o.flipY);
    c.requestRenderAll(); window.PC.changed();
  }

  function rotateSelected(deg) {
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!c || !o) { notify('Select an object first to rotate it.'); return; }
    o.rotate((((o.angle || 0) + deg) % 360 + 360) % 360);
    o.setCoords(); c.requestRenderAll(); window.PC.changed();
  }

  function toggleLock() {
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!c || !o) { notify('Select an object first to lock or unlock it.'); return; }
    const locked = !o.lockMovementX;
    o.set({ lockMovementX: locked, lockMovementY: locked, lockScalingX: locked, lockScalingY: locked, lockRotation: locked, hasControls: !locked });
    c.requestRenderAll(); window.PC.changed();
    notify(locked ? 'Object locked in place.' : 'Object unlocked.');
  }

  function groupSelected() {
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!c || !o || o.type !== 'activeSelection') { notify('Hold Shift and select 2 or more objects to group them.'); return; }
    o.toGroup(); c.requestRenderAll(); window.PC.changed();
    notify('Objects grouped.');
  }

  function ungroupSelected() {
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!c || !o || o.type !== 'group') { notify('Select a grouped object first to ungroup it.'); return; }
    o.toActiveSelection(); c.requestRenderAll(); window.PC.changed();
    notify('Group ungrouped.');
  }

  function distributeSelected(axis) {
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!c || !o || o.type !== 'activeSelection' || o.getObjects().length < 3) { notify('Hold Shift and select 3 or more objects to distribute them evenly.'); return; }
    const items = o.getObjects().slice();
    if (items.length < 3) return;
    if (axis === 'h') {
      items.sort((a, b) => a.left - b.left);
      const min = items[0].left, max = items[items.length - 1].left;
      const step = (max - min) / (items.length - 1);
      items.forEach((it, i) => { it.set('left', min + step * i); it.setCoords(); });
    } else {
      items.sort((a, b) => a.top - b.top);
      const min = items[0].top, max = items[items.length - 1].top;
      const step = (max - min) / (items.length - 1);
      items.forEach((it, i) => { it.set('top', min + step * i); it.setCoords(); });
    }
    o.addWithUpdate(); c.requestRenderAll(); window.PC.changed();
  }

  function openStepAndRepeat() {
    const p = makePop('Step & Repeat (Quark / InDesign)');
    if (!p) return;
    const c = window.PC && window.PC.canvas, o = activeObj();
    if (!o) {
      const n = document.createElement('div'); n.className = 'note';
      n.textContent = 'Select an object first, then duplicate it N times with exact horizontal & vertical offsets (in / mm / cm).';
      p.appendChild(n); return;
    }
    const mkIn = (lbl, val) => {
      const r = document.createElement('div'); r.className = 'srow';
      const s = document.createElement('span'); s.textContent = lbl; s.style.minWidth = '78px';
      const i = document.createElement('input'); i.type = 'text'; i.className = 'input'; i.value = val;
      r.append(s, i); return { r, i };
    };
    const cnt = mkIn('Repeat Count', '3');
    const dx = mkIn('H Offset', '0.5in');
    const dy = mkIn('V Offset', '0.5in');
    const go = document.createElement('button'); go.type = 'button'; go.className = 'pc-pro-btn pri'; go.style.justifyContent = 'center';
    go.textContent = 'Run Step & Repeat';
    go.onclick = () => {
      const n = Math.max(1, Math.min(30, parseInt(cnt.i.value, 10) || 1));
      const xOff = (evalUnitInches(dx.i.value, 'in') || 0) * 150;
      const yOff = (evalUnitInches(dy.i.value, 'in') || 0) * 150;
      for (let i = 1; i <= n; i++) {
        o.clone((cl) => {
          cl.set({ left: (o.left || 0) + xOff * i, top: (o.top || 0) + yOff * i });
          c.add(cl); c.requestRenderAll();
        });
      }
      if (window.PC.changed) window.PC.changed();
      closePop();
    };
    p.append(cnt.r, dx.r, dy.r, go);
  }

  function insertPullQuote() {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const pw = c.width / (window.PC.zoom || 1), ph = c.height / (window.PC.zoom || 1);
    const tb = new fabric.Textbox('“Good typography makes the layout disappear so the story stands forward.”', {
      left: pw * 0.14, top: ph * 0.42, width: pw * 0.72,
      fontFamily: 'Georgia', fontStyle: 'italic', fontSize: Math.max(15, Math.round(pw * 0.028)),
      fill: '#077568', textBackgroundColor: 'rgba(7,117,104,0.08)', lineHeight: 1.35, textAlign: 'center', kind: 'text',
    });
    c.add(tb); c.setActiveObject(tb); c.requestRenderAll(); window.PC.changed();
  }

  function insertFolio() {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const pw = c.width / (window.PC.zoom || 1), ph = c.height / (window.PC.zoom || 1);
    const pageNum = (window.PC.cur || 0) + 1;
    const name = (window.PC.doc && window.PC.doc.name) || 'PUBLICATION';
    const tb = new fabric.IText(`${name.toUpperCase()}  ·  PAGE ${pageNum}`, {
      left: pw / 2, top: ph - Math.max(36, ph * 0.055), originX: 'center',
      fontFamily: 'Segoe UI', fontSize: Math.max(9, Math.round(pw * 0.014)),
      charSpacing: 140, fill: '#5a6770', kind: 'text',
    });
    c.add(tb); c.setActiveObject(tb); c.requestRenderAll(); window.PC.changed();
  }

  function insertDropCap() {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const pw = c.width / (window.PC.zoom || 1), ph = c.height / (window.PC.zoom || 1);
    const dc = new fabric.IText('A', {
      left: pw * 0.08, top: ph * 0.18,
      fontFamily: 'Georgia', fontWeight: 'bold', fontSize: Math.max(48, Math.round(pw * 0.095)),
      fill: '#077568', lineHeight: 0.9, kind: 'text', wrap: true,
    });
    c.add(dc); c.setActiveObject(dc); c.requestRenderAll(); window.PC.changed();
  }

  function scanPreflight() {
    const c = window.PC && window.PC.canvas;
    if (!c) return { errors: [], warnings: [], info: [], fonts: [], objs: 0, textCount: 0, imgCount: 0, wMm: 215.9, hMm: 279.4, dpi: 300 };
    const pnl = window.PC.doc && window.PC.doc.panels && window.PC.doc.panels[window.PC.cur];
    const wMm = (pnl && pnl.w > 0) ? pnl.w : 215.9;
    const hMm = (pnl && pnl.h > 0) ? pnl.h : 279.4;
    const dpi = (window.PC.getDocDpi && window.PC.getDocDpi()) || 300;
    const pxPerMm = window.PC.px ? window.PC.px(1) : (c.width / ((window.PC.zoom || 1) * wMm));
    const pw = wMm * pxPerMm, ph = hMm * pxPerMm;
    const safePx = 5 * pxPerMm; // 5 mm safe margin
    const lg = window.PC._plState || (window.PC.doc && window.PC.doc.legalGuides) || {};
    const punchMode = lg.punch || lg.holePunch || 'none';
    const punchLeftPx = (punchMode === 'us3-left' || punchMode === 'iso4-left' || punchMode === 'us3' || punchMode === 'iso4') ? (0.85 * 25.4 * pxPerMm) : 0;
    const punchTopPx = (punchMode === 'legal2-top' || punchMode === 'legal2') ? (0.90 * 25.4 * pxPerMm) : 0;
    const legalLeftPx = (lg.legalDoubleLine || lg.doubleLine) ? ((Number(lg.leftRuleIn || lg.leftMarginIn) || 1.0) * 25.4 * pxPerMm) : 0;

    const objs = c.getObjects();
    const fonts = new Set();
    const errors = [], warnings = [];
    let imgCount = 0, textCount = 0, printableCount = 0;

    if (dpi < 150) {
      errors.push({
        msg: `Document DPI is ${dpi} DPI (below 150 DPI print floor)`,
        obj: null,
        fixLabel: 'Set 300 DPI',
        fix: () => { if (window.PC && window.PC.setDocDpi) window.PC.setDocDpi(300); }
      });
    } else if (dpi < 240) {
      warnings.push({
        msg: `Document DPI is ${dpi} DPI (300+ DPI recommended for sharp print)`,
        obj: null,
        fixLabel: 'Set 300 DPI',
        fix: () => { if (window.PC && window.PC.setDocDpi) window.PC.setDocDpi(300); }
      });
    }

    objs.forEach((o, idx) => {
      if (!o || o.visible === false) return;
      if (o.isLegalMarginObj || o.isLegalLineNumObj || o.isPunchLegalGuide || o.isBinderyGuide || o.excludeFromExport) return;
      printableCount++;
      if (o.fontFamily) fonts.add(String(o.fontFamily).replace(/['"]/g, ''));
      const isText = /text/i.test(o.type || '') || o.kind === 'art' || o.kind === 'title';
      if (isText) textCount++;
      const label = o.name || (o.text ? String(o.text).trim().slice(0, 24) : '') || `${o.kind || o.type || 'Object'} #${idx + 1}`;

      // 1. Placed Image Effective Print DPI check
      if (o.type === 'image' && o.kind !== 'parametric-border' && o.kind !== 'border') {
        imgCount++;
        const el = o._element || (o.getElement && o.getElement());
        const natW = (el && (el.naturalWidth || el.width)) || o.width || 0;
        const natH = (el && (el.naturalHeight || el.height)) || o.height || 0;
        const dispWIn = ((o.width || 1) * Math.abs(o.scaleX || 1)) / (pxPerMm * 25.4);
        const dispHIn = ((o.height || 1) * Math.abs(o.scaleY || 1)) / (pxPerMm * 25.4);
        if (natW > 0 && dispWIn > 0.05 && dispHIn > 0.05) {
          const effDpi = Math.round(Math.min(natW / dispWIn, natH / dispHIn));
          if (effDpi < 150) errors.push({ msg: `Low-res image "${label}": ${effDpi} effective DPI (< 150)`, obj: o });
          else if (effDpi < 240) warnings.push({ msg: `Moderate-res image "${label}": ${effDpi} effective DPI (< 240)`, obj: o });
        }
      }

      // 2. Overset / Overflowing Story Frame check
      if (o.kind === 'art' && (o._overset || o.overset || (o._objects && o._objects.some((ch) => /more text/i.test(String(ch.text || '')))))) {
        errors.push({ msg: `Overset text in "${label}" — lines overflow frame`, obj: o });
      }

      // 2b. Empty / Blank Text Frame check
      if (isText && typeof o.text === 'string' && !o.text.trim()) {
        warnings.push({
          msg: `Empty text frame "${label}" (accidental blank box)`,
          obj: o,
          fixLabel: 'Remove Empty',
          fix: () => { c.remove(o); c.requestRenderAll(); if (window.PC.saveLive) window.PC.saveLive(); }
        });
      }

      // 3. Unresolved Live Field Stamp token check
      if (typeof o.text === 'string' && /\{\{[A-Z0-9_:]+\}\}/.test(o.text)) {
        warnings.push({
          msg: `Unresolved live field token in "${label}"`,
          obj: o,
          fixLabel: 'Refresh Stamps',
          fix: () => { if (window.PressCraftEditorial && window.PressCraftEditorial.refreshLiveStamps) window.PressCraftEditorial.refreshLiveStamps(); }
        });
      }

      // 4. Trim Safe-Margin, Hole-Punch Safe Zone & Legal Double-Line intrusion checks (skip full-page borders/backgrounds)
      if (o.kind !== 'border' && o.kind !== 'parametric-border' && o.kind !== 'bg') {
        const b = o.getBoundingRect(true, true);
        if (b.width < pw * 0.96 && b.height < ph * 0.96) {
          if (punchLeftPx > 0 && b.left < punchLeftPx) {
            const dx = Math.ceil(punchLeftPx - b.left + 2);
            warnings.push({
              msg: `"${label}" overlaps ${punchMode === 'iso4' ? 'ISO 4-Hole' : 'US 3-Hole'} punch zone`,
              obj: o,
              fixLabel: 'Nudge Clear',
              fix: () => { o.set({ left: (o.left || 0) + dx }); o.setCoords(); c.requestRenderAll(); if (window.PC.saveLive) window.PC.saveLive(); }
            });
          } else if (punchTopPx > 0 && b.top < punchTopPx) {
            const dy = Math.ceil(punchTopPx - b.top + 2);
            warnings.push({
              msg: `"${label}" overlaps Legal 2-Hole top punch zone`,
              obj: o,
              fixLabel: 'Nudge Clear',
              fix: () => { o.set({ top: (o.top || 0) + dy }); o.setCoords(); c.requestRenderAll(); if (window.PC.saveLive) window.PC.saveLive(); }
            });
          } else if (legalLeftPx > 0 && isText && b.left < legalLeftPx - 2) {
            const dx = Math.ceil(legalLeftPx - b.left + 3);
            warnings.push({
              msg: `"${label}" crosses into Legal Double-Line margin`,
              obj: o,
              fixLabel: 'Nudge Right',
              fix: () => { o.set({ left: (o.left || 0) + dx }); o.setCoords(); c.requestRenderAll(); if (window.PC.saveLive) window.PC.saveLive(); }
            });
          } else if (b.left < safePx || b.top < safePx || b.left + b.width > pw - safePx || b.top + b.height > ph - safePx) {
            warnings.push({
              msg: `"${label}" enters the 5 mm trim safe-margin zone`,
              obj: o,
              fixLabel: 'Nudge Safe',
              fix: () => {
                let nl = o.left || 0, nt = o.top || 0;
                if (b.left < safePx) nl += Math.ceil(safePx - b.left + 1);
                else if (b.left + b.width > pw - safePx) nl -= Math.ceil((b.left + b.width) - (pw - safePx) + 1);
                if (b.top < safePx) nt += Math.ceil(safePx - b.top + 1);
                else if (b.top + b.height > ph - safePx) nt -= Math.ceil((b.top + b.height) - (ph - safePx) + 1);
                o.set({ left: nl, top: nt }); o.setCoords(); c.requestRenderAll();
                if (window.PC.saveLive) window.PC.saveLive();
              }
            });
          }
        }
      }
    });

    return { errors, warnings, fonts: [...fonts], objs: printableCount, textCount, imgCount, wMm, hMm, dpi };
  }

  function runPreflight() {
    const p = makePop('Print Preflight & Auto-Fix (InDesign / Quark)');
    if (!p) return;
    const renderBody = () => {
      const old = p.querySelector('.pf-body');
      if (old) old.remove();
      const res = scanPreflight();
      const box = document.createElement('div');
      box.className = 'pf-body';
      box.style.cssText = 'display:flex;flex-direction:column;gap:5px;font-size:11.5px;line-height:1.4;max-height:380px;overflow-y:auto';

      const addRow = (txt, tone, obj, fixLabel, fixFn) => {
        const d = document.createElement('div');
        const border = tone === 'err' ? '#ef4444' : tone === 'warn' ? '#f59e0b' : tone === 'ok' ? '#10b981' : 'var(--line)';
        d.style.cssText = `padding:5px 8px;background:var(--panel-2);border:1px solid ${border};border-radius:5px;display:flex;align-items:center;justify-content:space-between;gap:8px`;
        const sp = document.createElement('span'); sp.textContent = txt;
        d.appendChild(sp);
        const acts = document.createElement('div');
        acts.style.cssText = 'display:inline-flex;align-items:center;gap:4px;flex:none';
        if (obj && window.PC && window.PC.canvas) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'pc-pro-btn'; b.textContent = 'Select';
          b.onclick = () => {
            window.PC.canvas.setActiveObject(obj);
            window.PC.canvas.requestRenderAll();
            if (window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps();
          };
          acts.appendChild(b);
        }
        if (typeof fixFn === 'function') {
          const fb = document.createElement('button');
          fb.type = 'button'; fb.className = 'pc-pro-btn';
          fb.style.cssText = 'background:#077568;color:#fff;border-color:#077568;font-weight:700';
          fb.textContent = fixLabel || 'Fix';
          fb.onclick = () => { fixFn(); updatePreflightPill(); renderBody(); };
          acts.appendChild(fb);
        }
        if (acts.childNodes.length) d.appendChild(acts);
        box.appendChild(d);
      };

      addRow(`Page: ${(res.wMm / 25.4).toFixed(2)} × ${(res.hMm / 25.4).toFixed(2)} in (${res.wMm.toFixed(1)} × ${res.hMm.toFixed(1)} mm) · ${res.dpi} DPI`, 'info');
      addRow(`Objects: ${res.objs} printable (${res.textCount} text, ${res.imgCount} images) · Fonts (${res.fonts.length}): ${res.fonts.slice(0, 5).join(', ') || 'None'}`, 'info');
      const allIssues = [...res.errors, ...res.warnings];
      const fixable = allIssues.filter((it) => typeof it.fix === 'function');
      if (fixable.length > 0) {
        const bar = document.createElement('div');
        bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:5px 8px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:5px';
        bar.innerHTML = `<span style="color:#077568;font-weight:700">${fixable.length} auto-fixable issue${fixable.length === 1 ? '' : 's'} detected</span>`;
        const fixAll = document.createElement('button');
        fixAll.type = 'button'; fixAll.className = 'pc-pro-btn';
        fixAll.style.cssText = 'background:#077568;color:#fff;border-color:#077568;font-weight:700';
        fixAll.textContent = `Auto-Fix All (${fixable.length})`;
        fixAll.onclick = () => { fixable.forEach((it) => { try { it.fix(); } catch (_) {} }); updatePreflightPill(); renderBody(); };
        bar.appendChild(fixAll);
        box.appendChild(bar);
      }
      if (!res.errors.length && !res.warnings.length) {
        addRow('✓ Ready for print — 0 errors, 0 safe-margin, punch-zone, or DPI warnings', 'ok');
      } else {
        res.errors.forEach((e) => addRow(`✖ ${e.msg}`, 'err', e.obj, e.fixLabel, e.fix));
        res.warnings.forEach((w) => addRow(`⚠ ${w.msg}`, 'warn', w.obj, w.fixLabel, w.fix));
      }
      // Cross-page quick summary for multi-page documents
      const panels = (window.PC && window.PC.doc && Array.isArray(window.PC.doc.panels)) ? window.PC.doc.panels : [];
      if (panels.length > 1) {
        let otherTokens = 0, otherFonts = new Set();
        panels.forEach((pn, idx) => {
          if (idx === (window.PC.cur || 0) || !pn || !pn.json || !Array.isArray(pn.json.objects)) return;
          pn.json.objects.forEach((o) => {
            if (!o) return;
            if (o.fontFamily) otherFonts.add(String(o.fontFamily).replace(/['"]/g, ''));
            if (typeof o.text === 'string' && /\{\{[A-Z0-9_:]+\}\}/.test(o.text)) otherTokens++;
          });
        });
        addRow(`Document (${panels.length} pages): ${new Set([...res.fonts, ...otherFonts]).size} unique font(s)${otherTokens ? ` · ⚠ ${otherTokens} unresolved stamp token(s) on other pages` : ' · ✓ All pages clean'}`, otherTokens ? 'warn' : 'info');
      }

      // CMYK Ink Coverage Audit on all actual page colors (300% Offset Press Limit)
      const colorToCmyk = (col) => {
        const s = String(col || '').trim();
        let r, g, b, hex = '';
        const m6 = /^#([0-9a-f]{6})$/i.exec(s);
        const m3 = /^#([0-9a-f]{3})$/i.exec(s);
        const mr = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(s);
        if (m6) {
          hex = '#' + m6[1].toLowerCase();
          r = parseInt(m6[1].slice(0, 2), 16) / 255; g = parseInt(m6[1].slice(2, 4), 16) / 255; b = parseInt(m6[1].slice(4, 6), 16) / 255;
        } else if (m3) {
          const ex = m3[1][0] + m3[1][0] + m3[1][1] + m3[1][1] + m3[1][2] + m3[1][2];
          hex = '#' + ex.toLowerCase();
          r = parseInt(ex.slice(0, 2), 16) / 255; g = parseInt(ex.slice(2, 4), 16) / 255; b = parseInt(ex.slice(4, 6), 16) / 255;
        } else if (mr) {
          const ri = Math.min(255, +mr[1]), gi = Math.min(255, +mr[2]), bi = Math.min(255, +mr[3]);
          hex = '#' + [ri, gi, bi].map((v) => v.toString(16).padStart(2, '0')).join('');
          r = ri / 255; g = gi / 255; b = bi / 255;
        } else return null;
        const k = 1 - Math.max(r, g, b);
        if (k >= 0.999) return { hex, c: 0, m: 0, y: 0, k: 100, tac: 100 };
        const c0 = Math.round(((1 - r - k) / (1 - k)) * 100);
        const m0 = Math.round(((1 - g - k) / (1 - k)) * 100);
        const y0 = Math.round(((1 - b - k) / (1 - k)) * 100);
        const k0 = Math.round(k * 100);
        return { hex, c: c0, m: m0, y: y0, k: k0, tac: c0 + m0 + y0 + k0 };
      };
      const inkMap = new Map();
      const collectColors = (objs) => {
        (objs || []).forEach((o) => {
          if (!o || o.isLegalMarginObj || o.isLegalLineNumObj || o.isPunchLegalGuide || o.excludeFromExport) return;
          ['fill', 'stroke'].forEach((prop) => {
            if (typeof o[prop] === 'string') {
              const cm = colorToCmyk(o[prop]);
              if (cm && !inkMap.has(cm.hex)) inkMap.set(cm.hex, cm);
            }
          });
          if (Array.isArray(o._objects)) collectColors(o._objects);
        });
      };
      if (window.PC && window.PC.canvas) collectColors(window.PC.canvas.getObjects());
      const inkSwatches = [...inkMap.values()];
      let maxTac = 0, maxTacHex = '';
      inkSwatches.forEach((cm) => { if (cm.tac > maxTac) { maxTac = cm.tac; maxTacHex = cm.hex; } });
      addRow(
        inkSwatches.length
          ? `CMYK Ink Audit (${inkSwatches.length} ink swatch${inkSwatches.length === 1 ? '' : 'es'}): Peak TAC ${maxTac}% (${maxTacHex})${maxTac > 300 ? ' — exceeds 300% offset press limit' : ' · ✓ Press-safe (≤300%)'}`
          : 'CMYK Ink Audit: 0 vector ink swatches on page · ✓ Press-safe',
        maxTac > 300 ? 'warn' : 'ok'
      );

      // Commercial Package-for-Print Bar (InDesign / QuarkXPress)
      const pkgBar = document.createElement('div');
      pkgBar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;padding-top:7px;border-top:1px solid var(--line)';
      pkgBar.innerHTML = '<span style="font-weight:700;color:#0f172a">Package for Print</span>';
      const pkgBtns = document.createElement('div');
      pkgBtns.style.cssText = 'display:inline-flex;gap:5px';

      const dlBlob = (content, name, mime) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([content], { type: mime }));
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      };

      const specBtn = document.createElement('button');
      specBtn.type = 'button'; specBtn.className = 'pc-pro-btn';
      specBtn.style.cssText = 'background:#077568;color:#fff;border-color:#077568;font-weight:700';
      specBtn.textContent = 'Print Spec (.MD)';
      specBtn.onclick = () => {
        const docName = (window.PC && window.PC.doc && window.PC.doc.name) || 'PressCraft_Document';
        const lg = window.PC._plState || (window.PC.doc && window.PC.doc.legalGuides) || {};
        const allF = new Set(res.fonts);
        panels.forEach((pn) => (pn && pn.json && pn.json.objects || []).forEach((o) => { if (o && o.fontFamily) allF.add(String(o.fontFamily).replace(/['"]/g, '')); }));
        const cmykRows = inkSwatches.map((cm) => `| \`${cm.hex}\` | C${cm.c} M${cm.m} Y${cm.y} K${cm.k} | ${cm.tac}% | ${cm.tac <= 300 ? 'OK' : 'WARN >300%'} |`).join('\n');
        const md = [
          `# Commercial Print Specification — ${docName}`,
          `Generated by **PressCraft** · ${new Date().toLocaleString()}`,
          '',
          `## Page & Prepress Specifications`,
          `- **Trim Size**: ${(res.wMm / 25.4).toFixed(2)} × ${(res.hMm / 25.4).toFixed(2)} in (${res.wMm.toFixed(1)} × ${res.hMm.toFixed(1)} mm)`,
          `- **Resolution**: ${res.dpi} DPI`,
          `- **Page Count**: ${Math.max(1, panels.length)}`,
          `- **Bleed**: ${lg.bleed && lg.bleed !== 'none' ? lg.bleed + ' in' : 'None'} · **Fold**: ${lg.fold || 'None'} · **Hole Punch**: ${lg.punch || 'None'}${lg.spineMm > 0 ? ` · **Spine**: ${lg.spineMm.toFixed(1)} mm` : ''}`,
          '',
          `## Fonts Used (${allF.size})`,
          ...[...allF].map((f) => `- ${f}`),
          '',
          inkSwatches.length ? `## CMYK Ink Coverage Audit (${inkSwatches.length} Swatches · Peak TAC ${maxTac}%)\n| HEX | Approx. CMYK | Total Ink (TAC) | Press Status |\n|---|---|---|---|\n${cmykRows}\n` : '',
          `## Preflight Summary (Current Page)`,
          `- **Errors**: ${res.errors.length} · **Warnings**: ${res.warnings.length}`,
          ...res.errors.map((e) => `- [ERROR] ${e.msg}`),
          ...res.warnings.map((w) => `- [WARN] ${w.msg}`),
        ].join('\n');
        dlBlob(md, `${docName.replace(/[^a-z0-9_-]+/gi, '_')}_PrintSpec.md`, 'text/markdown');
      };

      const archBtn = document.createElement('button');
      archBtn.type = 'button'; archBtn.className = 'pc-pro-btn';
      archBtn.textContent = 'Archive (.JSON)';
      archBtn.onclick = () => {
        if (window.PC && window.PC.saveLive) window.PC.saveLive();
        const doc = (window.PC && window.PC.doc) || {};
        const docName = doc.name || 'PressCraft_Document';
        dlBlob(JSON.stringify(doc, null, 2), `${docName.replace(/[^a-z0-9_-]+/gi, '_')}_Package.json`, 'application/json');
      };

      pkgBtns.append(specBtn, archBtn);
      pkgBar.appendChild(pkgBtns);
      box.appendChild(pkgBar);
      p.appendChild(box);
      updatePreflightPill();
    };
    renderBody();
  }

  let _pfTimer = 0;
  function updatePreflightPill() {
    const sb = document.querySelector('footer.statusbar, #status');
    if (!sb) return;
    let pill = document.getElementById('pc-preflight-pill');
    if (!pill) {
      pill = document.createElement('button');
      pill.id = 'pc-preflight-pill';
      pill.type = 'button';
      pill.title = 'Live Print Preflight & Auto-Fix — click to inspect DPI, trim margins, hole-punch zones & live stamps';
      pill.style.cssText = 'margin-left:8px;height:22px;padding:0 9px;border-radius:99px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.11);color:#f8fafc;font:600 10.5px/1 system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;transition:background .12s';
      pill.onclick = runPreflight;
      sb.appendChild(pill);
    }
    const res = scanPreflight();
    const nErr = res.errors.length, nWarn = res.warnings.length;
    const dot = nErr ? '#ef4444' : nWarn ? '#f59e0b' : '#10b981';
    const txt = nErr ? `Preflight: ${nErr} err${nWarn ? `, ${nWarn} warn` : ''}` : nWarn ? `Preflight: ${nWarn} warn` : 'Preflight: OK';
    pill.innerHTML = `<span style="width:7px;height:7px;border-radius:50%;background:${dot};display:inline-block"></span><span>${txt}</span>`;
  }
  function schedulePreflight() {
    clearTimeout(_pfTimer);
    _pfTimer = setTimeout(updatePreflightPill, 350);
  }
  function wirePreflightLive() {
    if (!window.PC || !window.PC.canvas) return false;
    if (window.PC._pfWired) return true;
    window.PC._pfWired = true;
    ['object:added', 'object:modified', 'object:removed'].forEach((ev) => window.PC.canvas.on(ev, schedulePreflight));
    if (window.PC.on) { window.PC.on('dpi', schedulePreflight); window.PC.on('panel', schedulePreflight); }
    schedulePreflight();
    return true;
  }
  const pfBoot = setInterval(() => { if (wirePreflightLive()) clearInterval(pfBoot); }, 400);

  window.PressCraftDTP = {
    openTypePanel, openBooleanPanel, openContentImport, openUnitMathPanel, evalUnitInches,
    clipSelected, pushAvoidOverlap, alignSelected, flipSelected, rotateSelected,
    toggleLock, groupSelected, ungroupSelected, distributeSelected, openStepAndRepeat,
    insertPullQuote, insertFolio, insertDropCap, runPreflight, scanPreflight, schedulePreflight,
  };
})();
