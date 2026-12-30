/* PressCraft DesignCraft + Microsoft Publisher Pro Module (js/presscraft-design-publisher.js)
 * Brings the signature studio workflows from DesignCraft and Microsoft Publisher:
 * 1. DesignCraft Smart Alignment Guides & Magnetic Snap (page center, margins, sibling edges)
 * 2. DesignCraft Live Layers & Object Stack Manager (select, eye visibility, lock, reorder, delete)
 * 3. Studio Right-Click Context Menu on canvas objects + Spacebar-drag pan
 * 4. Microsoft Publisher Master Pages (shared Header, Footer, Auto Page Numbers across all pages)
 * 5. Microsoft Publisher Live Color & Font Scheme Re-Theming across active page */
(function () {
  'use strict';

  const notify = (m) => (window.PC && window.PC.ui && window.PC.ui.toast ? window.PC.ui.toast(m) : console.log('[PressCraft]', m));
  let smartSnapEnabled = true;

  /* --- Shared Floating Panel Helper (body-mounted, fixed, high z-index per AGENTS.md) --- */
  function closePop() { document.querySelectorAll('.pc-dp-pop, .pc-ctx-menu').forEach((e) => e.remove()); }
  function makePop(title, w = 310) {
    closePop();
    const pop = document.createElement('div');
    pop.className = 'pc-dtp-pop pc-dp-pop';
    pop.style.cssText = `position:fixed;right:268px;top:118px;width:${w}px;max-height:76vh;overflow:auto;z-index:2147483020;background:var(--panel);border:1px solid var(--line);border-radius:6px;box-shadow:0 12px 32px rgba(15,23,42,0.28);padding:10px 12px;display:grid;gap:8px;font:12px/1.35 "Segoe UI",system-ui,sans-serif;color:var(--fg)`;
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

  /* --- 1. DesignCraft Smart Alignment Guides & Magnetic Snap --- */
  function wireSmartGuides() {
    const c = window.PC && window.PC.canvas;
    if (!c || c.__pcSmartGuidesWired) return;
    c.__pcSmartGuidesWired = true;
    const THRESH = 7; // model pixels snap threshold
    let activeLines = [];

    c.on('object:moving', (e) => {
      activeLines = [];
      if (!smartSnapEnabled || !window.PC.doc) return;
      const o = e.target; if (!o) return;
      const p = window.PC.doc.panels[window.PC.cur]; if (!p) return;
      const W = window.PC.px(p.w), H = window.PC.px(p.h), M = window.PC.px(12.7);
      const b = o.getBoundingRect(true, true);
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;

      const xTargets = [
        { v: W / 2, kind: 'center' },
        { v: M, kind: 'margin' },
        { v: W - M, kind: 'margin' },
      ];
      const yTargets = [
        { v: H / 2, kind: 'center' },
        { v: M, kind: 'margin' },
        { v: H - M, kind: 'margin' },
      ];
      c.getObjects().forEach((other) => {
        if (other === o || other.visible === false || other.kind === 'border') return;
        const ob = other.getBoundingRect(true, true);
        xTargets.push({ v: ob.left, kind: 'obj' }, { v: ob.left + ob.width / 2, kind: 'obj' }, { v: ob.left + ob.width, kind: 'obj' });
        yTargets.push({ v: ob.top, kind: 'obj' }, { v: ob.top + ob.height / 2, kind: 'obj' }, { v: ob.top + ob.height, kind: 'obj' });
      });

      let bestDx = THRESH + 1, snapX = null;
      const xChecks = [b.left, cx, b.left + b.width];
      xTargets.forEach((t) => {
        xChecks.forEach((xv) => {
          const d = t.v - xv;
          if (Math.abs(d) < Math.abs(bestDx)) { bestDx = d; snapX = t; }
        });
      });
      if (snapX && Math.abs(bestDx) <= THRESH) {
        o.set('left', (o.left || 0) + bestDx);
        activeLines.push({ orient: 'v', pos: snapX.v, color: snapX.kind === 'center' ? '#ec4899' : '#0d9488' });
      }

      let bestDy = THRESH + 1, snapY = null;
      const yChecks = [b.top, cy, b.top + b.height];
      yTargets.forEach((t) => {
        yChecks.forEach((yv) => {
          const d = t.v - yv;
          if (Math.abs(d) < Math.abs(bestDy)) { bestDy = d; snapY = t; }
        });
      });
      if (snapY && Math.abs(bestDy) <= THRESH) {
        o.set('top', (o.top || 0) + bestDy);
        activeLines.push({ orient: 'h', pos: snapY.v, color: snapY.kind === 'center' ? '#ec4899' : '#0d9488' });
      }
      o.setCoords();
    });

    c.on('mouse:up', () => { if (activeLines.length) { activeLines = []; c.requestRenderAll(); } });
    c.on('after:render', () => {
      if (!activeLines.length || window.PC.exporting) return;
      const ctx = c.getContext();
      const z = window.PC.zoom || 1;
      ctx.save();
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      activeLines.forEach((ln) => {
        ctx.strokeStyle = ln.color;
        ctx.beginPath();
        if (ln.orient === 'v') { ctx.moveTo(ln.pos * z, 0); ctx.lineTo(ln.pos * z, c.height); }
        else { ctx.moveTo(0, ln.pos * z); ctx.lineTo(c.width, ln.pos * z); }
        ctx.stroke();
      });
      ctx.restore();
    });
  }

  /* --- 2. DesignCraft Live Layers & Object Stack Panel --- */
  function labelOf(o, idx) {
    if (o.masterRole) return `Master · ${o.masterRole}`;
    if (o.boxTag) return `[${o.boxTag}] ${(o.text || o.kind || o.type || 'Object').slice(0, 22)}`;
    if (o.kind === 'border') return 'Page Border';
    if (o.kind === 'art') return 'Story Columns';
    if (o.kind === 'title') return `Title: ${(o.title && o.title.text || '').replace(/\n/g, ' ').slice(0, 20)}`;
    if (typeof o.text === 'string' && o.text.trim()) return `Text: ${o.text.replace(/\n/g, ' ').slice(0, 22)}`;
    if (o.kind === 'shape') return `Shape (${(o.shape && o.shape.type) || 'vector'})`;
    if (o.type === 'path') return 'Vector Path';
    if (o.type === 'image') return 'Image';
    return `${o.kind || o.type || 'Layer'} #${idx + 1}`;
  }

  function openLayersPanel() {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const p = makePop('Layers & Object Stack (DesignCraft)', 356);
    const list = document.createElement('div');
    list.style.cssText = 'display:grid;gap:4px;max-height:54vh;overflow:auto';

    function render() {
      list.innerHTML = '';
      const objs = c.getObjects();
      if (!objs.length) {
        list.innerHTML = '<div style="color:var(--muted);padding:8px">No objects on this page yet.</div>';
        return;
      }
      const act = c.getActiveObject();
      const ICO_PS = {
        eyeOn: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8s2.6-4.5 6.5-4.5S14.5 8 14.5 8s-2.6 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none"/></svg>',
        eyeOff: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"><path d="M1.5 8s2.6-4.5 6.5-4.5S14.5 8 14.5 8s-2.6 4.5-6.5 4.5S1.5 8 1.5 8z"/><path d="M2.5 13.5L13.5 2.5"/></svg>',
        locked: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7" width="9" height="6.5" rx="1.3" fill="currentColor" fill-opacity="0.22"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
        unlocked: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"><rect x="3.5" y="7" width="9" height="6.5" rx="1.3"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.7-1.2"/></svg>',
      };
      // Display top-most layer first (standard DesignCraft / Photoshop order)
      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i];
        const row = document.createElement('div');
        const isSel = act === o;
        const isVis = o.visible !== false;
        const isLck = !!o.lockMovementX;
        row.style.cssText = `display:flex;align-items:center;gap:5px;padding:4px 6px;border-radius:4px;border:1px solid ${isSel ? '#0d9488' : 'var(--line)'};background:${isSel ? 'rgba(13,148,136,0.12)' : 'var(--bg)'};cursor:pointer`;
        row.onclick = (e) => {
          if (e.target.closest('button')) return;
          if (o.selectable !== false) { c.setActiveObject(o); c.requestRenderAll(); }
          render();
        };

        const lbl = document.createElement('span');
        lbl.style.cssText = `flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:${isSel ? '600' : '400'};opacity:${isVis ? '1' : '0.45'}`;
        lbl.textContent = labelOf(o, i);

        const mkB = (html, title, fn, extra = '') => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'pc-pro-btn'; b.style.cssText = `display:inline-flex;align-items:center;justify-content:center;padding:2px 4px;font-size:10.5px;min-width:22px;height:21px;${extra}`;
          b.innerHTML = html; b.title = title; b.setAttribute('aria-label', title);
          b.onclick = (e) => { e.stopPropagation(); fn(); c.requestRenderAll(); window.PC.changed(); render(); };
          return b;
        };

        row.append(
          mkB(isVis ? ICO_PS.eyeOn : ICO_PS.eyeOff, isVis ? 'Visible (click to hide)' : 'Hidden (click to show)', () => { o.visible = !isVis; }, isVis ? 'color:#0d7377' : 'color:#94a3b8'),
          lbl,
          mkB(isLck ? ICO_PS.locked : ICO_PS.unlocked, isLck ? 'Locked (click to unlock)' : 'Unlocked (click to lock)', () => {
            const lk = !isLck;
            o.set({ lockMovementX: lk, lockMovementY: lk, lockScalingX: lk, lockScalingY: lk, lockRotation: lk, hasControls: !lk });
          }, isLck ? 'color:#d97706;border-color:#d97706' : ''),
          mkB('▲', 'Move layer up', () => { c.bringForward(o); }),
          mkB('▼', 'Move layer down', () => { c.sendBackwards(o); }),
          mkB('✕', 'Delete layer', () => { c.remove(o); }),
        );
        list.appendChild(row);
      }
    }

    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:6px;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding-top:6px';
    const snapLbl = document.createElement('label');
    snapLbl.style.cssText = 'display:flex;align-items:center;gap:5px;cursor:pointer;font-size:11.5px';
    const snapCb = document.createElement('input'); snapCb.type = 'checkbox'; snapCb.checked = smartSnapEnabled;
    snapCb.onchange = () => { smartSnapEnabled = snapCb.checked; notify(smartSnapEnabled ? 'Smart Alignment Guides ON.' : 'Smart Alignment Guides OFF.'); };
    snapLbl.append(snapCb, document.createTextNode('Smart Guides & Snap'));
    const refBtn = document.createElement('button'); refBtn.type = 'button'; refBtn.className = 'pc-pro-btn'; refBtn.textContent = 'Refresh'; refBtn.onclick = render;
    foot.append(snapLbl, refBtn);

    p.append(list, foot);
    render();
  }

  /* --- 3. Studio Right-Click Context Menu on Canvas + Spacebar Pan --- */
  function wireContextMenu() {
    const desk = document.getElementById('desk');
    if (!desk || desk.__pcCtxWired) return;
    desk.__pcCtxWired = true;

    desk.addEventListener('contextmenu', (e) => {
      if (!window.PC || !window.PC.canvas || !window.PC.doc) return;
      if (e.target.closest('.pc-pro-bar, .pc-toolstrip, .pc-ruler-top, .pc-ruler-left')) return;
      e.preventDefault();
      closePop();
      const c = window.PC.canvas;
      // Auto-select the object right-clicked on the canvas so right-click works in 1 step!
      if (typeof c.findTarget === 'function') {
        const hit = c.findTarget(e, false);
        if (hit && hit !== c.getActiveObject()) {
          c.setActiveObject(hit);
          c.requestRenderAll();
        }
      }
      const o = c.getActiveObject();
      const menu = document.createElement('div');
      menu.className = 'pc-ctx-menu';
      menu.style.cssText = `position:fixed;left:${Math.min(innerWidth - 230, e.clientX)}px;top:${Math.min(innerHeight - 360, e.clientY)}px;width:218px;z-index:2147483025;background:var(--panel);border:1px solid var(--line);border-radius:5px;box-shadow:0 10px 28px rgba(15,23,42,0.28);padding:4px;display:grid;gap:2px;font:12px/1.3 "Segoe UI",system-ui,sans-serif;color:var(--fg)`;

      const addItem = (label, fn, disabled = false) => {
        const b = document.createElement('button');
        b.type = 'button'; b.disabled = disabled;
        b.style.cssText = `text-align:left;padding:5px 8px;border:0;border-radius:3px;background:transparent;color:${disabled ? 'var(--muted)' : 'var(--fg)'};cursor:${disabled ? 'default' : 'pointer'};font:inherit`;
        b.textContent = label;
        if (!disabled) {
          b.onmouseenter = () => { b.style.background = 'rgba(13,148,136,0.14)'; };
          b.onmouseleave = () => { b.style.background = 'transparent'; };
          b.onclick = () => { closePop(); fn(); };
        }
        menu.appendChild(b);
      };
      const addHr = () => { const h = document.createElement('hr'); h.style.cssText = 'border:0;border-top:1px solid var(--line);margin:2px 0'; menu.appendChild(h); };

      if (o && window.PressCraftABDGPlugins) {
        if (o.craftPatternFill) {
          const isOn = o.craftPatternFill.enabled !== false;
          addItem(isOn ? '✓ Pattern & Overlay: ON (Turn OFF)' : '○ Pattern & Overlay: OFF (Turn ON)', () => window.PressCraftABDGPlugins.togglePatternOverlay(o), false);
          addItem('Edit Overlay Inline (Live HUD)…', () => window.PressCraftABDGPlugins.editPatternOverlayInline(o, { x: e.clientX + 12, y: e.clientY - 24 }), false);
          addItem('Edit Pattern & Pen Kit…', () => window.PressCraftABDGPlugins.openFontPatternStudio(o), false);
          addItem('Remove Pattern Fill', () => window.PressCraftABDGPlugins.removePatternOverlay(o), false);
        } else {
          addItem('Font Pattern & Square Overlay…', () => window.PressCraftABDGPlugins.openFontPatternStudio(o), false);
        }
        addHr();
      }

      addItem('Duplicate', () => { if (o) o.clone((cl) => { cl.set({ left: (o.left || 0) + 18, top: (o.top || 0) + 18 }); c.add(cl); c.setActiveObject(cl); c.requestRenderAll(); window.PC.changed(); }); }, !o);
      addItem('Copy Format', () => window.PressCraftPublisher && window.PressCraftPublisher.copyFormat(), !o);
      addItem('Paste Format', () => window.PressCraftPublisher && window.PressCraftPublisher.pasteFormat(), !o);
      addHr();
      addItem('Bring to Front', () => { if (o) { c.bringToFront(o); c.requestRenderAll(); window.PC.changed(); } }, !o);
      addItem('Send to Back', () => { if (o) { c.sendToBack(o); c.requestRenderAll(); window.PC.changed(); } }, !o);
      addItem('Toggle Lock', () => window.PressCraftDTP && window.PressCraftDTP.toggleLock(), !o);
      addItem('Toggle Text Wrap', () => { if (o) { o.wrap = !o.wrap; if (window.PC.flow) window.PC.flow(c, window.PC.cur); c.requestRenderAll(); window.PC.changed(); notify(o.wrap ? 'Text wrap ON.' : 'Text wrap OFF.'); } }, !o);
      addHr();
      addItem('Layers Panel…', openLayersPanel, false);
      addItem('Content & Section Tree…', () => window.PressCraftContentTree && window.PressCraftContentTree.open(), false);
      addItem('Master Pages…', openMasterPages, false);
      addItem('Delete', () => { if (o) { c.remove(o); c.discardActiveObject(); c.requestRenderAll(); window.PC.changed(); } }, !o);

      document.body.appendChild(menu);
    });

    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('.pc-ctx-menu')) document.querySelectorAll('.pc-ctx-menu').forEach((m) => m.remove());
    });
  }

  /* --- 4. True Multi-Master Pages (A-Master, B-Master, None + Facing Mirror + Auto-Sync) --- */
  function ensureMasters(d) {
    if (!d) return null;
    if (!d.masters) {
      const legacy = d.master || {};
      d.masters = {
        A: {
          name: 'A-Master (Editorial)',
          header: legacy.header ?? (d.name || 'PressCraft Publication'),
          footer: legacy.footer ?? 'Northstar Publishing Co.',
          pageNums: legacy.pageNums !== false,
          folioFormat: 'Page # of N',
          folioAlign: 'right',
          rule: legacy.rule !== false,
          accent: '#077568',
          marginMm: 12,
          cols: 0,
          facingMirror: false,
        },
        B: {
          name: 'B-Master (Cover / Clean)',
          header: '',
          footer: '',
          pageNums: false,
          folioFormat: 'Page #',
          folioAlign: 'center',
          rule: false,
          accent: '#077568',
          marginMm: 12,
          cols: 0,
          facingMirror: false,
        },
      };
    }
    return d.masters;
  }

  async function syncMasters(silent) {
    if (!window.PC || !window.PC.doc || !window.PC.canvas) return;
    const d = window.PC.doc;
    const masters = ensureMasters(d);
    const hasAny = d.panels.some((pan) => pan.masterId && pan.masterId !== 'none');
    if (!hasAny && silent) return;

    window.PC.saveLive();
    const origCur = window.PC.cur;
    const total = d.panels.length;
    const px = window.PC.px, ptPx = window.PC.ptPx, fam = window.PC.fam;

    for (let i = 0; i < total; i++) {
      const pan = d.panels[i];
      const mid = pan.masterId || 'none';
      const cfg = mid !== 'none' ? masters[mid] : null;
      await window.PC.loadPanel(i);
      const c = window.PC.canvas;
      // Remove previous master items cleanly
      c.getObjects().filter((o) => o.masterRole).forEach((o) => c.remove(o));

      if (cfg) {
        const m = Math.max(4, Number(cfg.marginMm) || 12);
        const accent = cfg.accent || '#077568';
        const isEvenLeft = !!cfg.facingMirror && ((i + 1) % 2 === 0);

        if (cfg.header) {
          const ht = new fabric.IText(cfg.header, {
            fontFamily: fam('Oswald'), fontSize: ptPx(8.5), fill: '#475569',
            left: px(isEvenLeft ? pan.w - m - 62 : m), top: px(5.2),
            kind: 'text', wrap: false, masterRole: 'header', lockMovementX: true, lockMovementY: true,
          });
          c.add(ht);
        }
        if (cfg.rule) {
          const tr = window.PC.buildShape({ type: 'line', w: pan.w - m * 2, h: 0, stroke: '#94a3b8', sw: 0.3 })
            .set({ left: px(m), top: px(10.4), masterRole: 'top-rule', selectable: false, evented: false });
          const br = window.PC.buildShape({ type: 'line', w: pan.w - m * 2, h: 0, stroke: '#94a3b8', sw: 0.3 })
            .set({ left: px(m), top: px(pan.h - 10.4), masterRole: 'bot-rule', selectable: false, evented: false });
          c.add(tr, br);
        }
        if (cfg.footer) {
          const ft = new fabric.IText(cfg.footer, {
            fontFamily: fam('Libre Baskerville'), fontSize: ptPx(8), fill: '#64748b',
            left: px(isEvenLeft ? pan.w - m - 52 : m), top: px(pan.h - 8.4),
            kind: 'text', wrap: false, masterRole: 'footer', lockMovementX: true, lockMovementY: true,
          });
          c.add(ft);
        }
        if (cfg.pageNums) {
          const fmt = cfg.folioFormat || 'Page # of N';
          const numText = fmt === '#' ? String(i + 1) : fmt === 'Page #' ? `Page ${i + 1}` : `Page ${i + 1} of ${total}`;
          let fx = pan.w - m - 24;
          if (cfg.folioAlign === 'center') fx = pan.w / 2 - 12;
          else if (cfg.folioAlign === 'left' || (cfg.folioAlign === 'outside' && isEvenLeft)) fx = m;
          else fx = pan.w - m - 24;
          const pnt = new fabric.IText(numText, {
            fontFamily: fam('Oswald'), fontSize: ptPx(8.5), fill: accent,
            left: px(fx), top: px(pan.h - 8.4),
            kind: 'text', wrap: false, masterRole: 'folio', lockMovementX: true, lockMovementY: true,
          });
          c.add(pnt);
        }
        if (cfg.cols && cfg.cols >= 2) {
          const cols = Math.min(6, Number(cfg.cols));
          const innerW = pan.w - m * 2;
          const gut = 4;
          const cw = (innerW - gut * (cols - 1)) / cols;
          for (let col = 1; col < cols; col++) {
            const gx = m + col * cw + (col - 0.5) * gut;
            const gl = window.PC.buildShape({ type: 'line', w: 0, h: pan.h - 24, stroke: '#cbd5e1', sw: 0.25, dash: true })
              .set({ left: px(gx), top: px(12), masterRole: 'col-guide', selectable: false, evented: false, opacity: 0.65 });
            c.add(gl);
          }
        }
      }
      c.discardActiveObject();
      window.PC.saveLive();
    }
    await window.PC.loadPanel(Math.min(origCur, d.panels.length - 1));
    if (window.PC.renderPages) window.PC.renderPages();
    window.PC.changed();
    if (!silent) notify(`Synced Master Pages across ${total} page(s).`);
  }

  function openMasterPages() {
    if (!window.PC || !window.PC.doc) return;
    const d = window.PC.doc;
    const masters = ensureMasters(d);
    let activeKey = 'A';
    const p = makePop('Master Pages (A-Master / B-Master)', 360);

    const tabRow = document.createElement('div');
    tabRow.style.cssText = 'display:flex;gap:4px;margin-bottom:4px';
    const body = document.createElement('div');
    body.style.cssText = 'display:grid;gap:7px';
    p.append(tabRow, body);

    const mkIn = (lbl, val, type = 'text') => {
      const r = document.createElement('label');
      r.style.cssText = 'display:grid;gap:2px;font-size:11px;color:var(--muted)';
      r.textContent = lbl;
      const i = document.createElement('input'); i.type = type; i.className = 'input'; i.value = val ?? '';
      r.appendChild(i); return { r, i };
    };
    const mkSel = (lbl, opts, val) => {
      const r = document.createElement('label');
      r.style.cssText = 'display:grid;gap:2px;font-size:11px;color:var(--muted)';
      r.textContent = lbl;
      const s = document.createElement('select'); s.className = 'input';
      opts.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; if (String(v) === String(val)) o.selected = true; s.appendChild(o); });
      r.appendChild(s); return { r, s };
    };
    const mkChk = (lbl, val) => {
      const l = document.createElement('label'); l.style.cssText = 'display:flex;align-items:center;gap:6px;cursor:pointer;font-size:11.5px';
      const c = document.createElement('input'); c.type = 'checkbox'; c.checked = !!val;
      l.append(c, document.createTextNode(lbl)); return { l, c };
    };

    function renderEditor() {
      tabRow.innerHTML = '';
      ['A', 'B'].forEach((k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pc-pro-btn' + (activeKey === k ? ' pri' : '');
        b.style.cssText = 'flex:1;justify-content:center';
        b.textContent = masters[k].name;
        b.onclick = () => { activeKey = k; renderEditor(); };
        tabRow.appendChild(b);
      });

      const cfg = masters[activeKey];
      body.innerHTML = '';
      const hIn = mkIn('Running Header (top)', cfg.header);
      const fIn = mkIn('Running Footer (bottom)', cfg.footer);
      const row1 = document.createElement('div'); row1.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';
      const fmtSel = mkSel('Page Number Format', [['Page # of N', 'Page 1 of N'], ['Page #', 'Page 1'], ['#', '1']], cfg.folioFormat || 'Page # of N');
      const alignSel = mkSel('Folio Position', [['right', 'Right'], ['center', 'Center'], ['left', 'Left'], ['outside', 'Outside (Facing)']], cfg.folioAlign || 'right');
      row1.append(fmtSel.r, alignSel.r);

      const row2 = document.createElement('div'); row2.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 70px;gap:6px';
      const colSel = mkSel('Column Guides', [[0, 'None'], [2, '2 Cols'], [3, '3 Cols'], [4, '4 Cols']], cfg.cols || 0);
      const mIn = mkIn('Margin (mm)', cfg.marginMm ?? 12, 'number');
      const accIn = mkIn('Accent', cfg.accent || '#077568', 'color');
      row2.append(colSel.r, mIn.r, accIn.r);

      const pn = mkChk('Auto Page Numbers (updates when pages change)', cfg.pageNums);
      const rl = mkChk('Header & Footer Hairline Rules', cfg.rule);
      const mir = mkChk('Facing-Page Mirror (flip even/left pages)', cfg.facingMirror);

      const saveFields = () => {
        cfg.header = hIn.i.value.trim();
        cfg.footer = fIn.i.value.trim();
        cfg.folioFormat = fmtSel.s.value;
        cfg.folioAlign = alignSel.s.value;
        cfg.cols = Number(colSel.s.value) || 0;
        cfg.marginMm = Math.max(4, Number(mIn.i.value) || 12);
        cfg.accent = accIn.i.value || '#077568';
        cfg.pageNums = pn.c.checked;
        cfg.rule = rl.c.checked;
        cfg.facingMirror = mir.c.checked;
      };

      // Per-page master assignment list
      const assignHdr = document.createElement('div');
      assignHdr.style.cssText = 'font-size:11px;font-weight:700;color:var(--ink);margin-top:4px;display:flex;justify-content:space-between;align-items:center';
      assignHdr.innerHTML = '<span>Assign Master Per Page</span>';
      const quickRow = document.createElement('div'); quickRow.style.cssText = 'display:flex;gap:4px';
      const bAll = document.createElement('button'); bAll.type = 'button'; bAll.className = 'pc-pro-btn'; bAll.style.cssText = 'font-size:10px;padding:2px 6px'; bAll.textContent = `All → ${activeKey}`;
      bAll.onclick = () => { d.panels.forEach((pan) => { pan.masterId = activeKey; }); renderEditor(); };
      const bCov = document.createElement('button'); bCov.type = 'button'; bCov.className = 'pc-pro-btn'; bCov.style.cssText = 'font-size:10px;padding:2px 6px'; bCov.textContent = 'Cover Clean (Pg 1 = B)';
      bCov.onclick = () => { d.panels.forEach((pan, idx) => { pan.masterId = idx === 0 ? 'B' : 'A'; }); renderEditor(); };
      quickRow.append(bAll, bCov);
      assignHdr.appendChild(quickRow);

      const pageGrid = document.createElement('div');
      pageGrid.style.cssText = 'display:grid;gap:4px;max-height:110px;overflow:auto;padding:4px;background:var(--bg);border:1px solid var(--line);border-radius:6px';
      d.panels.forEach((pan, idx) => {
        const prow = document.createElement('div');
        prow.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px';
        const lbl = document.createElement('span'); lbl.textContent = `${idx + 1}. ${pan.name}`;
        const psel = document.createElement('select'); psel.className = 'input'; psel.style.cssText = 'width:120px;padding:2px 6px;font-size:11px';
        [['A', 'A-Master'], ['B', 'B-Master'], ['none', 'None']].forEach(([v, t]) => {
          const o = document.createElement('option'); o.value = v; o.textContent = t;
          if ((pan.masterId || 'none') === v) o.selected = true;
          psel.appendChild(o);
        });
        psel.onchange = () => { pan.masterId = psel.value; };
        prow.append(lbl, psel);
        pageGrid.appendChild(prow);
      });

      const actRow = document.createElement('div'); actRow.style.cssText = 'display:flex;gap:6px;margin-top:2px';
      const bGo = document.createElement('button'); bGo.type = 'button'; bGo.className = 'pc-pro-btn pri'; bGo.style.cssText = 'flex:1;justify-content:center'; bGo.textContent = 'Apply & Sync Masters';
      bGo.onclick = async () => {
        saveFields();
        if (d.panels.every((pan) => !pan.masterId || pan.masterId === 'none')) {
          d.panels.forEach((pan) => { pan.masterId = activeKey; });
        }
        await syncMasters(false);
        closePop();
      };
      const bClr = document.createElement('button'); bClr.type = 'button'; bClr.className = 'pc-pro-btn'; bClr.textContent = 'Clear All';
      bClr.onclick = async () => {
        d.panels.forEach((pan) => { pan.masterId = 'none'; });
        await syncMasters(false);
        closePop();
      };
      actRow.append(bGo, bClr);

      body.append(hIn.r, fIn.r, row1, row2, pn.l, rl.l, mir.l, assignHdr, pageGrid, actRow);
    }

    renderEditor();
  }

  /* --- 5. Microsoft Publisher Live Color & Font Scheme Re-Theming --- */
  function openSchemeStudio() {
    if (!window.PC || !window.PC.canvas || !window.PressCraftPublisher) return;
    const P = window.PressCraftPublisher;
    const p = makePop('Live Color & Font Schemes (Publisher)', 320);

    const cSel = document.createElement('select'); cSel.className = 'input';
    P.SCHEMES.forEach((s) => { const o = document.createElement('option'); o.value = s.id; o.textContent = s.name; if (s.id === P.getScheme().id) o.selected = true; cSel.appendChild(o); });
    const fSel = document.createElement('select'); fSel.className = 'input';
    P.FONT_SCHEMES.forEach((f) => { const o = document.createElement('option'); o.value = f.id; o.textContent = f.name; if (f.id === P.getFontScheme().id) o.selected = true; fSel.appendChild(o); });

    const swatchRow = document.createElement('div');
    swatchRow.style.cssText = 'display:flex;gap:4px;height:18px';
    const drawSwatches = () => {
      const sc = P.SCHEMES.find((x) => x.id === cSel.value) || P.SCHEMES[0];
      swatchRow.innerHTML = [sc.accent, sc.accent2, sc.soft, sc.ink].map((col) => `<span style="flex:1;border-radius:3px;background:${col};border:1px solid rgba(0,0,0,0.18)" title="${col}"></span>`).join('');
    };
    cSel.onchange = drawSwatches;
    drawSwatches();

    const bApply = document.createElement('button'); bApply.type = 'button'; bApply.className = 'pc-pro-btn pri'; bApply.style.justifyContent = 'center';
    bApply.textContent = 'Re-Theme Active Page Now';
    bApply.onclick = () => {
      P.setScheme(cSel.value);
      P.setFontScheme(fSel.value);
      const sc = P.getScheme(), fs = P.getFontScheme();
      const c = window.PC.canvas, fam = window.PC.fam;
      let updated = 0;
      c.getObjects().forEach((o) => {
        if (o.kind === 'text' || o.type === 'i-text' || o.type === 'textbox') {
          const isHead = (o.fontSize || 0) >= 24 || o.fontWeight === 'bold';
          o.set({ fontFamily: fam(isHead ? fs.head : fs.body) });
          if (o.fill && o.fill !== '#ffffff' && o.fill !== '#cbd5e1') o.set('fill', isHead ? sc.accent2 : sc.ink);
          if (typeof o.initDimensions === 'function') o.initDimensions();
          updated++;
        } else if (o.kind === 'shape' && o.shape) {
          if (o.shape.type === 'line') o.shape.stroke = sc.accent;
          else if (o.shape.fill && o.shape.fill !== 'transparent') o.shape.fill = sc.soft;
          if (o.shape.stroke) o.shape.stroke = sc.accent;
          const neu = window.PC.buildShape(o.shape);
          window.PC.swap(o, neu);
          updated++;
        }
      });
      Object.values((window.PC.doc && window.PC.doc.stories) || {}).forEach((st) => { st.font = fs.body; st.color = sc.ink; });
      if (window.PC.flow) window.PC.flow(c, window.PC.cur);
      c.requestRenderAll(); window.PC.changed();
      notify(`Applied "${sc.name}" + "${fs.name.split(' (')[0]}" to ${updated} object(s).`);
      closePop();
    };

    const note = document.createElement('div');
    note.style.cssText = 'font-size:11px;color:var(--muted)';
    note.textContent = 'Re-themes headings, body typography, rules, and accent panels on the current page in one click.';
    p.append(cSel, swatchRow, fSel, note, bApply);
  }

  // Auto-wire Smart Guides & Right-Click Context Menu once canvas is ready
  let tries = 0;
  const iv = setInterval(() => {
    wireSmartGuides();
    wireContextMenu();
    if (++tries > 30) clearInterval(iv);
  }, 250);

  window.PressCraftDesignPub = {
    openLayersPanel,
    openMasterPages,
    syncMasters,
    openSchemeStudio,
    toggleSmartSnap() { smartSnapEnabled = !smartSnapEnabled; notify(smartSnapEnabled ? 'Smart Alignment Guides ON.' : 'Smart Alignment Guides OFF.'); },
  };
})();
