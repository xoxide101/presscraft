/* PressCraft Revision History & Object Modification Tracker
   Tracks Created / Last Modified timestamps, change summaries, per-object revision logs
   (with individual object Revert), and document-level version timeline + named checkpoints.
   100% offline & persisted inside PressCraft documents. */
(function () {
  'use strict';

  const MAX_OBJ_REVS = 15;
  const MAX_DOC_REVS = 25;

  function nowIso() { return new Date().toISOString(); }
  function fmtDateTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    } catch { return String(iso); }
  }
  function fmtTimeShort(iso) {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
    catch { return ''; }
  }
  function r1(n) { return Math.round((Number(n) || 0) * 10) / 10; }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); }

  function objLabel(o, idx) {
    if (!o) return 'Object';
    if (o.kind === 'border') return 'Page Border';
    if (o.kind === 'art') return `Story Columns (${(o.art && o.art.cols) || 1}-col)`;
    if (o.kind === 'title' && o.title && o.title.text) return `Title: ${o.title.text.replace(/\s+/g, ' ').slice(0, 22)}`;
    if (typeof o.text === 'string' && o.text.trim()) return `Text: ${o.text.replace(/\s+/g, ' ').trim().slice(0, 22)}`;
    if (o.kind === 'clip' && o.clip) return `Art (${o.clip.id || 'clip'})`;
    if (o.kind === 'shape') return `Shape (${(o.shape && o.shape.type) || 'rect'})`;
    if (o.kind === 'tb') return 'Table';
    if (o.kind === 'cal') return 'Calendar';
    if (o.kind === 'magic') return 'Screen Magic';
    return `${o.kind || o.type || 'Object'} #${(idx || 0) + 1}`;
  }

  function captureObjState(o) {
    const st = {
      left: r1(o.left),
      top: r1(o.top),
      scaleX: +(Number(o.scaleX || 1).toFixed(4)),
      scaleY: +(Number(o.scaleY || 1).toFixed(4)),
      angle: r1(o.angle || 0),
      opacity: +(Number(o.opacity ?? 1).toFixed(3)),
      visible: o.visible !== false,
      lockMovementX: !!o.lockMovementX,
      wrap: !!o.wrap,
      wrapMode: o.wrapMode || 'both',
      wrapShape: o.wrapShape || 'square',
      wrapJustify: o.wrapJustify !== false,
      wrapMargin: o.wrapMargin ? { ...o.wrapMargin } : null,
    };
    if (typeof o.text === 'string') st.text = o.text;
    if (typeof o.fill === 'string') st.fill = o.fill;
    if (typeof o.stroke === 'string') st.stroke = o.stroke;
    if (o.fontSize) st.fontSize = r1(o.fontSize);
    if (o.fontFamily) st.fontFamily = o.fontFamily;
    if (o.fontWeight) st.fontWeight = o.fontWeight;
    if (o.fontStyle) st.fontStyle = o.fontStyle;
    if (o.charSpacing != null) st.charSpacing = o.charSpacing;
    return st;
  }

  function diffSummary(prev, cur, hint) {
    if (!prev) return hint || 'Created';
    const mm = (p) => (window.PC && window.PC.mmOf ? r1(window.PC.mmOf(p)) : r1(p));
    const changes = [];
    if (prev.left !== cur.left || prev.top !== cur.top) changes.push(`Moved (${mm(cur.left)}, ${mm(cur.top)} mm)`);
    if (prev.scaleX !== cur.scaleX || prev.scaleY !== cur.scaleY) changes.push(`Resized (${Math.round(cur.scaleX * 100)}%×${Math.round(cur.scaleY * 100)}%)`);
    if (prev.angle !== cur.angle) changes.push(`Rotated (${cur.angle}°)`);
    if (prev.text !== cur.text) changes.push('Text edited');
    if (prev.fill !== cur.fill || prev.stroke !== cur.stroke || prev.opacity !== cur.opacity) changes.push('Style / opacity');
    if (prev.fontSize !== cur.fontSize || prev.fontFamily !== cur.fontFamily || prev.charSpacing !== cur.charSpacing) changes.push('Typography');
    if (prev.wrap !== cur.wrap || prev.wrapMode !== cur.wrapMode || prev.wrapShape !== cur.wrapShape || JSON.stringify(prev.wrapMargin) !== JSON.stringify(cur.wrapMargin)) changes.push('Text wrap');
    if (prev.visible !== cur.visible) changes.push(cur.visible ? 'Shown' : 'Hidden');
    if (prev.lockMovementX !== cur.lockMovementX) changes.push(cur.lockMovementX ? 'Locked' : 'Unlocked');
    return changes.length ? changes.slice(0, 2).join(', ') : (hint || 'Modified');
  }

  function stateEqual(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  function ensureObj(o, action) {
    if (!o || o.__pcRevSkip) return o;
    const t = nowIso();
    if (!o.objId) o.objId = 'obj_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    if (!o.revMeta) {
      o.revMeta = { createdAt: t, updatedAt: t, revCount: 1, lastAction: action || 'Created' };
    }
    if (!Array.isArray(o.revLog) || !o.revLog.length) {
      o.revLog = [{ rev: 1, at: o.revMeta.createdAt || t, action: action || 'Created', state: captureObjState(o) }];
    }
    return o;
  }

  function recordObjChange(o, hint) {
    if (!o || o.__pcRevSkip || (window.PC && (window.PC.loading || window.PC.quiet))) return;
    ensureObj(o);
    const cur = captureObjState(o);
    const last = o.revLog[o.revLog.length - 1];
    if (last && stateEqual(last.state, cur)) return;
    const t = nowIso();
    const action = diffSummary(last ? last.state : null, cur, hint);
    const nextRev = (o.revMeta.revCount || o.revLog.length) + 1;
    o.revMeta.updatedAt = t;
    o.revMeta.revCount = nextRev;
    o.revMeta.lastAction = action;
    o.revLog.push({ rev: nextRev, at: t, action, state: cur });
    if (o.revLog.length > MAX_OBJ_REVS) o.revLog.shift();
    updateTopPill();
    if (window.PC && window.PC.canvas && window.PC.canvas.getActiveObject() === o && window.PC.ui && window.PC.ui.showProps) {
      // Refresh metadata labels without disrupting active text input
      const el = document.getElementById('pc-obj-rev-meta');
      if (el) el.innerHTML = objMetaHtml(o);
      const revBtn = document.querySelector('#props button[title*="previous revision"]');
      if (revBtn) revBtn.disabled = !(o.revLog && o.revLog.length >= 2);
    }
  }

  function applyObjState(o, st) {
    if (!o || !st) return;
    const patch = {
      left: st.left, top: st.top,
      scaleX: st.scaleX, scaleY: st.scaleY,
      angle: st.angle, opacity: st.opacity,
      visible: st.visible !== false,
      lockMovementX: !!st.lockMovementX, lockMovementY: !!st.lockMovementX,
      lockScalingX: !!st.lockMovementX, lockScalingY: !!st.lockMovementX,
      lockRotation: !!st.lockMovementX, hasControls: !st.lockMovementX,
      wrap: !!st.wrap, wrapMode: st.wrapMode || 'both', wrapShape: st.wrapShape || 'square',
      wrapJustify: st.wrapJustify !== false,
    };
    if (st.wrapMargin) patch.wrapMargin = { ...st.wrapMargin };
    if (typeof st.text === 'string' && typeof o.text === 'string') patch.text = st.text;
    if (typeof st.fill === 'string' && typeof o.fill === 'string') patch.fill = st.fill;
    if (typeof st.stroke === 'string' && typeof o.stroke === 'string') patch.stroke = st.stroke;
    if (st.fontSize && o.fontSize) patch.fontSize = st.fontSize;
    if (st.fontFamily && o.fontFamily) patch.fontFamily = st.fontFamily;
    if (st.fontWeight && o.fontWeight) patch.fontWeight = st.fontWeight;
    if (st.fontStyle && o.fontStyle) patch.fontStyle = st.fontStyle;
    if (st.charSpacing != null && o.charSpacing != null) patch.charSpacing = st.charSpacing;
    o.set(patch);
    delete o.__contourCache;
    if (typeof o.initDimensions === 'function') o.initDimensions();
    o.setCoords();
  }

  function revertObject(o, revNumber) {
    if (!o || !Array.isArray(o.revLog) || !o.revLog.length) return false;
    const entry = revNumber != null
      ? o.revLog.find((r) => r.rev === revNumber)
      : (o.revLog.length >= 2 ? o.revLog[o.revLog.length - 2] : o.revLog[0]);
    if (!entry) return false;
    const c = window.PC && window.PC.canvas;
    o.__pcRevSkip = true;
    applyObjState(o, entry.state);
    o.__pcRevSkip = false;
    // Record the revert as a new revision so even reverts are undoable
    const t = nowIso();
    const nextRev = (o.revMeta.revCount || o.revLog.length) + 1;
    o.revMeta.updatedAt = t;
    o.revMeta.revCount = nextRev;
    o.revMeta.lastAction = `Reverted to Rev #${entry.rev}`;
    o.revLog.push({ rev: nextRev, at: t, action: o.revMeta.lastAction, state: captureObjState(o) });
    if (o.revLog.length > MAX_OBJ_REVS) o.revLog.shift();
    if (c) {
      if (window.PC.flow) window.PC.flow(c, window.PC.cur);
      c.requestRenderAll();
    }
    if (window.PC.changed) window.PC.changed();
    if (window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps();
    updateTopPill();
    return true;
  }

  // ---- Document-Level Revisions & Checkpoints ----
  function ensureDocMeta() {
    const d = window.PC && window.PC.doc;
    if (!d) return null;
    const t = nowIso();
    if (!d.meta) d.meta = { createdAt: t, updatedAt: t, revCount: 1, lastAction: 'Opened' };
    if (!Array.isArray(d.revLog)) d.revLog = [];
    return d;
  }

  function makeDocSnapshot(label, isCheckpoint) {
    const PC = window.PC;
    const d = ensureDocMeta();
    if (!d || !PC.canvas) return null;
    PC.saveLive();
    // Serialize doc WITHOUT recursive revLog to keep snapshots compact
    const copy = { ...d, revLog: undefined };
    const snapStr = JSON.stringify(copy);
    const prev = d.revLog[d.revLog.length - 1];
    if (!isCheckpoint && prev && prev.snap === snapStr) return prev;
    const t = nowIso();
    const nextRev = (d.meta.revCount || d.revLog.length) + 1;
    const objTotal = (d.panels || []).reduce((s, p) => s + ((p.json && p.json.objects && p.json.objects.length) || 0), 0);
    const entry = {
      rev: nextRev,
      at: t,
      label: label || `Auto-save (Page ${PC.cur + 1})`,
      checkpoint: !!isCheckpoint,
      pages: (d.panels || []).length,
      objects: objTotal,
      snap: snapStr,
    };
    d.meta.updatedAt = t;
    d.meta.revCount = nextRev;
    d.meta.lastAction = entry.label;
    d.revLog.push(entry);
    if (d.revLog.length > MAX_DOC_REVS) {
      // Drop oldest non-checkpoint first
      const dropIdx = d.revLog.findIndex((x) => !x.checkpoint);
      d.revLog.splice(dropIdx >= 0 ? dropIdx : 0, 1);
    }
    updateTopPill();
    return entry;
  }

  async function restoreDocRevision(revNumber) {
    const PC = window.PC;
    const d = ensureDocMeta();
    if (!d) return false;
    const target = d.revLog.find((r) => r.rev === revNumber);
    if (!target || !target.snap) return false;
    // Save current state as a safety checkpoint before restoring
    makeDocSnapshot(`Before restore to Rev #${revNumber}`, true);
    const keptLog = d.revLog.slice();
    const keptMeta = { ...d.meta };
    const restored = JSON.parse(target.snap);
    restored.revLog = keptLog;
    restored.meta = {
      createdAt: keptMeta.createdAt || nowIso(),
      updatedAt: nowIso(),
      revCount: (keptMeta.revCount || keptLog.length) + 1,
      lastAction: `Restored Rev #${revNumber}`,
    };
    PC.doc = restored;
    await PC.loadPanel(Math.min(PC.cur, PC.doc.panels.length - 1));
    if (PC.ui && PC.ui.showProps) PC.ui.showProps();
    updateTopPill();
    return true;
  }

  // ---- Properties Panel Sections (injected into right inspector) ----
  function objMetaHtml(o) {
    ensureObj(o);
    const m = o.revMeta;
    const cnt = (o.revLog && o.revLog.length) || 1;
    return `<div id="pc-obj-rev-meta" style="display:grid;gap:2px;font-size:11px;line-height:1.35">`
      + `<div><b>Rev #${m.revCount || 1}</b> · <span style="color:var(--accent,#0d7377)">${esc(m.lastAction || 'Created')}</span></div>`
      + `<div><b>Updated:</b> ${esc(fmtDateTime(m.updatedAt))}</div>`
      + `<div><b>Created:</b> ${esc(fmtDateTime(m.createdAt))}</div>`
      + `<div style="color:var(--muted,#64748b)">${cnt} saved object revision${cnt === 1 ? '' : 's'}</div>`
      + `</div>`;
  }

  function propsSection(o) {
    if (!o) return null;
    ensureObj(o);
    const canRevert = Array.isArray(o.revLog) && o.revLog.length >= 2;
    return {
      title: 'Modification & Revisions',
      items: [
        { t: 'note', html: objMetaHtml(o) },
        { t: 'btns', buttons: [
          { label: '↶ Revert Previous', title: 'Revert only this object to its previous revision', disabled: !canRevert, on: () => revertObject(o) },
          { label: '⏱ Object History…', title: 'Inspect all timestamped changes and revert to any revision', on: () => openModal('object', o.objId) },
        ] },
      ],
    };
  }

  function docPropsSection() {
    const d = ensureDocMeta();
    if (!d) return null;
    const m = d.meta;
    return {
      title: 'Document Info & Revisions',
      items: [
        { t: 'note', html: `<div style="display:grid;gap:2px;font-size:11px;line-height:1.35">`
          + `<div><b>Doc Rev #${m.revCount || 1}</b> · <span style="color:var(--accent,#0d7377)">${esc(m.lastAction || 'Active')}</span></div>`
          + `<div><b>Updated:</b> ${esc(fmtDateTime(m.updatedAt))}</div>`
          + `<div><b>Created:</b> ${esc(fmtDateTime(m.createdAt))}</div>`
          + `<div style="color:var(--muted,#64748b)">${(d.revLog || []).length} timeline snapshot${(d.revLog || []).length === 1 ? '' : 's'}</div>`
          + `</div>` },
        { t: 'btns', buttons: [
          { label: '+ Save Checkpoint', title: 'Save a named restore point right now', on: () => { makeDocSnapshot('Manual Checkpoint', true); if (window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps(); } },
          { label: '⏱ Version History…', title: 'View document timeline & object revisions', on: () => openModal('doc') },
        ] },
      ],
    };
  }

  // ---- Revisions & Object History Studio Modal ----
  function openModal(initialTab = 'object', selectedObjId = null) {
    const old = document.getElementById('pc-rev-modal');
    if (old) old.remove();
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas) return;
    ensureDocMeta();

    const objs = PC.canvas.getObjects().map((o, i) => { ensureObj(o); return { o, i }; });
    const act = PC.canvas.getActiveObject();
    let curObjId = selectedObjId || (act && act.objId) || (objs[objs.length - 1] && objs[objs.length - 1].o.objId) || '';
    let tab = initialTab;

    const ov = document.createElement('div');
    ov.id = 'pc-rev-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,0.68);display:flex;align-items:center;justify-content:center;padding:18px;font:12px/1.4 "Segoe UI",system-ui,sans-serif';

    const card = document.createElement('div');
    card.style.cssText = 'width:min(760px,95vw);max-height:86vh;background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:9px;box-shadow:0 22px 60px rgba(0,0,0,0.55);display:flex;flex-direction:column;overflow:hidden';

    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#0f172a,#134e4a);border-bottom:1px solid #334155';
    hd.innerHTML = '<div><strong style="font-size:13.5px;color:#fff">Revisions &amp; Object Modification History</strong><div style="font-size:11px;color:#99f6e4">Timestamps, change logs, per-object revert &amp; document restore points</div></div>';
    const bClose = document.createElement('button');
    bClose.type = 'button'; bClose.textContent = '✕ Close';
    bClose.style.cssText = 'border:1px solid #475569;background:#1e293b;color:#f1f5f9;border-radius:5px;padding:5px 11px;font-weight:600;cursor:pointer';
    bClose.onclick = () => ov.remove();
    hd.appendChild(bClose);

    const tabsBar = document.createElement('div');
    tabsBar.style.cssText = 'display:flex;gap:6px;padding:8px 14px;background:#0f172a;border-bottom:1px solid #334155';
    const mkTab = (id, lbl) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl; b.dataset.rtab = id;
      b.style.cssText = 'padding:5px 12px;border-radius:5px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-weight:600;cursor:pointer';
      b.onclick = () => { tab = id; renderBody(); };
      return b;
    };
    const tObj = mkTab('object', 'Object Revisions (Per-Item Revert)');
    const tDoc = mkTab('doc', 'Document Timeline & Checkpoints');
    tabsBar.append(tObj, tDoc);

    const body = document.createElement('div');
    body.style.cssText = 'flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px';

    function renderBody() {
      [tObj, tDoc].forEach((b) => {
        const on = b.dataset.rtab === tab;
        b.style.background = on ? '#0d7377' : '#1e293b';
        b.style.borderColor = on ? '#14b8a6' : '#334155';
        b.style.color = on ? '#fff' : '#cbd5e1';
      });
      body.innerHTML = '';

      if (tab === 'object') {
        const pickerRow = document.createElement('div');
        pickerRow.style.cssText = 'display:flex;align-items:center;gap:8px';
        pickerRow.innerHTML = '<label style="font-weight:600;color:#94a3b8">Inspect Object:</label>';
        const sel = document.createElement('select');
        sel.style.cssText = 'flex:1;background:#0f172a;color:#f1f5f9;border:1px solid #334155;border-radius:5px;padding:5px 8px;font:inherit';
        objs.slice().reverse().forEach(({ o, i }) => {
          const opt = document.createElement('option');
          opt.value = o.objId;
          opt.textContent = `${objLabel(o, i)}  (Rev #${(o.revMeta && o.revMeta.revCount) || 1} · ${fmtTimeShort(o.revMeta && o.revMeta.updatedAt)})`;
          if (o.objId === curObjId) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.onchange = () => { curObjId = sel.value; renderBody(); };
        pickerRow.appendChild(sel);
        body.appendChild(pickerRow);

        const found = objs.find((x) => x.o.objId === curObjId);
        if (!found) {
          body.innerHTML += '<div style="color:#94a3b8;padding:12px">Select an object on the page to inspect its revision history.</div>';
          return;
        }
        const o = found.o;
        ensureObj(o);
        const info = document.createElement('div');
        info.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#0f172a;border:1px solid #334155;border-radius:6px;padding:9px 11px;font-size:11.5px';
        info.innerHTML = `<div><span style="color:#94a3b8">Object:</span> <b>${esc(objLabel(o, found.i))}</b></div>`
          + `<div><span style="color:#94a3b8">Current Revision:</span> <b style="color:#5eead4">Rev #${o.revMeta.revCount}</b></div>`
          + `<div><span style="color:#94a3b8">Created:</span> ${esc(fmtDateTime(o.revMeta.createdAt))}</div>`
          + `<div><span style="color:#94a3b8">Last Modified:</span> ${esc(fmtDateTime(o.revMeta.updatedAt))}</div>`;
        body.appendChild(info);

        const list = document.createElement('div');
        list.style.cssText = 'display:grid;gap:6px';
        const revs = (o.revLog || []).slice().reverse();
        revs.forEach((r, idx) => {
          const isCur = idx === 0;
          const row = document.createElement('div');
          row.style.cssText = `display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;border:1px solid ${isCur ? '#14b8a6' : '#334155'};background:${isCur ? 'rgba(13,148,136,0.16)' : '#0f172a'}`;
          row.innerHTML = `<div style="min-width:54px;font-weight:700;color:${isCur ? '#5eead4' : '#cbd5e1'}">Rev #${r.rev}</div>`
            + `<div style="flex:1;min-width:0"><div style="font-weight:600;color:#f8fafc">${esc(r.action)}</div><div style="font-size:10.5px;color:#94a3b8">${esc(fmtDateTime(r.at))}</div></div>`;
          if (isCur) {
            const tag = document.createElement('span');
            tag.style.cssText = 'font-size:10.5px;font-weight:700;color:#5eead4;padding:2px 8px;border:1px solid #14b8a6;border-radius:99px';
            tag.textContent = 'Current';
            row.appendChild(tag);
          } else {
            const btn = document.createElement('button');
            btn.type = 'button'; btn.textContent = '↶ Revert Object';
            btn.style.cssText = 'border:1px solid #0d9488;background:#0d7377;color:#fff;border-radius:5px;padding:4px 10px;font-weight:600;cursor:pointer';
            btn.onclick = () => {
              PC.canvas.setActiveObject(o);
              revertObject(o, r.rev);
              renderBody();
            };
            row.appendChild(btn);
          }
          list.appendChild(row);
        });
        body.appendChild(list);
      } else {
        // Document Timeline tab
        const d = ensureDocMeta();
        const bar = document.createElement('div');
        bar.style.cssText = 'display:flex;gap:8px;align-items:center';
        const inp = document.createElement('input');
        inp.type = 'text'; inp.placeholder = 'Checkpoint label (e.g. Before layout tweak)…';
        inp.style.cssText = 'flex:1;background:#0f172a;color:#f1f5f9;border:1px solid #334155;border-radius:5px;padding:6px 9px;font:inherit';
        const bSave = document.createElement('button');
        bSave.type = 'button'; bSave.textContent = '+ Save Checkpoint';
        bSave.style.cssText = 'border:1px solid #14b8a6;background:#0d7377;color:#fff;border-radius:5px;padding:6px 12px;font-weight:600;cursor:pointer';
        bSave.onclick = () => { makeDocSnapshot(inp.value.trim() || 'Named Checkpoint', true); inp.value = ''; renderBody(); };
        bar.append(inp, bSave);
        body.appendChild(bar);

        const meta = document.createElement('div');
        meta.style.cssText = 'display:flex;justify-content:space-between;background:#0f172a;border:1px solid #334155;border-radius:6px;padding:8px 11px;font-size:11px;color:#cbd5e1';
        meta.innerHTML = `<span><b>Created:</b> ${esc(fmtDateTime(d.meta.createdAt))}</span><span><b>Last Modified:</b> ${esc(fmtDateTime(d.meta.updatedAt))}</span>`;
        body.appendChild(meta);

        const list = document.createElement('div');
        list.style.cssText = 'display:grid;gap:6px';
        const revs = (d.revLog || []).slice().reverse();
        if (!revs.length) {
          list.innerHTML = '<div style="color:#94a3b8;padding:10px">Make an edit or click <b>+ Save Checkpoint</b> to create your first restore point.</div>';
        }
        revs.forEach((r, idx) => {
          const row = document.createElement('div');
          row.style.cssText = `display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;border:1px solid ${r.checkpoint ? '#14b8a6' : '#334155'};background:${idx === 0 ? 'rgba(13,148,136,0.14)' : '#0f172a'}`;
          row.innerHTML = `<div style="min-width:56px;font-weight:700;color:${r.checkpoint ? '#5eead4' : '#cbd5e1'}">Rev #${r.rev}</div>`
            + `<div style="flex:1;min-width:0"><div style="font-weight:600;color:#f8fafc">${r.checkpoint ? '★ ' : ''}${esc(r.label)}</div><div style="font-size:10.5px;color:#94a3b8">${esc(fmtDateTime(r.at))} · ${r.pages} page${r.pages === 1 ? '' : 's'} · ${r.objects} objects</div></div>`;
          const btn = document.createElement('button');
          btn.type = 'button'; btn.textContent = '↶ Restore';
          btn.style.cssText = 'border:1px solid #0d9488;background:#0d7377;color:#fff;border-radius:5px;padding:4px 10px;font-weight:600;cursor:pointer';
          btn.onclick = async () => { await restoreDocRevision(r.rev); renderBody(); };
          row.appendChild(btn);
          list.appendChild(row);
        });
        body.appendChild(list);
      }
    }

    card.append(hd, tabsBar, body);
    ov.appendChild(card);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    renderBody();
  }

  // ---- Top Bar Live Timestamp & History Pill ----
  function ensureTopPill() {
    const bar = document.getElementById('pc-pro-bar');
    if (!bar || document.getElementById('pc-rev-pill')) return;
    const btn = document.createElement('button');
    btn.id = 'pc-rev-pill';
    btn.type = 'button';
    btn.className = 'pc-pro-btn';
    btn.title = 'View Document & Object Modification History and Revert Changes';
    btn.innerHTML = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="margin-right:4px"><circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/></svg><span id="pc-rev-pill-txt">Rev #1</span>';
    btn.onclick = () => {
      const act = window.PC && window.PC.canvas && window.PC.canvas.getActiveObject();
      openModal(act ? 'object' : 'doc', act ? act.objId : null);
    };
    bar.appendChild(btn);
  }

  function updateTopPill() {
    ensureTopPill();
    const txt = document.getElementById('pc-rev-pill-txt');
    const d = window.PC && window.PC.doc;
    if (!txt || !d) return;
    ensureDocMeta();
    txt.textContent = `Rev #${d.meta.revCount || 1} · ${fmtTimeShort(d.meta.updatedAt)}`;
  }

  // ---- Boot & Hook into Fabric Canvas + PC.changed ----
  let docSnapTimer = 0;
  function scheduleDocSnap() {
    clearTimeout(docSnapTimer);
    docSnapTimer = setTimeout(() => {
      if (window.PC && window.PC.doc && !window.PC.loading) makeDocSnapshot(null, false);
    }, 900);
  }

  let tries = 0;
  const iv = setInterval(() => {
    const PC = window.PC;
    const c = PC && PC.canvas;
    ensureTopPill();
    if (c && !c.__pcRevHooked) {
      c.__pcRevHooked = true;
      c.on('object:added', (e) => { if (e && e.target) ensureObj(e.target, 'Created'); });
      c.on('object:modified', (e) => { if (e && e.target) recordObjChange(e.target, e.action || 'Modified'); });
      c.on('text:changed', (e) => { if (e && e.target) recordObjChange(e.target, 'Text edited'); });
      if (PC.on) {
        PC.on('changed', () => {
          const act = c.getActiveObject();
          if (act && act.type !== 'activeSelection') recordObjChange(act, 'Updated');
          scheduleDocSnap();
        });
        PC.on('panel', () => {
          c.getObjects().forEach((o) => ensureObj(o, 'Loaded'));
          ensureDocMeta();
          updateTopPill();
        });
      }
      // Stamp existing objects immediately
      c.getObjects().forEach((o) => ensureObj(o, 'Loaded'));
      ensureDocMeta();
      updateTopPill();
    }
    if (++tries > 40) clearInterval(iv);
  }, 300);

  window.PressCraftRevisions = {
    ensureObj,
    recordObjChange,
    revertObject,
    makeDocSnapshot,
    restoreDocRevision,
    propsSection,
    docPropsSection,
    open: openModal,
    updateTopPill,
  };
})();
