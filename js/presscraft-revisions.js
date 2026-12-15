/* PressCraft Revision History & Object Modification Tracker
   Tracks Created / Last Modified timestamps, visual text diffs (for Text, Titles, Shapes,
   Tables, Curved Text & Newspaper/Magazine Stories), per-object Revert & inline Edit Text,
   and document-level version timeline + named checkpoints. 100% offline. */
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

  // Universal text getter across every PressCraft text-bearing object
  function getTextOf(o) {
    if (!o) return null;
    if (o.kind === 'art' && o.art && o.art.story && window.PC && window.PC.doc && window.PC.doc.stories) {
      const st = window.PC.doc.stories[o.art.story];
      return st ? String(st.text || '') : null;
    }
    if (o.kind === 'title' && o.title && typeof o.title.text === 'string') return o.title.text;
    if (o.kind === 'shape' && o.shape && typeof o.shape.text === 'string') return o.shape.text;
    if (o.kind === 'tb' && o.tb && typeof o.tb.text === 'string') return o.tb.text;
    if (o.kind === 'arc' && o.arc && typeof o.arc.text === 'string') return o.arc.text;
    if (typeof o.text === 'string') return o.text;
    return null;
  }

  // Universal text setter (returns the live object, which may be a swapped rebuild)
  function applyTextTo(o, newText) {
    const PC = window.PC;
    if (!o || !PC) return o;
    const txt = String(newText ?? '');
    if (o.kind === 'art' && o.art && o.art.story && PC.doc && PC.doc.stories && PC.doc.stories[o.art.story]) {
      PC.doc.stories[o.art.story].text = txt;
      if (PC.flow && PC.canvas) PC.flow(PC.canvas, PC.cur);
      return (PC.canvas && PC.canvas.getObjects().find((x) => x.objId === o.objId)) || o;
    }
    if (o.kind === 'title' && o.title && PC.buildTitle && PC.swap) {
      const neu = PC.buildTitle({ ...o.title, text: txt || ' ' });
      return PC.swap(o, neu);
    }
    if (o.kind === 'shape' && o.shape && PC.buildShape && PC.swap) {
      const neu = PC.buildShape({ ...o.shape, text: txt });
      return PC.swap(o, neu);
    }
    if (o.kind === 'tb' && o.tb && PC.buildTable && PC.swap) {
      const neu = PC.buildTable({ ...o.tb, text: txt });
      return PC.swap(o, neu, { keepCentre: false });
    }
    if (typeof o.text === 'string') {
      o.set('text', txt || ' ');
      if (typeof o.initDimensions === 'function') o.initDimensions();
      o.setCoords();
      return o;
    }
    return o;
  }

  // Clean word-level visual diff between two text strings
  function renderTextDiff(oldTxt, newTxt, maxWords = 28) {
    const a = String(oldTxt || '').trim().split(/\s+/).filter(Boolean);
    const b = String(newTxt || '').trim().split(/\s+/).filter(Boolean);
    if (!a.length && !b.length) return '';
    let pre = 0;
    while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
    let suf = 0;
    while (suf < (a.length - pre) && suf < (b.length - pre) && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
    const rem = a.slice(pre, a.length - suf);
    const add = b.slice(pre, b.length - suf);
    const ctxPre = a.slice(Math.max(0, pre - 3), pre);
    const ctxSuf = a.slice(a.length - suf, a.length - suf + 3);
    const clip = (arr) => (arr.length > maxWords ? arr.slice(0, maxWords).join(' ') + '…' : arr.join(' '));
    const parts = [];
    if (pre > 3) parts.push('<span style="color:#64748b">…</span>');
    if (ctxPre.length) parts.push(`<span style="color:#94a3b8">${esc(ctxPre.join(' '))}</span>`);
    if (rem.length) parts.push(`<del style="background:rgba(239,68,68,0.22);color:#fca5a5;text-decoration:line-through;padding:0 3px;border-radius:3px">${esc(clip(rem))}</del>`);
    if (add.length) parts.push(`<ins style="background:rgba(16,185,129,0.22);color:#6ee7b7;text-decoration:none;padding:0 3px;border-radius:3px">${esc(clip(add))}</ins>`);
    if (ctxSuf.length) parts.push(`<span style="color:#94a3b8">${esc(ctxSuf.join(' '))}</span>`);
    if (suf > 3) parts.push('<span style="color:#64748b">…</span>');
    return parts.join(' ');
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
    const txt = getTextOf(o);
    if (txt !== null) st.text = txt;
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
    if (prev.text !== cur.text) changes.push('Text edited');
    if (prev.left !== cur.left || prev.top !== cur.top) changes.push(`Moved (${mm(cur.left)}, ${mm(cur.top)} mm)`);
    if (prev.scaleX !== cur.scaleX || prev.scaleY !== cur.scaleY) changes.push(`Resized (${Math.round(cur.scaleX * 100)}%×${Math.round(cur.scaleY * 100)}%)`);
    if (prev.angle !== cur.angle) changes.push(`Rotated (${cur.angle}°)`);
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
    const textChanged = last && last.state && typeof last.state.text === 'string' && typeof cur.text === 'string' && last.state.text !== cur.text;
    o.revMeta.updatedAt = t;
    o.revMeta.revCount = nextRev;
    o.revMeta.lastAction = action;
    o.revLog.push({
      rev: nextRev,
      at: t,
      action,
      prevText: textChanged ? last.state.text : undefined,
      nextText: textChanged ? cur.text : undefined,
      state: cur,
    });
    if (o.revLog.length > MAX_OBJ_REVS) o.revLog.shift();
    updateTopPill();
    if (window.PC && window.PC.canvas && window.PC.canvas.getActiveObject() === o) {
      const el = document.getElementById('pc-obj-rev-meta');
      if (el) el.innerHTML = objMetaHtml(o);
      const revBtn = document.querySelector('#props button[title*="previous revision"]');
      if (revBtn) revBtn.disabled = !(o.revLog && o.revLog.length >= 2);
    }
  }

  function applyObjState(o, st) {
    if (!o || !st) return o;
    let target = o;
    const curTxt = getTextOf(o);
    if (typeof st.text === 'string' && curTxt !== null && curTxt !== st.text) {
      target = applyTextTo(o, st.text);
    }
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
    if (typeof st.fill === 'string' && typeof target.fill === 'string') patch.fill = st.fill;
    if (typeof st.stroke === 'string' && typeof target.stroke === 'string') patch.stroke = st.stroke;
    if (st.fontSize && target.fontSize) patch.fontSize = st.fontSize;
    if (st.fontFamily && target.fontFamily) patch.fontFamily = st.fontFamily;
    if (st.fontWeight && target.fontWeight) patch.fontWeight = st.fontWeight;
    if (st.fontStyle && target.fontStyle) patch.fontStyle = st.fontStyle;
    if (st.charSpacing != null && target.charSpacing != null) patch.charSpacing = st.charSpacing;
    target.set(patch);
    delete target.__contourCache;
    if (typeof target.initDimensions === 'function') target.initDimensions();
    target.setCoords();
    return target;
  }

  function revertObject(o, revNumber) {
    if (!o || !Array.isArray(o.revLog) || !o.revLog.length) return false;
    const entry = revNumber != null
      ? o.revLog.find((r) => r.rev === revNumber)
      : (o.revLog.length >= 2 ? o.revLog[o.revLog.length - 2] : o.revLog[0]);
    if (!entry) return false;
    const c = window.PC && window.PC.canvas;
    const prevTxt = getTextOf(o);
    o.__pcRevSkip = true;
    const target = applyObjState(o, entry.state);
    target.__pcRevSkip = false;
    const nextTxt = getTextOf(target);
    const t = nowIso();
    const nextRev = (target.revMeta.revCount || target.revLog.length) + 1;
    target.revMeta.updatedAt = t;
    target.revMeta.revCount = nextRev;
    target.revMeta.lastAction = `Reverted to Rev #${entry.rev}`;
    const textChanged = prevTxt !== null && nextTxt !== null && prevTxt !== nextTxt;
    target.revLog.push({
      rev: nextRev,
      at: t,
      action: target.revMeta.lastAction,
      prevText: textChanged ? prevTxt : undefined,
      nextText: textChanged ? nextTxt : undefined,
      state: captureObjState(target),
    });
    if (target.revLog.length > MAX_OBJ_REVS) target.revLog.shift();
    if (c) {
      if (window.PC.flow) window.PC.flow(c, window.PC.cur);
      c.setActiveObject(target);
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
    const lastEntry = o.revLog && o.revLog[o.revLog.length - 1];
    const diffHtml = lastEntry && typeof lastEntry.prevText === 'string' && typeof lastEntry.nextText === 'string'
      ? `<div style="margin-top:3px;padding:4px 6px;border-radius:4px;background:#0f172a;color:#e2e8f0;font-size:10.5px;line-height:1.35;border:1px solid #334155">${renderTextDiff(lastEntry.prevText, lastEntry.nextText, 12)}</div>`
      : '';
    return `<div id="pc-obj-rev-meta" style="display:grid;gap:2px;font-size:11px;line-height:1.35">`
      + `<div><b>Rev #${m.revCount || 1}</b> · <span style="color:var(--accent,#0d7377)">${esc(m.lastAction || 'Created')}</span></div>`
      + `<div><b>Updated:</b> ${esc(fmtDateTime(m.updatedAt))}</div>`
      + `<div><b>Created:</b> ${esc(fmtDateTime(m.createdAt))}</div>`
      + `<div style="color:var(--muted,#64748b)">${cnt} saved object revision${cnt === 1 ? '' : 's'}</div>`
      + diffHtml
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
          { label: '⏱ Object History…', title: 'Inspect all timestamped changes, text diffs, and revert or edit', on: () => openModal('object', o.objId) },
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

    const getObjs = () => PC.canvas.getObjects().map((o, i) => { ensureObj(o); return { o, i }; });
    const act = PC.canvas.getActiveObject();
    let curObjId = selectedObjId || (act && act.objId) || (getObjs().slice(-1)[0] && getObjs().slice(-1)[0].o.objId) || '';
    let tab = initialTab;
    let editingRev = null; // revision number currently open for inline text edit

    const ov = document.createElement('div');
    ov.id = 'pc-rev-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,42,0.68);display:flex;align-items:center;justify-content:center;padding:18px;font:12px/1.4 "Segoe UI",system-ui,sans-serif';

    const card = document.createElement('div');
    card.style.cssText = 'width:min(780px,95vw);max-height:86vh;background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:9px;box-shadow:0 22px 60px rgba(0,0,0,0.55);display:flex;flex-direction:column;overflow:hidden';

    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#0f172a,#134e4a);border-bottom:1px solid #334155';
    hd.innerHTML = '<div><strong style="font-size:13.5px;color:#fff">Revisions &amp; Object Modification History</strong><div style="font-size:11px;color:#99f6e4">Timestamps, visual text diffs, inline text editing, per-object revert &amp; document restore points</div></div>';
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
      b.onclick = () => { tab = id; editingRev = null; renderBody(); };
      return b;
    };
    const tObj = mkTab('object', 'Object Revisions & Text Changes');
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
        const objs = getObjs();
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
        sel.onchange = () => { curObjId = sel.value; editingRev = null; renderBody(); };
        pickerRow.appendChild(sel);
        body.appendChild(pickerRow);

        const found = objs.find((x) => x.o.objId === curObjId);
        if (!found) {
          body.innerHTML += '<div style="color:#94a3b8;padding:12px">Select an object on the page to inspect its revision history.</div>';
          return;
        }
        const o = found.o;
        ensureObj(o);
        const hasText = getTextOf(o) !== null;

        const info = document.createElement('div');
        info.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#0f172a;border:1px solid #334155;border-radius:6px;padding:9px 11px;font-size:11.5px';
        info.innerHTML = `<div><span style="color:#94a3b8">Object:</span> <b>${esc(objLabel(o, found.i))}</b></div>`
          + `<div><span style="color:#94a3b8">Current Revision:</span> <b style="color:#5eead4">Rev #${o.revMeta.revCount}</b></div>`
          + `<div><span style="color:#94a3b8">Created:</span> ${esc(fmtDateTime(o.revMeta.createdAt))}</div>`
          + `<div><span style="color:#94a3b8">Last Modified:</span> ${esc(fmtDateTime(o.revMeta.updatedAt))}</div>`;
        body.appendChild(info);

        const list = document.createElement('div');
        list.style.cssText = 'display:grid;gap:7px';
        const revs = (o.revLog || []).slice().reverse();
        revs.forEach((r, idx) => {
          const isCur = idx === 0;
          const wrap = document.createElement('div');
          wrap.style.cssText = `display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:6px;border:1px solid ${isCur ? '#14b8a6' : '#334155'};background:${isCur ? 'rgba(13,148,136,0.16)' : '#0f172a'}`;

          const top = document.createElement('div');
          top.style.cssText = 'display:flex;align-items:center;gap:8px';
          top.innerHTML = `<div style="min-width:52px;font-weight:700;color:${isCur ? '#5eead4' : '#cbd5e1'}">Rev #${r.rev}</div>`
            + `<div style="flex:1;min-width:0"><div style="font-weight:600;color:#f8fafc">${esc(r.action)}</div><div style="font-size:10.5px;color:#94a3b8">${esc(fmtDateTime(r.at))}</div></div>`;

          const acts = document.createElement('div');
          acts.style.cssText = 'display:flex;align-items:center;gap:5px;flex:none';

          if (hasText && r.state && typeof r.state.text === 'string') {
            const bEdit = document.createElement('button');
            bEdit.type = 'button'; bEdit.textContent = editingRev === r.rev ? 'Cancel Edit' : '✎ Modify Text';
            bEdit.style.cssText = 'border:1px solid #475569;background:#1e293b;color:#e2e8f0;border-radius:5px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer';
            bEdit.onclick = () => { editingRev = editingRev === r.rev ? null : r.rev; renderBody(); };
            acts.appendChild(bEdit);
          }

          if (isCur) {
            const tag = document.createElement('span');
            tag.style.cssText = 'font-size:10.5px;font-weight:700;color:#5eead4;padding:2px 8px;border:1px solid #14b8a6;border-radius:99px';
            tag.textContent = 'Current';
            acts.appendChild(tag);
          } else {
            const btn = document.createElement('button');
            btn.type = 'button'; btn.textContent = '↶ Revert';
            btn.style.cssText = 'border:1px solid #0d9488;background:#0d7377;color:#fff;border-radius:5px;padding:4px 10px;font-size:11px;font-weight:600;cursor:pointer';
            btn.onclick = () => {
              PC.canvas.setActiveObject(o);
              revertObject(o, r.rev);
              editingRev = null;
              renderBody();
            };
            acts.appendChild(btn);
          }
          top.appendChild(acts);
          wrap.appendChild(top);

          // Show visual text diff if text changed on this revision (or show snapshot text preview)
          if (typeof r.prevText === 'string' && typeof r.nextText === 'string') {
            const diffBox = document.createElement('div');
            diffBox.style.cssText = 'background:#111827;border:1px solid #334155;border-radius:5px;padding:6px 8px;font-size:11.5px;line-height:1.45';
            diffBox.innerHTML = `<div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px">Text Change</div>${renderTextDiff(r.prevText, r.nextText, 36)}`;
            wrap.appendChild(diffBox);
          } else if (hasText && r.state && typeof r.state.text === 'string') {
            const snapTxt = r.state.text.replace(/\s+/g, ' ').trim();
            if (snapTxt) {
              const prevBox = document.createElement('div');
              prevBox.style.cssText = 'background:#111827;border:1px solid #1e293b;border-radius:5px;padding:5px 8px;font-size:11px;color:#cbd5e1';
              prevBox.textContent = `“${snapTxt.length > 140 ? snapTxt.slice(0, 140) + '…' : snapTxt}”`;
              wrap.appendChild(prevBox);
            }
          }

          // Inline Text Editor when user clicks "✎ Modify Text"
          if (editingRev === r.rev && r.state && typeof r.state.text === 'string') {
            const ed = document.createElement('div');
            ed.style.cssText = 'display:grid;gap:6px;padding-top:4px;border-top:1px dashed #334155';
            const ta = document.createElement('textarea');
            ta.rows = Math.min(6, Math.max(2, r.state.text.split('\n').length + 1));
            ta.value = r.state.text;
            ta.style.cssText = 'width:100%;background:#0b1120;color:#f8fafc;border:1px solid #14b8a6;border-radius:5px;padding:6px 8px;font:12px/1.4 inherit;resize:vertical';
            const rowB = document.createElement('div');
            rowB.style.cssText = 'display:flex;justify-content:flex-end;gap:6px';
            const bApply = document.createElement('button');
            bApply.type = 'button'; bApply.textContent = '✓ Apply Modified Text';
            bApply.style.cssText = 'border:1px solid #14b8a6;background:#0d7377;color:#fff;border-radius:5px;padding:5px 12px;font-weight:600;cursor:pointer';
            bApply.onclick = () => {
              const nextObj = applyTextTo(o, ta.value);
              recordObjChange(nextObj, 'Text modified (History)');
              if (PC.canvas) { PC.canvas.setActiveObject(nextObj); PC.canvas.requestRenderAll(); }
              if (PC.changed) PC.changed();
              if (PC.ui && PC.ui.showProps) PC.ui.showProps();
              curObjId = nextObj.objId || curObjId;
              editingRev = null;
              renderBody();
            };
            rowB.appendChild(bApply);
            ed.append(ta, rowB);
            wrap.appendChild(ed);
          }

          list.appendChild(wrap);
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
    btn.title = 'View Document & Object Modification History, Text Diffs & Revert Changes';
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

  // ---- Boot & Hook into Fabric Canvas + Text Editing + PC.changed ----
  let docSnapTimer = 0;
  let textLogTimer = 0;
  function scheduleDocSnap() {
    clearTimeout(docSnapTimer);
    docSnapTimer = setTimeout(() => {
      if (window.PC && window.PC.doc && !window.PC.loading) makeDocSnapshot(null, false);
    }, 900);
  }
  function scheduleTextRecord(o) {
    clearTimeout(textLogTimer);
    textLogTimer = setTimeout(() => {
      if (o) recordObjChange(o, 'Text edited');
    }, 550);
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
      c.on('text:changed', (e) => { if (e && e.target) scheduleTextRecord(e.target); });
      c.on('text:editing:exited', (e) => { if (e && e.target) recordObjChange(e.target, 'Text edited'); });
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
    applyTextTo,
    getTextOf,
    renderTextDiff,
    makeDocSnapshot,
    restoreDocRevision,
    propsSection,
    docPropsSection,
    open: openModal,
    updateTopPill,
  };
})();
