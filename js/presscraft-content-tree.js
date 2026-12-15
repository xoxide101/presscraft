/* PressCraft Intelligent Content Tree & Semantic Section Engine (js/presscraft-content-tree.js)
 * Automatically classifies page objects into semantic publishing roles (Title, Headline, Subtitle,
 * Body/Story, Graphic, Callout, Master/Folio), associates content into fluid Editorial Sections
 * by spatial hierarchy or explicit assignment, and lets users navigate, edit, re-associate,
 * select-as-group, and move entire sections cleanly from an interactive tree across all pages. */
(function () {
  'use strict';

  const notify = (m) => (window.PC && window.PC.ui && window.PC.ui.toast ? window.PC.ui.toast(m) : console.log('[PressCraft Tree]', m));

  const ROLES = [
    { id: 'title', label: 'Title', color: '#0f172a', badge: '#e2e8f0' },
    { id: 'headline', label: 'Headline', color: '#077568', badge: '#ccfbf1' },
    { id: 'subtitle', label: 'Subtitle', color: '#0369a1', badge: '#e0f2fe' },
    { id: 'body', label: 'Body / Story', color: '#334155', badge: '#f1f5f9' },
    { id: 'graphic', label: 'Graphic', color: '#7c3aed', badge: '#ede9fe' },
    { id: 'callout', label: 'Callout', color: '#b45309', badge: '#fef3c7' },
    { id: 'master', label: 'Master / Folio', color: '#64748b', badge: '#f8fafc' },
  ];
  const roleMeta = (id) => ROLES.find((r) => r.id === id) || ROLES[3];

  // Intelligent semantic classifier for any Fabric object (live or serialized JSON)
  function classifyObject(o, panelHpx) {
    if (o.semanticRole) return o.semanticRole;
    if (o.masterRole) return 'master';
    if (o.boxTag) {
      const bt = String(o.boxTag).toLowerCase();
      if (bt === 'headline') return 'headline';
      if (bt === 'deck') return 'subtitle';
      if (bt === 'body') return 'body';
      if (bt === 'caption' || bt === 'sidebar') return 'callout';
      if (bt === 'folio') return 'master';
    }
    if (o.kind === 'border') return 'master';
    if (o.kind === 'art') return 'body';
    if (o.kind === 'title') {
      const top = o.top || 0;
      const sz = (o.title && o.title.size) || 24;
      if (top < panelHpx * 0.22 && sz >= 32) return 'title';
      return sz >= 20 ? 'headline' : 'subtitle';
    }
    if (typeof o.text === 'string') {
      const fs = o.fontSize || 20;
      const top = o.top || 0;
      if (top < panelHpx * 0.16 && fs >= 36) return 'title';
      if (fs >= 28 || (o.fontWeight === 'bold' && fs >= 22)) return 'headline';
      if (fs >= 19 && o.text.length < 140) return 'subtitle';
      if (o.text.length < 90 && (o.fontStyle === 'italic' || top > panelHpx * 0.84)) return 'callout';
      return 'body';
    }
    if (o.kind === 'tb' || o.kind === 'cal') return 'callout';
    return 'graphic';
  }

  function snippetOf(o, idx) {
    if (o.masterRole) return `Master ${o.masterRole}`;
    if (o.kind === 'title' && o.title && o.title.text) return o.title.text.replace(/\s+/g, ' ').trim().slice(0, 34);
    if (typeof o.text === 'string' && o.text.trim()) return o.text.replace(/\s+/g, ' ').trim().slice(0, 34);
    if (o.kind === 'art' && o.art && window.PC.doc && window.PC.doc.stories[o.art.story]) {
      const st = window.PC.doc.stories[o.art.story];
      const cols = o.art.cols || 1;
      return `${cols}-Col Story: ${String(st.text || '').replace(/\s+/g, ' ').trim().slice(0, 24)}…`;
    }
    if (o.kind === 'border') return 'Page Border Frame';
    if (o.kind === 'shape') return `Shape (${(o.shape && o.shape.type) || 'vector'})`;
    if (o.kind === 'clip' && o.clip) return `Artwork (${o.clip.id || 'clip'})`;
    if (o.type === 'image') return 'Embedded Image';
    if (o.type === 'path') return 'Vector Path';
    return `${o.kind || o.type || 'Object'} #${idx + 1}`;
  }

  // Group objects on a page into intelligent Editorial Sections by explicit sectionId or vertical band
  function buildSectionsForObjects(objs, panelHpx) {
    const items = objs.map((o, idx) => ({
      o,
      idx,
      role: classifyObject(o, panelHpx),
      top: o.top || 0,
      label: snippetOf(o, idx),
    }));

    const sections = [];
    const byId = new Map();
    const ensureSection = (id, name, anchorTop) => {
      if (!byId.has(id)) {
        const s = { id, name, anchorTop, items: [] };
        byId.set(id, s);
        sections.push(s);
      }
      return byId.get(id);
    };

    // 1. Identify section anchors (Titles & Headlines sorted top-to-bottom)
    const anchors = items
      .filter((it) => !it.o.sectionId && (it.role === 'title' || it.role === 'headline'))
      .sort((a, b) => a.top - b.top);

    const autoAnchors = [];
    anchors.forEach((a, i) => {
      const sid = `sec-auto-${i + 1}`;
      const secName = a.role === 'title' ? `Title · ${a.label}` : `Section · ${a.label}`;
      ensureSection(sid, secName, a.top);
      autoAnchors.push({ id: sid, top: a.top });
    });

    // 2. Assign every item to its explicit sectionId OR nearest preceding anchor
    items.forEach((it) => {
      if (it.o.sectionId) {
        const customName = it.o.sectionId.startsWith('sec-') ? `Section · ${it.o.sectionId.replace(/^sec-/, '')}` : it.o.sectionId;
        ensureSection(it.o.sectionId, customName, it.top).items.push(it);
        return;
      }
      if (it.role === 'master') {
        ensureSection('sec-master', 'Page Chrome & Master', -1000).items.push(it);
        return;
      }
      if (!autoAnchors.length) {
        ensureSection('sec-main', 'Main Content', 0).items.push(it);
        return;
      }
      // Find the anchor this item belongs to (nearest anchor at or above item.top + 35px tolerance)
      let chosen = autoAnchors[0];
      for (const a of autoAnchors) {
        if (a.top <= it.top + 35) chosen = a;
      }
      byId.get(chosen.id).items.push(it);
    });

    // Sort items inside each section: Title -> Headline -> Subtitle -> Body -> Graphic -> Callout -> Master, then top
    const orderRank = { title: 0, headline: 1, subtitle: 2, body: 3, graphic: 4, callout: 5, master: 6 };
    sections.forEach((s) => s.items.sort((a, b) => (orderRank[a.role] ?? 5) - (orderRank[b.role] ?? 5) || a.top - b.top));
    sections.sort((a, b) => a.anchorTop - b.anchorTop);
    return sections;
  }

  // Select all objects in a section as one fluid Fabric ActiveSelection so dragging moves the whole section!
  function selectSectionAsGroup(sec) {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const targets = sec.items.map((it) => it.o).filter((o) => o && o.selectable !== false && o.visible !== false);
    if (!targets.length) return notify('No selectable objects in this section.');
    c.discardActiveObject();
    if (targets.length === 1) {
      c.setActiveObject(targets[0]);
    } else {
      const sel = new fabric.ActiveSelection(targets, { canvas: c });
      c.setActiveObject(sel);
    }
    c.requestRenderAll();
    notify(`Selected "${sec.name}" (${targets.length} objects) — drag to move the entire section fluidly.`);
  }

  // Nudge an entire section vertically (e.g., Move Section Up / Down by dy mm)
  function moveSectionByMm(sec, dyMm) {
    const c = window.PC && window.PC.canvas;
    if (!c) return;
    const dyPx = window.PC.px(dyMm);
    let moved = 0;
    sec.items.forEach(({ o }) => {
      if (!o || o.lockMovementY) return;
      o.set('top', Math.max(0, (o.top || 0) + dyPx));
      o.setCoords();
      moved++;
    });
    if (window.PC.flow) window.PC.flow(c, window.PC.cur);
    c.requestRenderAll();
    window.PC.changed();
    notify(`Shifted "${sec.name}" (${moved} objects) ${dyMm < 0 ? 'up' : 'down'} ${Math.abs(dyMm)} mm.`);
  }

  /* --- Floating Interactive Content & Section Tree Drawer --- */
  function openContentTree() {
    const old = document.getElementById('pc-tree-pop');
    if (old) { old.remove(); return; }
    if (!window.PC || !window.PC.doc || !window.PC.canvas) return;

    const pop = document.createElement('div');
    pop.id = 'pc-tree-pop';
    pop.className = 'pc-dtp-pop pc-tree-pop';
    pop.style.cssText = 'position:fixed;right:268px;top:114px;width:388px;max-height:78vh;display:flex;flex-direction:column;overflow:hidden;z-index:2147483020;background:var(--panel);border:1px solid var(--line);border-radius:7px;box-shadow:0 16px 40px rgba(15,23,42,0.3);font:12px/1.35 "Segoe UI",system-ui,sans-serif;color:var(--fg)';

    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:linear-gradient(90deg,#075e54,#14363a);color:#fff';
    hd.innerHTML = '<div><strong style="font-size:12.5px">Intelligent Content &amp; Section Tree</strong><div style="font-size:10.5px;color:#b7d4d2">Titles · Headlines · Subtitles · Linked Content</div></div>';
    const bClose = document.createElement('button');
    bClose.type = 'button'; bClose.className = 'pc-pro-btn'; bClose.style.cssText = 'color:#fff;background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.3)'; bClose.textContent = '✕';
    bClose.onclick = () => pop.remove();
    hd.appendChild(bClose);

    // Top bar: page selector + search filter + New Section
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;gap:5px;padding:7px 10px;border-bottom:1px solid var(--line);background:var(--bg)';
    const qIn = document.createElement('input'); qIn.type = 'search'; qIn.className = 'input'; qIn.placeholder = 'Filter titles, headlines, content…'; qIn.style.flex = '1';
    const bRef = document.createElement('button'); bRef.type = 'button'; bRef.className = 'pc-pro-btn'; bRef.textContent = 'Refresh';
    bar.append(qIn, bRef);

    const body = document.createElement('div');
    body.style.cssText = 'flex:1;overflow:auto;padding:8px 10px;display:grid;gap:8px;align-content:start';

    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:6px;padding:7px 10px;border-top:1px solid var(--line);background:var(--bg)';
    const secNameIn = document.createElement('input'); secNameIn.className = 'input'; secNameIn.placeholder = 'New section name for selection…'; secNameIn.style.flex = '1';
    const bNewSec = document.createElement('button'); bNewSec.type = 'button'; bNewSec.className = 'pc-pro-btn pri'; bNewSec.textContent = '+ Group into Section';
    bNewSec.onclick = () => {
      const c = window.PC.canvas, act = c.getActiveObject();
      if (!act) return notify('Select one or more objects on the canvas first.');
      const nm = secNameIn.value.trim() || `Section ${Math.floor(Math.random() * 90 + 10)}`;
      const targets = act.type === 'activeSelection' ? act.getObjects() : [act];
      targets.forEach((o) => { o.sectionId = nm; });
      window.PC.changed();
      secNameIn.value = '';
      renderTree();
      notify(`Associated ${targets.length} object(s) to section "${nm}".`);
    };
    foot.append(secNameIn, bNewSec);

    function renderTree() {
      body.innerHTML = '';
      const d = window.PC.doc, c = window.PC.canvas;
      const q = qIn.value.trim().toLowerCase();

      // Page switcher strip across all pages of the publication
      if (d.panels.length > 1) {
        const pRow = document.createElement('div');
        pRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;padding-bottom:4px;border-bottom:1px solid var(--line)';
        d.panels.forEach((pan, pi) => {
          const b = document.createElement('button'); b.type = 'button';
          b.className = 'pc-pro-btn' + (pi === window.PC.cur ? ' pri' : '');
          b.style.cssText = 'padding:2px 7px;font-size:11px';
          b.textContent = pan.name;
          b.onclick = async () => {
            if (pi !== window.PC.cur) { window.PC.saveLive(); await window.PC.loadPanel(pi); }
            renderTree();
          };
          pRow.appendChild(b);
        });
        body.appendChild(pRow);
      }

      const pan = d.panels[window.PC.cur];
      const panelHpx = window.PC.px((pan && pan.h) || 279.4);
      const objs = c.getObjects();
      const sections = buildSectionsForObjects(objs, panelHpx);
      const allSecIds = sections.map((s) => s.id);
      const activeObj = c.getActiveObject();

      sections.forEach((sec) => {
        const visibleItems = q ? sec.items.filter((it) => `${it.label} ${it.role} ${sec.name}`.toLowerCase().includes(q)) : sec.items;
        if (q && !visibleItems.length) return;

        const secBox = document.createElement('div');
        secBox.style.cssText = 'border:1px solid var(--line);border-radius:6px;overflow:hidden;background:var(--panel)';

        const sHead = document.createElement('div');
        sHead.style.cssText = 'display:flex;align-items:center;gap:5px;padding:5px 8px;background:rgba(13,148,136,0.1);border-bottom:1px solid var(--line)';
        const sTitle = document.createElement('button');
        sTitle.type = 'button';
        sTitle.style.cssText = 'flex:1;min-width:0;text-align:left;border:0;background:transparent;color:var(--fg);font:700 11.5px/1.25 inherit;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        sTitle.textContent = `${sec.name} (${visibleItems.length})`;
        sTitle.title = 'Click to select all objects in this section so you can move them together';
        sTitle.onclick = () => selectSectionAsGroup(sec);

        const mkSB = (txt, title, fn) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn';
          b.style.cssText = 'padding:1px 5px;font-size:10.5px'; b.textContent = txt; b.title = title;
          b.onclick = (e) => { e.stopPropagation(); fn(); renderTree(); };
          return b;
        };
        sHead.append(
          sTitle,
          mkSB('Select', 'Select entire section as a movable group', () => selectSectionAsGroup(sec)),
          mkSB('▲', 'Move entire section up 10 mm', () => moveSectionByMm(sec, -10)),
          mkSB('▼', 'Move entire section down 10 mm', () => moveSectionByMm(sec, 10)),
        );

        const sList = document.createElement('div');
        sList.style.cssText = 'display:grid;gap:3px;padding:5px 6px';

        visibleItems.forEach((it) => {
          const rm = roleMeta(it.role);
          const isSel = activeObj === it.o;
          const row = document.createElement('div');
          row.style.cssText = `display:flex;align-items:center;gap:5px;padding:4px 6px;border-radius:4px;border:1px solid ${isSel ? '#0d9488' : 'transparent'};background:${isSel ? 'rgba(13,148,136,0.12)' : 'transparent'};cursor:pointer`;
          row.onclick = (e) => {
            if (e.target.tagName === 'SELECT' || e.target.tagName === 'BUTTON') return;
            if (it.o.selectable !== false) { c.setActiveObject(it.o); c.requestRenderAll(); }
            renderTree();
          };

          // Semantic role selector badge (Title / Headline / Subtitle / Body / Graphic / Callout / Master)
          const rSel = document.createElement('select');
          rSel.title = 'Change semantic role';
          rSel.style.cssText = `font:700 10px/1.2 inherit;padding:2px 4px;border-radius:3px;border:1px solid rgba(0,0,0,0.12);background:${rm.badge};color:${rm.color};cursor:pointer;max-width:74px`;
          ROLES.forEach((r) => {
            const opt = document.createElement('option'); opt.value = r.id; opt.textContent = r.label;
            if (r.id === it.role) opt.selected = true;
            rSel.appendChild(opt);
          });
          rSel.onchange = () => { it.o.semanticRole = rSel.value; window.PC.changed(); renderTree(); notify(`Set role to "${roleMeta(rSel.value).label}".`); };

          const lbl = document.createElement('span');
          lbl.style.cssText = `flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;opacity:${it.o.visible === false ? 0.45 : 1}`;
          lbl.textContent = it.label;

          // Quick associate to another section
          const sSel = document.createElement('select');
          sSel.title = 'Associate this object with a section';
          sSel.style.cssText = 'font:10px/1.2 inherit;padding:1px 3px;border-radius:3px;border:1px solid var(--line);background:var(--bg);color:var(--fg);max-width:76px';
          const autoOpt = document.createElement('option'); autoOpt.value = ''; autoOpt.textContent = 'Auto';
          sSel.appendChild(autoOpt);
          allSecIds.forEach((sid) => {
            const opt = document.createElement('option'); opt.value = sid;
            opt.textContent = sid.replace(/^sec-/, '').slice(0, 14);
            if (it.o.sectionId === sid) opt.selected = true;
            sSel.appendChild(opt);
          });
          sSel.onchange = () => {
            if (sSel.value) it.o.sectionId = sSel.value; else delete it.o.sectionId;
            window.PC.changed(); renderTree();
            notify(sSel.value ? `Linked "${it.label}" to section.` : `Returned "${it.label}" to automatic sectioning.`);
          };

          const bEye = document.createElement('button');
          bEye.type = 'button'; bEye.className = 'pc-pro-btn'; bEye.style.cssText = 'padding:1px 5px;font-size:10px';
          bEye.textContent = it.o.visible === false ? 'Off' : 'Eye';
          bEye.onclick = (e) => { e.stopPropagation(); it.o.visible = it.o.visible === false; c.requestRenderAll(); window.PC.changed(); renderTree(); };

          row.append(rSel, lbl, sSel, bEye);
          sList.appendChild(row);
        });

        secBox.append(sHead, sList);
        body.appendChild(secBox);
      });

      if (!body.children.length) {
        body.innerHTML = '<div style="color:var(--muted);padding:10px">No matching content sections on this page.</div>';
      }
    }

    qIn.oninput = renderTree;
    bRef.onclick = renderTree;

    pop.append(hd, bar, body, foot);
    document.body.appendChild(pop);
    renderTree();
  }

  window.PressCraftContentTree = {
    open: openContentTree,
    classifyObject,
    buildSectionsForObjects,
  };
})();
