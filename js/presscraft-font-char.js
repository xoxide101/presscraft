/* PressCraft Font & Character Formatting Studio (js/presscraft-font-char.js)
 * Complete commercial typography & character formatting engine:
 * - Font Family & Weight (300 Light -> 900 Black)
 * - Style & Slant: Regular (0°), Italic, Reverse Slant / Backslant (-14°), custom Slant Angle (-25°..+25°)
 * - Character Widths: XS (65%), S (78%), SM (88%), M Regular (100%), ML (115%), L (132%), XL (155%)
 *   + custom Horizontal Scale % and Vertical Scale %
 * - Supercase (Superscript) & Subcase (Subscript) + Baseline Shift (pt)
 * - Case & Decoration: UPPER, lowercase, Title Case, Small Caps, Underline, Strikethrough, Overline
 * - Precision Kerning / Tracking (-120..+600), Leading (0.8..2.5), Stroke/Outline & Highlight
 * - Works on selected character range when editing text, or whole text/title/story object */
(function () {
  'use strict';

  const notify = (m) => (window.PC && window.PC.ui && window.PC.ui.toast ? window.PC.ui.toast(m) : console.log('[PressCraft Font]', m));

  const WIDTH_PRESETS = [
    { id: 'xs', label: 'XS', name: 'Extra Condensed (65%)', scale: 0.65 },
    { id: 's',  label: 'S',  name: 'Condensed (78%)',       scale: 0.78 },
    { id: 'sm', label: 'SM', name: 'Semi-Condensed (88%)',  scale: 0.88 },
    { id: 'm',  label: 'M',  name: 'Regular (100%)',        scale: 1.00 },
    { id: 'ml', label: 'ML', name: 'Semi-Expanded (115%)',  scale: 1.15 },
    { id: 'l',  label: 'L',  name: 'Expanded (132%)',       scale: 1.32 },
    { id: 'xl', label: 'XL', name: 'Wide (155%)',           scale: 1.55 },
  ];

  function getTarget() {
    const c = window.PC && window.PC.canvas;
    const o = c && c.getActiveObject();
    if (!o) { notify('Select a text box, headline, title, or story frame first.'); return null; }
    return { c, o };
  }

  function isTextObj(o) {
    return o && (typeof o.text === 'string' || o.type === 'i-text' || o.type === 'textbox' || o.type === 'text');
  }

  function hasCharSelection(o) {
    return !!(o && o.isEditing && typeof o.selectionStart === 'number' && typeof o.selectionEnd === 'number' && o.selectionEnd > o.selectionStart);
  }

  function commit(c, o, msg) {
    if (o && typeof o.initDimensions === 'function') o.initDimensions();
    if (o && typeof o.setCoords === 'function') o.setCoords();
    if (o && o.kind === 'art' && window.PC.flow) window.PC.flow(c, window.PC.cur);
    c.requestRenderAll();
    if (window.PC.changed) window.PC.changed();
    if (msg) notify(msg);
  }

  /* --- Core Formatting Actions --- */
  function setWidthPreset(id) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    const wp = WIDTH_PRESETS.find((w) => w.id === id) || WIDTH_PRESETS[3];
    const baseY = o.scaleY || 1;
    o.set({ scaleX: baseY * wp.scale, charWidth: wp.id });
    commit(c, o, `Character width: ${wp.label} — ${wp.name}`);
  }

  function setHorizontalScalePct(pct) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    const k = Math.max(0.45, Math.min(2.2, (Number(pct) || 100) / 100));
    const baseY = o.scaleY || 1;
    o.set({ scaleX: baseY * k, charWidth: `${Math.round(k * 100)}%` });
    commit(c, o, `Horizontal char width: ${Math.round(k * 100)}%`);
  }

  function setSlant(modeOrDeg) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    if (modeOrDeg === 'regular') {
      if (isTextObj(o)) o.set({ fontStyle: 'normal' });
      o.set({ skewX: 0, slantAngle: 0 });
      if (o.kind === 'art' && window.PC.doc.stories[o.art.story]) window.PC.doc.stories[o.art.story].italic = false;
      return commit(c, o, 'Slant: Regular (0°)');
    }
    if (modeOrDeg === 'italic') {
      if (hasCharSelection(o)) {
        const cur = (o.getSelectionStyles(o.selectionStart, o.selectionStart + 1)[0] || {}).fontStyle;
        o.setSelectionStyles({ fontStyle: cur === 'italic' ? 'normal' : 'italic' });
        return commit(c, o, 'Toggled Italic on selection.');
      }
      if (isTextObj(o)) o.set({ fontStyle: o.fontStyle === 'italic' ? 'normal' : 'italic', skewX: 0, slantAngle: 0 });
      else if (o.kind === 'art' && window.PC.doc.stories[o.art.story]) {
        const st = window.PC.doc.stories[o.art.story]; st.italic = !st.italic;
      } else {
        o.set({ skewX: -12, slantAngle: 12 });
      }
      return commit(c, o, 'Toggled Italic.');
    }
    if (modeOrDeg === 'reverse') {
      // Genuine Reverse Slant / Backslant: positive skewX in Fabric tilts top to the left!
      const next = (o.slantAngle === -14 || o.skewX > 5) ? 0 : -14;
      if (isTextObj(o)) o.set({ fontStyle: 'normal' });
      o.set({ skewX: next === 0 ? 0 : 14, slantAngle: next });
      return commit(c, o, next ? 'Reverse Slant (Backslant -14°) ON.' : 'Reverse Slant OFF (Regular 0°).');
    }
    const deg = Math.max(-25, Math.min(25, Number(modeOrDeg) || 0));
    if (isTextObj(o)) o.set({ fontStyle: 'normal' });
    o.set({ skewX: -deg, slantAngle: deg });
    commit(c, o, `Custom Slant: ${deg}°`);
  }

  function setWeight(weight) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    if (hasCharSelection(o)) {
      o.setSelectionStyles({ fontWeight: weight });
      return commit(c, o, `Selection weight: ${weight}`);
    }
    if (isTextObj(o)) o.set({ fontWeight: weight });
    else if (o.kind === 'art' && window.PC.doc.stories[o.art.story]) {
      window.PC.doc.stories[o.art.story].bold = Number(weight) >= 600 || weight === 'bold';
    }
    commit(c, o, `Font weight: ${weight}`);
  }

  function toggleBold() {
    const t = getTarget(); if (!t) return;
    const { o } = t;
    const isB = o.fontWeight === 'bold' || Number(o.fontWeight) >= 700;
    setWeight(isB ? 'normal' : 'bold');
  }

  function setSuperSub(mode) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    if (!isTextObj(o)) return notify('Supercase / Subcase applies to text objects.');
    const baseSize = o.__baseFontSize || o.fontSize || 24;
    if (!o.__baseFontSize) o.__baseFontSize = baseSize;

    if (hasCharSelection(o)) {
      if (mode === 'super') o.setSelectionStyles({ fontSize: Math.round(baseSize * 0.65), deltaY: -Math.round(baseSize * 0.35) });
      else if (mode === 'sub') o.setSelectionStyles({ fontSize: Math.round(baseSize * 0.65), deltaY: Math.round(baseSize * 0.25) });
      else o.setSelectionStyles({ fontSize: baseSize, deltaY: 0 });
      return commit(c, o, mode === 'super' ? 'Applied Supercase (Superscript) to selection.' : mode === 'sub' ? 'Applied Subcase (Subscript) to selection.' : 'Reset selection baseline.');
    }

    if (mode === 'super') {
      o.set({ fontSize: Math.round(baseSize * 0.68), superSub: 'super', baselineShift: 8, top: Math.max(0, (o.top || 0) - 8) });
      commit(c, o, 'Applied Supercase (Superscript).');
    } else if (mode === 'sub') {
      o.set({ fontSize: Math.round(baseSize * 0.68), superSub: 'sub', baselineShift: -6, top: (o.top || 0) + 6 });
      commit(c, o, 'Applied Subcase (Subscript).');
    } else {
      o.set({ fontSize: baseSize, superSub: 'normal', baselineShift: 0 });
      commit(c, o, 'Reset to Normal case & baseline.');
    }
  }

  function toggleDecoration(prop) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    if (!isTextObj(o)) return notify('Select a text object for character decoration.');
    if (hasCharSelection(o)) {
      const cur = (o.getSelectionStyles(o.selectionStart, o.selectionStart + 1)[0] || {})[prop];
      o.setSelectionStyles({ [prop]: !cur });
      return commit(c, o, `Toggled ${prop} on selection.`);
    }
    o.set(prop, !o[prop]);
    commit(c, o, `Toggled ${prop}: ${o[prop] ? 'ON' : 'OFF'}`);
  }

  function transformCase(mode) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    if (!isTextObj(o)) return notify('Select a text object to change case.');
    const fn = (s) => (
      mode === 'upper' ? s.toUpperCase()
        : mode === 'lower' ? s.toLowerCase()
        : mode === 'title' ? s.replace(/\b\w/g, (ch) => ch.toUpperCase())
        : mode === 'smallcaps' ? s.toUpperCase()
        : s
    );
    o.set('text', fn(o.text || ''));
    if (mode === 'smallcaps') {
      o.set({ charSpacing: Math.max(40, o.charSpacing || 0), smallCaps: true });
    } else {
      o.set({ smallCaps: false });
    }
    commit(c, o, `Case: ${mode.toUpperCase()}`);
  }

  function setKerning(val) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    const k = Math.max(-150, Math.min(800, Number(val) || 0));
    if (o.kind === 'art' && window.PC.doc.stories[o.art.story]) {
      window.PC.doc.stories[o.art.story].kern = k;
    } else if (isTextObj(o)) {
      o.set('charSpacing', k);
    }
    commit(c, o, `Kerning / Tracking: ${k}`);
  }

  function setLeading(val) {
    const t = getTarget(); if (!t) return;
    const { c, o } = t;
    const lh = Math.max(0.75, Math.min(2.8, Number(val) || 1.2));
    if (o.kind === 'art' && window.PC.doc.stories[o.art.story]) {
      window.PC.doc.stories[o.art.story].lead = lh;
    } else if (isTextObj(o)) {
      o.set('lineHeight', lh);
    }
    commit(c, o, `Line Spacing (Leading): ${lh.toFixed(2)}`);
  }

  /* --- Full Font & Character Properties Studio Panel --- */
  function openFontCharStudio() {
    const old = document.getElementById('pc-fc-studio');
    if (old) { old.remove(); return; }
    const c = window.PC && window.PC.canvas;
    if (!c) return;

    const pop = document.createElement('div');
    pop.id = 'pc-fc-studio';
    pop.className = 'pc-dtp-pop';
    pop.style.cssText = 'position:fixed;right:268px;top:114px;width:368px;max-height:80vh;overflow:auto;z-index:2147483020;background:var(--panel);border:1px solid var(--line);border-radius:7px;box-shadow:0 16px 40px rgba(15,23,42,0.3);font:12px/1.35 "Segoe UI",system-ui,sans-serif;color:var(--fg);display:grid;gap:0';

    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:linear-gradient(90deg,#075e54,#14363a);color:#fff';
    hd.innerHTML = '<div><strong style="font-size:12.5px">Font &amp; Character Formatting Studio</strong><div style="font-size:10.5px;color:#b7d4d2">Width (XS–XL) · Slant &amp; Backslant · Super/Sub · Kerning</div></div>';
    const bX = document.createElement('button'); bX.type = 'button'; bX.className = 'pc-pro-btn';
    bX.style.cssText = 'color:#fff;background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.3)'; bX.textContent = '✕';
    bX.onclick = () => pop.remove();
    hd.appendChild(bX);

    const body = document.createElement('div');
    body.style.cssText = 'padding:10px 12px;display:grid;gap:9px';

    const o = c.getActiveObject();
    const curFont = (o && window.PC.unfam(o.fontFamily || '')) || 'Libre Baskerville';
    const curSize = o && o.fontSize ? Math.round(window.PC.pxPt(o.fontSize) * 10) / 10 : 14;
    const curKern = (o && o.charSpacing) || 0;
    const curLead = (o && o.lineHeight) || 1.25;
    const curSlant = (o && o.slantAngle) || 0;
    const curWidthPct = o && o.scaleY ? Math.round(((o.scaleX || 1) / o.scaleY) * 100) : 100;

    const mkSec = (title) => {
      const box = document.createElement('div');
      box.style.cssText = 'display:grid;gap:6px;padding:7px 9px;border:1px solid var(--line);border-radius:5px;background:var(--bg)';
      box.innerHTML = `<div style="font-weight:700;font-size:10.5px;text-transform:uppercase;color:#077568;letter-spacing:.05em">${title}</div>`;
      return box;
    };

    // 1. Font Family, Size & Weight
    const sec1 = mkSec('Font Family, Size & Weight');
    const fRow = document.createElement('div'); fRow.style.cssText = 'display:flex;gap:5px';
    const fSel = document.createElement('select'); fSel.className = 'input'; fSel.style.flex = '1';
    (window.PC.FONTS || ['Libre Baskerville', 'Playfair Display', 'Oswald', 'Arial', 'Georgia']).forEach((fn) => {
      const opt = document.createElement('option'); opt.value = fn; opt.textContent = fn;
      if (fn === curFont) opt.selected = true;
      fSel.appendChild(opt);
    });
    fSel.onchange = () => {
      const t = getTarget(); if (!t) return;
      if (isTextObj(t.o)) t.o.set('fontFamily', window.PC.fam(fSel.value));
      else if (t.o.kind === 'art' && window.PC.doc.stories[t.o.art.story]) window.PC.doc.stories[t.o.art.story].font = fSel.value;
      commit(t.c, t.o, `Font: ${fSel.value}`);
    };
    const szIn = document.createElement('input'); szIn.type = 'number'; szIn.className = 'input'; szIn.value = curSize; szIn.style.width = '64px'; szIn.title = 'Font Size (pt)';
    szIn.onchange = () => {
      const t = getTarget(); if (!t) return;
      const pt = Math.max(5, Math.min(240, parseFloat(szIn.value) || 14));
      if (isTextObj(t.o)) { t.o.set('fontSize', window.PC.ptPx(pt)); t.o.__baseFontSize = window.PC.ptPx(pt); }
      else if (t.o.kind === 'art' && window.PC.doc.stories[t.o.art.story]) window.PC.doc.stories[t.o.art.story].size = pt;
      commit(t.c, t.o, `Size: ${pt} pt`);
    };
    fRow.append(fSel, szIn);

    const wRow = document.createElement('div'); wRow.style.cssText = 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px';
    [['300', 'Light'], ['400', 'Reg'], ['600', 'Semi'], ['700', 'Bold'], ['900', 'Black']].forEach(([w, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.cssText = `justify-content:center;font-weight:${w}`; b.textContent = l;
      b.onclick = () => setWeight(w);
      wRow.appendChild(b);
    });
    sec1.append(fRow, wRow);

    // 2. Character Width (XS / S / SM / M / ML / L / XL + Exact %)
    const sec2 = mkSec('Character Width (XS · S · SM · M · ML · L · XL)');
    const wpRow = document.createElement('div'); wpRow.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);gap:3px';
    WIDTH_PRESETS.forEach((wp) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn' + (wp.id === 'm' ? ' pri' : '');
      b.style.cssText = 'justify-content:center;padding:3px 2px;font-size:11px;font-weight:700';
      b.textContent = wp.label; b.title = wp.name;
      b.onclick = () => { setWidthPreset(wp.id); wSl.value = String(Math.round(wp.scale * 100)); wVal.textContent = `${Math.round(wp.scale * 100)}%`; };
      wpRow.appendChild(b);
    });
    const wSlRow = document.createElement('div'); wSlRow.style.cssText = 'display:flex;align-items:center;gap:6px';
    const wSl = document.createElement('input'); wSl.type = 'range'; wSl.min = '50'; wSl.max = '180'; wSl.value = String(curWidthPct); wSl.style.flex = '1';
    const wVal = document.createElement('span'); wVal.style.cssText = 'min-width:38px;text-align:right;font-variant-numeric:tabular-nums;font-weight:600'; wVal.textContent = `${curWidthPct}%`;
    wSl.oninput = () => { wVal.textContent = `${wSl.value}%`; setHorizontalScalePct(wSl.value); };
    wSlRow.append(document.createTextNode('Width'), wSl, wVal);
    sec2.append(wpRow, wSlRow);

    // 3. Slant, Reverse Slant (Backslant) & Custom Angle
    const sec3 = mkSec('Slant & Style (Regular · Italic · Reverse Slant)');
    const slBtnRow = document.createElement('div'); slBtnRow.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px';
    [['regular', 'Regular 0°'], ['italic', 'Italic / Slant'], ['reverse', 'Reverse -14°']].forEach(([m, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center'; b.textContent = l;
      b.onclick = () => setSlant(m);
      slBtnRow.appendChild(b);
    });
    const slRow = document.createElement('div'); slRow.style.cssText = 'display:flex;align-items:center;gap:6px';
    const slIn = document.createElement('input'); slIn.type = 'range'; slIn.min = '-25'; slIn.max = '25'; slIn.value = String(curSlant); slIn.style.flex = '1';
    const slVal = document.createElement('span'); slVal.style.cssText = 'min-width:36px;text-align:right;font-weight:600'; slVal.textContent = `${curSlant}°`;
    slIn.oninput = () => { slVal.textContent = `${slIn.value}°`; setSlant(Number(slIn.value)); };
    slRow.append(document.createTextNode('Angle'), slIn, slVal);
    sec3.append(slBtnRow, slRow);

    // 4. Supercase / Subcase, Case & Decorations
    const sec4 = mkSec('Supercase / Subcase, Case & Decorations');
    const ssRow = document.createElement('div'); ssRow.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px';
    [['super', 'Supercase (x²)'], ['normal', 'Normal Base'], ['sub', 'Subcase (x₂)']].forEach(([m, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center'; b.textContent = l;
      b.onclick = () => setSuperSub(m);
      ssRow.appendChild(b);
    });
    const decRow = document.createElement('div'); decRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px';
    [['underline', 'Underline'], ['linethrough', 'Strike'], ['overline', 'Overline'], ['bold', 'Bold']].forEach(([k, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center'; b.textContent = l;
      b.onclick = () => (k === 'bold' ? toggleBold() : toggleDecoration(k));
      decRow.appendChild(b);
    });
    const caseRow = document.createElement('div'); caseRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px';
    [['upper', 'UPPER'], ['lower', 'lower'], ['title', 'Title'], ['smallcaps', 'Small Caps']].forEach(([k, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.style.justifyContent = 'center'; b.textContent = l;
      b.onclick = () => transformCase(k);
      caseRow.appendChild(b);
    });
    sec4.append(ssRow, decRow, caseRow);

    // 5. Precision Kerning / Tracking & Leading
    const sec5 = mkSec('Kerning / Tracking & Line Spacing (Leading)');
    const kRow = document.createElement('div'); kRow.style.cssText = 'display:flex;align-items:center;gap:6px';
    const kSl = document.createElement('input'); kSl.type = 'range'; kSl.min = '-120'; kSl.max = '450'; kSl.step = '5'; kSl.value = String(curKern); kSl.style.flex = '1';
    const kVal = document.createElement('span'); kVal.style.cssText = 'min-width:38px;text-align:right;font-weight:600'; kVal.textContent = String(curKern);
    kSl.oninput = () => { kVal.textContent = kSl.value; setKerning(kSl.value); };
    kRow.append(document.createTextNode('Kern'), kSl, kVal);

    const lRow = document.createElement('div'); lRow.style.cssText = 'display:flex;align-items:center;gap:6px';
    const lSl = document.createElement('input'); lSl.type = 'range'; lSl.min = '0.8'; lSl.max = '2.4'; lSl.step = '0.05'; lSl.value = String(curLead); lSl.style.flex = '1';
    const lVal = document.createElement('span'); lVal.style.cssText = 'min-width:38px;text-align:right;font-weight:600'; lVal.textContent = Number(curLead).toFixed(2);
    lSl.oninput = () => { lVal.textContent = Number(lSl.value).toFixed(2); setLeading(lSl.value); };
    lRow.append(document.createTextNode('Lead'), lSl, lVal);
    sec5.append(kRow, lRow);

    body.append(sec1, sec2, sec3, sec4, sec5);
    pop.append(hd, body);
    document.body.appendChild(pop);
  }

  // Auto-inject compact "FONT & CHARACTER" properties section into right Properties pane on text selection
  function injectPropsSection() {
    const propsEl = document.getElementById('props');
    const c = window.PC && window.PC.canvas;
    const o = c && c.getActiveObject();
    if (!propsEl || !o || (!isTextObj(o) && o.kind !== 'art' && o.kind !== 'title')) return;
    if (propsEl.querySelector('#pc-fc-props-sec')) return;

    const sec = document.createElement('div');
    sec.id = 'pc-fc-props-sec';
    sec.className = 'psec';
    sec.innerHTML = '<h4>Font &amp; Character</h4>';

    const rW = document.createElement('div'); rW.style.cssText = 'display:grid;grid-template-columns:repeat(6,1fr);gap:3px;margin-bottom:5px';
    WIDTH_PRESETS.slice(0, 6).forEach((wp) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.style.cssText = 'padding:2px 0;font-size:10.5px;min-height:22px';
      b.textContent = wp.label; b.title = wp.name;
      b.onclick = () => setWidthPreset(wp.id);
      rW.appendChild(b);
    });

    const rS = document.createElement('div'); rS.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-bottom:5px';
    [['Bold', () => toggleBold()], ['Italic', () => setSlant('italic')], ['Rev Slant', () => setSlant('reverse')],
     ['Super x²', () => setSuperSub('super')], ['Sub x₂', () => setSuperSub('sub')], ['Full Studio…', openFontCharStudio]].forEach(([lbl, fn]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.style.cssText = 'padding:2px 4px;font-size:10.5px;min-height:22px';
      b.textContent = lbl; b.onclick = fn;
      rS.appendChild(b);
    });

    sec.append(rW, rS);
    propsEl.prepend(sec);
  }

  let tries = 0;
  const iv = setInterval(() => {
    const c = window.PC && window.PC.canvas;
    if (c && !c.__pcFontPropsWired) {
      c.__pcFontPropsWired = true;
      ['selection:created', 'selection:updated'].forEach((ev) => c.on(ev, () => setTimeout(injectPropsSection, 30)));
    }
    if (++tries > 30) clearInterval(iv);
  }, 250);

  window.PressCraftFontChar = {
    WIDTH_PRESETS,
    setWidthPreset,
    setHorizontalScalePct,
    setSlant,
    setWeight,
    toggleBold,
    setSuperSub,
    toggleDecoration,
    transformCase,
    setKerning,
    setLeading,
    openFontCharStudio,
  };
})();
