/* PressCraft Microsoft Publisher & QuarkXPress 2022 Pro Suite (js/presscraft-quark-publisher.js)
 * - Publisher: Business/Personal Information Sets, Color & Font Schemes, Building Blocks (Page Parts)
 * - QuarkXPress 2022: ShapeMaker (Waves, Polygons, Spirals, Spirograph), Super Step & Repeat (with rotation & scale),
 *   Format Painter (Copy/Paste Attributes), Find & Change Text + Word/Char Count, Clickable Ruler Guides, Box-Tagging */
(function () {
  'use strict';

  const BIZ_KEY = 'presscraft-biz-profiles-v1';
  const SCHEME_KEY = 'presscraft-active-scheme-v1';

  const DEFAULT_PROFILES = {
    business: { org: 'Northstar Publishing Co.', name: 'Alex Rivera', tagline: 'Design · Print · Editorial', address: '412 Maple Avenue, Suite 200', phone: '(555) 014-2026', email: 'hello@northstar.local', web: 'www.northstar.local' },
    personal: { org: 'The Rivera Family', name: 'Alex & Sam Rivera', tagline: 'Notes, Invitations & Events', address: '742 Evergreen Terrace', phone: '(555) 019-8820', email: 'family@example.com', web: 'riverafamily.local' },
    community: { org: 'The Daily Chronicle', name: 'Neighborhood Press Guild', tagline: 'Independent Local Edition', address: '100 Civic Square', phone: '(555) 010-4400', email: 'editor@chronicle.local', web: 'chronicle.local' },
  };

  const SCHEMES = [
    { id: 'teal', name: 'Publisher Teal', accent: '#077568', accent2: '#0284c7', ink: '#1b2428', bg: '#ffffff', soft: '#eef6f5' },
    { id: 'tech-cloud', name: 'Tech — Cloud & Digital Violet', accent: '#486389', accent2: '#9c88eb', ink: '#1c2638', bg: '#ffffff', soft: '#e3ddfb' },
    { id: 'navy', name: 'Editorial Navy', accent: '#1e3a8a', accent2: '#b45309', ink: '#0f172a', bg: '#ffffff', soft: '#eff6ff' },
    { id: 'newsprint', name: 'Newsprint Classic', accent: '#1c1917', accent2: '#991b1b', ink: '#1c1917', bg: '#faf8f3', soft: '#f3efe6' },
    { id: 'botanical', name: 'Botanical Sage', accent: '#3f6212', accent2: '#9c7a3c', ink: '#1f2937', bg: '#fbfaf6', soft: '#f4f7ee' },
    { id: 'crimson', name: 'Crimson Press', accent: '#9f1239', accent2: '#1e293b', ink: '#18181b', bg: '#ffffff', soft: '#fff1f2' },
    { id: 'slate', name: 'Slate Executive', accent: '#334155', accent2: '#0d9488', ink: '#0f172a', bg: '#f8fafc', soft: '#eef2f6' },
  ];

  const FONT_SCHEMES = [
    { id: 'editorial', name: 'Classic Editorial (Baskerville / Segoe)', head: 'Libre Baskerville', body: 'Segoe UI' },
    { id: 'newspaper', name: 'Traditional Press (Unifraktur / Old Standard)', head: 'Old Standard TT', body: 'Libre Baskerville' },
    { id: 'modern', name: 'Modern Studio (Oswald / Segoe)', head: 'Oswald', body: 'Segoe UI' },
    { id: 'formal', name: 'Formal Invitation (Playfair / Georgia)', head: 'Playfair Display', body: 'Georgia' },
  ];

  let activeProfileId = 'business';
  let activeSchemeId = 'teal';
  let activeFontSchemeId = 'editorial';
  let copiedFormat = null;
  let capturedStyles = {};

  try {
    const savedS = JSON.parse(localStorage.getItem(SCHEME_KEY) || 'null');
    if (savedS) { activeSchemeId = savedS.scheme || 'teal'; activeFontSchemeId = savedS.font || 'editorial'; activeProfileId = savedS.profile || 'business'; }
  } catch {}

  function saveSchemeState() {
    try { localStorage.setItem(SCHEME_KEY, JSON.stringify({ scheme: activeSchemeId, font: activeFontSchemeId, profile: activeProfileId })); } catch {}
  }

  function loadProfiles() {
    try {
      const raw = JSON.parse(localStorage.getItem(BIZ_KEY) || 'null');
      return raw ? { ...DEFAULT_PROFILES, ...raw } : { ...DEFAULT_PROFILES };
    } catch { return { ...DEFAULT_PROFILES }; }
  }
  function saveProfiles(all) { try { localStorage.setItem(BIZ_KEY, JSON.stringify(all)); } catch {} }
  function getProfile() { const all = loadProfiles(); return all[activeProfileId] || DEFAULT_PROFILES.business; }
  function getScheme() { return SCHEMES.find((s) => s.id === activeSchemeId) || SCHEMES[0]; }
  function getFontScheme() { return FONT_SCHEMES.find((f) => f.id === activeFontSchemeId) || FONT_SCHEMES[0]; }

  function notify(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    clearTimeout(notify._t); notify._t = setTimeout(() => { el.hidden = true; }, 2600);
  }

  let pop = null;
  function closePop() { if (pop) { pop.remove(); pop = null; } }
  function makePop(title, widthPx) {
    closePop();
    const p = document.createElement('div');
    p.className = 'pc-dtp-pop';
    if (widthPx) p.style.width = widthPx + 'px';
    p.innerHTML = `<h4><span>${title}</span><button type="button" class="pc-pro-btn" data-x>✕</button></h4>`;
    p.querySelector('[data-x]').onclick = closePop;
    const bar = document.getElementById('pc-pro-bar');
    if (bar) {
      const r = bar.getBoundingClientRect();
      p.style.top = Math.max(8, Math.round(r.bottom + 6)) + 'px';
      p.style.left = Math.max(8, Math.min(window.innerWidth - (widthPx || 300) - 16, Math.round(r.left + 44))) + 'px';
    } else {
      p.style.top = '72px'; p.style.left = '50%'; p.style.transform = 'translateX(-50%)';
    }
    document.body.appendChild(p);
    pop = p;
    return p;
  }

  /* --- 1. Microsoft Publisher: Business / Personal Information Sets --- */
  function openBusinessInfo() {
    const p = makePop('Business & Personal Info Sets (Publisher)', 330);
    if (!p) return;
    const all = loadProfiles();

    const sel = document.createElement('select'); sel.className = 'input';
    [['business', 'Business Profile'], ['personal', 'Personal / Family Profile'], ['community', 'Community / Newspaper Profile']].forEach(([id, lbl]) => {
      const o = document.createElement('option'); o.value = id; o.textContent = lbl; if (id === activeProfileId) o.selected = true; sel.appendChild(o);
    });
    const fieldsWrap = document.createElement('div'); fieldsWrap.style.cssText = 'display:grid;gap:5px';
    const inputs = {};
    const drawFields = () => {
      fieldsWrap.innerHTML = '';
      const cur = all[activeProfileId] || DEFAULT_PROFILES.business;
      [['org', 'Organization / Publication'], ['name', 'Name / Contact'], ['tagline', 'Tagline / Subtitle'], ['address', 'Street Address'], ['phone', 'Phone'], ['email', 'Email'], ['web', 'Website']].forEach(([k, lbl]) => {
        const l = document.createElement('label'); l.className = 'field';
        l.innerHTML = `<span>${lbl}</span>`;
        const inp = document.createElement('input'); inp.className = 'input'; inp.value = cur[k] || '';
        inp.oninput = () => { all[activeProfileId] = { ...(all[activeProfileId] || cur), [k]: inp.value }; saveProfiles(all); };
        inputs[k] = inp; l.appendChild(inp); fieldsWrap.appendChild(l);
      });
    };
    sel.onchange = () => { activeProfileId = sel.value; saveSchemeState(); drawFields(); };
    drawFields();

    const row = document.createElement('div'); row.className = 'row-g';
    const bSave = document.createElement('button'); bSave.type = 'button'; bSave.className = 'pc-pro-btn pri'; bSave.style.justifyContent = 'center';
    bSave.textContent = 'Save Profile';
    bSave.onclick = () => { saveProfiles(all); saveSchemeState(); notify('Business Info profile saved.'); closePop(); };
    const bIns = document.createElement('button'); bIns.type = 'button'; bIns.className = 'pc-pro-btn'; bIns.style.gridColumn = 'span 2'; bIns.style.justifyContent = 'center';
    bIns.textContent = 'Insert Info Block on Page';
    bIns.onclick = () => { insertBusinessBlock(); closePop(); };
    row.append(bSave, bIns);
    p.append(sel, fieldsWrap, row);
  }

  function insertBusinessBlock() {
    const c = window.PC && window.PC.canvas;
    if (!c) return notify('Open a publication first.');
    const biz = getProfile(), sc = getScheme(), fs = getFontScheme();
    const z = window.PC.zoom || 1, pw = c.width / z, ph = c.height / z;
    const text = `${biz.org}\n${biz.name}${biz.tagline ? ' · ' + biz.tagline : ''}\n${biz.address}\n${biz.phone} · ${biz.email} · ${biz.web}`;
    const tb = new fabric.Textbox(text, {
      left: pw * 0.1, top: ph * 0.78, width: pw * 0.8,
      fontFamily: fs.body, fontSize: Math.max(10, Math.round(pw * 0.017)),
      fill: sc.ink, textBackgroundColor: sc.soft, lineHeight: 1.35, textAlign: 'center', kind: 'text',
    });
    c.add(tb); c.setActiveObject(tb); c.requestRenderAll(); window.PC.changed();
    notify('Inserted Business Info block.');
  }

  /* --- 2. Microsoft Publisher: Building Blocks (Page Parts) --- */
  function openPageParts() {
    const p = makePop('Publisher Page Parts (Building Blocks)', 310);
    if (!p) return;
    const c = window.PC && window.PC.canvas;
    if (!c) { p.append(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Open a publication to insert Page Parts.' })); return; }
    const sc = getScheme(), fs = getFontScheme(), biz = getProfile();
    const z = window.PC.zoom || 1, pw = c.width / z, ph = c.height / z;

    const addPart = (kind) => {
      if (kind === 'masthead') {
        const box = new fabric.Rect({ left: pw * 0.06, top: ph * 0.04, width: pw * 0.88, height: ph * 0.1, fill: sc.accent, rx: 4, ry: 4 });
        const ttl = new fabric.IText(biz.org.toUpperCase(), { left: pw / 2, top: ph * 0.09, originX: 'center', originY: 'center', fontFamily: fs.head, fontSize: Math.max(22, Math.round(pw * 0.046)), fontWeight: 'bold', fill: '#ffffff', charSpacing: 80, kind: 'text' });
        c.add(box, ttl);
      } else if (kind === 'sidebar') {
        const box = new fabric.Rect({ left: pw * 0.64, top: ph * 0.2, width: pw * 0.3, height: ph * 0.45, fill: sc.soft, stroke: sc.accent, strokeWidth: 2, rx: 4, ry: 4 });
        const txt = new fabric.Textbox('IN THIS ISSUE\n\n• Feature Story\n• Community Events\n• Upcoming Dates\n• Local Spotlight', { left: pw * 0.66, top: ph * 0.22, width: pw * 0.26, fontFamily: fs.body, fontSize: Math.max(11, Math.round(pw * 0.018)), fill: sc.ink, lineHeight: 1.4, kind: 'text' });
        c.add(box, txt);
      } else if (kind === 'rsvp') {
        const box = new fabric.Rect({ left: pw * 0.15, top: ph * 0.64, width: pw * 0.7, height: ph * 0.22, fill: sc.soft, stroke: sc.accent, strokeWidth: 1.5, strokeDashArray: [6, 4], rx: 4, ry: 4 });
        const txt = new fabric.Textbox('RSVP / REPLY CARD\nName: ___________________________\n[ ] Joyfully Accepts   [ ] Regretfully Declines\nGuests: ____   Reply by: ______________', { left: pw * 0.18, top: ph * 0.67, width: pw * 0.64, fontFamily: fs.body, fontSize: Math.max(11, Math.round(pw * 0.018)), fill: sc.ink, lineHeight: 1.5, kind: 'text' });
        c.add(box, txt);
      } else if (kind === 'coupon') {
        const box = new fabric.Rect({ left: pw * 0.12, top: ph * 0.7, width: pw * 0.76, height: ph * 0.18, fill: '#ffffff', stroke: sc.accent, strokeWidth: 2.5, strokeDashArray: [8, 5] });
        const txt = new fabric.Textbox(`SPECIAL OFFER · 20% OFF\nPresent this coupon at ${biz.org}\n${biz.address} · ${biz.phone}`, { left: pw * 0.15, top: ph * 0.73, width: pw * 0.7, fontFamily: fs.head, fontSize: Math.max(12, Math.round(pw * 0.022)), fontWeight: 'bold', fill: sc.accent, textAlign: 'center', lineHeight: 1.35, kind: 'text' });
        c.add(box, txt);
      } else if (kind === 'biz') {
        insertBusinessBlock();
        return;
      }
      c.requestRenderAll(); window.PC.changed();
      notify(`Inserted ${kind} Page Part.`);
      closePop();
    };

    const g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';
    [['masthead', 'Masthead Banner'], ['sidebar', 'Accent Sidebar'], ['rsvp', 'RSVP / Reply Form'], ['coupon', 'Cut-Out Coupon'], ['biz', 'Business Info Block']].forEach(([k, lbl]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.cssText = 'height:30px;justify-content:center;border:1px solid var(--line)';
      b.textContent = lbl; b.onclick = () => addPart(k); g.appendChild(b);
    });
    p.append(g);
  }

  /* --- 3. QuarkXPress 2022: ShapeMaker (Waves, Polygons, Spirals, Spirograph) --- */
  function openShapeMaker() {
    const p = makePop('ShapeMaker (QuarkXPress · Native Vector)', 320);
    if (!p) return;
    const c = window.PC && window.PC.canvas;
    if (!c) { p.append(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Open a publication to insert ShapeMaker vectors.' })); return; }
    const sc = getScheme();
    let mode = 'wave', count = 6, amp = 28, inner = 12;

    const seg = document.createElement('div'); seg.className = 'row-g'; seg.style.gridTemplateColumns = 'repeat(4,1fr)';
    const mkBtns = () => {
      seg.innerHTML = '';
      [['wave', 'Waves'], ['poly', 'Polygon'], ['spiral', 'Spiral'], ['spiro', 'Spirograph']].forEach(([m, lbl]) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn' + (mode === m ? ' pri' : ''); b.style.justifyContent = 'center';
        b.textContent = lbl; b.onclick = () => { mode = m; mkBtns(); }; seg.appendChild(b);
      });
    };
    mkBtns();

    const mkS = (lbl, min, max, val, fn) => {
      const r = document.createElement('div'); r.className = 'srow';
      const s = document.createElement('span'); s.textContent = lbl; s.style.minWidth = '74px';
      const i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.value = val;
      const out = document.createElement('code'); out.textContent = val;
      i.oninput = () => { out.textContent = i.value; fn(Number(i.value)); };
      r.append(s, i, out); return r;
    };

    const go = document.createElement('button'); go.type = 'button'; go.className = 'pc-pro-btn pri'; go.style.justifyContent = 'center';
    go.textContent = 'Insert Native Vector Shape';
    go.onclick = () => {
      const z = window.PC.zoom || 1, pw = c.width / z, ph = c.height / z;
      let pathStr = '';
      if (mode === 'wave') {
        const w = 260, pts = [];
        for (let i = 0; i <= 80; i++) {
          const x = (i / 80) * w, y = Math.sin((i / 80) * count * Math.PI * 2) * amp;
          pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
        }
        pathStr = pts.join(' ');
      } else if (mode === 'poly') {
        const sides = Math.max(3, count), R = 90, pts = [];
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2 - Math.PI / 2;
          pts.push(`${i === 0 ? 'M' : 'L'} ${(Math.cos(a) * R).toFixed(1)} ${(Math.sin(a) * R).toFixed(1)}`);
        }
        pathStr = pts.join(' ') + ' Z';
      } else if (mode === 'spiral') {
        const turns = Math.max(2, Math.min(10, count)), pts = [];
        for (let i = 0; i <= turns * 36; i++) {
          const t = (i / 36) * Math.PI * 2, rad = (i / (turns * 36)) * 95;
          pts.push(`${i === 0 ? 'M' : 'L'} ${(Math.cos(t) * rad).toFixed(1)} ${(Math.sin(t) * rad).toFixed(1)}`);
        }
        pathStr = pts.join(' ');
      } else {
        const R = 70, r = Math.max(6, inner), d = Math.max(8, amp);
        pathStr = window.CraftStationeryStudio ? window.CraftStationeryStudio.spiroPath(0, 0, R, r, d, 220) : 'M -50 0 L 50 0';
      }
      const shape = new fabric.Path(pathStr, {
        left: pw / 2, top: ph / 2, originX: 'center', originY: 'center',
        fill: mode === 'poly' ? sc.soft : '', stroke: sc.accent, strokeWidth: 3, wrap: true,
      });
      c.add(shape); c.setActiveObject(shape); c.requestRenderAll(); window.PC.changed();
      notify(`Inserted ShapeMaker ${mode} vector.`);
      closePop();
    };

    p.append(seg, mkS('Waves / Sides', 3, 18, count, (v) => { count = v; }), mkS('Amplitude / d', 6, 60, amp, (v) => { amp = v; }), mkS('Inner Gear r', 4, 32, inner, (v) => { inner = v; }), go);
  }

  /* --- 4. QuarkXPress Super Step & Repeat (Offset + Rotation + Scale Progression) --- */
  function openSuperStepRepeat() {
    const p = makePop('Super Step & Repeat (QuarkXPress)', 310);
    if (!p) return;
    const c = window.PC && window.PC.canvas, o = c && c.getActiveObject();
    if (!o) { p.append(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Select an object first to create a Super Step & Repeat array.' })); return; }
    const mkIn = (lbl, val) => {
      const r = document.createElement('div'); r.className = 'srow';
      const s = document.createElement('span'); s.textContent = lbl; s.style.minWidth = '92px';
      const i = document.createElement('input'); i.type = 'text'; i.className = 'input'; i.value = val;
      r.append(s, i); return { r, i };
    };
    const cnt = mkIn('Copies', '5');
    const dx = mkIn('H Offset', '0.4in');
    const dy = mkIn('V Offset', '0.2in');
    const rot = mkIn('Rotate Step (°)', '15');
    const scl = mkIn('Scale Step (%)', '95');
    const go = document.createElement('button'); go.type = 'button'; go.className = 'pc-pro-btn pri'; go.style.justifyContent = 'center';
    go.textContent = 'Run Super Step & Repeat';
    go.onclick = () => {
      const evalIn = (v) => (window.PressCraftDTP && window.PressCraftDTP.evalUnitInches ? window.PressCraftDTP.evalUnitInches(v, 'in') : parseFloat(v)) || 0;
      const n = Math.max(1, Math.min(36, parseInt(cnt.i.value, 10) || 1));
      const xOff = evalIn(dx.i.value) * 150, yOff = evalIn(dy.i.value) * 150;
      const rStep = parseFloat(rot.i.value) || 0, sFactor = (parseFloat(scl.i.value) || 100) / 100;
      for (let i = 1; i <= n; i++) {
        o.clone((cl) => {
          const sf = Math.pow(sFactor, i);
          cl.set({ left: (o.left || 0) + xOff * i, top: (o.top || 0) + yOff * i, angle: ((o.angle || 0) + rStep * i) % 360, scaleX: (o.scaleX || 1) * sf, scaleY: (o.scaleY || 1) * sf });
          c.add(cl); c.requestRenderAll();
        });
      }
      if (window.PC.changed) window.PC.changed();
      notify(`Created ${n} Super Step & Repeat copies.`);
      closePop();
    };
    p.append(cnt.r, dx.r, dy.r, rot.r, scl.r, go);
  }

  /* --- 5. QuarkXPress Format Painter (Copy & Paste Attributes) --- */
  function copyFormat() {
    const c = window.PC && window.PC.canvas, o = c && c.getActiveObject();
    if (!o) return notify('Select an object first to copy its style attributes.');
    copiedFormat = { fontFamily: o.fontFamily, fontSize: o.fontSize, fontWeight: o.fontWeight, fontStyle: o.fontStyle, fill: o.fill, stroke: o.stroke, strokeWidth: o.strokeWidth, charSpacing: o.charSpacing, lineHeight: o.lineHeight, opacity: o.opacity, shadow: o.shadow, wrap: o.wrap, wrapMode: o.wrapMode, wrapMargin: o.wrapMargin };
    notify('Format copied — select another object and click Paste Format.');
  }
  function pasteFormat() {
    const c = window.PC && window.PC.canvas, o = c && c.getActiveObject();
    if (!copiedFormat) return notify('Copy a format first.');
    if (!o) return notify('Select a target object to paste the format onto.');
    Object.entries(copiedFormat).forEach(([k, v]) => { if (v !== undefined) o.set(k, v); });
    if (typeof o.initDimensions === 'function') o.initDimensions();
    o.setCoords(); c.requestRenderAll(); window.PC.changed();
    notify('Applied copied format attributes.');
  }

  /* --- 6. QuarkXPress Find & Change + Live Word/Character Count --- */
  function openFindChange() {
    const p = makePop('Find & Change + Word Count (QuarkXPress)', 320);
    if (!p) return;
    const c = window.PC && window.PC.canvas;
    if (!c) return;

    const stats = document.createElement('div'); stats.className = 'note';
    const calcStats = () => {
      let words = 0, chars = 0, frames = 0;
      c.getObjects().forEach((o) => { if (typeof o.text === 'string') { frames++; chars += o.text.length; words += o.text.trim().split(/\s+/).filter(Boolean).length; } });
      Object.values((window.PC.doc && window.PC.doc.stories) || {}).forEach((st) => {
        const t = String(st.text || ''); chars += t.length; words += t.trim().split(/\s+/).filter(Boolean).length;
      });
      stats.innerHTML = `<strong>Document Count:</strong> ${words.toLocaleString()} words · ${chars.toLocaleString()} chars · ${frames} text frames`;
    };
    calcStats();

    const fInp = document.createElement('input'); fInp.className = 'input'; fInp.placeholder = 'Find text...';
    const rInp = document.createElement('input'); rInp.className = 'input'; rInp.placeholder = 'Replace with...';
    const go = document.createElement('button'); go.type = 'button'; go.className = 'pc-pro-btn pri'; go.style.justifyContent = 'center';
    go.textContent = 'Replace All Across Page & Stories';
    go.onclick = () => {
      const find = fInp.value; if (!find) return;
      const rep = rInp.value, rx = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      let hits = 0;
      c.getObjects().forEach((o) => {
        if (typeof o.text === 'string' && rx.test(o.text)) {
          hits += (o.text.match(rx) || []).length;
          o.set('text', o.text.replace(rx, rep));
          if (typeof o.initDimensions === 'function') o.initDimensions();
        }
      });
      Object.values((window.PC.doc && window.PC.doc.stories) || {}).forEach((st) => {
        if (st.text && rx.test(st.text)) { hits += (st.text.match(rx) || []).length; st.text = st.text.replace(rx, rep); }
      });
      if (window.PC.flow) window.PC.flow(c, window.PC.cur);
      c.requestRenderAll(); window.PC.changed(); calcStats();
      notify(hits ? `Replaced ${hits} occurrence(s).` : 'No matches found.');
    };
    p.append(stats, fInp, rInp, go);
    fInp.focus();
  }

  /* --- 7. QuarkXPress Clickable Ruler Guides (Click Top/Left Ruler to drop cyan guide) --- */
  function wireRulerGuides() {
    const desk = document.getElementById('desk');
    const topR = document.querySelector('.pc-ruler-top');
    const leftR = document.querySelector('.pc-ruler-left');
    if (!desk || !topR || !leftR || topR.dataset.guidesWired) return;
    topR.dataset.guidesWired = '1';
    topR.style.pointerEvents = 'auto'; topR.style.cursor = 'col-resize'; topR.title = 'Click ruler to drop a vertical guide (double-click guide to remove)';
    leftR.style.pointerEvents = 'auto'; leftR.style.cursor = 'row-resize'; leftR.title = 'Click ruler to drop a horizontal guide (double-click guide to remove)';

    topR.addEventListener('click', (e) => {
      const dr = desk.getBoundingClientRect();
      const x = Math.round(e.clientX - dr.left);
      const ln = document.createElement('div');
      ln.className = 'pc-guide pc-user-guide';
      ln.title = 'Double-click to remove guide';
      ln.style.cssText = `position:absolute;top:44px;bottom:0;left:${x}px;width:1px;background:#06b6d4;z-index:25;cursor:col-resize;box-shadow:0 0 0 1px rgba(6,182,212,0.18)`;
      ln.ondblclick = () => ln.remove();
      desk.appendChild(ln);
    });
    leftR.addEventListener('click', (e) => {
      const dr = desk.getBoundingClientRect();
      const y = Math.round(e.clientY - dr.top);
      const ln = document.createElement('div');
      ln.className = 'pc-guide pc-user-guide';
      ln.title = 'Double-click to remove guide';
      ln.style.cssText = `position:absolute;left:56px;right:0;top:${y}px;height:1px;background:#06b6d4;z-index:25;cursor:row-resize;box-shadow:0 0 0 1px rgba(6,182,212,0.18)`;
      ln.ondblclick = () => ln.remove();
      desk.appendChild(ln);
    });
  }
  function clearGuides() {
    const list = document.querySelectorAll('.pc-guide, .pc-user-guide');
    list.forEach((g) => g.remove());
    notify(list.length ? `Cleared ${list.length} ruler guide(s).` : 'No ruler guides to clear.');
  }

  /* --- 8. QuarkXPress Box-Tagging & Style Capture --- */
  function openBoxTags() {
    const p = makePop('Smart Content Box-Tag & Style Capture', 300);
    if (!p) return;
    const c = window.PC && window.PC.canvas, o = c && c.getActiveObject();
    if (!o) { p.append(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Select any frame to tag its content role (Headline, Body, Caption, Folio) or capture its style.' })); return; }
    const g = document.createElement('div'); g.className = 'row-g';
    ['Headline', 'Deck', 'Body', 'Caption', 'Sidebar', 'Folio'].forEach((tag) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn' + (o.boxTag === tag ? ' pri' : ''); b.style.justifyContent = 'center';
      b.textContent = tag;
      b.onclick = () => { o.boxTag = tag; window.PC.changed(); notify(`Tagged frame as "${tag}".`); closePop(); };
      g.appendChild(b);
    });
    const bCap = document.createElement('button'); bCap.type = 'button'; bCap.className = 'pc-pro-btn'; bCap.style.justifyContent = 'center';
    bCap.textContent = 'Capture Style as Preset';
    bCap.onclick = () => { capturedStyles[o.boxTag || 'Custom'] = { fill: o.fill, fontFamily: o.fontFamily, fontSize: o.fontSize, charSpacing: o.charSpacing }; notify(`Captured style for "${o.boxTag || 'Custom'}".`); };
    p.append(g, bCap);
  }

  let tries = 0;
  const iv = setInterval(() => { wireRulerGuides(); if (++tries > 30) clearInterval(iv); }, 250);

  window.PressCraftPublisher = {
    SCHEMES, FONT_SCHEMES, getProfile, getScheme, getFontScheme,
    setScheme(id) { activeSchemeId = id; saveSchemeState(); },
    setFontScheme(id) { activeFontSchemeId = id; saveSchemeState(); },
    openBusinessInfo, insertBusinessBlock, openPageParts,
    openShapeMaker, openSuperStepRepeat, copyFormat, pasteFormat,
    openFindChange, clearGuides, openBoxTags,
  };
})();
