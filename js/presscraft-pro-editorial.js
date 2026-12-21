/* PressCraft Pro Editorial Pack (js/presscraft-pro-editorial.js)
   1. On-Canvas Text-Wrap Boundary Outline + Live Draggable Offset Handle
   2. Auto-Table of Contents Generator (from all pages' titles & sections)
   3. Multi-Page Find & Replace across Stories, Titles, Shapes & Textboxes
   4. Live Auto-Page Numbering Folio Inserter (Page X of Y)
   5. Saddle-Stitch Booklet Imposition & Print-Ready Duplex Spread Exporter
   100% offline. */
(function () {
  'use strict';

  function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
  function r1(n) { return Math.round((Number(n) || 0) * 10) / 10; }

  /* --- 1. On-Canvas Text-Wrap Boundary Preview & Live Drag Handle --- */
  let wrapHandlePt = null; // { x, y, obj, r } in canvas model coords
  let draggingWrap = null;

  function drawWrapBoundary(c) {
    wrapHandlePt = null;
    const o = c && c.getActiveObject && c.getActiveObject();
    if (!o || !o.wrap || o.type === 'activeSelection' || (window.PC && window.PC.exporting)) return;
    const ctx = c.getContext();
    if (!ctx || !window.PC) return;
    const b = o.getBoundingRect(true, true);
    const wm = o.wrapMargin || { t: 2, r: 2.5, b: 2, l: 2.5 };
    const propPx = o.wrapProp ? Math.min(b.w, b.h) * (Math.max(0, Number(o.wrapPropPct ?? 4)) / 100) : 0;
    const mt = o.wrapProp ? propPx : window.PC.px(wm.t ?? 2);
    const mr = o.wrapProp ? propPx : window.PC.px(wm.r ?? 2.5);
    const mb = o.wrapProp ? propPx : window.PC.px(wm.b ?? 2);
    const ml = o.wrapProp ? propPx : window.PC.px(wm.l ?? 2.5);
    const shape = o.wrapShape || 'square';
    const vt = c.viewportTransform || [1, 0, 0, 1, 0, 0];

    ctx.save();
    ctx.transform(vt[0], vt[1], vt[2], vt[3], vt[4], vt[5]);
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 1.6 / Math.max(0.2, vt[0]);
    ctx.setLineDash([5 / Math.max(0.2, vt[0]), 4 / Math.max(0.2, vt[0])]);

    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    let hx = b.left + b.width + mr, hy = cy;

    if (shape === 'round') {
      const r = Math.min(b.width, b.height) / 2 + mr;
      ctx.beginPath(); ctx.arc(cx, cy, Math.max(2, r), 0, Math.PI * 2); ctx.stroke();
      hx = cx + r;
    } else if (shape === 'oval') {
      const rx = b.width / 2 + mr, ry = b.height / 2 + mt;
      ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2); ctx.stroke();
      hx = cx + rx;
    } else if (shape === 'contour' && o.__contourCache && Array.isArray(o.__contourCache.rows)) {
      const rows = o.__contourCache.rows, n = rows.length;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < n; i++) {
        if (!rows[i]) continue;
        const x = b.left + rows[i].r * b.width + mr;
        const y = b.top + ((i + 0.5) / n) * b.height;
        if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
      }
      for (let i = n - 1; i >= 0; i--) {
        if (!rows[i]) continue;
        const x = b.left + rows[i].l * b.width - ml;
        const y = b.top + ((i + 0.5) / n) * b.height;
        ctx.lineTo(x, y);
      }
      if (started) { ctx.closePath(); ctx.stroke(); }
    } else {
      ctx.strokeRect(b.left - ml, b.top - mt, b.width + ml + mr, b.height + mt + mb);
    }

    // Draw interactive circular drag handle on the right wrap edge
    ctx.setLineDash([]);
    const hr = 6 / Math.max(0.2, vt[0]);
    ctx.fillStyle = '#0d7377';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8 / Math.max(0.2, vt[0]);
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    wrapHandlePt = { x: hx, y: hy, obj: o, r: Math.max(10, hr * 1.8), rightEdge: b.left + b.width, minDim: Math.min(b.width, b.height) };
  }

  /* --- 2. Auto-Table of Contents Generator --- */
  function insertAutoTOC() {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas) return;
    PC.saveLive();
    const rows = ['Section / Headline | Page'];
    (PC.doc.panels || []).forEach((pnl, idx) => {
      const objs = (pnl.json && pnl.json.objects) || [];
      let found = false;
      objs.forEach((o) => {
        if (o.kind === 'title' && o.title && o.title.text) {
          const txt = o.title.text.replace(/\s+/g, ' ').trim();
          if (txt && txt.length >= 3) { rows.push(`${txt.slice(0, 42)} | ${idx + 1}`); found = true; }
        }
      });
      if (!found) rows.push(`${pnl.name || 'Page ' + (idx + 1)} | ${idx + 1}`);
    });
    const tb = PC.buildTable(PC.defaultTable({
      text: rows.join('\n'),
      cols: [82, 18], w: 120, rowH: 6.8, size: 9,
      header: true, headFill: '#0d7377', headInk: '#ffffff', stripe: '#f0fdfa',
      line: '#94a3b8', lw: 0.25, right: [1], wrap: true,
    }));
    tb.set({ left: PC.px(16), top: PC.px(36) });
    PC.canvas.add(tb);
    PC.canvas.setActiveObject(tb);
    if (PC.flow) PC.flow(PC.canvas, PC.cur);
    PC.canvas.requestRenderAll();
    PC.changed();
  }

  /* --- 3. Live Auto-Page Numbering Folio --- */
  function insertPageFolio() {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas) return;
    const p = PC.doc.panels[PC.cur] || { w: 215.9, h: 279.4 };
    const total = PC.doc.panels.length;
    const txt = new fabric.IText(`${PC.doc.name || 'PressCraft'}  ·  Page ${PC.cur + 1} of ${total}`, {
      fontFamily: PC.fam('Segoe UI'), fontSize: PC.ptPx(8.5), fill: '#475569',
      left: PC.px(p.w / 2), top: PC.px(p.h - 10), originX: 'center', originY: 'center',
      kind: 'text', masterRole: 'folio', wrap: false,
    });
    PC.canvas.add(txt);
    PC.canvas.setActiveObject(txt);
    PC.canvas.requestRenderAll();
    PC.changed();
  }

  /* --- 4. Multi-Page Find & Replace Studio --- */
  function openFindReplace() {
    const old = document.getElementById('pc-fr-modal');
    if (old) old.remove();
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas) return;

    const ov = document.createElement('div');
    ov.id = 'pc-fr-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483610;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;font:12px/1.4 "Segoe UI",system-ui,sans-serif';
    const card = document.createElement('div');
    card.style.cssText = 'width:min(480px,94vw);background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:9px;box-shadow:0 20px 55px rgba(0,0,0,0.55);overflow:hidden';
    card.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#0f172a,#134e4a);border-bottom:1px solid #334155">
      <strong style="font-size:13.5px;color:#fff">Find &amp; Replace (All Pages &amp; Stories)</strong>
      <button type="button" id="pc-fr-x" style="border:1px solid #475569;background:#1e293b;color:#fff;border-radius:4px;padding:3px 9px;cursor:pointer">✕</button>
    </div>
    <div style="padding:14px;display:grid;gap:10px">
      <label style="display:grid;gap:4px;color:#94a3b8;font-size:11px">Find text<input id="pc-fr-find" type="text" placeholder="Word or phrase…" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:5px;padding:6px 9px;font:12.5px inherit"></label>
      <label style="display:grid;gap:4px;color:#94a3b8;font-size:11px">Replace with<input id="pc-fr-rep" type="text" placeholder="Replacement text…" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:5px;padding:6px 9px;font:12.5px inherit"></label>
      <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:#cbd5e1;cursor:pointer"><input type="checkbox" id="pc-fr-case"> Match case</label>
      <div id="pc-fr-stat" style="font-size:11.5px;color:#5eead4;min-height:16px"></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px">
        <button type="button" id="pc-fr-typo" title="Convert straight quotes to curly quotes, -- to em-dash, ... to ellipsis, and collapse double spaces across all stories &amp; text" style="border:1px solid #334155;background:#1e293b;color:#5eead4;border-radius:5px;padding:6px 10px;font-weight:600;cursor:pointer;margin-right:auto">Smart Quotes &amp; Dashes</button>
        <button type="button" id="pc-fr-next" style="border:1px solid #475569;background:#1e293b;color:#fff;border-radius:5px;padding:6px 11px;font-weight:600;cursor:pointer">Find Next</button>
        <button type="button" id="pc-fr-cnt" style="border:1px solid #475569;background:#1e293b;color:#fff;border-radius:5px;padding:6px 11px;font-weight:600;cursor:pointer">Count</button>
        <button type="button" id="pc-fr-all" style="border:1px solid #14b8a6;background:#0d7377;color:#fff;border-radius:5px;padding:6px 13px;font-weight:600;cursor:pointer">Replace All</button>
      </div>
    </div>`;
    ov.appendChild(card);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    card.querySelector('#pc-fr-x').onclick = () => ov.remove();

    const qIn = card.querySelector('#pc-fr-find'), rIn = card.querySelector('#pc-fr-rep'), csIn = card.querySelector('#pc-fr-case'), stEl = card.querySelector('#pc-fr-stat');
    const mkRe = () => {
      const q = qIn.value;
      if (!q) return null;
      return new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), csIn.checked ? 'g' : 'gi');
    };
    const smartTypo = (s) => String(s || '')
      .replace(/--/g, '—')
      .replace(/\.\.\./g, '…')
      .replace(/(^|[\s(\[{—–])"/g, '$1“')
      .replace(/"/g, '”')
      .replace(/(^|[\s(\[{—–])'/g, '$1‘')
      .replace(/'/g, '’')
      .replace(/[ \t]{2,}/g, ' ');

    let findCursor = -1;
    const findNext = async () => {
      const re = mkRe();
      if (!re) { stEl.textContent = 'Enter text to search for.'; return; }
      PC.saveLive();
      const matches = [];
      for (let pi = 0; pi < PC.doc.panels.length; pi++) {
        const objs = pi === PC.cur ? PC.canvas.getObjects() : ((PC.doc.panels[pi].json && PC.doc.panels[pi].json.objects) || []);
        objs.forEach((o, oi) => {
          let txt = '';
          if (o.kind === 'art' && o.art && PC.doc.stories[o.art.story]) txt = PC.doc.stories[o.art.story].text || '';
          else if (typeof o.text === 'string') txt = o.text;
          else if (o.kind === 'title' && o.title) txt = o.title.text || '';
          else if (o.kind === 'shape' && o.shape) txt = o.shape.text || '';
          if (txt && re.test(txt)) { re.lastIndex = 0; matches.push({ pi, oi }); }
        });
      }
      if (!matches.length) { stEl.textContent = 'No matches found across any page.'; return; }
      findCursor = (findCursor + 1) % matches.length;
      const m = matches[findCursor];
      if (m.pi !== PC.cur) await PC.loadPanel(m.pi);
      const target = PC.canvas.getObjects()[m.oi];
      if (target) { PC.canvas.setActiveObject(target); PC.canvas.requestRenderAll(); if (PC.ui && PC.ui.showProps) PC.ui.showProps(); }
      stEl.textContent = `Match ${findCursor + 1} of ${matches.length} — Page ${m.pi + 1} (${PC.doc.panels[m.pi].name}).`;
    };

    const runSmartTypo = async () => {
      let changes = 0;
      Object.values(PC.doc.stories || {}).forEach((st) => {
        const after = smartTypo(st.text);
        if (after !== st.text) { st.text = after; changes++; }
      });
      PC.saveLive();
      const orig = PC.cur;
      for (let pi = 0; pi < PC.doc.panels.length; pi++) {
        await PC.loadPanel(pi);
        let touched = false;
        PC.canvas.getObjects().forEach((o) => {
          if (typeof o.text === 'string') {
            const after = smartTypo(o.text);
            if (after !== o.text) { o.set('text', after); if (o.initDimensions) o.initDimensions(); o.setCoords(); changes++; touched = true; }
          }
        });
        if (touched) PC.saveLive();
      }
      await PC.loadPanel(orig);
      if (PC.flow) PC.flow(PC.canvas, orig);
      PC.canvas.requestRenderAll();
      PC.changed();
      stEl.textContent = changes ? `Cleaned smart quotes, em-dashes & ellipses in ${changes} text block(s).` : 'All stories and text blocks already use clean typography.';
    };

    const run = async (doReplace) => {
      const re = mkRe();
      if (!re) { stEl.textContent = 'Enter text to search for.'; return; }
      const rep = rIn.value;
      let hits = 0;
      Object.values(PC.doc.stories || {}).forEach((st) => {
        const m = String(st.text || '').match(re);
        if (m) { hits += m.length; if (doReplace) st.text = String(st.text).replace(re, rep); }
      });
      PC.saveLive();
      const orig = PC.cur;
      for (let pi = 0; pi < PC.doc.panels.length; pi++) {
        if (doReplace || pi === orig) {
          if (pi !== PC.cur) await PC.loadPanel(pi);
          let touched = false;
          PC.canvas.getObjects().forEach((o) => {
            if (typeof o.text === 'string') {
              const m = o.text.match(re);
              if (m) {
                hits += m.length;
                if (doReplace) {
                  o.set('text', o.text.replace(re, rep));
                  if (o.initDimensions) o.initDimensions();
                  o.setCoords();
                  if (window.PressCraftRevisions) window.PressCraftRevisions.recordObjChange(o, 'Find & Replace');
                  touched = true;
                }
              }
            } else if (o.kind === 'title' && o.title && typeof o.title.text === 'string') {
              const m = o.title.text.match(re);
              if (m) { hits += m.length; if (doReplace) { PC.swap(o, PC.buildTitle({ ...o.title, text: o.title.text.replace(re, rep) }), { select: false }); touched = true; } }
            } else if (o.kind === 'shape' && o.shape && typeof o.shape.text === 'string') {
              const m = o.shape.text.match(re);
              if (m) { hits += m.length; if (doReplace) { PC.swap(o, PC.buildShape({ ...o.shape, text: o.shape.text.replace(re, rep) }), { select: false }); touched = true; } }
            }
          });
          if (touched) PC.saveLive();
        } else {
          const objs = (PC.doc.panels[pi].json && PC.doc.panels[pi].json.objects) || [];
          objs.forEach((o) => {
            const txt = typeof o.text === 'string' ? o.text : (o.title && o.title.text) || (o.shape && o.shape.text) || '';
            const m = txt ? txt.match(re) : null;
            if (m) hits += m.length;
          });
        }
      }
      if (PC.cur !== orig) await PC.loadPanel(orig);
      if (doReplace && hits > 0) {
        if (PC.flow) PC.flow(PC.canvas, PC.cur);
        PC.canvas.requestRenderAll();
        PC.changed();
        if (PC.ui && PC.ui.showProps) PC.ui.showProps();
      }
      stEl.textContent = doReplace
        ? (hits ? `Replaced ${hits} occurrence${hits === 1 ? '' : 's'} across all ${PC.doc.panels.length} page(s).` : 'No matches found.')
        : `Found ${hits} match${hits === 1 ? '' : 'es'} across all ${PC.doc.panels.length} page(s) & stories.`;
    };

    card.querySelector('#pc-fr-typo').onclick = runSmartTypo;
    card.querySelector('#pc-fr-next').onclick = findNext;
    card.querySelector('#pc-fr-cnt').onclick = () => run(false);
    card.querySelector('#pc-fr-all').onclick = () => run(true);
    qIn.focus();
  }

  /* --- 5. Saddle-Stitch Booklet Imposition Exporter --- */
  function computeImposition(nPages) {
    const total = Math.max(4, Math.ceil(nPages / 4) * 4);
    const sheets = [];
    let lo = 1, hi = total;
    for (let s = 0; s < total / 4; s++) {
      sheets.push({ name: `Sheet ${s + 1} Front (Outside)`, left: hi--, right: lo++ });
      sheets.push({ name: `Sheet ${s + 1} Back (Inside)`, left: lo++, right: hi-- });
    }
    return { total, sheets };
  }

  async function openBookletImposition() {
    const PC = window.PC;
    if (!PC || !PC.doc) return;
    PC.saveLive();
    const n = PC.doc.panels.length;
    const imp = computeImposition(n);
    const dpi = Math.min(300, PC.getDocDpi ? PC.getDocDpi() : 150);

    const old = document.getElementById('pc-imp-modal');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'pc-imp-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483610;background:rgba(15,23,42,0.78);display:flex;align-items:center;justify-content:center;padding:18px;font:12px/1.4 "Segoe UI",system-ui,sans-serif';
    const card = document.createElement('div');
    card.style.cssText = 'width:min(860px,95vw);max-height:88vh;background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:9px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,0.6)';
    card.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#0f172a,#134e4a);border-bottom:1px solid #334155">
      <div><strong style="font-size:13.5px;color:#fff">Saddle-Stitch Booklet Imposition (${imp.total}-Page Signature)</strong>
      <div style="font-size:11px;color:#99f6e4">${imp.sheets.length / 2} Duplex Press Sheets · Center Fold Marks · ${dpi} DPI Ready</div></div>
      <div style="display:flex;gap:6px">
        <button type="button" id="pc-imp-print" style="border:1px solid #14b8a6;background:#0d7377;color:#fff;border-radius:5px;padding:5px 12px;font-weight:600;cursor:pointer">🖨 Print Imposed Booklet</button>
        <button type="button" id="pc-imp-x" style="border:1px solid #475569;background:#1e293b;color:#fff;border-radius:5px;padding:5px 10px;cursor:pointer">✕ Close</button>
      </div>
    </div>
    <div id="pc-imp-body" style="flex:1;overflow:auto;padding:14px;display:grid;gap:12px">Rendering duplex imposition spreads…</div>`;
    ov.appendChild(card);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    card.querySelector('#pc-imp-x').onclick = () => ov.remove();

    const thumbs = [];
    for (let i = 0; i < n; i++) {
      const cv = await PC.renderPanel(i, 96);
      thumbs.push(cv.toDataURL('image/png'));
    }

    const body = card.querySelector('#pc-imp-body');
    body.innerHTML = '';
    imp.sheets.forEach((sh) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'background:#0f172a;border:1px solid #334155;border-radius:7px;padding:10px';
      const lImg = sh.left <= n ? `<img src="${thumbs[sh.left - 1]}" style="width:100%;height:auto;display:block;background:#fff">` : '<div style="aspect-ratio:8.5/11;background:#fff;display:grid;place-items:center;color:#94a3b8">Blank</div>';
      const rImg = sh.right <= n ? `<img src="${thumbs[sh.right - 1]}" style="width:100%;height:auto;display:block;background:#fff">` : '<div style="aspect-ratio:8.5/11;background:#fff;display:grid;place-items:center;color:#94a3b8">Blank</div>';
      wrap.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:6px"><strong style="color:#5eead4">${esc(sh.name)}</strong><span style="color:#94a3b8">Left: p.${sh.left}  |  Fold  |  Right: p.${sh.right}</span></div>
        <div style="display:grid;grid-template-columns:1fr 2px 1fr;gap:4px;background:#1e293b;padding:6px;border-radius:4px">${lImg}<div style="border-left:1px dashed #14b8a6"></div>${rImg}</div>`;
      body.appendChild(wrap);
    });

    card.querySelector('#pc-imp-print').onclick = () => {
      const w = window.open('', '_blank');
      if (!w) return;
      const html = imp.sheets.map((sh) => {
        const l = sh.left <= n ? `<img src="${thumbs[sh.left - 1]}">` : '<div class="blk"></div>';
        const r = sh.right <= n ? `<img src="${thumbs[sh.right - 1]}">` : '<div class="blk"></div>';
        return `<section class="sp"><div class="hd">${esc(sh.name)} (p.${sh.left} | p.${sh.right})</div><div class="pr">${l}<div class="fld"></div>${r}</div></section>`;
      }).join('');
      w.document.write(`<!doctype html><html><head><title>Booklet Imposition</title><style>@page{size:landscape;margin:0.25in}body{margin:0;font-family:system-ui;background:#eee}.sp{page-break-after:always;background:#fff;padding:8px;margin-bottom:12px}.hd{font-size:11px;color:#555;margin-bottom:4px}.pr{display:grid;grid-template-columns:1fr 1px 1fr;border:0.5px solid #999}.pr img{width:100%;height:auto;display:block}.fld{border-left:1px dashed #0d7377}@media print{.hd{display:none}.sp{margin:0;padding:0}}</style></head><body>${html}<script>window.onload=()=>window.print()<\/script></body></html>`);
      w.document.close();
    };
  }

  /* --- Hook into Fabric Canvas for Live Wrap Boundary & Handle Dragging --- */
  let tries = 0;
  const iv = setInterval(() => {
    const c = window.PC && window.PC.canvas;
    if (c && !c.__pcEdHooked) {
      c.__pcEdHooked = true;
      c.on('after:render', () => drawWrapBoundary(c));
      c.on('mouse:down', (opt) => {
        if (!wrapHandlePt || !opt.e) return;
        const pt = c.getPointer(opt.e);
        if (Math.hypot(pt.x - wrapHandlePt.x, pt.y - wrapHandlePt.y) <= wrapHandlePt.r) {
          draggingWrap = { ...wrapHandlePt };
          c.selection = false;
        }
      });
      c.on('mouse:move', (opt) => {
        if (!draggingWrap || !opt.e) return;
        const pt = c.getPointer(opt.e);
        const distPx = Math.max(0, pt.x - draggingWrap.rightEdge);
        const o = draggingWrap.obj;
        if (o.wrapProp) {
          o.wrapPropPct = Math.max(0, Math.min(18, r1((distPx / Math.max(1, draggingWrap.minDim)) * 100)));
        } else {
          const mm = Math.max(0, Math.min(20, r1(window.PC.mmOf(distPx))));
          o.wrapMargin = { t: mm, r: mm, b: mm, l: mm };
        }
        if (window.PC.flow) window.PC.flow(c, window.PC.cur);
        c.requestRenderAll();
      });
      c.on('mouse:up', () => {
        if (!draggingWrap) return;
        draggingWrap = null;
        c.selection = true;
        if (window.PC.changed) window.PC.changed();
        if (window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps();
      });
      // Ctrl+H shortcut for Find & Replace
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h' && window.PC && window.PC.doc) {
          e.preventDefault(); openFindReplace();
        }
      });
      // Add Editorial quick buttons to top pro bar
      const bar = document.getElementById('pc-pro-bar');
      if (bar && !document.getElementById('pc-ed-fr')) {
        const mkB = (id, txt, tip, fn) => {
          const b = document.createElement('button'); b.id = id; b.type = 'button'; b.className = 'pc-pro-btn';
          b.textContent = txt; b.title = tip; b.onclick = fn; return b;
        };
        bar.append(
          mkB('pc-ed-fr', 'Find/Rep', 'Multi-Page Find & Replace (Ctrl+H)', openFindReplace),
          mkB('pc-ed-toc', 'Auto-TOC', 'Generate Table of Contents from all pages', insertAutoTOC),
          mkB('pc-ed-imp', 'Booklet', 'Saddle-Stitch Booklet Imposition & Print', openBookletImposition),
        );
      }
    }
    if (++tries > 40) clearInterval(iv);
  }, 300);

  window.PressCraftEditorial = {
    insertAutoTOC,
    insertPageFolio,
    openFindReplace,
    openBookletImposition,
    computeImposition,
  };
})();
