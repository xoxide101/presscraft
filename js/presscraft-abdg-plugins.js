/* presscraft-abdg-plugins.js — PressCraft bridge for ABDFGCraft Suite Plugins:
 *   1. CraftFontPicker (208K+ NAS Font Vault & 18 AI-Built Fonts -> live Fabric Textbox font)
 *   2. CraftDesignKit  (Borders & Corners, Table & Sheet Backgrounds, Clipart & Brush Accents)
 *   3. CraftFX Inbox   (1-click drop of artwork sent from CraftFX's "📤 PressCraft" button)
 * 100% offline-capable. */
(function () {
  'use strict';
  if (window.PressCraftABDGPlugins) return;

  function pcToast(msg) {
    if (typeof window.toast === 'function') window.toast(msg);
    else if (window.PC && typeof window.PC.toast === 'function') window.PC.toast(msg);
    else {
      const st = document.getElementById('status');
      if (st) st.textContent = msg;
    }
  }

  function getCanvas() {
    return (window.PC && window.PC.canvas) ? window.PC.canvas : null;
  }

  function scaleSvgForDpi(svgText, dpi) {
    const targetDpi = Number(dpi) || 300;
    const mult = Math.max(1.5, Math.min(12, targetDpi / 96));
    const mW = /\bwidth="([\d.]+)(?:px)?"/i.exec(svgText);
    const mH = /\bheight="([\d.]+)(?:px)?"/i.exec(svgText);
    if (!mW || !mH) return svgText;
    const w0 = parseFloat(mW[1]) || 320;
    const h0 = parseFloat(mH[1]) || 180;
    // Preserve viewBox so the vector scales crisply to 300/600 DPI print pixels
    let out = svgText;
    if (!/\bviewBox=/i.test(out)) {
      out = out.replace(/<svg\b/i, `<svg viewBox="0 0 ${w0} ${h0}"`);
    }
    const wHi = Math.round(w0 * mult);
    const hHi = Math.round(h0 * mult);
    out = out.replace(/\bwidth="[\d.]+(?:px)?"/i, `width="${wHi}"`);
    out = out.replace(/\bheight="[\d.]+(?:px)?"/i, `height="${hHi}"`);
    return out;
  }

  function insertSvgOnPage(svgText, opts) {
    const cv = getCanvas();
    if (!cv || !window.fabric) {
      pcToast('Open or create a PressCraft project first to place artwork on the page.');
      return false;
    }
    const o = opts || {};
    const dpi = Number(o.dpi) || 300;
    const mode = o.mode || (o.sendToBack ? 'back' : 'free');
    const prevActive = cv.getActiveObject ? cv.getActiveObject() : null;
    const hiResSvg = scaleSvgForDpi(svgText, dpi);
    const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hiResSvg);

    window.fabric.Image.fromURL(dataUrl, function (img) {
      if (!img) { pcToast('Could not render SVG onto PressCraft page.'); return; }
      const cw = cv.getWidth() || 600;
      const ch = cv.getHeight() || 800;
      const iw = img.width || o.width || 960;
      const ih = img.height || o.height || 540;

      let targetW = o.fullPage ? cw * 0.94 : cw * (o.widthFrac || 0.38);
      let targetH = o.fullPage ? ch * 0.94 : ch * (o.heightFrac || 0.32);
      let left = Math.round((cw - targetW) / 2);
      let top = Math.round((ch - targetH) / 2);

      const metaObj = o.craftMeta ? Object.assign({}, o.craftMeta) : null;
      const smartId = (metaObj && metaObj.smartId) || ('so_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
      if (metaObj) metaObj.smartId = smartId;

      // If clipping INSIDE the currently selected shape, fit & center inside its bounds!
      if (mode === 'inside' && prevActive) {
        const b = prevActive.getBoundingRect(true, true);
        targetW = Math.max(40, b.width * 0.92);
        targetH = Math.max(40, b.height * 0.92);
        const scIn = Math.min(targetW / iw, targetH / ih);
        left = Math.round(b.left + (b.width - iw * scIn) / 2);
        top = Math.round(b.top + (b.height - ih * scIn) / 2);
        img.set({
          left: left,
          top: top,
          scaleX: scIn,
          scaleY: scIn,
          kind: 'image',
          name: (o.title || 'CraftFX') + ' (Clipped)',
          wrap: false,
          craftMeta: metaObj
        });
        prevActive.clone(function (clipObj) {
          clipObj.set({ absolutePositioned: true });
          img.set({ clipPath: clipObj });
          cv.add(img);
          cv.setActiveObject(img);
          cv.requestRenderAll();
          if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
          pcToast('Placed "' + (o.title || 'Artwork') + '" (' + dpi + ' DPI) clipped INSIDE selected shape! Double-click anytime to re-edit.');
        });
        return;
      }

      const scale = Math.min(targetW / iw, targetH / ih);
      left = Math.round((cw - iw * scale) / 2);
      top = Math.round((ch - ih * scale) / 2);
      img.set({
        left: left,
        top: top,
        scaleX: scale,
        scaleY: scale,
        kind: 'image',
        name: o.title || 'ABDFG Artwork',
        wrap: mode === 'exclude',
        craftMeta: metaObj
      });
      cv.add(img);
      if (mode === 'back' && typeof cv.sendToBack === 'function') {
        cv.sendToBack(img);
      } else if (mode === 'behind' && prevActive && typeof cv.getObjects === 'function') {
        const idx = cv.getObjects().indexOf(prevActive);
        if (idx >= 0 && typeof img.moveTo === 'function') img.moveTo(idx);
        cv.setActiveObject(img);
      } else {
        cv.setActiveObject(img);
      }
      cv.requestRenderAll();
      if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
      pcToast('Placed "' + (o.title || 'Artwork') + '" as movable layer (' + dpi + ' DPI' + (mode === 'exclude' ? ' · Wrap Exclude' : '') + ') — double-click anytime to re-edit!');
    }, { crossOrigin: 'anonymous' });
    return true;
  }

  function openVaultFontPicker() {
    if (!window.CraftFontPicker) { pcToast('CraftFontPicker plugin not loaded.'); return; }
    const cv = getCanvas();
    const act = cv && cv.getActiveObject ? cv.getActiveObject() : null;
    const isText = act && (act.type === 'textbox' || act.type === 'i-text' || act.type === 'text');
    window.CraftFontPicker.open({
      sample: isText && act.text ? String(act.text).slice(0, 32) : 'PressCraft Headline 0123',
      onPick: async function (font) {
        if (!font) return;
        const fam = window.CraftFontPicker.injectFontFace(font);
        try {
          if (document.fonts && document.fonts.load) await document.fonts.load('32px "' + fam + '"');
        } catch (e) { /* best-effort */ }
        if (!cv || !window.fabric) { pcToast('Selected font "' + font.name + '". Open a page to apply it.'); return; }
        if (isText) {
          act.set('fontFamily', fam);
          if (typeof act.initDimensions === 'function') act.initDimensions();
          cv.requestRenderAll();
          if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
          pcToast('Applied Font Vault typeface "' + font.name + '" to selected text!');
        } else {
          const cw = cv.getWidth() || 600;
          const ch = cv.getHeight() || 800;
          const tb = new window.fabric.Textbox(font.name, {
            left: Math.round(cw * 0.14),
            top: Math.round(ch * 0.22),
            width: Math.round(cw * 0.72),
            fontFamily: fam,
            fontSize: 42,
            fill: '#1e293b',
            textAlign: 'center',
            name: 'Vault Text: ' + font.name
          });
          cv.add(tb);
          cv.setActiveObject(tb);
          cv.requestRenderAll();
          if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
          pcToast('Inserted headline in "' + font.name + '"!');
        }
      }
    });
  }

  function replaceSmartObjectInPlace(targetObj, newSvg, newMeta, dpi) {
    const cv = getCanvas();
    if (!cv || !window.fabric || !targetObj || !newSvg) return false;
    const hiResSvg = scaleSvgForDpi(newSvg, dpi || 300);
    const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hiResSvg);
    const prevLeft = targetObj.left, prevTop = targetObj.top, prevAngle = targetObj.angle || 0;
    const prevW = targetObj.getScaledWidth ? targetObj.getScaledWidth() : ((targetObj.width || 200) * (targetObj.scaleX || 1));
    const prevH = targetObj.getScaledHeight ? targetObj.getScaledHeight() : ((targetObj.height || 100) * (targetObj.scaleY || 1));
    const prevIdx = cv.getObjects ? cv.getObjects().indexOf(targetObj) : -1;
    const prevClip = targetObj.clipPath || null;
    const prevWrap = !!targetObj.wrap;

    window.fabric.Image.fromURL(dataUrl, function (img) {
      if (!img) return;
      const sc = Math.min(prevW / (img.width || prevW), prevH / (img.height || prevH));
      img.set({
        left: prevLeft,
        top: prevTop,
        angle: prevAngle,
        scaleX: sc,
        scaleY: sc,
        kind: 'image',
        name: (newMeta && newMeta.title) || targetObj.name || 'ABDFG Artwork',
        wrap: prevWrap,
        clipPath: prevClip,
        craftMeta: Object.assign({}, targetObj.craftMeta || {}, newMeta || {})
      });
      cv.remove(targetObj);
      cv.add(img);
      if (prevIdx >= 0 && typeof img.moveTo === 'function') img.moveTo(prevIdx);
      cv.setActiveObject(img);
      cv.requestRenderAll();
      if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
      pcToast('Updated "' + img.name + '" in place!');
    }, { crossOrigin: 'anonymous' });
    return true;
  }

  function reopenSmartObject(obj) {
    if (!obj || !obj.craftMeta) return false;
    const m = obj.craftMeta;
    if (m.app === 'designkit' && window.CraftDesignKit) {
      pcToast('Re-opening "' + (m.title || m.id || 'Design Kit') + '" in Craft Design Kit…');
      window.CraftDesignKit.open({
        tab: m.tab || m.kind || 'border',
        primary: m.primary || '#1e3a8a',
        accent: m.accent || '#f59e0b',
        strokeW: m.strokeW || 3,
        onInsert: function (item) {
          if (!item || !item.svg) return;
          const nextMeta = Object.assign({
            app: 'designkit', tab: item.kind, kind: item.kind, id: item.id, title: item.title, smartId: m.smartId
          }, item.craftMeta || {});
          replaceSmartObjectInPlace(obj, item.svg, nextMeta, 300);
        }
      });
      return true;
    }
    if (m.app === 'craftstudio' && window.CraftStationeryStudio) {
      pcToast('Re-opening Craft Studio Templates…');
      if (window.PressCraftStudio && typeof window.PressCraftStudio.open === 'function') {
        window.PressCraftStudio.open(m.format || 'invitation');
      } else {
        window.CraftStationeryStudio.open({ format: m.format || 'invitation' });
      }
      return true;
    }
    if (m.app === 'craftfx' || m.app === 'wordfx') {
      const qs = new URLSearchParams();
      if (m.text) qs.set('text', m.text);
      if (m.font) qs.set('font', m.font);
      if (m.seed) qs.set('seed', String(m.seed));
      if (m.smartId) qs.set('edit_id', m.smartId);
      const url = '/craft/abdgcraft/abdcraft/wordfx.html?' + qs.toString();
      window.open(url, '_blank');
      pcToast('Re-opened "' + (m.title || m.text || 'CraftFX') + '" in CraftFX — click "💾 Update in PressCraft" there to update this layer in place!', 8000);
      return true;
    }
    if (m.app === 'fontcraft' && m.vaultId) {
      window.open('/craft/fontcraft/?font=' + encodeURIComponent(m.name || 'Font') + '&vault_id=' + m.vaultId, '_blank');
      pcToast('Re-opened "' + (m.name || 'Font') + '" in FontCraft!', 6000);
      return true;
    }
    return false;
  }

  function openPhotoPlateStudio(targetImg) {
    const cv = getCanvas();
    const PC = window.PC;
    if (!cv || !targetImg) return;
    const old = document.getElementById('pc-photo-plate-dlg');
    if (old) old.remove();

    const eng = window.PressCraftTemplateEngine8K;
    const scenes = (eng && eng.EDITORIAL_SCENES) || [];
    const pal = (window.CraftPalette10 && window.CraftPalette10.PRESETS && window.CraftPalette10.PRESETS[0])
      ? window.CraftPalette10.PRESETS[0].colors
      : { primary: '#1e3a5f', secondary: '#0f766e', highlight: '#d97706', heading: '#0f172a', surface: '#f8fafc', paper: '#ffffff' };

    const dlg = document.createElement('div');
    dlg.id = 'pc-photo-plate-dlg';
    dlg.style.cssText = 'position:fixed;inset:0;z-index:99996;background:rgba(15,23,42,.5);display:flex;align-items:center;justify-content:center;font:12.5px/1.4 system-ui,-apple-system,Segoe UI,sans-serif';
    dlg.innerHTML = `
      <div style="width:min(540px,95vw);background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 24px 60px rgba(15,23,42,.35);overflow:hidden;display:flex;flex-direction:column">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#0f172a;color:#f8fafc">
          <b style="font-size:13px">Photo Plate Studio · Swap Art or Upload Your Photo</b>
          <button type="button" class="pp-x" style="border:1px solid rgba(255,255,255,.22);border-radius:6px;background:rgba(255,255,255,.08);color:#f8fafc;padding:3px 9px;cursor:pointer;font-weight:600">✕</button>
        </div>
        <div style="padding:12px 14px;display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px">
            <label style="display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:6px;background:#077568;color:#fff;font-weight:700;cursor:pointer;font-size:12px">
              <input type="file" class="pp-file" accept="image/*,.svg" hidden>Upload Your Photo (PNG / JPG / SVG)
            </label>
            <div style="display:inline-flex;align-items:center;gap:4px;font-size:11.5px;color:#0f172a">
              <b>Text Wrap:</b>
              <button type="button" class="pp-wrap" data-w="square" style="padding:3px 8px;border:1px solid #cbd5e1;border-radius:5px;background:${targetImg.wrap && targetImg.wrapShape !== 'round' ? '#077568;color:#fff' : '#fff;color:#334155'};font-size:11px;font-weight:600;cursor:pointer">Square</button>
              <button type="button" class="pp-wrap" data-w="round" style="padding:3px 8px;border:1px solid #cbd5e1;border-radius:5px;background:${targetImg.wrap && targetImg.wrapShape === 'round' ? '#077568;color:#fff' : '#fff;color:#334155'};font-size:11px;font-weight:600;cursor:pointer">Circle</button>
              <button type="button" class="pp-wrap" data-w="off" style="padding:3px 8px;border:1px solid #cbd5e1;border-radius:5px;background:${!targetImg.wrap ? '#077568;color:#fff' : '#fff;color:#334155'};font-size:11px;font-weight:600;cursor:pointer">Off</button>
            </div>
          </div>
          <div style="font-size:11.5px;font-weight:700;color:#334155">Or swap with a 300 DPI Editorial Art Plate (preserves exact frame size &amp; text wrap):</div>
          <div class="pp-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-height:310px;overflow:auto"></div>
        </div>
      </div>
    `;
    document.body.appendChild(dlg);
    dlg.querySelector('.pp-x').onclick = () => dlg.remove();
    dlg.onclick = (e) => { if (e.target === dlg) dlg.remove(); };

    const swapToUrl = (dataUrl, newName) => {
      const dispW = (targetImg.width || 300) * Math.abs(targetImg.scaleX || 1);
      const dispH = (targetImg.height || 200) * Math.abs(targetImg.scaleY || 1);
      targetImg.setSrc(dataUrl, () => {
        targetImg.set({
          scaleX: dispW / Math.max(1, targetImg.width || dispW),
          scaleY: dispH / Math.max(1, targetImg.height || dispH),
          name: newName || targetImg.name,
        });
        targetImg.setCoords();
        cv.requestRenderAll();
        if (PC && typeof PC.flow === 'function') PC.flow(cv, PC.cur || 0);
        if (PC && typeof PC.saveLive === 'function') PC.saveLive();
        pcToast(`Updated "${newName || 'Photo Plate'}" in place!`);
        dlg.remove();
      });
    };

    dlg.querySelector('.pp-file').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => swapToUrl(String(r.result), f.name.replace(/\.[^.]+$/, ''));
      r.readAsDataURL(f);
    };

    dlg.querySelectorAll('.pp-wrap').forEach((b) => b.addEventListener('click', () => {
      const mode = b.dataset.w;
      if (mode === 'off') targetImg.set({ wrap: false });
      else targetImg.set({ wrap: true, wrapShape: mode, wrapMode: 'both' });
      targetImg.setCoords();
      cv.requestRenderAll();
      if (PC && typeof PC.flow === 'function') PC.flow(cv, PC.cur || 0);
      if (PC && typeof PC.saveLive === 'function') PC.saveLive();
      pcToast(`Updated image text wrap: ${mode.toUpperCase()}`);
      dlg.remove();
    }));

    const grid = dlg.querySelector('.pp-grid');
    scenes.forEach((sc) => {
      const svg = eng.buildEditorialPlateSvg(sc.id, 300, 180, pal);
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      const card = document.createElement('button');
      card.type = 'button';
      card.style.cssText = 'border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;padding:5px;cursor:pointer;display:flex;flex-direction:column;gap:4px;align-items:center;transition:border-color .12s';
      card.onmouseenter = () => { card.style.borderColor = '#077568'; };
      card.onmouseleave = () => { card.style.borderColor = '#cbd5e1'; };
      card.innerHTML = `<img src="${url}" alt="${sc.name}" style="width:100%;height:74px;object-fit:contain;border-radius:4px;background:#fff"><span style="font-size:11px;font-weight:700;color:#0f172a">${sc.name}</span>`;
      card.onclick = () => {
        const hiSvg = eng.buildEditorialPlateSvg(sc.id, 900, 540, pal);
        swapToUrl('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hiSvg), `Editorial Photo (${sc.name})`);
      };
      grid.appendChild(card);
    });
  }

  let boundCanvas = null;
  function bindCanvasDoubleClick() {
    const cv = getCanvas();
    if (!cv || cv === boundCanvas) return;
    boundCanvas = cv;
    cv.on('mouse:dblclick', function (opt) {
      const target = (opt && opt.target) || (cv.getActiveObject && cv.getActiveObject());
      if (!target) return;
      if (target.craftMeta) {
        // For editable textboxes, require Alt+dblclick to jump to external studio so normal dblclick edits text inline
        const isTextObj = target.type === 'textbox' || target.type === 'i-text';
        if (isTextObj && !(opt && opt.e && opt.e.altKey)) return;
        reopenSmartObject(target);
        return;
      }
      if (target.type === 'image' && !target.isPunchLegalGuide && !target.isLegalMarginObj) {
        openPhotoPlateStudio(target);
      }
    });
  }

  function applyPalette10ToActivePage(pal) {
    const cv = getCanvas();
    if (!cv || !pal || !pal.colors) return;
    const c = pal.colors;
    const PC = window.PC;
    const fam = (f) => (PC && PC.fam ? PC.fam(f) : f);
    // 1. Main Page Background
    cv.backgroundColor = c.paper;
    if (PC && PC.doc && PC.doc.panels && PC.doc.panels[PC.cur]) {
      PC.doc.panels[PC.cur].bg = c.paper;
    }
    // 2. Re-theme every editable layer semantically across all 10 roles + Primary/Secondary fonts
    const objs = cv.getObjects ? cv.getObjects() : [];
    objs.forEach((o) => {
      if (!o) return;
      const isText = o.type === 'textbox' || o.type === 'i-text' || o.kind === 'text';
      if (isText) {
        const fs = Number(o.fontSize) || 14;
        const nm = String(o.name || '').toLowerCase();
        if (nm.includes('kicker')) {
          o.set({ fill: c.primary, fontFamily: fam(pal.secondaryFont || 'Oswald') });
        } else if (nm.includes('footer') || nm.includes('caption') || fs <= 11) {
          o.set({ fill: c.muted, fontFamily: fam(pal.secondaryFont || 'Segoe UI') });
        } else if (nm.includes('headline') || nm.includes('title') || fs >= 24) {
          o.set({ fill: c.heading, fontFamily: fam(pal.primaryFont || 'Playfair Display') });
        } else if (nm.includes('subtitle')) {
          o.set({ fill: c.secondary, fontFamily: fam(pal.secondaryFont || 'Georgia') });
        } else {
          o.set({ fill: c.body, fontFamily: fam(pal.secondaryFont || 'Georgia') });
        }
      } else if (o.kind === 'shape') {
        if (o.stroke && (!o.fill || o.fill === 'transparent')) {
          o.set({ stroke: c.border });
        } else if (o.fill && o.fill !== 'transparent') {
          const isBgRect = o.width * (o.scaleX || 1) > cv.getWidth() * 0.9 && o.height * (o.scaleY || 1) > cv.getHeight() * 0.9;
          o.set({ fill: isBgRect ? c.paper : c.surface, stroke: o.stroke ? c.border : o.stroke });
        }
      }
    });
    cv.requestRenderAll();
    if (PC && typeof PC.saveLive === 'function') PC.saveLive();
    pcToast(`Applied 10-Color Palette "${pal.name}" (${pal.primaryFont} + ${pal.secondaryFont})!`);
  }

  function openPalette10Studio() {
    if (!window.CraftPalette10) { pcToast('CraftPalette10 plugin not loaded.'); return; }
    const cv = getCanvas();
    const snapJson = (cv && typeof cv.toJSON === 'function') ? cv.toJSON(['kind', 'name', 'wrap', 'craftMeta', 'sectionType', 'sourceApp', 'tb', 'cal']) : null;
    const snapBg = cv ? cv.backgroundColor : '#ffffff';
    window.CraftPalette10.open({
      onPreview: (pal) => applyPalette10ToActivePage(pal),
      onApply: (pal) => applyPalette10ToActivePage(pal),
      onCancel: () => {
        if (cv && snapJson) {
          cv.loadFromJSON(snapJson, () => {
            cv.backgroundColor = snapBg;
            cv.requestRenderAll();
          });
        }
      }
    });
  }

  function openDesignKit(defaultTab) {
    if (!window.CraftDesignKit) { pcToast('CraftDesignKit plugin not loaded.'); return; }
    window.CraftDesignKit.open({
      tab: defaultTab || 'border',
      showPlacement: true,
      onInsert: function (item, placeCfg) {
        if (!item || !item.svg) return;
        const p = placeCfg || {};
        const isBg = item.kind === 'background';
        const isBorder = item.kind === 'border';
        const sizeFrac = p.sizePct ? Math.max(0.15, Math.min(0.95, p.sizePct / 100)) : (isBorder ? 0.92 : 0.38);
        const mode = p.mode || (isBg ? 'back' : 'free');
        insertSvgOnPage(item.svg, {
          title: item.title,
          width: item.width,
          height: item.height,
          fullPage: (mode === 'back' || sizeFrac >= 0.88),
          sendToBack: mode === 'back',
          mode: mode,
          dpi: p.dpi || 300,
          widthFrac: sizeFrac,
          heightFrac: sizeFrac,
          craftMeta: item.craftMeta || { app: 'designkit', tab: item.kind, kind: item.kind, id: item.id, title: item.title }
        });
      }
    });
  }

  function readCraftFxInbox() {
    try {
      const list = JSON.parse(localStorage.getItem('craft-presscraft-inbox') || '[]');
      return Array.isArray(list) ? list.filter((x) => x && x.svg) : [];
    } catch (e) { return []; }
  }

  function openCraftFxInbox() {
    if (window.CraftBus && typeof window.CraftBus.openHub === 'function') {
      // Seed CraftBus with any legacy craft-presscraft-inbox items so nothing is missed
      const legacy = readCraftFxInbox();
      if (legacy.length && !window.CraftBus.list('wordfx').length) {
        legacy.slice(0, 8).reverse().forEach((it) => {
          window.CraftBus.send('wordfx', Object.assign({ title: it.text || 'CraftFX', from: 'CraftFX' }, it));
        });
      }
      window.CraftBus.openHub({
        filter: 'all',
        showPlacement: true,
        sizePct: 38,
        dpi: 300,
        mode: 'free',
        onUse: async function (it, place) {
          if (!it) return;
          const p = place || { sizePct: 38, dpi: 300, mode: 'free' };
          if (it.svg) {
            const isBg = it.kind === 'background';
            const isBorder = it.kind === 'border';
            const wFrac = isBg || isBorder ? 0.92 : Math.max(0.15, Math.min(0.95, (p.sizePct || 38) / 100));
            insertSvgOnPage(it.svg, {
              title: it.title || 'Craft Asset',
              width: it.width, height: it.height,
              fullPage: (isBg || isBorder) && p.mode === 'free',
              sendToBack: isBg && p.mode === 'free',
              mode: (isBg && p.mode === 'free') ? 'back' : (p.mode || 'free'),
              dpi: p.dpi || 300,
              widthFrac: wFrac,
              heightFrac: Math.min(0.92, wFrac * 0.85),
              craftMeta: it.kind === 'wordfx'
                ? { app: 'craftfx', kind: 'wordfx', title: it.title || it.text, text: it.text || it.title, font: it.font || '', seed: it.seed || '' }
                : { app: 'designkit', kind: it.kind || 'clipart', id: it.id || '', title: it.title || 'Design Kit' }
            });
          } else if (it.kind === 'font' && window.CraftFontPicker) {
            const fam = window.CraftFontPicker.injectFontFace(it);
            try { if (document.fonts && document.fonts.load) await document.fonts.load('32px "' + fam + '"'); } catch (e) {}
            const cv = getCanvas();
            if (cv && window.fabric) {
              const tb = new window.fabric.Textbox(it.title || 'Craft Font', {
                left: 80, top: 140, width: Math.round((cv.getWidth() || 600) * 0.72),
                fontFamily: fam, fontSize: 42, fill: '#1e293b', textAlign: 'center', name: 'CraftBus Font: ' + it.title
              });
              cv.add(tb); cv.setActiveObject(tb); cv.requestRenderAll();
              if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
              pcToast('Inserted headline in "' + it.title + '" from Craft Suite Hub!');
            }
          }
        }
      });
      return;
    }
    const list = readCraftFxInbox();
    if (!list.length) {
      pcToast('CraftFX Inbox is empty — click "📤 PressCraft" in CraftFX to send artwork here!');
      return;
    }
    const ov = document.createElement('div');
    ov.style.cssText = 'position:fixed;inset:0;z-index:99988;background:rgba(15,23,42,.52);display:flex;align-items:center;justify-content:center;padding:16px;font:13px/1.4 system-ui,sans-serif;color:#0f172a';
    ov.innerHTML = `
      <div style="width:min(680px,95vw);max-height:80vh;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 20px 50px rgba(15,23,42,.3);display:flex;flex-direction:column;overflow:hidden">
        <div style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0">
          <b style="color:#1e3a8a;margin-right:auto">📥 CraftFX Inbox (${list.length}) — Click to Place on PressCraft Page</b>
          <button type="button" data-act="open-fx" style="font:11.5px system-ui;padding:3px 8px;border:1px solid #cbd5e1;border-radius:5px;background:#fff;cursor:pointer">✨ Open CraftFX</button>
          <button type="button" data-act="close" style="font:11.5px system-ui;padding:3px 8px;border:1px solid #cbd5e1;border-radius:5px;background:#fff;cursor:pointer">✕ Close</button>
        </div>
        <div class="pc-fx-list" style="flex:1;overflow:auto;padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px"></div>
      </div>
    `;
    const grid = ov.querySelector('.pc-fx-list');
    list.forEach((item) => {
      const card = document.createElement('div');
      card.style.cssText = 'border:1px solid #e2e8f0;border-radius:8px;padding:8px;cursor:pointer;display:flex;flex-direction:column;gap:6px;background:#fff';
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(item.svg);
      card.innerHTML = `
        <div style="height:84px;display:flex;align-items:center;justify-content:center;border-radius:6px;background:repeating-conic-gradient(#f8fafc 0% 25%,#ffffff 0% 50%) 50%/12px 12px;overflow:hidden">
          <img src="${url}" alt="" style="max-width:96%;max-height:90%;display:block">
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px">
          <b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${(item.text || 'CraftFX').replace(/</g, '&lt;')}</b>
          <span style="color:#64748b;font-size:11px">${item.width || 686}×${item.height || 175}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        insertSvgOnPage(item.svg, { title: 'CraftFX: ' + (item.text || 'Art'), width: item.width, height: item.height, widthFrac: 0.72, heightFrac: 0.36 });
        ov.remove();
      });
      grid.appendChild(card);
    });
    ov.addEventListener('click', (e) => {
      if (e.target === ov || e.target.closest('[data-act="close"]')) ov.remove();
      else if (e.target.closest('[data-act="open-fx"]')) window.open('/craft/abdgcraft/abdcraft/wordfx.html', '_blank');
    });
    document.body.appendChild(ov);
  }

  // ── WordPerfect-Style Legal Double-Line, Line Numbering & Hole-Punch Safe Zone Engine ──
  const _plState = {
    punch: 'none',          // 'none' | 'us3-left' | 'legal2-top' | 'iso4-left'
    bleed: 'none',          // 'none' | '0.125' | '0.25'
    fold: 'none',           // 'none' | 'half-v' | 'half-h' | 'trifold' | 'gate' | 'quarter'
    spineMm: 0,             // > 0 draws centered book spine fold lines
    legalDoubleLine: false, // 1-click toggleable
    legalLineNums: false,   // 1-click toggleable
    lineCount: 28,          // 24 | 26 | 28 | 32
    everyFifth: false,      // 5, 10, 15, 20, 25 style
    leftRuleIn: 1.0,        // 1.0 | 1.25 | 1.5 inches
    rightRuleStyle: 'single', // 'single' | 'double' | 'none'
    legalPrintable: true,   // Legal lines & numbers print by default (WordPerfect standard); punch/bindery guides stay non-printing
  };

  function syncToggleButtons() {
    const bDbl = document.getElementById('pc-tog-dbl');
    const bNum = document.getElementById('pc-tog-nums');
    if (bDbl) {
      bDbl.style.background = _plState.legalDoubleLine ? '#1e3a8a' : '#fff';
      bDbl.style.color = _plState.legalDoubleLine ? '#fff' : '#1e293b';
      bDbl.style.borderColor = _plState.legalDoubleLine ? '#1e3a8a' : '#cbd5e1';
      bDbl.setAttribute('aria-pressed', String(!!_plState.legalDoubleLine));
    }
    if (bNum) {
      const sp = bNum.querySelector('span');
      const lbl = _plState.everyFifth ? '5–25 Lines' : `1–${_plState.lineCount} Lines`;
      if (sp) sp.textContent = lbl; else bNum.textContent = lbl;
      bNum.setAttribute('aria-pressed', String(!!_plState.legalLineNums));
    }
  }

  function clearPageGuides(cv, filterFn) {
    if (!cv || typeof cv.getObjects !== 'function') return;
    cv.getObjects().slice().forEach((o) => {
      if (!o) return;
      if (filterFn ? filterFn(o) : (o.isPunchLegalGuide || o.isLegalMarginObj || o.isLegalLineNumObj)) {
        cv.remove(o);
      }
    });
  }

  function applyPunchLegalGuides(opts) {
    const cv = getCanvas();
    const PC = window.PC;
    if (!cv || !PC || !window.fabric) {
      pcToast('Open or create a PressCraft page first to toggle Double Line, Line Numbers, or Punch Guides.');
      return;
    }
    Object.assign(_plState, opts || {});
    PC._plState = _plState;
    if (PC.doc) PC.doc.legalGuides = Object.assign({}, _plState);
    if (window.PressCraftDTP && typeof window.PressCraftDTP.schedulePreflight === 'function') {
      window.PressCraftDTP.schedulePreflight();
    }
    clearPageGuides(cv);
    const px = PC.px || ((mm) => mm * (300 / 25.4));
    const ptPx = PC.ptPx || ((pt) => pt * (300 / 72));
    const p = (PC.doc && PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };

    const punchProps = {
      selectable: false,
      evented: false,
      excludeFromExport: true, // Hole-punch clearance guides NEVER print onto court filings
      isPunchLegalGuide: true,
      wrap: false,
    };
    const legalProps = {
      selectable: false,
      evented: false,
      excludeFromExport: !_plState.legalPrintable,
      isPunchLegalGuide: true,
      wrap: false,
    };

    const addPunch = (obj) => { obj.set(punchProps); cv.add(obj); return obj; };
    const addLegal = (obj, extraTag) => { obj.set(Object.assign({}, legalProps, extraTag || {})); cv.add(obj); return obj; };

    // 1. Hole-Punch Placement & Safe-Zone Clearance Guides (always non-printing visual guide)
    if (_plState.punch === 'us3-left') {
      const holeX = 12.7;
      const ys = [p.h / 2 - 108, p.h / 2, p.h / 2 + 108];
      addPunch(new fabric.Line([px(21.6), px(4), px(21.6), px(p.h - 4)], {
        stroke: '#dc2626', strokeWidth: Math.max(1.5, px(0.35)), strokeDashArray: [px(2.5), px(2)], opacity: 0.72,
      }));
      addPunch(new fabric.Textbox('3-HOLE BINDER SAFE ZONE (0.85")', {
        left: px(22.5), top: px(6), width: px(68), fontFamily: 'Segoe UI', fontSize: ptPx(6.5),
        fontWeight: 'bold', fill: '#dc2626', opacity: 0.78,
      }));
      ys.forEach((ym) => {
        if (ym < 8 || ym > p.h - 8) return;
        addPunch(new fabric.Circle({
          left: px(holeX - 6.5), top: px(ym - 6.5), radius: px(6.5),
          fill: 'rgba(220,38,38,0.06)', stroke: '#dc2626', strokeWidth: Math.max(1, px(0.25)), strokeDashArray: [px(1.5), px(1.5)],
        }));
        addPunch(new fabric.Circle({
          left: px(holeX - 4), top: px(ym - 4), radius: px(4),
          fill: 'rgba(220,38,38,0.16)', stroke: '#b91c1c', strokeWidth: Math.max(1.2, px(0.3)),
        }));
      });
    } else if (_plState.punch === 'legal2-top') {
      const holeY = 12.7;
      const xs = [p.w / 2 - 35, p.w / 2 + 35];
      addPunch(new fabric.Line([px(4), px(22.8), px(p.w - 4), px(22.8)], {
        stroke: '#dc2626', strokeWidth: Math.max(1.5, px(0.35)), strokeDashArray: [px(2.5), px(2)], opacity: 0.72,
      }));
      addPunch(new fabric.Textbox('LEGAL 2-HOLE TOP FASTENER SAFE ZONE (0.90")', {
        left: px(p.w / 2 - 48), top: px(18.5), width: px(96), fontFamily: 'Segoe UI', fontSize: ptPx(6.5),
        fontWeight: 'bold', fill: '#dc2626', textAlign: 'center', opacity: 0.78,
      }));
      xs.forEach((xm) => {
        addPunch(new fabric.Circle({
          left: px(xm - 6.5), top: px(holeY - 6.5), radius: px(6.5),
          fill: 'rgba(220,38,38,0.06)', stroke: '#dc2626', strokeWidth: Math.max(1, px(0.25)), strokeDashArray: [px(1.5), px(1.5)],
        }));
        addPunch(new fabric.Circle({
          left: px(xm - 4), top: px(holeY - 4), radius: px(4),
          fill: 'rgba(220,38,38,0.16)', stroke: '#b91c1c', strokeWidth: Math.max(1.2, px(0.3)),
        }));
      });
    } else if (_plState.punch === 'iso4-left') {
      const holeX = 12.0;
      const ys = [p.h / 2 - 120, p.h / 2 - 40, p.h / 2 + 40, p.h / 2 + 120];
      addPunch(new fabric.Line([px(20.5), px(4), px(20.5), px(p.h - 4)], {
        stroke: '#2563eb', strokeWidth: Math.max(1.5, px(0.35)), strokeDashArray: [px(2.5), px(2)], opacity: 0.72,
      }));
      ys.forEach((ym) => {
        if (ym < 6 || ym > p.h - 6) return;
        addPunch(new fabric.Circle({
          left: px(holeX - 3), top: px(ym - 3), radius: px(3),
          fill: 'rgba(37,99,235,0.16)', stroke: '#1d4ed8', strokeWidth: Math.max(1.2, px(0.3)),
        }));
      });
    }

    // 1b. Prepress Bleed & Trim / Corner Crop Marks (non-printing visual guide)
    if (_plState.bleed === '0.125' || _plState.bleed === '0.25') {
      const bMm = _plState.bleed === '0.25' ? 6.35 : 3.175;
      addPunch(new fabric.Rect({
        left: px(bMm), top: px(bMm), width: px(p.w - 2 * bMm), height: px(p.h - 2 * bMm),
        fill: null, stroke: '#0ea5e9', strokeWidth: Math.max(1.2, px(0.3)), strokeDashArray: [px(3), px(2)], opacity: 0.85,
      }));
      const mark = 5;
      [[bMm, bMm, 1, 1], [p.w - bMm, bMm, -1, 1], [bMm, p.h - bMm, 1, -1], [p.w - bMm, p.h - bMm, -1, -1]].forEach(([cx, cy, dx, dy]) => {
        addPunch(new fabric.Line([px(cx), px(cy), px(cx + dx * mark), px(cy)], { stroke: '#0284c7', strokeWidth: Math.max(1.4, px(0.35)) }));
        addPunch(new fabric.Line([px(cx), px(cy), px(cx), px(cy + dy * mark)], { stroke: '#0284c7', strokeWidth: Math.max(1.4, px(0.35)) }));
      });
      addPunch(new fabric.Textbox(`TRIM / BLEED SAFE (${_plState.bleed}")`, {
        left: px(bMm + 6), top: px(bMm + 1), width: px(64), fontFamily: 'Segoe UI', fontSize: ptPx(6.5),
        fontWeight: 'bold', fill: '#0284c7', opacity: 0.85,
      }));
    }

    // 1c. Bindery Fold Crease Guides (non-printing cyan dashed lines)
    const addFoldV = (xMm, lbl) => {
      addPunch(new fabric.Line([px(xMm), px(2), px(xMm), px(p.h - 2)], { stroke: '#0891b2', strokeWidth: Math.max(1.4, px(0.35)), strokeDashArray: [px(3.5), px(2)], opacity: 0.85 }));
      if (lbl) addPunch(new fabric.Textbox(lbl, { left: px(xMm + 1.5), top: px(4), width: px(32), fontFamily: 'Segoe UI', fontSize: ptPx(6.2), fontWeight: 'bold', fill: '#0891b2' }));
    };
    const addFoldH = (yMm, lbl) => {
      addPunch(new fabric.Line([px(2), px(yMm), px(p.w - 2), px(yMm)], { stroke: '#0891b2', strokeWidth: Math.max(1.4, px(0.35)), strokeDashArray: [px(3.5), px(2)], opacity: 0.85 }));
      if (lbl) addPunch(new fabric.Textbox(lbl, { left: px(4), top: px(yMm + 1), width: px(36), fontFamily: 'Segoe UI', fontSize: ptPx(6.2), fontWeight: 'bold', fill: '#0891b2' }));
    };
    if (_plState.fold === 'half-v') addFoldV(p.w / 2, 'FOLD');
    else if (_plState.fold === 'half-h') addFoldH(p.h / 2, 'FOLD');
    else if (_plState.fold === 'trifold') { addFoldV(p.w / 3, 'FOLD 1'); addFoldV((p.w * 2) / 3, 'FOLD 2'); }
    else if (_plState.fold === 'gate') { addFoldV(p.w * 0.25, 'GATE L'); addFoldV(p.w * 0.75, 'GATE R'); }
    else if (_plState.fold === 'quarter') { addFoldV(p.w / 2, 'V-FOLD'); addFoldH(p.h / 2, 'H-FOLD'); }

    // 1d. Book Spine Fold Overlay (centered exact calculated spine width)
    if (_plState.spineMm > 0) {
      const sL = (p.w - _plState.spineMm) / 2, sR = (p.w + _plState.spineMm) / 2;
      addPunch(new fabric.Rect({
        left: px(sL), top: px(2), width: px(_plState.spineMm), height: px(p.h - 4),
        fill: 'rgba(124,58,237,0.08)', stroke: '#7c3aed', strokeWidth: Math.max(1.4, px(0.35)), strokeDashArray: [px(3), px(2)],
      }));
      addPunch(new fabric.Textbox(`SPINE ${_plState.spineMm.toFixed(1)}mm (${(_plState.spineMm / 25.4).toFixed(2)}")`, {
        left: px(sL - 12), top: px(5), width: px(_plState.spineMm + 24), fontFamily: 'Segoe UI', fontSize: ptPx(6.5),
        fontWeight: 'bold', fill: '#6d28d9', textAlign: 'center',
      }));
    }

    // 2. WordPerfect Legal Double-Line Standard Margin Rules
    const lx = (Number(_plState.leftRuleIn) || 1.0) * 25.4;
    if (_plState.legalDoubleLine) {
      const rx = p.w - 12.7;
      addLegal(new fabric.Line([px(lx), px(10), px(lx), px(p.h - 10)], { stroke: '#0f172a', strokeWidth: Math.max(1.3, px(0.38)) }), { isLegalMarginObj: true });
      addLegal(new fabric.Line([px(lx + 1.4), px(10), px(lx + 1.4), px(p.h - 10)], { stroke: '#0f172a', strokeWidth: Math.max(1.3, px(0.38)) }), { isLegalMarginObj: true });
      if (_plState.rightRuleStyle === 'single' || _plState.rightRuleStyle === 'double') {
        addLegal(new fabric.Line([px(rx), px(10), px(rx), px(p.h - 10)], { stroke: '#475569', strokeWidth: Math.max(1, px(0.3)) }), { isLegalMarginObj: true });
        if (_plState.rightRuleStyle === 'double') {
          addLegal(new fabric.Line([px(rx - 1.4), px(10), px(rx - 1.4), px(p.h - 10)], { stroke: '#475569', strokeWidth: Math.max(1, px(0.3)) }), { isLegalMarginObj: true });
        }
      }
    }

    // 3. WordPerfect Court Line Numbering (24 / 26 / 28 / 32 or Every 5th Line)
    if (_plState.legalLineNums) {
      const topY = 25.4;
      const count = Math.max(10, Math.min(40, Number(_plState.lineCount) || 28));
      const stepMm = (p.h - 50.8) / count;
      const numLeft = Math.max(4, lx - 13.5);
      for (let ln = 1; ln <= count; ln++) {
        if (_plState.everyFifth && (ln % 5 !== 0)) continue;
        const y = topY + (ln - 1) * stepMm;
        addLegal(new fabric.Textbox(String(ln), {
          left: px(numLeft), top: px(y), width: px(11),
          fontFamily: 'Times New Roman', fontSize: ptPx(10), fill: '#1e293b', textAlign: 'right',
        }), { isLegalLineNumObj: true });
      }
    }

    cv.requestRenderAll();
    syncToggleButtons();
    const parts = [];
    if (_plState.legalDoubleLine) parts.push(`Double-Line (${_plState.leftRuleIn}")`);
    if (_plState.legalLineNums) parts.push(_plState.everyFifth ? `Line #s (every 5th)` : `1–${_plState.lineCount} Line #s`);
    if (_plState.punch && _plState.punch !== 'none') parts.push(_plState.punch.toUpperCase() + ' punch');
    if (_plState.bleed && _plState.bleed !== 'none') parts.push(`Bleed ${_plState.bleed}"`);
    if (_plState.fold && _plState.fold !== 'none') parts.push(`Fold (${_plState.fold})`);
    if (_plState.spineMm > 0) parts.push(`Spine ${_plState.spineMm.toFixed(1)}mm`);
    pcToast(parts.length ? `Bindery & Legal Guides: ${parts.join(' + ')}` : 'Cleared Legal & Bindery Guides.');
  }

  function toggleLegalDoubleLine() {
    applyPunchLegalGuides({ legalDoubleLine: !_plState.legalDoubleLine });
  }

  function toggleLegalLineNumbers() {
    applyPunchLegalGuides({ legalLineNums: !_plState.legalLineNums });
  }

  function openPunchLegalDialog() {
    const old = document.getElementById('pc-punch-legal-dlg');
    if (old) { old.remove(); return; }
    const dlg = document.createElement('div');
    dlg.id = 'pc-punch-legal-dlg';
    dlg.style.cssText = 'position:fixed;top:92px;left:24px;z-index:99993;width:350px;background:#fff;border:1px solid #cbd5e1;border-radius:10px;box-shadow:0 18px 42px rgba(15,23,42,.26);padding:12px 14px;font:12.5px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a';
    dlg.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #e2e8f0">
        <b style="color:#077568">Legal, Hole-Punch &amp; Bindery Studio</b>
        <button type="button" class="pl-x" style="border:1px solid #cbd5e1;background:#fff;border-radius:5px;padding:1px 7px;cursor:pointer">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:8px">
        <button type="button" class="pl-pre" data-pre="court" style="padding:4px 6px;border:1px solid #99f6e4;border-radius:5px;background:#f0fdfa;color:#0f766e;font-size:11px;font-weight:700;cursor:pointer">Court 28-Line</button>
        <button type="button" class="pl-pre" data-pre="binder3" style="padding:4px 6px;border:1px solid #bfdbfe;border-radius:5px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:700;cursor:pointer">3-Hole Binder</button>
        <button type="button" class="pl-pre" data-pre="trifold" style="padding:4px 6px;border:1px solid #fde68a;border-radius:5px;background:#fffbeb;color:#b45309;font-size:11px;font-weight:700;cursor:pointer">Tri-Fold Press</button>
        <button type="button" class="pl-pre" data-pre="bookwrap" style="padding:4px 6px;border:1px solid #ddd6fe;border-radius:5px;background:#f5f3ff;color:#6d28d9;font-size:11px;font-weight:700;cursor:pointer">Trade Book Wrap</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;gap:6px">
          <label style="flex:1;display:flex;align-items:center;gap:5px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer">
            <input type="checkbox" class="pl-dbl" ${_plState.legalDoubleLine ? 'checked' : ''}> <b>‖ Double Line</b>
          </label>
          <label style="flex:1;display:flex;align-items:center;gap:5px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;cursor:pointer">
            <input type="checkbox" class="pl-nums" ${_plState.legalLineNums ? 'checked' : ''}> <b>1–28 Numbers</b>
          </label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
            <span>Line Count</span>
            <select class="pl-lcnt" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui;color:#0f172a">
              <option value="28" ${_plState.lineCount === 28 ? 'selected' : ''}>28 Lines (Court Std)</option>
              <option value="26" ${_plState.lineCount === 26 ? 'selected' : ''}>26 Lines</option>
              <option value="24" ${_plState.lineCount === 24 ? 'selected' : ''}>24 Lines</option>
              <option value="32" ${_plState.lineCount === 32 ? 'selected' : ''}>32 Lines (Legal 14")</option>
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
            <span>Left Double-Line</span>
            <select class="pl-lpos" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui;color:#0f172a">
              <option value="1.0" ${_plState.leftRuleIn === 1.0 ? 'selected' : ''}>1.00" (Standard)</option>
              <option value="1.25" ${_plState.leftRuleIn === 1.25 ? 'selected' : ''}>1.25" (Binder Wide)</option>
              <option value="1.5" ${_plState.leftRuleIn === 1.5 ? 'selected' : ''}>1.50" (Deep Margin)</option>
            </select>
          </label>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;align-items:center">
          <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
            <span>Right Rule (0.50")</span>
            <select class="pl-rrule" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui;color:#0f172a">
              <option value="single" ${_plState.rightRuleStyle === 'single' ? 'selected' : ''}>Single Rule</option>
              <option value="double" ${_plState.rightRuleStyle === 'double' ? 'selected' : ''}>Double Rule</option>
              <option value="none" ${_plState.rightRuleStyle === 'none' ? 'selected' : ''}>None</option>
            </select>
          </label>
          <label style="display:flex;align-items:center;gap:5px;font-size:11.5px;margin-top:12px;cursor:pointer">
            <input type="checkbox" class="pl-5th" ${_plState.everyFifth ? 'checked' : ''}> <span>Every 5th # only</span>
          </label>
        </div>
        <label style="display:flex;flex-direction:column;gap:3px">
          <span style="font-weight:600;font-size:11.5px;color:#334155">🕳️ Hole-Punch Safe Zone (Non-Printing Guide)</span>
          <select class="pl-punch" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <option value="none" ${_plState.punch === 'none' ? 'selected' : ''}>None (Off)</option>
            <option value="us3-left" ${_plState.punch === 'us3-left' ? 'selected' : ''}>US 3-Hole Left Binder (4.25" · 0.85" safe line)</option>
            <option value="legal2-top" ${_plState.punch === 'legal2-top' ? 'selected' : ''}>Legal 2-Hole Top Acco Fastener (2.75" · 0.90")</option>
            <option value="iso4-left" ${_plState.punch === 'iso4-left' ? 'selected' : ''}>ISO 838 4-Hole Left Binder (80mm spacing)</option>
          </select>
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
          <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
            <span>✂️ Bleed &amp; Crop Marks</span>
            <select class="pl-bleed" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui;color:#0f172a">
              <option value="none" ${_plState.bleed === 'none' ? 'selected' : ''}>None</option>
              <option value="0.125" ${_plState.bleed === '0.125' ? 'selected' : ''}>0.125" (3.2mm Std)</option>
              <option value="0.25" ${_plState.bleed === '0.25' ? 'selected' : ''}>0.25" (6.4mm Wide)</option>
            </select>
          </label>
          <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
            <span>📐 Fold Crease Lines</span>
            <select class="pl-fold" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui;color:#0f172a">
              <option value="none" ${_plState.fold === 'none' ? 'selected' : ''}>None</option>
              <option value="half-v" ${_plState.fold === 'half-v' ? 'selected' : ''}>Half-Fold (Vertical)</option>
              <option value="half-h" ${_plState.fold === 'half-h' ? 'selected' : ''}>Half-Fold (Horizontal)</option>
              <option value="trifold" ${_plState.fold === 'trifold' ? 'selected' : ''}>Tri-Fold (3-Panel)</option>
              <option value="gate" ${_plState.fold === 'gate' ? 'selected' : ''}>Gate-Fold (25%/75%)</option>
              <option value="quarter" ${_plState.fold === 'quarter' ? 'selected' : ''}>Quarter-Fold (4-Panel)</option>
            </select>
          </label>
        </div>
        <div style="padding:7px 8px;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:7px;display:flex;flex-direction:column;gap:5px">
          <b style="font-size:11px;color:#5b21b6">📚 Book Spine Width Calculator</b>
          <div style="display:grid;grid-template-columns:0.7fr 1.3fr;gap:5px">
            <input type="number" class="pl-sp-pgs" value="240" min="20" max="1200" step="2" title="Interior Page Count" style="padding:3px 6px;border:1px solid #c4b5fd;border-radius:5px;font:11.5px system-ui">
            <select class="pl-sp-gsm" style="padding:3px 5px;border:1px solid #c4b5fd;border-radius:5px;font:11.5px system-ui">
              <option value="0.057">White 50lb (75gsm)</option>
              <option value="0.064" selected>Cream 60lb (90gsm)</option>
              <option value="0.088">Matte 80lb (120gsm)</option>
              <option value="0.115">Coated 100lb (150gsm)</option>
            </select>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px">
            <span class="pl-sp-out" style="color:#4c1d95;font-weight:700">Spine: 15.4mm (0.61")</span>
            <button type="button" class="pl-sp-go" style="padding:2px 8px;border:1px solid #7c3aed;border-radius:5px;background:#7c3aed;color:#fff;font-size:10.5px;font-weight:700;cursor:pointer">Overlay Spine</button>
          </div>
        </div>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;color:#475569;font-size:11.5px">
          <input type="checkbox" class="pl-print" ${_plState.legalPrintable ? 'checked' : ''}> <span>Print Double-Line &amp; Line Numbers on PDF/Print export</span>
        </label>
        <div style="display:flex;gap:6px;margin-top:4px">
          <button type="button" class="pl-apply" style="flex:1;background:#1e3a8a;color:#fff;border:0;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer">Apply Now</button>
          <button type="button" class="pl-clear" style="background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;border-radius:6px;padding:6px 10px;font-weight:600;cursor:pointer">All Off</button>
        </div>
      </div>
    `;
    document.body.appendChild(dlg);
    const spPgs = dlg.querySelector('.pl-sp-pgs');
    const spGsm = dlg.querySelector('.pl-sp-gsm');
    const spOut = dlg.querySelector('.pl-sp-out');
    const calcSpineMm = () => Math.max(2, (Number(spPgs.value) || 240) * (Number(spGsm.value) || 0.064));
    const syncSpineLabel = () => {
      const mm = calcSpineMm();
      const curDpi = (window.PC && window.PC.getDocDpi ? window.PC.getDocDpi() : 300) || 300;
      spOut.textContent = `Spine: ${mm.toFixed(1)}mm (${(mm / 25.4).toFixed(2)}" · ${Math.round((mm / 25.4) * curDpi)}px)`;
    };
    syncSpineLabel();
    spPgs.addEventListener('input', syncSpineLabel);
    spGsm.addEventListener('change', syncSpineLabel);

    const readAndApply = (spineOverride) => applyPunchLegalGuides({
      punch: dlg.querySelector('.pl-punch').value,
      bleed: dlg.querySelector('.pl-bleed').value,
      fold: dlg.querySelector('.pl-fold').value,
      spineMm: spineOverride != null ? spineOverride : _plState.spineMm,
      legalDoubleLine: dlg.querySelector('.pl-dbl').checked,
      legalLineNums: dlg.querySelector('.pl-nums').checked,
      lineCount: Number(dlg.querySelector('.pl-lcnt').value) || 28,
      leftRuleIn: Number(dlg.querySelector('.pl-lpos').value) || 1.0,
      rightRuleStyle: dlg.querySelector('.pl-rrule').value,
      everyFifth: dlg.querySelector('.pl-5th').checked,
      legalPrintable: dlg.querySelector('.pl-print').checked,
    });
    dlg.querySelector('.pl-x').addEventListener('click', () => dlg.remove());
    dlg.querySelectorAll('.pl-pre').forEach((btn) => btn.addEventListener('click', () => {
      const k = btn.dataset.pre;
      if (k === 'court') {
        dlg.querySelector('.pl-dbl').checked = true;
        dlg.querySelector('.pl-nums').checked = true;
        dlg.querySelector('.pl-lcnt').value = '28';
        dlg.querySelector('.pl-lpos').value = '1.0';
        dlg.querySelector('.pl-rrule').value = 'single';
        dlg.querySelector('.pl-punch').value = 'legal2-top';
        dlg.querySelector('.pl-bleed').value = 'none';
        dlg.querySelector('.pl-fold').value = 'none';
        readAndApply(0);
      } else if (k === 'binder3') {
        dlg.querySelector('.pl-dbl').checked = false;
        dlg.querySelector('.pl-nums').checked = false;
        dlg.querySelector('.pl-punch').value = 'us3-left';
        dlg.querySelector('.pl-bleed').value = 'none';
        dlg.querySelector('.pl-fold').value = 'none';
        readAndApply(0);
      } else if (k === 'trifold') {
        dlg.querySelector('.pl-dbl').checked = false;
        dlg.querySelector('.pl-nums').checked = false;
        dlg.querySelector('.pl-punch').value = 'none';
        dlg.querySelector('.pl-bleed').value = '0.125';
        dlg.querySelector('.pl-fold').value = 'trifold';
        readAndApply(0);
      } else if (k === 'bookwrap') {
        dlg.querySelector('.pl-dbl').checked = false;
        dlg.querySelector('.pl-nums').checked = false;
        dlg.querySelector('.pl-punch').value = 'none';
        dlg.querySelector('.pl-bleed').value = '0.125';
        dlg.querySelector('.pl-fold').value = 'none';
        readAndApply(calcSpineMm());
      }
    }));
    dlg.querySelector('.pl-sp-go').addEventListener('click', () => readAndApply(calcSpineMm()));
    dlg.querySelector('.pl-clear').addEventListener('click', () => {
      dlg.querySelector('.pl-dbl').checked = false;
      dlg.querySelector('.pl-nums').checked = false;
      dlg.querySelector('.pl-punch').value = 'none';
      dlg.querySelector('.pl-bleed').value = 'none';
      dlg.querySelector('.pl-fold').value = 'none';
      readAndApply(0);
    });
    dlg.querySelector('.pl-apply').addEventListener('click', () => readAndApply());
    // Live instant apply whenever the user clicks any checkbox or dropdown!
    dlg.querySelectorAll('input[type=checkbox],select:not(.pl-sp-gsm)').forEach((el) => el.addEventListener('change', () => readAndApply()));
  }

  function injectPluginToolbar() {
    if (document.getElementById('pc-abdg-bar')) return;
    const style = document.createElement('style');
    style.textContent = `
      #pc-abdg-bar{display:grid;grid-template-columns:1fr 1fr;gap:5px;padding:8px;background:#f8fafc;border-bottom:1px solid #e2e8f0}
      #pc-abdg-bar button{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 8px;border:1px solid #cbd5e1;border-radius:6px;background:#ffffff;cursor:pointer;color:#1e293b;font:600 11px/1 system-ui,-apple-system,Segoe UI,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .12s,border-color .12s,color .12s,box-shadow .12s;box-shadow:0 1px 1px rgba(15,23,42,.03)}
      #pc-abdg-bar button svg{width:13px;height:13px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;opacity:.85}
      #pc-abdg-bar button:hover{border-color:#077568;color:#077568;background:#f0fdfa}
      #pc-abdg-bar button[aria-pressed="true"]{background:#077568!important;border-color:#077568!important;color:#ffffff!important}
      #pc-abdg-bar button.pc-abdg-pri{background:#077568;border-color:#077568;color:#ffffff}
      #pc-abdg-bar button.pc-abdg-pri:hover{background:#0d9488;border-color:#0d9488;color:#ffffff}
      #pc-abdg-bar button.pc-abdg-span2{grid-column:1/-1;justify-content:center}
      #pc-abdg-bar .pc-abdg-cnt{margin-left:auto;padding:1px 5px;border-radius:999px;background:rgba(7,117,104,.12);color:#077568;font-size:10px;font-weight:700}
    `;
    document.head.appendChild(style);

    const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const I = {
      font:    ico('<path d="M4 20L10.5 4h3L20 20"/><path d="M6.8 14h10.4"/>'),
      kit:     ico('<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="10" height="10" rx="1"/>'),
      pal:     ico('<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="14" cy="9" r="1.2" fill="currentColor"/><circle cx="15.5" cy="13.5" r="1.2" fill="currentColor"/>'),
      packs:   ico('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
      dbl:     ico('<line x1="8" y1="3" x2="8" y2="21"/><line x1="12" y1="3" x2="12" y2="21"/><line x1="16" y1="7" x2="21" y2="7"/><line x1="16" y1="12" x2="21" y2="12"/><line x1="16" y1="17" x2="20" y2="17"/>'),
      nums:    ico('<path d="M4 6h2v4"/><path d="M4 10h3"/><path d="M4 16h3l-3 4h3"/><line x1="11" y1="7" x2="21" y2="7"/><line x1="11" y1="12" x2="21" y2="12"/><line x1="11" y1="17" x2="21" y2="17"/>'),
      guides:  ico('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="8" cy="8" r="1.2"/><circle cx="8" cy="12" r="1.2"/><circle cx="8" cy="16" r="1.2"/><line x1="12" y1="5" x2="12" y2="19"/>'),
      forms:   ico('<rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="13" y2="16"/>'),
      photo:   ico('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5L5 20"/>'),
      pat:     ico('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/><path d="M14 14l4 4"/>'),
      hub:     ico('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
    };

    const bar = document.createElement('div');
    bar.id = 'pc-abdg-bar';
    const busCount = () => (window.CraftBus ? window.CraftBus.list().length : 0) || readCraftFxInbox().length;
    bar.innerHTML = `
      <button type="button" id="pc-btn-spacks" class="pc-abdg-pri" title="Open Structural Templates (161) &amp; Color Palettes (1,016)">${I.packs}<span>Templates</span></button>
      <button type="button" id="pc-btn-pal10" title="10-Color Semantic Palette &amp; Primary/Secondary Font Studio">${I.pal}<span>Palettes</span></button>
      <button type="button" id="pc-btn-vfonts" title="Browse 208,500+ NAS Font Vault &amp; 18 AI-Built Fonts">${I.font}<span>Vault Fonts</span></button>
      <button type="button" id="pc-btn-patfill" title="Draw Custom Font Fill Patterns with Pen Tool Kit &amp; 9-Point Square Overlay Effects">${I.pat}<span>Font Pattern</span></button>
      <button type="button" id="pc-btn-dkit" title="Insert Parametric Borders, Backgrounds, Clipart &amp; Fine Print Art (150–2400 DPI)">${I.kit}<span>Design Kit</span></button>
      <button type="button" id="pc-tog-dbl" aria-pressed="false" title="WordPerfect Style: 1-click toggle Legal Double Vertical Margin Line ON / OFF">${I.dbl}<span>Double Line</span></button>
      <button type="button" id="pc-tog-nums" aria-pressed="false" title="WordPerfect Style: 1-click toggle Court 1–28 Line Numbering ON / OFF">${I.nums}<span>1–28 Lines</span></button>
      <button type="button" id="pc-btn-guides" title="WordPerfect Pleading, Hole-Punch Safe Zones, Bleed/Crop Marks, Fold Lines &amp; Spine Calculator">${I.guides}<span>Punch &amp; Bind</span></button>
      <button type="button" id="pc-btn-forms" title="Live Functional Business Forms (Auto-Calculating Invoice, Quote, Work Order, PO, Receipt, Timesheet, Expense)">${I.forms}<span>Live Forms</span></button>
      <button type="button" id="pc-btn-photo" title="Swap selected image with 9 Editorial Art Plates, upload custom PNG/JPG/SVG, or toggle live text-wrap">${I.photo}<span>Photo Plate</span></button>
      <button type="button" id="pc-btn-coltool" title="Open Craft Color Plugin (Color Wheel, Harmonies, Art Media, CMYK, Bit Depth &amp; Eyedropper)">${I.pal}<span>Color Tool</span></button>
      <button type="button" id="pc-btn-fxinbox" title="Open Craft Suite Shared Hub (CraftFX, FontCraft, Design Kit &amp; GeoCraft assets)">${I.hub}<span>Craft Hub</span><span class="pc-abdg-cnt">${busCount()}</span></button>
    `;
    const leftSide = document.getElementById('left');
    if (leftSide) leftSide.insertBefore(bar, leftSide.firstChild);
    else document.body.appendChild(bar);

    document.getElementById('pc-btn-vfonts').addEventListener('click', openVaultFontPicker);
    document.getElementById('pc-btn-patfill').addEventListener('click', () => openFontPatternStudio());
    document.getElementById('pc-btn-dkit').addEventListener('click', () => openDesignKit('border'));
    document.getElementById('pc-btn-pal10').addEventListener('click', openPalette10Studio);
    document.getElementById('pc-btn-spacks').addEventListener('click', () => {
      if (window.PressCraftABDGStarterPacks) window.PressCraftABDGStarterPacks.openGallery();
    });
    document.getElementById('pc-tog-dbl').addEventListener('click', toggleLegalDoubleLine);
    document.getElementById('pc-tog-nums').addEventListener('click', toggleLegalLineNumbers);
    document.getElementById('pc-btn-guides').addEventListener('click', openPunchLegalDialog);
    document.getElementById('pc-btn-fxinbox').addEventListener('click', openCraftFxInbox);
    document.getElementById('pc-btn-coltool').addEventListener('click', async () => {
      if (!window.CraftColorTool || typeof window.CraftColorTool.open !== 'function') {
        pcToast('Craft Color Plugin not loaded.');
        return;
      }
      const cv = getCanvas();
      const ao = cv && cv.getActiveObject && cv.getActiveObject();
      const startCol = (ao && typeof ao.fill === 'string' && /^#/.test(ao.fill)) ? ao.fill : '#077568';
      const applyCol = (hex) => {
        if (!cv || !ao || !hex) return;
        ao.set('fill', hex);
        ao.dirty = true;
        cv.requestRenderAll();
      };
      const picked = await window.CraftColorTool.open({
        value: startCol,
        alpha: false,
        remember: true,
        onChange: (c) => { if (c && c.hex) applyCol(c.hex); }
      });
      if (picked && picked.hex) {
        applyCol(picked.hex);
        if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
        pcToast('Applied color ' + picked.hex + (picked.name ? ' (' + picked.name + ')' : '') + '.');
      }
    });
    document.getElementById('pc-btn-forms').addEventListener('click', () => {
      if (window.PressCraftFormsEngine && window.PressCraftFormsEngine.open) window.PressCraftFormsEngine.open();
      else pcToast('Live Forms Studio unavailable.');
    });
    document.getElementById('pc-btn-photo').addEventListener('click', () => {
      const cv = getCanvas();
      const ao = cv && cv.getActiveObject && cv.getActiveObject();
      if (ao && ao.type === 'image') return openPhotoPlateStudio(ao);
      const firstImg = cv && cv.getObjects && cv.getObjects().find((o) => o && o.type === 'image' && !o.isPunchLegalGuide && !o.isLegalMarginObj);
      if (firstImg) return openPhotoPlateStudio(firstImg);
      pcToast('Select or double-click any placed image on the page to open Photo Plate Studio.');
    });

    const refreshBadge = (rec) => {
      const b = document.getElementById('pc-btn-fxinbox');
      if (b) {
        const cnt = b.querySelector('.pc-abdg-cnt');
        if (cnt) cnt.textContent = String(busCount());
      }
      // Live Smart-Object in-place update when CraftFX sends back an edited object with replaceId!
      if (rec && rec.replaceId && rec.svg) {
        const cv = getCanvas();
        if (cv && typeof cv.getObjects === 'function') {
          const match = cv.getObjects().find((o) => o && o.craftMeta && o.craftMeta.smartId === rec.replaceId);
          if (match) {
            replaceSmartObjectInPlace(match, rec.svg, {
              title: rec.title || rec.text, text: rec.text || rec.title, font: rec.font || '', seed: rec.seed || ''
            }, 300);
          }
        }
      }
    };
    if (window.CraftBus) window.CraftBus.onReceive(refreshBadge);
    window.addEventListener('storage', (e) => {
      if (e.key === 'craft-presscraft-inbox' || e.key === 'craft-suite-bus-v1') refreshBadge();
    });
    // Bind double-click Smart-Object reopen as soon as PressCraft creates/switches its Fabric canvas
    setInterval(bindCanvasDoubleClick, 800);
    bindCanvasDoubleClick();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectPluginToolbar);
  else injectPluginToolbar();

  let _lastPatternState = null;

  function clearCharFills(t) {
    if (t && t.styles && typeof t.styles === 'object') {
      Object.keys(t.styles).forEach((ln) => {
        const row = t.styles[ln];
        if (row && typeof row === 'object') {
          Object.keys(row).forEach((ch) => { if (row[ch] && 'fill' in row[ch]) delete row[ch].fill; });
        }
      });
    }
  }

  function applyPatternStateToObject(t, state, saveNow) {
    const cv = getCanvas();
    if (!cv || !t || !state || !window.CraftFontPatternFill) return;
    t.craftPatternFill = state;
    if (state.enabled === false) {
      t.set('fill', state.prevFill || '#0f172a');
      t.dirty = true;
      cv.requestRenderAll();
      if (saveNow && window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
      return;
    }
    window.CraftFontPatternFill.rebuildFabricPattern(t, state, (pat) => {
      if (!pat) return;
      clearCharFills(t);
      t.set('fill', pat);
      t.dirty = true;
      cv.requestRenderAll();
      if (saveNow && window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
    });
  }

  function togglePatternOverlay(obj) {
    const cv = getCanvas();
    const t = obj || (cv && cv.getActiveObject && cv.getActiveObject());
    if (!t) { pcToast('Select a text box or shape first.'); return; }
    if (t.craftPatternFill) {
      t.craftPatternFill.enabled = t.craftPatternFill.enabled === false;
      applyPatternStateToObject(t, t.craftPatternFill, true);
      pcToast(t.craftPatternFill.enabled ? 'Pattern & Overlay turned ON.' : 'Pattern & Overlay turned OFF (solid fill restored).');
      return;
    }
    if (_lastPatternState) {
      const cloned = JSON.parse(JSON.stringify(_lastPatternState));
      cloned.enabled = true;
      cloned.prevFill = (typeof t.fill === 'string') ? t.fill : '#0f172a';
      applyPatternStateToObject(t, cloned, true);
      pcToast('Applied last Pattern & Overlay ON.');
      return;
    }
    openFontPatternStudio(t);
  }

  function editPatternOverlayInline(obj, pos) {
    const cv = getCanvas();
    const t = obj || (cv && cv.getActiveObject && cv.getActiveObject());
    if (!t || !window.CraftFontPatternFill) return;
    if (!t.craftPatternFill) {
      openFontPatternStudio(t);
      return;
    }
    window.CraftFontPatternFill.openInlineOverlayHud({
      state: t.craftPatternFill,
      x: pos && pos.x,
      y: pos && pos.y,
      onChange: (st) => {
        _lastPatternState = JSON.parse(JSON.stringify(st));
        applyPatternStateToObject(t, st, true);
      },
      onToggle: (isOn) => {
        t.craftPatternFill.enabled = isOn;
        applyPatternStateToObject(t, t.craftPatternFill, true);
        pcToast(isOn ? 'Pattern & Overlay ON.' : 'Pattern & Overlay OFF.');
      },
      onOpenFull: () => openFontPatternStudio(t),
      onRemove: () => removePatternOverlay(t),
    });
  }

  function removePatternOverlay(obj) {
    const cv = getCanvas();
    const t = obj || (cv && cv.getActiveObject && cv.getActiveObject());
    if (!t || !t.craftPatternFill) return;
    const prevFill = t.craftPatternFill.prevFill || '#0f172a';
    delete t.craftPatternFill;
    t.set('fill', prevFill);
    t.dirty = true;
    if (cv) cv.requestRenderAll();
    if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
    pcToast('Removed Pattern & Overlay fill.');
  }

  function openFontPatternStudio(targetObj) {
    if (!window.CraftFontPatternFill) { pcToast('Font Pattern Studio module not loaded.'); return; }
    const cv = getCanvas();
    const act = (targetObj && typeof targetObj.set === 'function') ? targetObj : (cv && cv.getActiveObject ? cv.getActiveObject() : null);
    const isText = act && (act.type === 'textbox' || act.type === 'i-text' || act.type === 'text');
    window.CraftFontPatternFill.open({
      initialState: (act && act.craftPatternFill) ? act.craftPatternFill : null,
      sampleText: isText && act.text ? String(act.text).split('\n')[0].slice(0, 36) : 'Pattern Typography',
      fontFamily: (isText && act.fontFamily) || 'Georgia, serif',
      onApply: function (res) {
        if (!cv || !window.fabric || !res) {
          pcToast('Open or create a PressCraft document first.');
          return;
        }
        const objs = cv.getObjects ? cv.getObjects() : [];
        const isTxtObj = (o) => o && (o.type === 'textbox' || o.type === 'i-text' || o.type === 'text') && !o.isPunchLegalGuide && !o.isLegalMarginObj;
        let targets = [];
        if (res.scope === 'all-text') {
          targets = objs.filter(isTxtObj);
        } else if (res.scope === 'headlines') {
          targets = objs.filter((o) => isTxtObj(o) && (Number(o.fontSize) || 14) >= 22);
          if (!targets.length) targets = objs.filter(isTxtObj).slice(0, 1);
        } else {
          if (act && !act.isPunchLegalGuide) {
            targets = [act];
          } else {
            // Find the largest headline on page or insert a new bold headline
            const txts = objs.filter(isTxtObj).sort((a, b) => (Number(b.fontSize) || 0) - (Number(a.fontSize) || 0));
            if (txts.length) {
              targets = [txts[0]];
              cv.setActiveObject(txts[0]);
            } else {
              const cw = cv.getWidth() || 600;
              const ch = cv.getHeight() || 800;
              const tb = new window.fabric.Textbox(res.cfg.sampleText || 'Pattern Headline', {
                left: Math.round(cw * 0.12),
                top: Math.round(ch * 0.18),
                width: Math.round(cw * 0.76),
                fontFamily: res.cfg.fontFamily || 'Georgia, serif',
                fontWeight: 'bold',
                fontSize: 52,
                textAlign: 'center',
                name: 'Pattern Headline'
              });
              cv.add(tb);
              cv.setActiveObject(tb);
              targets = [tb];
            }
          }
        }
        const baseState = {
          enabled: true,
          tileDataUrl: res.tileDataUrl,
          drawDataUrl: res.drawDataUrl,
          layersDataUrls: res.layersDataUrls || null,
          layerMeta: res.layerMeta || null,
          cfg: Object.assign({}, res.cfg),
        };
        _lastPatternState = JSON.parse(JSON.stringify(baseState));
        targets.forEach((t) => {
          const pat = res.toFabricPattern(t);
          if (pat) {
            const prevFill = (t.craftPatternFill && t.craftPatternFill.prevFill)
              || (typeof t.fill === 'string' ? t.fill : '#0f172a');
            t.craftPatternFill = Object.assign({ prevFill }, JSON.parse(JSON.stringify(baseState)));
            t.set('fill', pat);
            clearCharFills(t);
            t.dirty = true;
          }
        });
        cv.requestRenderAll();
        if (window.PC && typeof window.PC.saveLive === 'function') window.PC.saveLive();
        pcToast('Applied drawn pattern + ' + (res.cfg.anchor || 'tl').toUpperCase() + ' square overlay to ' + targets.length + ' font object' + (targets.length === 1 ? '' : 's') + '! Right-click anytime to toggle ON/OFF or edit inline.');
      }
    });
  }

  window.PressCraftABDGPlugins = {
    openVaultFontPicker,
    openFontPatternStudio,
    togglePatternOverlay,
    editPatternOverlayInline,
    removePatternOverlay,
    openDesignKit,
    openCraftFxInbox,
    openPunchLegalDialog,
    openPhotoPlateStudio,
    applyPunchLegalGuides,
    toggleLegalDoubleLine,
    toggleLegalLineNumbers,
    insertSvgOnPage,
    reopenSmartObject,
    replaceSmartObjectInPlace
  };
})();
