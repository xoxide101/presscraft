/* PressCraft QuarkXPress Pro Engine (js/presscraft-quark-pro.js)
 * Implements core QuarkXPress commercial publishing mechanics:
 * 1. Paragraph & Character Style Sheets (define, capture from selection, one-click apply)
 * 2. Synchronized Content Palette (shared text blocks linked across all pages — edit once, sync everywhere)
 * 3. Visual Baseline Grid + Lock-to-Baseline-Grid typography alignment
 * 4. Collect for Output (.zip press package: editable JSON + press-ready PDF + prepress manifest report)
 * 5. Live Measurements Inspector (exact X, Y, W, H in in/mm/cm, Angle °, Opacity %) */
(function () {
  'use strict';

  const notify = (m) => (window.PC && window.PC.ui && window.PC.ui.toast ? window.PC.ui.toast(m) : console.log('[PressCraft Quark]', m));

  const STYLE_KEY = 'presscraft-quark-styles-v1';
  const DEFAULT_STYLES = [
    { id: 'headline', name: 'Headline (Display)', font: 'Playfair Display', size: 28, lead: 1.1, kern: -15, color: '#0f172a', bold: true, italic: false, align: 'left' },
    { id: 'deck', name: 'Deck / Subhead', font: 'Oswald', size: 14, lead: 1.25, kern: 40, color: '#077568', bold: true, italic: false, align: 'left' },
    { id: 'body', name: 'Body Copy (Editorial)', font: 'Libre Baskerville', size: 10, lead: 1.35, kern: 0, color: '#1e293b', bold: false, italic: false, align: 'justify' },
    { id: 'byline', name: 'Byline / Dateline', font: 'Oswald', size: 9, lead: 1.2, kern: 60, color: '#475569', bold: false, italic: false, align: 'left' },
    { id: 'pullquote', name: 'Pull Quote', font: 'Playfair Display', size: 16, lead: 1.3, kern: 5, color: '#077568', bold: false, italic: true, align: 'center' },
    { id: 'caption', name: 'Photo Caption', font: 'Arial', size: 8.5, lead: 1.25, kern: 10, color: '#475569', bold: false, italic: true, align: 'left' },
  ];

  function loadStyles() {
    try {
      const s = JSON.parse(localStorage.getItem(STYLE_KEY) || 'null');
      if (Array.isArray(s) && s.length) return s;
    } catch {}
    return DEFAULT_STYLES.map((x) => ({ ...x }));
  }
  function saveStyles(list) { try { localStorage.setItem(STYLE_KEY, JSON.stringify(list)); } catch {} }

  function closePop() { document.querySelectorAll('.pc-qp-pop').forEach((e) => e.remove()); }
  function makePop(title, w = 340) {
    closePop();
    const pop = document.createElement('div');
    pop.className = 'pc-dtp-pop pc-qp-pop';
    pop.style.cssText = `position:fixed;right:268px;top:118px;width:${w}px;max-height:78vh;overflow:auto;z-index:2147483020;background:var(--panel);border:1px solid var(--line);border-radius:6px;box-shadow:0 12px 32px rgba(15,23,42,0.28);padding:10px 12px;display:grid;gap:8px;font:12px/1.35 "Segoe UI",system-ui,sans-serif;color:var(--fg)`;
    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:6px';
    hd.innerHTML = `<strong style="font-size:12.5px">${title}</strong>`;
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'pc-pro-btn'; x.textContent = '✕'; x.onclick = closePop;
    hd.appendChild(x);
    pop.appendChild(hd);
    document.body.appendChild(pop);
    return pop;
  }

  /* --- 1. QuarkXPress Style Sheets (Paragraph & Character) --- */
  function openStyleSheets() {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    let styles = loadStyles();
    const p = makePop('Style Sheets (QuarkXPress)', 350);
    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:5px;max-height:46vh;overflow:auto';

    function applyStyle(st) {
      const o = c.getActiveObject();
      if (!o) return notify('Select a text box or story column frame first.');
      if (o.kind === 'art' && o.art && window.PC.doc && window.PC.doc.stories[o.art.story]) {
        const story = window.PC.doc.stories[o.art.story];
        Object.assign(story, { font: st.font, size: st.size, lead: st.lead, kern: st.kern, color: st.color, bold: st.bold, italic: st.italic, align: st.align });
        o.styleSheet = st.id;
        window.PC.flow(c, window.PC.cur);
      } else if (typeof o.text === 'string') {
        o.set({
          fontFamily: window.PC.fam(st.font),
          fontSize: window.PC.ptPx(st.size),
          lineHeight: st.lead,
          charSpacing: st.kern,
          fill: st.color,
          fontWeight: st.bold ? 'bold' : 'normal',
          fontStyle: st.italic ? 'italic' : 'normal',
          textAlign: st.align === 'justify' ? 'left' : st.align,
          styleSheet: st.id,
        });
        if (typeof o.initDimensions === 'function') o.initDimensions();
        o.setCoords();
      } else {
        return notify('Style Sheets apply to text frames and story columns.');
      }
      c.requestRenderAll(); window.PC.changed();
      notify(`Applied Style Sheet "${st.name}".`);
    }

    async function updateAllLinked(st) {
      if (!window.PC || !window.PC.doc) return 0;
      const d = window.PC.doc;
      window.PC.saveLive();
      const orig = window.PC.cur;
      let count = 0;
      await window.PC.loadFonts([st.font]);
      // Update any stories linked via frames
      const updatedStories = new Set();
      for (let i = 0; i < d.panels.length; i++) {
        await window.PC.loadPanel(i);
        const cv = window.PC.canvas;
        let touched = false;
        cv.getObjects().forEach((o) => {
          if (o.styleSheet !== st.id) return;
          if (o.kind === 'art' && o.art && d.stories[o.art.story]) {
            if (!updatedStories.has(o.art.story)) {
              Object.assign(d.stories[o.art.story], { font: st.font, size: st.size, lead: st.lead, kerning: st.kern, kern: st.kern, color: st.color, bold: st.bold, italic: st.italic, align: st.align });
              updatedStories.add(o.art.story);
            }
            count++; touched = true;
          } else if (typeof o.text === 'string') {
            o.set({
              fontFamily: window.PC.fam(st.font),
              fontSize: window.PC.ptPx(st.size),
              lineHeight: st.lead,
              charSpacing: st.kern,
              fill: st.color,
              fontWeight: st.bold ? 'bold' : 'normal',
              fontStyle: st.italic ? 'italic' : 'normal',
              textAlign: st.align === 'justify' ? 'left' : st.align,
            });
            if (typeof o.initDimensions === 'function') o.initDimensions();
            o.setCoords();
            count++; touched = true;
          }
        });
        if (touched) {
          if (updatedStories.size && window.PC.flow) window.PC.flow(cv, i);
          window.PC.saveLive();
        }
      }
      await window.PC.loadPanel(orig);
      if (updatedStories.size && window.PC.flow) window.PC.flow(window.PC.canvas, orig);
      window.PC.canvas.requestRenderAll();
      window.PC.changed();
      return count;
    }

    let editingId = null;
    function render() {
      list.innerHTML = '';
      styles.forEach((st) => {
        const card = document.createElement('div');
        card.style.cssText = 'display:grid;gap:6px;padding:6px 8px;border:1px solid var(--line);border-radius:4px;background:var(--bg)';
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;gap:5px';
        const info = document.createElement('div');
        info.style.cssText = 'flex:1;min-width:0';
        info.innerHTML = `<div style="font-weight:600;color:${st.color};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${st.name}</div>`
          + `<div style="font-size:10.5px;color:var(--muted)">${st.font} · ${st.size}pt / ${st.lead} · Kern ${st.kern}</div>`;
        const bEdit = document.createElement('button');
        bEdit.type = 'button'; bEdit.className = 'pc-pro-btn'; bEdit.textContent = editingId === st.id ? 'Close' : 'Edit';
        bEdit.onclick = () => { editingId = editingId === st.id ? null : st.id; render(); };
        const bApp = document.createElement('button');
        bApp.type = 'button'; bApp.className = 'pc-pro-btn pri'; bApp.textContent = 'Apply';
        bApp.onclick = () => applyStyle(st);
        row.append(info, bEdit, bApp);
        card.appendChild(row);

        if (editingId === st.id) {
          const ed = document.createElement('div');
          ed.style.cssText = 'display:grid;gap:5px;padding-top:6px;border-top:1px solid var(--line);font-size:11px';
          const fSel = document.createElement('select'); fSel.className = 'input';
          (window.PC.FONTS || [['Libre Baskerville'], ['Playfair Display'], ['Oswald'], ['Inter']]).forEach((f) => {
            const name = Array.isArray(f) ? f[0] : (f.name || f);
            const opt = document.createElement('option'); opt.value = name; opt.textContent = name;
            if (name === st.font) opt.selected = true;
            fSel.appendChild(opt);
          });
          const g1 = document.createElement('div'); g1.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr 48px;gap:4px';
          const szIn = Object.assign(document.createElement('input'), { type: 'number', className: 'input', value: st.size, step: 0.5, min: 5, title: 'Size (pt)' });
          const ldIn = Object.assign(document.createElement('input'), { type: 'number', className: 'input', value: st.lead, step: 0.05, min: 0.8, title: 'Leading' });
          const knIn = Object.assign(document.createElement('input'), { type: 'number', className: 'input', value: st.kern || 0, step: 5, title: 'Kerning' });
          const clIn = Object.assign(document.createElement('input'), { type: 'color', className: 'input', value: st.color || '#1e293b', style: 'padding:2px;height:28px' });
          g1.append(szIn, ldIn, knIn, clIn);

          const g2 = document.createElement('div'); g2.style.cssText = 'display:flex;align-items:center;gap:6px';
          const mkC = (l, v) => { const lb = document.createElement('label'); lb.style.cssText = 'display:flex;align-items:center;gap:3px;cursor:pointer'; const ck = Object.assign(document.createElement('input'), { type: 'checkbox', checked: !!v }); lb.append(ck, document.createTextNode(l)); return { lb, ck }; };
          const bChk = mkC('Bold', st.bold), iChk = mkC('Italic', st.italic);
          const alSel = document.createElement('select'); alSel.className = 'input'; alSel.style.flex = '1';
          [['left', 'Left'], ['center', 'Center'], ['right', 'Right'], ['justify', 'Justify']].forEach(([v, l]) => {
            const o = document.createElement('option'); o.value = v; o.textContent = l; if (st.align === v) o.selected = true; alSel.appendChild(o);
          });
          g2.append(bChk.lb, iChk.lb, alSel);

          const act = document.createElement('div'); act.style.cssText = 'display:flex;gap:5px';
          const bSave = document.createElement('button'); bSave.type = 'button'; bSave.className = 'pc-pro-btn pri'; bSave.style.cssText = 'flex:1;justify-content:center';
          bSave.textContent = 'Save & Update All Linked';
          bSave.onclick = async () => {
            st.font = fSel.value;
            st.size = Math.max(5, Number(szIn.value) || st.size);
            st.lead = Math.max(0.8, Number(ldIn.value) || st.lead);
            st.kern = Number(knIn.value) || 0;
            st.color = clIn.value || st.color;
            st.bold = bChk.ck.checked;
            st.italic = iChk.ck.checked;
            st.align = alSel.value;
            saveStyles(styles);
            const n = await updateAllLinked(st);
            editingId = null; render();
            notify(`Updated "${st.name}" across ${n} linked object(s) in the publication.`);
          };
          act.appendChild(bSave);
          if (String(st.id).startsWith('custom_')) {
            const bDel = document.createElement('button'); bDel.type = 'button'; bDel.className = 'pc-pro-btn'; bDel.textContent = 'Delete';
            bDel.onclick = () => { styles = styles.filter((x) => x.id !== st.id); saveStyles(styles); editingId = null; render(); notify(`Deleted "${st.name}".`); };
            act.appendChild(bDel);
          }
          ed.append(fSel, g1, g2, act);
          card.appendChild(ed);
        }
        list.appendChild(card);
      });
    }

    const capRow = document.createElement('div');
    capRow.style.cssText = 'display:flex;gap:6px;border-top:1px solid var(--line);padding-top:7px';
    const nameIn = document.createElement('input'); nameIn.className = 'input'; nameIn.placeholder = 'New style name...'; nameIn.style.flex = '1';
    const bCap = document.createElement('button'); bCap.type = 'button'; bCap.className = 'pc-pro-btn'; bCap.textContent = '+ Capture Selection';
    bCap.onclick = () => {
      const o = c.getActiveObject();
      if (!o || (typeof o.text !== 'string' && o.kind !== 'art')) return notify('Select a text object or story frame to capture.');
      const nm = nameIn.value.trim() || `Custom Style ${styles.length + 1}`;
      const src = o.kind === 'art' && window.PC.doc.stories[o.art.story] ? window.PC.doc.stories[o.art.story] : null;
      const entry = src
        ? { id: 'custom_' + Date.now(), name: nm, font: src.font, size: src.size, lead: src.lead || 1.3, kern: src.kern || 0, color: src.color || '#1e293b', bold: !!src.bold, italic: !!src.italic, align: src.align || 'left' }
        : { id: 'custom_' + Date.now(), name: nm, font: window.PC.unfam(o.fontFamily || 'Libre Baskerville'), size: Math.round(window.PC.pxPt(o.fontSize || 24) * 10) / 10, lead: o.lineHeight || 1.25, kern: o.charSpacing || 0, color: typeof o.fill === 'string' ? o.fill : '#1e293b', bold: o.fontWeight === 'bold', italic: o.fontStyle === 'italic', align: o.textAlign || 'left' };
      styles.push(entry); saveStyles(styles); nameIn.value = ''; render();
      notify(`Captured Style Sheet "${nm}".`);
    };
    capRow.append(nameIn, bCap);

    p.append(list, capRow);
    render();
  }

  /* --- 2. QuarkXPress Synchronized Content (Shared Content across all pages) --- */
  function openSharedContent() {
    if (!window.PC || !window.PC.doc) return;
    const d = window.PC.doc;
    d.sharedContent = d.sharedContent || [
      { id: 'sync_masthead', name: 'Issue Dateline', text: 'VOL. 14 · NO. 4 · WINTER EDITION · NORTHSTAR PRESS' },
      { id: 'sync_disclaimer', name: 'Copyright / Colophon', text: '© 2026 Northstar Publishing Co. All rights reserved. Printed in USA.' },
    ];
    const p = makePop('Synchronized Content (QuarkXPress)', 350);
    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:6px;max-height:46vh;overflow:auto';

    async function syncAllInstances(item) {
      window.PC.saveLive();
      const orig = window.PC.cur;
      let hits = 0;
      for (let i = 0; i < d.panels.length; i++) {
        await window.PC.loadPanel(i);
        const c = window.PC.canvas;
        let touched = false;
        c.getObjects().forEach((o) => {
          if (o.syncKey === item.id && typeof o.text === 'string') {
            o.set('text', item.text);
            if (typeof o.initDimensions === 'function') o.initDimensions();
            o.setCoords();
            hits++; touched = true;
          }
        });
        if (touched) window.PC.saveLive();
      }
      await window.PC.loadPanel(orig);
      window.PC.changed();
      notify(`Synchronized "${item.name}" across ${hits} linked box(es) on all pages.`);
    }

    function insertSynced(item) {
      const c = window.PC.canvas, pan = d.panels[window.PC.cur];
      if (!c || !pan) return;
      const t = new fabric.IText(item.text, {
        fontFamily: window.PC.fam('Oswald'),
        fontSize: window.PC.ptPx(10),
        fill: '#0f172a',
        left: window.PC.px(pan.w * 0.12),
        top: window.PC.px(pan.h * 0.12),
        kind: 'text',
        wrap: true,
        syncKey: item.id,
      });
      c.add(t); c.setActiveObject(t); c.requestRenderAll(); window.PC.changed();
      notify(`Inserted linked "${item.name}" box. Edit & Sync here to update all copies.`);
    }

    function render() {
      list.innerHTML = '';
      d.sharedContent.forEach((item) => {
        const box = document.createElement('div');
        box.style.cssText = 'display:grid;gap:4px;padding:7px;border:1px solid var(--line);border-radius:4px;background:var(--bg)';
        const top = document.createElement('div');
        top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px';
        top.innerHTML = `<strong style="font-size:11.5px;color:#077568">${item.name}</strong>`;
        const bIns = document.createElement('button'); bIns.type = 'button'; bIns.className = 'pc-pro-btn'; bIns.textContent = '+ Insert Linked';
        bIns.onclick = () => insertSynced(item);
        top.appendChild(bIns);

        const ta = document.createElement('textarea');
        ta.className = 'input'; ta.rows = 2; ta.value = item.text; ta.style.cssText = 'width:100%;resize:vertical;font-size:11.5px';
        const bSync = document.createElement('button'); bSync.type = 'button'; bSync.className = 'pc-pro-btn pri'; bSync.style.justifyContent = 'center';
        bSync.textContent = 'Sync Text Across All Pages';
        bSync.onclick = () => { item.text = ta.value; syncAllInstances(item); };

        box.append(top, ta, bSync);
        list.appendChild(box);
      });
    }

    const addRow = document.createElement('div');
    addRow.style.cssText = 'display:flex;gap:6px;border-top:1px solid var(--line);padding-top:7px';
    const nIn = document.createElement('input'); nIn.className = 'input'; nIn.placeholder = 'New shared item name...'; nIn.style.flex = '1';
    const bAdd = document.createElement('button'); bAdd.type = 'button'; bAdd.className = 'pc-pro-btn'; bAdd.textContent = '+ New';
    bAdd.onclick = () => {
      const nm = nIn.value.trim() || `Shared Block ${d.sharedContent.length + 1}`;
      const sel = window.PC.canvas && window.PC.canvas.getActiveObject();
      const txt = (sel && typeof sel.text === 'string' && sel.text.trim()) ? sel.text : 'Enter shared synchronized text...';
      d.sharedContent.push({ id: 'sync_' + Date.now(), name: nm, text: txt });
      nIn.value = ''; render(); window.PC.changed();
    };
    addRow.append(nIn, bAdd);

    p.append(list, addRow);
    render();
  }

  /* --- 3. QuarkXPress Visual Baseline Grid & Lock-to-Grid --- */
  let gridState = { on: false, pt: 12, startMm: 12 };

  function renderBaselineGrid() {
    const frame = document.getElementById('frame');
    if (!frame || !window.PC || !window.PC.doc) return;
    let el = document.getElementById('pc-baseline-grid');
    if (!gridState.on) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'pc-baseline-grid';
      el.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:11;overflow:hidden';
      frame.appendChild(el);
    }
    const z = window.PC.zoom || 1;
    const stepPx = Math.max(4, window.PC.ptPx(gridState.pt) * z);
    const startPx = Math.max(0, window.PC.px(gridState.startMm) * z);
    el.style.backgroundImage = `repeating-linear-gradient(to bottom, rgba(14,165,233,0.34) 0px, rgba(14,165,233,0.34) 1px, transparent 1px, transparent ${stepPx.toFixed(2)}px)`;
    el.style.backgroundPosition = `0 ${startPx.toFixed(1)}px`;
  }

  function openBaselineGrid() {
    const p = makePop('Baseline Grid (QuarkXPress)', 300);
    const chk = document.createElement('label');
    chk.style.cssText = 'display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:600';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = gridState.on;
    cb.onchange = () => { gridState.on = cb.checked; renderBaselineGrid(); notify(gridState.on ? `Baseline Grid ON (${gridState.pt} pt).` : 'Baseline Grid OFF.'); };
    chk.append(cb, document.createTextNode('Show Visual Baseline Grid'));

    const mkNum = (lbl, val, fn) => {
      const r = document.createElement('label'); r.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px';
      r.textContent = lbl;
      const i = document.createElement('input'); i.type = 'number'; i.className = 'input'; i.value = val; i.style.width = '84px';
      i.onchange = () => { fn(parseFloat(i.value) || val); renderBaselineGrid(); };
      r.appendChild(i); return r;
    };

    const bLock = document.createElement('button'); bLock.type = 'button'; bLock.className = 'pc-pro-btn pri'; bLock.style.justifyContent = 'center';
    bLock.textContent = 'Lock Selected Text / Story to Grid';
    bLock.onclick = () => {
      const c = window.PC && window.PC.canvas, o = c && c.getActiveObject();
      if (!o) return notify('Select a text frame or story column first.');
      const step = window.PC.ptPx(gridState.pt), start = window.PC.px(gridState.startMm);
      const snappedTop = start + Math.round(((o.top || 0) - start) / step) * step;
      o.set('top', Math.max(0, snappedTop));
      if (o.kind === 'art' && window.PC.doc.stories[o.art.story]) {
        const st = window.PC.doc.stories[o.art.story];
        st.lead = Math.max(1.0, Math.round((gridState.pt / Math.max(6, st.size || 10)) * 100) / 100);
        window.PC.flow(c, window.PC.cur);
      } else if (typeof o.text === 'string' && o.fontSize) {
        o.set('lineHeight', Math.max(1.0, Math.round((step / o.fontSize) * 100) / 100));
        if (typeof o.initDimensions === 'function') o.initDimensions();
      }
      o.setCoords(); c.requestRenderAll(); window.PC.changed();
      notify(`Locked frame to ${gridState.pt} pt Baseline Grid.`);
    };

    p.append(chk, mkNum('Grid Increment (pt)', gridState.pt, (v) => { gridState.pt = Math.max(6, Math.min(48, v)); }), mkNum('Start Top Offset (mm)', gridState.startMm, (v) => { gridState.startMm = Math.max(0, v); }), bLock);
    gridState.on = true; cb.checked = true; renderBaselineGrid();
  }

  /* --- 4. QuarkXPress Collect for Output (Complete Commercial Print Package .ZIP) --- */
  async function collectForOutput() {
    if (!window.PC || !window.PC.doc || !window.PC.output) return;
    const d = window.PC.doc;
    notify('Collecting for Output (building press package .zip)…');
    try {
      window.PC.saveLive();
      const sheets = window.PC.layout();
      const dpi = Math.min((d.print && d.print.dpi) || 300, 300);
      const rendered = await window.PC.output.rasterSheets(sheets, dpi);
      const pdfPages = [];
      for (const s of rendered) {
        const blob = await new Promise((r) => s.canvas.toBlob(r, 'image/jpeg', 0.92));
        pdfPages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), pw: s.canvas.width, ph: s.canvas.height, w: s.w, h: s.h });
      }
      const pdfBlob = window.PC.output.makePDF(pdfPages);
      const pdfBytes = new Uint8Array(await pdfBlob.arrayBuffer());

      // Collect all fonts used across all panels
      const fontSet = new Set();
      d.panels.forEach((p) => window.PC.fontsUsed(p.json).forEach((f) => fontSet.add(f)));

      const pr = d.print || {};
      const report = [
        'PRESSCRAFT — QUARKXPRESS COLLECT FOR OUTPUT REPORT',
        '==================================================',
        `Generated:      ${new Date().toLocaleString()}`,
        `Publication:    ${d.name || 'Untitled'} (${(window.PC.KINDS[d.kind] && window.PC.KINDS[d.kind].name) || d.kind})`,
        `Paper Stock:    ${d.paper} (${d.orient || 'portrait'})`,
        `Pages / Panes:  ${d.panels.length}`,
        `Output Plates:  ${rendered.length}`,
        `Color Mode:     ${pr.colorMode || 'color'}`,
        `Edge Marks:     ${pr.pressMarks ? 'ENABLED (Crop, Bleed, Registration, CMYK Bar, B&W Step Wedge, Slug)' : 'OFF'}`,
        `Target DPI:     ${pr.dpi || 300} DPI (Package PDF rendered at ${dpi} DPI)`,
        '',
        'PANEL DIMENSIONS:',
        ...d.panels.map((p, i) => `  ${i + 1}. ${p.name}: ${(p.w / 25.4).toFixed(2)} x ${(p.h / 25.4).toFixed(2)} in (${p.w.toFixed(1)} x ${p.h.toFixed(1)} mm)`),
        '',
        `FONTS USED (${fontSet.size}):`,
        ...[...fontSet].map((f) => `  - ${f}`),
        '',
        'PACKAGE CONTENTS:',
        '  - project.presscraft.json  (Editable PressCraft source)',
        '  - output-press.pdf         (Imposed press-ready PDF)',
        '  - prepress-report.txt      (This production manifest)',
      ].join('\n');

      const enc = new TextEncoder();
      const zipBlob = window.PC.output.makeZip([
        { name: 'project.presscraft.json', bytes: enc.encode(window.PC.snapshot()) },
        { name: 'output-press.pdf', bytes: pdfBytes },
        { name: 'prepress-report.txt', bytes: enc.encode(report) },
      ]);
      const base = (d.name || 'presscraft').replace(/[^\w -]+/g, '').trim() || 'presscraft';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(zipBlob);
      a.download = `${base}-collect-for-output.zip`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      notify(`Collected for Output: ${base}-collect-for-output.zip (${rendered.length} plate(s) + report + source).`);
    } catch (err) {
      notify('Collect for Output failed: ' + err.message);
    }
  }

  /* --- 5. QuarkXPress Numeric Measurements Palette (Exact X, Y, W, H, Angle °, Opacity %) --- */
  function openMeasurementsPalette() {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const p = makePop('Measurements Palette (QuarkXPress F9)', 330);
    const o = c.getActiveObject();
    if (!o) {
      p.append(Object.assign(document.createElement('div'), { style: 'color:var(--muted)', textContent: 'Select any object on the page to inspect or type exact X, Y, W, H (in/mm/cm), Rotation °, and Opacity %.' }));
      return;
    }
    const toIn = (pxVal) => (pxVal / 150).toFixed(2) + 'in';
    const evalIn = (v) => (window.PressCraftDTP && window.PressCraftDTP.evalUnitInches ? window.PressCraftDTP.evalUnitInches(v, 'in') : parseFloat(v));

    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';
    const mk = (lbl, val) => {
      const wrap = document.createElement('label'); wrap.style.cssText = 'display:grid;gap:2px;font-size:11px;color:var(--muted)';
      wrap.textContent = lbl;
      const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'input'; inp.value = val;
      wrap.appendChild(inp); grid.appendChild(wrap); return inp;
    };

    const iX = mk('X (in / mm / cm)', toIn(o.left || 0));
    const iY = mk('Y (in / mm / cm)', toIn(o.top || 0));
    const iW = mk('Width', toIn(o.getScaledWidth()));
    const iH = mk('Height', toIn(o.getScaledHeight()));
    const iA = mk('Angle (°)', String(Math.round(o.angle || 0)));
    const iO = mk('Opacity (%)', String(Math.round((o.opacity ?? 1) * 100)));

    const bGo = document.createElement('button'); bGo.type = 'button'; bGo.className = 'pc-pro-btn pri'; bGo.style.justifyContent = 'center';
    bGo.textContent = 'Apply Exact Measurements';
    bGo.onclick = () => {
      const nx = evalIn(iX.value), ny = evalIn(iY.value), nw = evalIn(iW.value), nh = evalIn(iH.value);
      const ang = parseFloat(iA.value), op = parseFloat(iO.value);
      if (isFinite(nx)) o.set('left', nx * 150);
      if (isFinite(ny)) o.set('top', ny * 150);
      if (isFinite(nw) && nw > 0 && o.width > 0) o.set('scaleX', (nw * 150) / o.width);
      if (isFinite(nh) && nh > 0 && o.height > 0) o.set('scaleY', (nh * 150) / o.height);
      if (isFinite(ang)) o.set('angle', ang);
      if (isFinite(op)) o.set('opacity', Math.max(0.05, Math.min(1, op / 100)));
      o.setCoords(); c.requestRenderAll(); window.PC.changed();
      notify('Applied exact QuarkXPress measurements.');
    };
    p.append(grid, bGo);
  }

  // Keep baseline grid synced with zoom/panel changes
  setInterval(() => { if (gridState.on) renderBaselineGrid(); }, 500);

  window.PressCraftQuarkPro = {
    openStyleSheets,
    openSharedContent,
    openBaselineGrid,
    collectForOutput,
    openMeasurementsPalette,
  };
})();
