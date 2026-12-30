/* PressCraft Pro DTP Bridge (js/presscraft-studio-hook.js)
 * Authoritative QuarkXPress + Microsoft Publisher + DesignCraft UI:
 * - Zero emojis in workspace chrome; crisp monochrome SVG tool strip icons
 * - 26px Concise Measurement Bar (X, Y in inches, Document W x H, Templates, 3D Proof, Compact Ribbon)
 * - 18px Precision Rulers with live crosshair trackers
 * - Structured "New Publication" preset grid with exact print dimensions */
(function () {
  'use strict';

  document.documentElement.removeAttribute('data-studio');

  const ICO = {
    leftPane: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="1"/><line x1="5.5" y1="2.5" x2="5.5" y2="13.5"/></svg>',
    rightPane: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="1"/><line x1="10.5" y1="2.5" x2="10.5" y2="13.5"/></svg>',
    pages: '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="8" height="10" rx="1"/><path d="M5 14h8V5"/></svg>',
    assets: '<svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="1"/><circle cx="5.5" cy="6.5" r="1.2"/><path d="M2.5 11.5l3.2-3 2.5 2.2 2.2-2.2 3.1 3"/></svg>',
    borders: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="1"/><rect x="4.8" y="4.8" width="6.4" height="6.4"/></svg>',
    pattern: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="2.2"/><line x1="8" y1="1.5" x2="8" y2="14.5"/><line x1="1.5" y1="8" x2="14.5" y2="8"/></svg>',
    glyphs: '<svg viewBox="0 0 16 16"><path d="M3 4h10M8 4v9M5.5 13h5"/></svg>',
    studio: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/></svg>',
    borderLab: '<svg viewBox="0 0 16 16"><path d="M2 5V2h3M11 2h3v3M14 11v3h-3M5 14H2v-3"/><rect x="5" y="5" width="6" height="6"/></svg>',
    paramBorder: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="1"/><circle cx="8" cy="2" r="1.4"/><circle cx="14" cy="8" r="1.4"/><circle cx="8" cy="14" r="1.4"/><circle cx="2" cy="8" r="1.4"/><rect x="5" y="5" width="6" height="6" stroke-dasharray="1.5 1.5"/></svg>',
    proof3d: '<svg viewBox="0 0 16 16"><polygon points="8,1.5 14,5 14,11 8,14.5 2,11 2,5"/><polyline points="2,5 8,8.5 14,5"/><line x1="8" y1="8.5" x2="8" y2="14.5"/></svg>',
    bleed: '<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" stroke-dasharray="2 2"/><path d="M1.5 3.5h1M1.5 12.5h1M13.5 3.5h1M13.5 12.5h1M3.5 1.5v1M12.5 1.5v1M3.5 13.5v1M12.5 13.5v1"/></svg>',
    cols: '<svg viewBox="0 0 16 16"><rect x="2" y="2.5" width="12" height="11" rx="1"/><line x1="6" y1="2.5" x2="6" y2="13.5"/><line x1="10" y1="2.5" x2="10" y2="13.5"/></svg>',
    layers: '<svg viewBox="0 0 16 16"><polygon points="8,2 14,5.5 8,9 2,5.5"/><polyline points="2,8.5 8,12 14,8.5"/><polyline points="2,11.5 8,15 14,11.5"/></svg>',
    tree: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="4" height="3" rx="0.6"/><rect x="8.5" y="6.5" width="5.5" height="3" rx="0.6"/><rect x="8.5" y="11" width="5.5" height="3" rx="0.6"/><path d="M4 5v7.5h4.5M4 8h4.5"/></svg>',
    pinStatic: '<svg viewBox="0 0 16 16"><rect x="3" y="3" width="10" height="10" rx="1.2"/><circle cx="8" cy="8" r="1.8"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2"/></svg>',
  };

  // Clean Plugin Slot for ABDCraft (Art Border Decorations Craft) — bidirectional handshake + Shared Craft Catalog
  const BORDER_PLUGIN_URL_KEY = 'presscraft-abdcraft-url';
  const SHARED_ASSETS_KEY = 'craft-suite-shared-assets';
  const USER_TEMPLATES_KEY = 'presscraft-user-templates';
  const DEFAULT_ABDCRAFT_URL = '../abdcraft/';
  let _borderPluginBound = false;
  function getBorderPluginUrl() {
    try {
      return (localStorage.getItem(BORDER_PLUGIN_URL_KEY) || localStorage.getItem('presscraft-border-plugin-url') || '').trim();
    } catch { return ''; }
  }
  function loadSharedAssets() {
    try { const arr = JSON.parse(localStorage.getItem(SHARED_ASSETS_KEY) || '[]'); return Array.isArray(arr) ? arr : []; } catch { return []; }
  }
  function saveSharedAssets(arr) {
    try { localStorage.setItem(SHARED_ASSETS_KEY, JSON.stringify(arr.slice(0, 60))); } catch {}
  }
  function loadUserTemplates() {
    try { const arr = JSON.parse(localStorage.getItem(USER_TEMPLATES_KEY) || '[]'); return Array.isArray(arr) ? arr : []; } catch { return []; }
  }
  function saveUserTemplates(arr) {
    try { localStorage.setItem(USER_TEMPLATES_KEY, JSON.stringify(arr.slice(0, 30))); } catch {}
  }
  function getHostContext() {
    const curP = window.PC && window.PC.doc && window.PC.doc.panels && window.PC.doc.panels[window.PC.cur];
    const pw = (curP && curP.w) || 215.9, ph = (curP && curP.h) || 279.4;
    const dpi = (window.PC && window.PC.getDocDpi && window.PC.getDocDpi()) || 300;
    const unit = (window.PC && window.PC.unit) || 'in';
    const act = window.PC && window.PC.canvas && window.PC.canvas.getActiveObject();
    const sel = act && window.PC.mmOf ? {
      wMm: +(window.PC.mmOf(act.getScaledWidth())).toFixed(2),
      hMm: +(window.PC.mmOf(act.getScaledHeight())).toFixed(2),
    } : null;
    return {
      type: 'presscraft-context',
      host: 'PressCraft',
      wMm: +pw.toFixed(2),
      hMm: +ph.toFixed(2),
      dpi,
      unit,
      docName: (window.PC && window.PC.doc && window.PC.doc.name) || 'Untitled',
      pageIndex: (window.PC && window.PC.cur) || 0,
      totalPages: (window.PC && window.PC.doc && window.PC.doc.panels && window.PC.doc.panels.length) || 1,
      selectedBounds: sel,
    };
  }
  function svgStringToPngUrl(svgStr, outW, outH) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = Math.max(64, Math.round(outW));
          c.height = Math.max(64, Math.round(outH));
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/png'));
        } catch { resolve(''); }
      };
      img.onerror = () => resolve('');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(String(svgStr || ''));
    });
  }
  async function insertAbdAsset(d, closeOverlay) {
    if (!window.PC || !window.PC.canvas || !window.fabric) return;
    const curP = window.PC.doc && window.PC.doc.panels && window.PC.doc.panels[window.PC.cur];
    const pw = (curP && curP.w) || 215.9, ph = (curP && curP.h) || 279.4;
    const dpi = (window.PC.getDocDpi && window.PC.getDocDpi()) || 300;
    const isFrame = d.mode !== 'artwork';
    const wMm = Number(d.wMm) || pw;
    const hMm = Number(d.hMm) || ph;
    let imgUrl = d.pngDataUrl || d.dataUrl || '';
    if (!imgUrl && d.svg) {
      const scale = Math.min(2400 / Math.max(wMm, hMm), dpi / 25.4);
      imgUrl = await svgStringToPngUrl(d.svg, wMm * scale, hMm * scale);
    }
    if (!imgUrl) return;
    const startEl = document.getElementById('start');
    if (startEl && !startEl.hidden) startEl.hidden = true;
    window.fabric.Image.fromURL(imgUrl, (img) => {
      if (!img) return;
      const canvas = window.PC.canvas;
      const targetW = window.PC.px ? window.PC.px(isFrame ? wMm : Math.min(pw, ph) * 0.28) : 260;
      const targetH = window.PC.px ? window.PC.px(isFrame ? hMm : Math.min(pw, ph) * 0.28) : 260;
      img.set({
        left: window.PC.px ? window.PC.px(pw / 2) : canvas.getWidth() / 2,
        top: window.PC.px ? window.PC.px(ph / 2) : canvas.getHeight() / 2,
        originX: 'center', originY: 'center',
        scaleX: targetW / img.width, scaleY: targetH / img.height,
        kind: isFrame ? 'parametric-border' : 'image',
        name: d.name || 'ABDCraft Object',
        borderRecipe: d.recipe || null,
        abdMeta: d.anchors || d.connectors ? { anchors: d.anchors || null, connectors: d.connectors || null } : null,
        wrap: !isFrame,
        selectable: true,
      });
      canvas.add(img);
      if (isFrame && Math.abs(wMm - pw) < 2) canvas.sendToBack(img);
      else canvas.setActiveObject(img);
      canvas.requestRenderAll();
      if (window.PC.changed) window.PC.changed();
      if (window.PC.saveState) window.PC.saveState();
      if (window.PC.ui && window.PC.ui.refreshLayers) window.PC.ui.refreshLayers();
      if (closeOverlay) {
        const el = document.getElementById('pc-border-plugin-ov');
        if (el) el.remove();
      }
    });
  }
  function bindBorderPluginMessage() {
    if (_borderPluginBound) return;
    _borderPluginBound = true;
    window.addEventListener('message', async (ev) => {
      const d = ev.data;
      if (!d || typeof d !== 'object') return;
      if (d.type === 'abdcraft-ready' || d.type === 'abdcraft-request-context') {
        if (ev.source && typeof ev.source.postMessage === 'function') {
          ev.source.postMessage(getHostContext(), '*');
        }
        return;
      }
      if (d.type === 'abdcraft-save-library') {
        const list = loadSharedAssets();
        list.unshift({
          id: 'abd_' + Date.now(),
          name: d.name || 'ABDCraft Decoration',
          mode: d.mode || 'border',
          wMm: Number(d.wMm) || 215.9,
          hMm: Number(d.hMm) || 279.4,
          svg: d.svg || '',
          pngDataUrl: d.pngDataUrl || d.dataUrl || '',
          savedAt: new Date().toISOString(),
        });
        saveSharedAssets(list);
        if (window.PC && window.PC.ui && window.PC.ui.toast) window.PC.ui.toast(`Saved "${d.name || 'ABDCraft Decoration'}" to Shared Craft Catalog.`);
        return;
      }
      if (d.type === 'craft-border-close' || d.type === 'abdcraft-close') {
        const el = document.getElementById('pc-border-plugin-ov');
        if (el) el.remove();
        return;
      }
      if (d.type === 'craft-border-insert' || d.type === 'abdcraft-insert') {
        await insertAbdAsset(d, true);
      }
    });
  }
  function saveCurrentPageAsTemplate() {
    if (!window.PC || !window.PC.doc || !window.PC.canvas) return;
    window.PC.saveLive();
    const pan = window.PC.doc.panels[window.PC.cur];
    if (!pan) return;
    const defaultName = `${window.PC.doc.name || 'PressCraft'} — ${pan.name || 'Page'}`;
    const name = window.prompt('Name this editable template for your Shared Catalog:', defaultName);
    if (!name || !name.trim()) return;
    const thumb = window.PC.canvas.toDataURL({ format: 'png', multiplier: 0.22 });
    const list = loadUserTemplates();
    list.unshift({
      id: 'tpl_' + Date.now(),
      name: name.trim(),
      kind: window.PC.doc.kind || 'flyer',
      w: pan.w,
      h: pan.h,
      bg: pan.bg || '#ffffff',
      json: JSON.parse(JSON.stringify(pan.json || window.PC.canvas.toJSON(window.PC.PROPS))),
      thumb,
      savedAt: new Date().toISOString(),
    });
    saveUserTemplates(list);
    if (window.PC.ui && window.PC.ui.toast) window.PC.ui.toast(`Saved "${name.trim()}" as an editable template.`);
  }
  function openSharedCatalog() {
    const old = document.getElementById('pc-shared-cat-ov');
    if (old) { old.remove(); return; }
    const ov = document.createElement('div');
    ov.id = 'pc-shared-cat-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99986;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#e2e8f0';
    const box = document.createElement('div');
    box.style.cssText = 'width:min(780px,95vw);max-height:86vh;background:#1b2028;border:1px solid #334155;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.6)';
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:#13171c;border-bottom:1px solid #2d3640">
        <strong style="font-size:13.5px;color:#f8fafc">Shared Craft Catalog — Editable Templates &amp; ABDCraft Assets</strong>
        <div style="flex:1"></div>
        <button type="button" id="pc-cat-savepg" style="height:28px;padding:0 10px;border-radius:5px;border:1px solid #14b8a6;background:#0d7377;color:#fff;font:600 11.5px/1 inherit;cursor:pointer">+ Save Current Page</button>
        <button type="button" id="pc-cat-abd" style="height:28px;padding:0 10px;border-radius:5px;border:1px solid #364152;background:#262d36;color:#e2e8f0;font:600 11.5px/1 inherit;cursor:pointer">Open ABDCraft</button>
        <button type="button" id="pc-cat-x" style="height:28px;padding:0 9px;border-radius:5px;border:1px solid #364152;background:#262d36;color:#e2e8f0;cursor:pointer">✕</button>
      </div>
      <div id="pc-cat-body" style="padding:14px;overflow:auto;display:grid;gap:14px"></div>`;
    ov.appendChild(box);
    document.body.appendChild(ov);

    const renderBody = () => {
      const body = box.querySelector('#pc-cat-body');
      const tpls = loadUserTemplates();
      const assets = loadSharedAssets();
      body.innerHTML = '';

      const mkSec = (title, emptyMsg, items, renderCard) => {
        const sec = document.createElement('div');
        sec.innerHTML = `<div style="font-size:11.5px;font-weight:700;color:#5eead4;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">${title} (${items.length})</div>`;
        if (!items.length) {
          sec.innerHTML += `<div style="font-size:12px;color:#94a3b8;padding:10px;border:1px dashed #334155;border-radius:6px">${emptyMsg}</div>`;
        } else {
          const grid = document.createElement('div');
          grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px';
          items.forEach((it) => grid.appendChild(renderCard(it)));
          sec.appendChild(grid);
        }
        return sec;
      };

      body.appendChild(mkSec(
        'Saved Editable Page Templates',
        'No saved templates yet. Click "+ Save Current Page" above to capture your current page with all individual editable objects.',
        tpls,
        (tpl) => {
          const card = document.createElement('div');
          card.style.cssText = 'background:#13171c;border:1px solid #2d3640;border-radius:7px;padding:8px;display:flex;flex-direction:column;gap:6px';
          card.innerHTML = `<img src="${tpl.thumb || ''}" alt="" style="width:100%;height:110px;object-fit:contain;background:#fff;border-radius:4px">
            <div style="font-size:11.5px;font-weight:600;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${String(tpl.name).replace(/[<>&"]/g, '')}</div>
            <div style="font-size:10px;color:#94a3b8">${Number(tpl.w || 215.9).toFixed(0)} × ${Number(tpl.h || 279.4).toFixed(0)} mm · Editable Objects</div>
            <div style="display:flex;gap:4px">
              <button type="button" class="pc-tpl-load" style="flex:1;height:24px;border-radius:4px;border:1px solid #14b8a6;background:#0d7377;color:#fff;font:600 10.5px/1 inherit;cursor:pointer">Load on Page</button>
              <button type="button" class="pc-tpl-del" style="height:24px;padding:0 7px;border-radius:4px;border:1px solid #475569;background:#262d36;color:#fca5a5;font:600 10.5px/1 inherit;cursor:pointer">✕</button>
            </div>`;
          card.querySelector('.pc-tpl-load').onclick = async () => {
            if (!window.PC || !window.PC.doc) return;
            const pan = window.PC.doc.panels[window.PC.cur];
            pan.bg = tpl.bg || '#ffffff';
            pan.json = JSON.parse(JSON.stringify(tpl.json));
            await window.PC.loadPanel(window.PC.cur);
            window.PC.changed();
            ov.remove();
            if (window.PC.ui && window.PC.ui.toast) window.PC.ui.toast(`Loaded editable template "${tpl.name}".`);
          };
          card.querySelector('.pc-tpl-del').onclick = () => {
            saveUserTemplates(loadUserTemplates().filter((x) => x.id !== tpl.id));
            renderBody();
          };
          return card;
        }
      ));

      body.appendChild(mkSec(
        'Shared ABDCraft Borders & Decorations',
        'Connect ABDCraft to save reusable vector frames & decorations here across the Craft Suite.',
        assets,
        (a) => {
          const card = document.createElement('div');
          card.style.cssText = 'background:#13171c;border:1px solid #2d3640;border-radius:7px;padding:8px;display:flex;flex-direction:column;gap:6px';
          const src = a.pngDataUrl || (a.svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(a.svg) : '');
          card.innerHTML = `<img src="${src}" alt="" style="width:100%;height:90px;object-fit:contain;background:#fff;border-radius:4px">
            <div style="font-size:11.5px;font-weight:600;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${String(a.name).replace(/[<>&"]/g, '')}</div>
            <div style="display:flex;gap:4px">
              <button type="button" class="pc-ast-ins" style="flex:1;height:24px;border-radius:4px;border:1px solid #14b8a6;background:#0d7377;color:#fff;font:600 10.5px/1 inherit;cursor:pointer">Insert</button>
              <button type="button" class="pc-ast-del" style="height:24px;padding:0 7px;border-radius:4px;border:1px solid #475569;background:#262d36;color:#fca5a5;font:600 10.5px/1 inherit;cursor:pointer">✕</button>
            </div>`;
          card.querySelector('.pc-ast-ins').onclick = async () => { await insertAbdAsset(a, false); ov.remove(); };
          card.querySelector('.pc-ast-del').onclick = () => { saveSharedAssets(loadSharedAssets().filter((x) => x.id !== a.id)); renderBody(); };
          return card;
        }
      ));
    };

    box.querySelector('#pc-cat-savepg').onclick = () => { saveCurrentPageAsTemplate(); renderBody(); };
    box.querySelector('#pc-cat-abd').onclick = () => { ov.remove(); openBorderStudioPlugin('border'); };
    box.querySelector('#pc-cat-x').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    renderBody();
  }
  function openBorderStudioPlugin(initialTab = 'border') {
    const old = document.getElementById('pc-border-plugin-ov');
    if (old) old.remove();
    bindBorderPluginMessage();

    const ctx = getHostContext();
    const w = ctx.wMm.toFixed(1), h = ctx.hMm.toFixed(1);
    const pluginUrl = getBorderPluginUrl();

    const ov = document.createElement('div');
    ov.id = 'pc-border-plugin-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99985;background:rgba(15,23,42,.76);display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#e2e8f0';

    if (pluginUrl) {
      const sep = pluginUrl.includes('?') ? '&' : '?';
      const fullUrl = `${pluginUrl}${sep}host=PressCraft&tab=${encodeURIComponent(initialTab || 'border')}&w=${w}&h=${h}&dpi=${ctx.dpi}&unit=${encodeURIComponent(ctx.unit)}`;
      ov.innerHTML = `
        <div style="width:min(1400px,98vw);height:min(920px,96vh);background:#13171c;border:1px solid #334155;border-radius:10px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 64px rgba(0,0,0,.6)">
          <div style="height:34px;background:#0f1317;border-bottom:1px solid #2d3640;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:11.5px;color:#94a3b8">
            <span style="color:#5eead4;font-weight:700">ABDCraft — Art Border Decorations Craft</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${pluginUrl.replace(/[<>&"]/g, '')} · ${w}×${h} mm @ ${ctx.dpi} DPI</span>
            <div style="flex:1"></div>
            <button type="button" id="pc-bp-cat" style="background:#262d36;color:#5eead4;border:1px solid #364152;border-radius:4px;padding:3px 8px;cursor:pointer;font:600 11px/1 inherit">Shared Catalog</button>
            <button type="button" id="pc-bp-cfg" style="background:#262d36;color:#e2e8f0;border:1px solid #364152;border-radius:4px;padding:3px 8px;cursor:pointer;font:600 11px/1 inherit">Change URL</button>
            <a href="${fullUrl.replace(/"/g, '&quot;')}" target="_blank" rel="noopener" style="color:#5eead4;text-decoration:none;padding:3px 8px;border:1px solid #334155;border-radius:4px">↗ Open Solo Tab</a>
            <button type="button" id="pc-bp-close" style="background:#262d36;color:#e2e8f0;border:1px solid #364152;border-radius:4px;padding:3px 9px;cursor:pointer;font:600 11px/1 inherit">✕</button>
          </div>
          <iframe id="pc-bp-iframe" src="${fullUrl.replace(/"/g, '&quot;')}" style="flex:1;width:100%;border:0;background:#13171c" title="ABDCraft Plugin"></iframe>
        </div>`;
      const ifr = ov.querySelector('#pc-bp-iframe');
      if (ifr) ifr.onload = () => { try { ifr.contentWindow && ifr.contentWindow.postMessage(getHostContext(), '*'); } catch {} };
      ov.querySelector('#pc-bp-cat').onclick = () => { ov.remove(); openSharedCatalog(); };
      ov.querySelector('#pc-bp-cfg').onclick = () => {
        try { localStorage.removeItem(BORDER_PLUGIN_URL_KEY); localStorage.removeItem('presscraft-border-plugin-url'); } catch {}
        openBorderStudioPlugin(initialTab);
      };
    } else {
      ov.innerHTML = `
        <div style="width:min(530px,94vw);background:#1b2028;border:1px solid #334155;border-radius:10px;padding:18px;box-shadow:0 24px 64px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div>
              <strong style="font-size:14.5px;color:#f8fafc">ABDCraft — Art Border Decorations Craft</strong>
              <div style="font-size:11px;color:#5eead4;margin-top:2px">Bidirectional Plugin Slot · SVG/PNG + Live Page/DPI Handshake</div>
            </div>
            <button type="button" id="pc-bp-close" style="background:#262d36;color:#e2e8f0;border:1px solid #364152;border-radius:5px;padding:4px 9px;cursor:pointer">✕</button>
          </div>
          <p style="margin:0;font-size:12px;color:#94a3b8;line-height:1.45">Point this slot at your standalone <b>ABDCraft</b> app. PressCraft sends live page context (<code style="color:#5eead4">w=${w}, h=${h}, dpi=${ctx.dpi}</code>) via URL and <code style="color:#5eead4">presscraft-context</code>, and accepts <code style="color:#5eead4">abdcraft-insert</code> &amp; <code style="color:#5eead4">abdcraft-save-library</code>.</p>
          <label style="display:flex;flex-direction:column;gap:5px;font-size:11.5px;color:#cbd5e1">
            <span>ABDCraft URL</span>
            <input id="pc-bp-url" type="text" value="${DEFAULT_ABDCRAFT_URL}" placeholder="e.g. ../abdcraft/ or http://192.168.43.8/craft/abdcraft/" style="height:32px;border-radius:6px;border:1px solid #364152;background:#11151a;color:#f8fafc;padding:0 9px;font:500 12px/1 inherit">
          </label>
          <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:4px">
            <button type="button" id="pc-bp-cat" style="height:30px;padding:0 11px;border-radius:6px;border:1px solid #364152;background:#262d36;color:#5eead4;font:600 11.5px/1 inherit;cursor:pointer">Shared Catalog</button>
            <button type="button" id="pc-bp-classic" style="height:30px;padding:0 11px;border-radius:6px;border:1px solid #364152;background:#262d36;color:#e2e8f0;font:600 11.5px/1 inherit;cursor:pointer">386-Icon Border Lab</button>
            <button type="button" id="pc-bp-save" style="height:30px;padding:0 12px;border-radius:6px;border:1px solid #14b8a6;background:#0d7377;color:#fff;font:600 11.5px/1 inherit;cursor:pointer">Connect ABDCraft</button>
          </div>
        </div>`;
      ov.querySelector('#pc-bp-cat').onclick = () => { ov.remove(); openSharedCatalog(); };
      ov.querySelector('#pc-bp-classic').onclick = () => {
        ov.remove();
        if (window.PC && window.PC.ui && window.PC.ui.openBorderDesigner) window.PC.ui.openBorderDesigner();
      };
      ov.querySelector('#pc-bp-save').onclick = () => {
        const val = (ov.querySelector('#pc-bp-url').value || '').trim();
        if (!val) return;
        try { localStorage.setItem(BORDER_PLUGIN_URL_KEY, val); } catch {}
        openBorderStudioPlugin(initialTab);
      };
    }
    ov.querySelector('#pc-bp-close').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }
  const abdBridge = {
    v: 'abdcraft-slot-2',
    open: openBorderStudioPlugin,
    openSharedCatalog,
    saveCurrentPageAsTemplate,
    getHostContext,
    setUrl: (u) => { try { localStorage.setItem(BORDER_PLUGIN_URL_KEY, String(u || '').trim()); } catch {} },
    getUrl: getBorderPluginUrl,
  };
  window.PressCraftABDCraft = abdBridge;
  window.PressCraftParametricStudio = abdBridge;

  function openShortcutsHelp() {
    const old = document.getElementById('pc-keys-ov');
    if (old) { old.remove(); return; }
    const ov = document.createElement('div');
    ov.id = 'pc-keys-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99986;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#e2e8f0';
    const rows = [
      ['Mouse Wheel (Middle)', 'Zoom canvas in / out'],
      ['Middle-Button Drag', 'Pan zoomed canvas'],
      ['Ctrl + Z / Ctrl + Y', 'Undo / Redo'],
      ['Ctrl + D', 'Duplicate selected object'],
      ['Delete / Backspace', 'Remove selected object'],
      ['Arrow / Shift+Arrow', 'Nudge selected object (1 px / 10 px)'],
      ['Alt + Q', 'Focus top Command Search'],
      ['Right-Click Ruler Corner', 'Switch units (in / mm / cm / cc / pc / pt)'],
      ['? or F1', 'Toggle this Shortcuts Guide'],
      ['Esc', 'Close active modal or deselect'],
    ];
    ov.innerHTML = `
      <div style="width:min(460px,94vw);background:#1b2028;border:1px solid #334155;border-radius:10px;padding:16px;box-shadow:0 24px 64px rgba(0,0,0,.6)">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <strong style="font-size:14px;color:#f8fafc">PressCraft Keyboard &amp; Canvas Shortcuts</strong>
          <button type="button" id="pc-keys-x" style="background:#262d36;color:#e2e8f0;border:1px solid #364152;border-radius:5px;padding:3px 9px;cursor:pointer">✕</button>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          ${rows.map(([k, d]) => `<tr><td style="padding:5px 8px 5px 0;color:#5eead4;font-family:ui-monospace,Consolas,monospace;white-space:nowrap;border-bottom:1px solid #262f3b">${k}</td><td style="padding:5px 0;color:#cbd5e1;border-bottom:1px solid #262f3b">${d}</td></tr>`).join('')}
        </table>
      </div>`;
    ov.querySelector('#pc-keys-x').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
    if (e.key === 'F1' || (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      e.preventDefault();
      openShortcutsHelp();
    }
  });

  function openStudio(formatId, extraOpts) {
    if (!window.CraftStationeryStudio) return;
    window.CraftStationeryStudio.open(Object.assign({
      target: 'presscraft',
      format: formatId || 'invitation',
      onInsert: async ({ svg, borderSvg, cfg, placeTarget = 'page', tableCell = { row: 2, col: 1 } }) => {
        try {
          const PC = window.PC;
          if (!PC || !PC.canvas || !window.fabric) return;
          const startEl = document.getElementById('start');
          if (startEl && !startEl.hidden) startEl.hidden = true;

          // Target A: Create a brand-new PressCraft Document matched to this template's format
          if (placeTarget === 'new-doc' && PC.newDoc && PC.ui && PC.ui.openDoc) {
            const kindMap = {
              postcard: 'postcard', bcard: 'businesscard', brochure: 'brochure', newsletter: 'newsletter',
              card: 'card', invitation: 'card', stationery: 'stationery', announcement: 'flyer',
              certificate: 'certificate', forms: 'forms', letterhead: 'letterhead', poster: 'sign',
              flyer: 'flyer', calendar: 'calendar', pamphlet: 'pamphlet',
            };
            const k = kindMap[cfg.format] || 'flyer';
            const orient = (k === 'certificate' || k === 'calendar') ? 'landscape' : 'portrait';
            const doc = PC.newDoc({ kind: k, paper: (PC.doc && PC.doc.paper) || 'Letter', orient, dpi: (PC.getDocDpi && PC.getDocDpi()) || cfg.dpi || 300 });
            await PC.ui.openDoc(doc);
          }
          // Target B: Append a brand-new page to the current PressCraft Document and switch to it
          else if (placeTarget === 'new-page' && PC.doc && Array.isArray(PC.doc.panels)) {
            if (PC.saveLive) PC.saveLive();
            const curP = PC.doc.panels[PC.cur] || { w: 215.9, h: 279.4 };
            PC.doc.panels.push({ name: `Page ${PC.doc.panels.length + 1}`, w: curP.w, h: curP.h, bg: '#ffffff', json: null });
            PC.doc.pages = PC.doc.panels.length;
            if (PC.ui && PC.ui.renderPages) PC.ui.renderPages();
            if (PC.ui && PC.ui.goPanel) await PC.ui.goPanel(PC.doc.panels.length - 1);
            else if (PC.loadPanel) await PC.loadPanel(PC.doc.panels.length - 1);
          }

          const canvas = PC.canvas;
          const pnl = (PC.doc && PC.doc.panels && PC.doc.panels[PC.cur]) || { w: 215.9, h: 279.4 };
          const pwMm = pnl.w, phMm = pnl.h;
          const dpi = (PC.getDocDpi && PC.getDocDpi()) || cfg.dpi || 300;
          const px = (mm) => (PC.px ? PC.px(mm) : mm * (dpi / 25.4));
          const ptPx = (pt) => (PC.ptPx ? PC.ptPx(pt) : pt * (dpi / 72));
          const fam = (f) => (PC.fam ? PC.fam(f) : f);
          const th = cfg.theme || {};
          const bgCol = th.bg || cfg.bg || '#fbf8f3';
          const surfaceCol = th.surface || '#f1ece1';
          const accent = th.primary || cfg.accent || '#0d7377';
          const accent2 = th.secondary || cfg.accent2 || '#b45309';
          const ink = th.ink || cfg.ink || '#1e293b';
          const muted = th.muted || '#64748b';
          const badgeInk = th.badgeInk || '#ffffff';
          const mode = cfg.elementMode || 'full';

          const placeSvgAtExactMm = async (rawSvg, targetWMm, targetHMm, cxMm, cyMm, meta) => {
            const scale = Math.min(2400 / Math.max(targetWMm, targetHMm), dpi / 25.4);
            const dataUrl = await svgStringToPngUrl(rawSvg, targetWMm * scale, targetHMm * scale);
            if (!dataUrl) return null;
            return new Promise((resolve) => {
              window.fabric.Image.fromURL(dataUrl, (img) => {
                if (!img) return resolve(null);
                img.set({
                  left: px(cxMm), top: px(cyMm), originX: 'center', originY: 'center',
                  scaleX: px(targetWMm) / Math.max(1, img.width),
                  scaleY: px(targetHMm) / Math.max(1, img.height),
                  selectable: true, wrap: meta.wrap ?? false,
                  ...meta,
                });
                canvas.add(img);
                if (meta.toBack) canvas.sendToBack(img);
                resolve(img);
              });
            });
          };

          // Target C: Insert inside a specific Table Cell (R×C) of selected/first table on the page
          if (placeTarget === 'table-cell') {
            const active = canvas.getActiveObject && canvas.getActiveObject();
            const tbl = (active && active.kind === 'tb' && active.tb) ? active : canvas.getObjects().find((o) => o && o.kind === 'tb' && o.tb);
            const vbM = /viewBox="[^"]*?([\d.]+)\s+([\d.]+)"/i.exec(svg);
            const aspect = vbM && Number(vbM[2]) > 0 ? Number(vbM[1]) / Number(vbM[2]) : 0.72;
            let cxMm = pwMm / 2, cyMm = phMm / 2, maxWMm = pwMm * 0.34, maxHMm = maxWMm / aspect;
            let cellTag = 'Spot';
            if (tbl && tbl.tb) {
              const t = tbl.tb;
              const pxPerMm = px(1) || 1;
              const br = tbl.getBoundingRect(true, true);
              const tLeftMm = br.left / pxPerMm, tTopMm = br.top / pxPerMm;
              const tWMm = br.width / pxPerMm, tHMm = br.height / pxPerMm;
              const rows = String(t.text || '').split('\n').filter((r) => r.trim().length > 0);
              const nRows = Math.max(1, rows.length);
              const colPcts = Array.isArray(t.cols) && t.cols.length ? t.cols : [33, 34, 33];
              const pctSum = colPcts.reduce((a, b) => a + Number(b || 0), 0) || 100;
              const rIdx = Math.max(0, Math.min(nRows - 1, (tableCell.row || 2) - 1));
              const cIdx = Math.max(0, Math.min(colPcts.length - 1, (tableCell.col || 1) - 1));
              const xOffPct = colPcts.slice(0, cIdx).reduce((a, b) => a + Number(b || 0), 0);
              const cWMm = (Number(colPcts[cIdx] || 33) / pctSum) * tWMm;
              const cHMm = tHMm / nRows;
              cxMm = tLeftMm + (xOffPct / pctSum) * tWMm + cWMm / 2;
              cyMm = tTopMm + rIdx * cHMm + cHMm / 2;
              maxWMm = Math.max(8, cWMm - 2);
              maxHMm = Math.max(6, cHMm - 1.5);
              cellTag = `R${rIdx + 1}C${cIdx + 1}`;
            }
            let wMm = maxWMm, hMm = wMm / aspect;
            if (hMm > maxHMm) { hMm = maxHMm; wMm = hMm * aspect; }
            const obj = await placeSvgAtExactMm(svg, wMm, hMm, cxMm, cyMm, {
              kind: 'image', name: `Table Cell (${cellTag}): ${cfg.title || 'Template'}`,
              sectionType: 'table-cell-template', tableCell: { row: tableCell.row, col: tableCell.col },
              sourceApp: 'CraftStudio', abdCompatible: true, wrap: false,
            });
            if (obj) canvas.setActiveObject(obj);
          }
          // Target D: Insert as a movable, resizable Spot Object (fits selected shape/box if one is selected!)
          else if (placeTarget === 'object') {
            const vbM = /viewBox="[^"]*?([\d.]+)\s+([\d.]+)"/i.exec(svg);
            const aspect = vbM && Number(vbM[2]) > 0 ? Number(vbM[1]) / Number(vbM[2]) : 0.72;
            const active = canvas.getActiveObject && canvas.getActiveObject();
            let cxMm = pwMm / 2, cyMm = phMm / 2, wMm = Math.min(pwMm * 0.44, 92), hMm = wMm / aspect;
            if (active && active.kind === 'shape') {
              const pxPerMm = px(1) || 1;
              const br = active.getBoundingRect(true, true);
              cxMm = (br.left + br.width / 2) / pxPerMm;
              cyMm = (br.top + br.height / 2) / pxPerMm;
              const maxW = Math.max(14, br.width / pxPerMm - 4);
              const maxH = Math.max(14, br.height / pxPerMm - 4);
              wMm = maxW; hMm = wMm / aspect;
              if (hMm > maxH) { hMm = maxH; wMm = hMm * aspect; }
            }
            const obj = await placeSvgAtExactMm(svg, wMm, hMm, cxMm, cyMm, {
              kind: 'image', name: `Template Object: ${cfg.title || cfg.format || 'Card'}`,
              sectionType: 'spot-object', sourceApp: 'CraftStudio', abdCompatible: true,
              wrap: true, wrapMode: 'both', wrapShape: 'square',
            });
            if (obj) canvas.setActiveObject(obj);
          }
          // 1. Mini Section: Editable Schedule / Info Table
          else if (mode === 'table-section' && PC.buildTable && PC.defaultTable) {
            const tw = Math.min(pwMm * 0.78, 160);
            const tb = PC.buildTable(PC.defaultTable({
              text: `Time / Item | Description | Notes\n4:00 PM | Welcome & Reception | Main Hall\n5:30 PM | Dinner & Toast | Pavilion\n7:30 PM | Music & Celebration | Garden`,
              cols: [26, 48, 26], w: tw, rowH: 8, size: 9,
              header: true, headFill: accent, headInk: badgeInk, stripe: surfaceCol, line: accent2, lw: 0.3, wrap: true,
            }));
            tb.set({
              left: px((pwMm - tw) / 2), top: px(phMm * 0.36),
              name: `Mini Section: ${cfg.title || 'Schedule'} Table`,
              sectionType: 'mini-table', sourceApp: 'CraftStudio', abdCompatible: true,
              wrap: true, wrapMode: 'both', wrapShape: 'square',
            });
            canvas.add(tb);
            canvas.setActiveObject(tb);
          }
          // 2. Mini Section: Editable Banner Block (Background strip + editable headline & subtitle)
          else if (mode === 'banner-only') {
            const bw = pwMm * 0.84, bh = 28, bx = (pwMm - bw) / 2, by = phMm * 0.14;
            const strip = PC.buildShape({
              type: 'rect', w: bw, h: bh, round: 6, fill: accent, stroke: accent2, sw: 0.6,
            });
            strip.set({ left: px(bx), top: px(by), name: 'Mini Section: Banner Backdrop', sectionType: 'mini-banner', sourceApp: 'CraftStudio', wrap: true });
            const hTxt = new window.fabric.IText(cfg.title || 'Featured Headline', {
              fontFamily: fam(cfg.headFont || 'Playfair Display'), fontSize: ptPx(18), fontWeight: 'bold',
              fill: badgeInk, left: px(pwMm / 2), top: px(by + 10), originX: 'center', originY: 'center',
              kind: 'text', name: 'Mini Section: Banner Title', sectionType: 'mini-banner', wrap: false,
            });
            const sTxt = new window.fabric.IText(cfg.subtitle || 'Subheading & details', {
              fontFamily: fam(cfg.bodyFont || 'Libre Baskerville'), fontSize: ptPx(10), fontStyle: 'italic',
              fill: surfaceCol, left: px(pwMm / 2), top: px(by + 21), originX: 'center', originY: 'center',
              kind: 'text', name: 'Mini Section: Banner Subtitle', sectionType: 'mini-banner', wrap: false,
            });
            canvas.add(strip, hTxt, sTxt);
            canvas.setActiveObject(hTxt);
          }
          // 3. Mini Section: Ornamental Divider
          else if (mode === 'divider-only') {
            const dw = pwMm * 0.68, dh = 12;
            const divImg = await placeSvgAtExactMm(svg, dw, dh, pwMm / 2, phMm * 0.5, {
              kind: 'image', name: 'Mini Section: Ornamental Divider', sectionType: 'mini-divider', sourceApp: 'CraftStudio', abdCompatible: true, wrap: true,
            });
            if (divImg) canvas.setActiveObject(divImg);
          }
          // 4. Full-Page Border Layer Only (matched to exact page W × H & Document DPI)
          else if (mode === 'border-only') {
            const bImg = await placeSvgAtExactMm(borderSvg || svg, pwMm, phMm, pwMm / 2, phMm / 2, {
              kind: 'parametric-border', name: `Full-Page Border (${cfg.border || 'Frame'})`,
              sectionType: 'full-border', sourceApp: 'CraftStudio', abdCompatible: true, toBack: true,
            });
            if (bImg) canvas.setActiveObject(bImg);
          }
          // 5. Full-Page Editable Template (Individual Editable Objects matched to exact page W × H & DPI!)
          else {
            pnl.bg = bgCol;
            canvas.backgroundColor = bgCol;

            // 5a. Separate Full-Page Border Layer at exact page dimensions & Document DPI (swappable with ABDCraft!)
            if (borderSvg && cfg.border && cfg.border !== 'none') {
              await placeSvgAtExactMm(borderSvg, pwMm, phMm, pwMm / 2, phMm / 2, {
                kind: 'parametric-border', name: `Border Frame (${cfg.border})`,
                sectionType: 'full-page-border', sourceApp: 'CraftStudio', abdCompatible: true, toBack: true,
                craftMeta: { app: 'craftstudio', format: cfg.format || 'invitation', border: cfg.border, smartId: 'so_cst_bdr_' + Date.now().toString(36) },
              });
            }

            // 5b. Individual Editable Typography & Callout Components scaled & fit cleanly to ANY active page W × H
            const safeW = Math.max(30, pwMm * 0.78);
            const scaleRef = Math.min(pwMm / 170, phMm / 220);
            const isSmall = pwMm < 120 || phMm < 120;
            const addBox = (txt, opts) => {
              if (!String(txt || '').trim()) return null;
              const t = new window.fabric.Textbox(String(txt), {
                width: px(opts.wMm || safeW),
                originX: 'center', originY: 'center', textAlign: 'center',
                kind: 'text', sourceApp: 'CraftStudio', wrap: false, ...opts,
              });
              canvas.add(t);
              return t;
            };

            const isCal = cfg.format === 'calendar';
            const isForm = cfg.format === 'forms';
            const isCert = cfg.format === 'certificate';
            const topShift = (isCal || isForm) ? 0.52 : 1.0;

            addBox(cfg.kicker, {
              name: 'Template: Kicker', fontFamily: fam(cfg.bodyFont || 'Oswald'),
              fontSize: ptPx(Math.max(isSmall ? 6 : 8, 10 * scaleRef)), charSpacing: 120, fill: accent2,
              left: px(pwMm / 2), top: px(phMm * (isCal || isForm ? 0.09 : 0.16)),
            });
            const headObj = addBox(cfg.title, {
              name: 'Template: Headline', fontFamily: fam(cfg.headFont || 'Playfair Display'),
              fontSize: ptPx(Math.max(isSmall ? 12 : 18, Math.min(36, 30 * scaleRef))), fontWeight: 'bold', fill: ink,
              left: px(pwMm / 2), top: px(phMm * (isCal || isForm ? 0.155 : 0.27)),
              craftMeta: { app: 'wordfx', text: String(cfg.title || ''), font: cfg.headFont || 'Playfair Display', smartId: 'so_cst_head_' + Date.now().toString(36) },
            });
            addBox(cfg.subtitle, {
              name: 'Template: Subtitle', fontFamily: fam(cfg.bodyFont || 'Libre Baskerville'),
              fontSize: ptPx(Math.max(isSmall ? 7 : 9.5, 12.5 * scaleRef)), fontStyle: 'italic', fill: muted,
              left: px(pwMm / 2), top: px(phMm * (isCal || isForm ? 0.215 : 0.36)),
            });

            // Editable ornamental rule
            const ruleW = pwMm * 0.42;
            const rule = PC.buildShape({ type: 'line', w: ruleW, h: 0, stroke: accent, sw: 0.6 });
            rule.set({ left: px((pwMm - ruleW) / 2), top: px(phMm * (isCal || isForm ? 0.255 : 0.42)), name: 'Template: Divider Rule', sourceApp: 'CraftStudio', wrap: false });
            canvas.add(rule);

            // Format-specific native editable components (Calendar grid / Business Form table / Standard body)
            if (isCal && PC.buildCalendar) {
              const now = new Date();
              const calW = pwMm * 0.84, calH = phMm * 0.56;
              const calObj = PC.buildCalendar({
                year: now.getFullYear(), month: now.getMonth(), start: 0, w: calW, h: calH,
                font: 'Georgia', titleFont: 'Playfair Display', accent: accent,
                notes: { 1: 'Studio Kickoff', 15: 'Gallery Night', 22: 'Press Run' },
              });
              calObj.set({ left: px((pwMm - calW) / 2), top: px(phMm * 0.29), name: 'Template: Editable Calendar Grid', sourceApp: 'CraftStudio' });
              canvas.add(calObj);
            } else if (isForm && PC.buildTable && PC.defaultTable) {
              const tw = pwMm * 0.82;
              const tb = PC.buildTable(PC.defaultTable({
                w: tw, rowH: Math.max(7.5, 9.5 * scaleRef), font: 'Segoe UI', size: Math.max(7.5, 9 * scaleRef),
                header: true, headFill: accent, headInk: badgeInk, stripe: surfaceCol, line: accent2, lw: 0.3,
                cols: [48, 14, 18, 20], right: [1, 2, 3],
                text: 'Description / Deliverable | Qty | Rate | Amount\nCustom Typography & Vector Layout | 1 | $450.00 | $450.00\n300 DPI Print Production & Proofing | 250 | $2.40 | $600.00\nFoil Seal & Finishing | 1 | $180.00 | $180.00\nTOTAL DUE | | | $1,230.00',
              }));
              tb.set({ left: px((pwMm - tw) / 2), top: px(phMm * 0.30), name: 'Template: Editable Form Table', sourceApp: 'CraftStudio', wrap: false });
              canvas.add(tb);
            } else if (String(cfg.body || '').trim()) {
              addBox(cfg.body, {
                wMm: pwMm * 0.68, fontFamily: fam(cfg.bodyFont || 'Libre Baskerville'),
                fontSize: ptPx(Math.max(isSmall ? 6.5 : 9, 11 * scaleRef)), lineHeight: 1.45,
                fill: ink, left: px(pwMm / 2), top: px(phMm * 0.54),
                name: 'Template: Body Copy', wrap: true,
              });
            }

            // Editable Date / Venue / Meta Callout Box (reads cfg.meta, cfg.details, or cfg.date!)
            const dateStr = String(cfg.meta || cfg.details || cfg.date || '').trim();
            if (dateStr && !isCal) {
              const bw = pwMm * 0.74, bh = Math.max(isSmall ? 10 : 14, 18 * scaleRef);
              const dateBox = PC.buildShape({
                type: 'rect', w: bw, h: bh, round: 6,
                fill: surfaceCol, stroke: accent2, sw: 0.45, dash: cfg.format === 'flyer',
                text: dateStr, font: cfg.bodyFont || 'Libre Baskerville',
                size: Math.max(isSmall ? 6.5 : 8.5, 10 * scaleRef), color: ink, align: 'center', valign: 'middle', pad: 2,
              });
              dateBox.set({ left: px((pwMm - bw) / 2), top: px(phMm * (isForm ? 0.73 : 0.68)), name: 'Template: Details / Callout Box', sectionType: 'callout-box', sourceApp: 'CraftStudio', wrap: true });
              canvas.add(dateBox);
            }

            // Certificate Dual Signature Lines
            if (isCert) {
              const sigY = phMm * 0.83, sigW = pwMm * 0.24;
              const s1 = PC.buildShape({ type: 'line', w: sigW, h: 0, stroke: accent, sw: 0.55 });
              s1.set({ left: px(pwMm * 0.14), top: px(sigY), name: 'Template: Left Signature Line', sourceApp: 'CraftStudio' });
              const s2 = PC.buildShape({ type: 'line', w: sigW, h: 0, stroke: accent, sw: 0.55 });
              s2.set({ left: px(pwMm * 0.62), top: px(sigY), name: 'Template: Right Signature Line', sourceApp: 'CraftStudio' });
              canvas.add(s1, s2);
            }

            addBox(cfg.footer, {
              name: 'Template: Footer / RSVP', fontFamily: fam(cfg.bodyFont || 'Segoe UI'),
              fontSize: ptPx(Math.max(isSmall ? 6 : 8, 9.2 * scaleRef)), fill: accent2,
              left: px(pwMm / 2), top: px(phMm * (isCert ? 0.875 : 0.885)),
            });

            // 5b-2. Place enabled Stamps (Wax Seal, Monogram Crest, Spiro Watermark) as individual editable 300-DPI Smart Objects!
            const stamps = cfg.stamps || {};
            if (window.CraftDesignKit && typeof window.CraftDesignKit.renderItem === 'function') {
              const sealMm = Math.max(16, Math.min(34, Math.min(pwMm, phMm) * 0.16));
              if (stamps.waxseal) {
                const sealOut = window.CraftDesignKit.renderItem('clipart', 'wax-seal', { primary: accent2, accent: '#ffffff', width: 240, height: 240 });
                await placeSvgAtExactMm(sealOut.svg, sealMm, sealMm, isCert ? pwMm * 0.5 : pwMm * 0.84, phMm * 0.81, {
                  kind: 'image', name: 'Template: Wax Seal Emblem', sourceApp: 'CraftStudio',
                  craftMeta: { app: 'designkit', tab: 'clipart', id: 'wax-seal', primary: accent2, accent: '#ffffff', strokeW: 3, smartId: 'so_seal_' + Date.now().toString(36) },
                });
              }
              if (stamps.crest) {
                const crOut = window.CraftDesignKit.renderItem('clipart', 'geo-rosette', { primary: accent, accent: accent2, width: 240, height: 240 });
                const crX = (isForm || isCal) ? pwMm * 0.14 : pwMm * 0.5;
                const crY = (isForm || isCal) ? phMm * 0.135 : phMm * 0.085;
                await placeSvgAtExactMm(crOut.svg, sealMm * 0.85, sealMm * 0.85, crX, crY, {
                  kind: 'image', name: 'Template: Crest Emblem', sourceApp: 'CraftStudio',
                  craftMeta: { app: 'designkit', tab: 'clipart', id: 'geo-rosette', primary: accent, accent: accent2, strokeW: 2.5, smartId: 'so_crest_' + Date.now().toString(36) },
                });
              }
            }

            // 5c. Convert any custom Craft Studio shapes/objects using EXACT format dimensions (_fmtW × _fmtH)
            const fW = Number(cfg._fmtW) || 500, fH = Number(cfg._fmtH) || 700;
            if (Array.isArray(cfg.objects) && cfg.objects.length) {
              cfg.objects.forEach((o, idx) => {
                const oxMm = ((o.x || fW / 2) / fW) * pwMm;
                const oyMm = ((o.y || fH / 2) / fH) * phMm;
                const owMm = Math.max(8, ((o.w || 90) / fW) * pwMm);
                const ohMm = Math.max(8, ((o.h || 60) / fH) * phMm);
                const shType = o.type === 'circle' || o.type === 'oval' ? 'ellipse' : o.type === 'star' ? 'star' : o.type === 'diamond' ? 'diamond' : 'rect';
                const sh = PC.buildShape({
                  type: shType, w: owMm, h: ohMm, round: o.type === 'pill' ? 20 : 4,
                  fill: o.fill || accent, stroke: o.stroke || accent2, sw: 0.5,
                  text: o.text || '', color: badgeInk, size: Math.max(7, 10 * scaleRef),
                });
                sh.set({
                  left: px(oxMm), top: px(oyMm), originX: 'center', originY: 'center', angle: o.rot || 0,
                  name: `Studio Object: ${o.type || 'shape'} #${idx + 1}`, sourceApp: 'CraftStudio', wrap: true,
                });
                canvas.add(sh);
              });
            }

            if (headObj) canvas.setActiveObject(headObj);
          }

          canvas.requestRenderAll();
          if (PC.flow) PC.flow(canvas, PC.cur);
          if (PC.saveState) PC.saveState();
          if (PC.changed) PC.changed();
          if (PC.ui && PC.ui.refreshLayers) PC.ui.refreshLayers();
          if (PC.ui && PC.ui.showProps) PC.ui.showProps();
        } catch (err) {
          console.error('[PressCraft Studio Hook]', err);
        }
      },
    }, extraOpts || {}));
  }

  function openLive3DPreview() {
    const canvas = document.getElementById('c');
    if (!canvas) return;
    let dataUrl = '';
    try { dataUrl = canvas.toDataURL('image/png'); } catch { return; }

    const old = document.getElementById('pc-3d-ov');
    if (old) old.remove();

    const ov = document.createElement('div');
    ov.id = 'pc-3d-ov'; ov.className = 'pc-3d-ov';

    const stage = document.createElement('div'); stage.className = 'pc-3d-stage';
    const img = document.createElement('img');
    img.src = dataUrl; img.alt = 'Live Print Proof Preview'; img.className = 'pc-3d-sheet desk-angle';
    stage.appendChild(img);

    const bar = document.createElement('div'); bar.className = 'pc-3d-bar';
    const mk = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pro-btn'; b.textContent = txt; b.onclick = fn; return b; };
    bar.append(
      mk('Flat Proof', () => { img.className = 'pc-3d-sheet'; }),
      mk('Desk Angle', () => { img.className = 'pc-3d-sheet desk-angle'; }),
      mk('Fold Angle', () => { img.className = 'pc-3d-sheet fold-angle'; }),
      mk('Dark Pasteboard', () => { stage.className = 'pc-3d-stage'; }),
      mk('Oak Surface', () => { stage.className = 'pc-3d-stage oak'; }),
      mk('Linen Surface', () => { stage.className = 'pc-3d-stage linen'; }),
      mk('Close', () => ov.remove()),
    );
    ov.append(stage, bar);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
  }

  function buildPrecisionChrome() {
    const desk = document.getElementById('desk');
    const work = document.querySelector('.work');
    const frame = document.getElementById('frame');
    const app = document.getElementById('app');
    if (!desk || !work || document.getElementById('pc-pro-bar')) return;

    let guides = null;
    if (frame) {
      guides = document.createElement('div');
      guides.className = 'pc-guides-overlay';
      guides.innerHTML = '<div class="pc-guide-bleed"></div><div class="pc-guide-cols"><span></span><span></span><span></span></div>';
      frame.appendChild(guides);
    }

    // 18px Precision Rulers — aligned to exact physical page origin (0,0) & scaled by true px/mm (immune to monitor DPI / zoom)
    const UNIT_ORDER = ['in', 'mm', 'cm', 'cc', 'pc', 'pt'];
    let rulerUnit = 'in';
    try { const su = localStorage.getItem('presscraft-margin-unit'); if (UNIT_ORDER.includes(su)) rulerUnit = su; } catch {}
    const corner = document.createElement('button');
    corner.type = 'button'; corner.className = 'pc-ruler-corner'; corner.textContent = rulerUnit;
    corner.title = 'Click to cycle units (in / mm / cm / cc / pc / pt) or right-click for menu';
    corner.style.cssText = 'border:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);cursor:pointer;padding:0';

    const topR = document.createElement('div'); topR.className = 'pc-ruler-top';
    const leftR = document.createElement('div'); leftR.className = 'pc-ruler-left';

    function getPhysMetrics() {
      const p = window.PC && window.PC.doc && window.PC.doc.panels && window.PC.doc.panels[window.PC.cur];
      const c = document.getElementById('c');
      const cr = c && c.getBoundingClientRect();
      if (p && p.w > 0 && p.h > 0 && cr && cr.width > 10 && cr.height > 10) {
        return { p, cr, pxPerMmX: cr.width / p.w, pxPerMmY: cr.height / p.h };
      }
      return null;
    }

    function drawRulers() {
      const savedU = localStorage.getItem('presscraft-margin-unit');
      if (savedU && UNIT_ORDER.includes(savedU)) rulerUnit = savedU;
      corner.textContent = rulerUnit;
      const m = getPhysMetrics();
      const tr = topR.getBoundingClientRect(), lr = leftR.getBoundingClientRect();
      const rw = Math.max(400, Math.round(tr.width || 1400));
      const rh = Math.max(300, Math.round(lr.height || 1000));
      const uDef = (window.PC && window.PC.UNITS && window.PC.UNITS[rulerUnit]) || { mmPerUnit: 25.4 };

      // Pick major step in chosen unit so major labels stay clean (>= 34 px apart) at any zoom!
      const pxPerMmX = m ? m.pxPerMmX : (96 / 25.4);
      const pxPerMmY = m ? m.pxPerMmY : (96 / 25.4);
      const originX = m ? (m.cr.left - tr.left) : 0;
      const originY = m ? (m.cr.top - lr.top) : 0;
      const unitPxX = uDef.mmPerUnit * pxPerMmX;
      const unitPxY = uDef.mmPerUnit * pxPerMmY;

      const pickStep = (upx) => {
        const cands = rulerUnit === 'mm' || rulerUnit === 'pt' ? [5, 10, 20, 25, 50, 100, 200] : [0.5, 1, 2, 5, 10, 20, 50];
        for (const s of cands) if (s * upx >= 34) return s;
        return cands[cands.length - 1];
      };
      const stepU_X = pickStep(unitPxX), stepPxX = stepU_X * unitPxX;
      const stepU_Y = pickStep(unitPxY), stepPxY = stepU_Y * unitPxY;
      const subs = rulerUnit === 'in' ? 4 : 5;

      let topTicks = '', leftTicks = '';
      const startIX = Math.floor(-originX / stepPxX) - 1;
      const endIX = Math.ceil((rw - originX) / stepPxX) + 1;
      for (let i = startIX; i <= endIX; i++) {
        const x = originX + i * stepPxX;
        const val = i * stepU_X;
        const lbl = Number.isInteger(val) ? String(val) : val.toFixed(1);
        topTicks += `<line x1="${x.toFixed(1)}" y1="0" x2="${x.toFixed(1)}" y2="18" stroke="currentColor" stroke-width="${val === 0 ? 1.4 : 1}" opacity="${val === 0 ? .9 : .55}"/>`
          + `<text x="${(x + 2.5).toFixed(1)}" y="9" fill="currentColor" font-size="8" font-family="Segoe UI,system-ui,sans-serif">${lbl}</text>`;
        for (let q = 1; q < subs; q++) {
          const qx = x + (q * stepPxX) / subs, h = (subs === 4 && q === 2) ? 9 : 5;
          topTicks += `<line x1="${qx.toFixed(1)}" y1="${18 - h}" x2="${qx.toFixed(1)}" y2="18" stroke="currentColor" stroke-width="0.7" opacity=".38"/>`;
        }
      }
      const startIY = Math.floor(-originY / stepPxY) - 1;
      const endIY = Math.ceil((rh - originY) / stepPxY) + 1;
      for (let i = startIY; i <= endIY; i++) {
        const y = originY + i * stepPxY;
        const val = i * stepU_Y;
        const lbl = Number.isInteger(val) ? String(val) : val.toFixed(1);
        leftTicks += `<line x1="0" y1="${y.toFixed(1)}" x2="18" y2="${y.toFixed(1)}" stroke="currentColor" stroke-width="${val === 0 ? 1.4 : 1}" opacity="${val === 0 ? .9 : .55}"/>`
          + `<text x="1.5" y="${(y + 9).toFixed(1)}" fill="currentColor" font-size="7.5" font-family="Segoe UI,system-ui,sans-serif">${lbl}</text>`;
        for (let q = 1; q < subs; q++) {
          const qy = y + (q * stepPxY) / subs, w = (subs === 4 && q === 2) ? 9 : 5;
          leftTicks += `<line x1="${18 - w}" y1="${qy.toFixed(1)}" x2="18" y2="${qy.toFixed(1)}" stroke="currentColor" stroke-width="0.7" opacity=".38"/>`;
        }
      }
      // Preserve marker overlays while updating SVG ticks cleanly
      let tSvg = topR.querySelector('svg.pc-r-svg');
      if (!tSvg) { topR.insertAdjacentHTML('afterbegin', '<svg class="pc-r-svg" xmlns="http://www.w3.org/2000/svg" style="color:var(--ruler-ink)"></svg><div class="pc-tick-x" id="pc-tick-x"></div>'); tSvg = topR.querySelector('svg.pc-r-svg'); }
      tSvg.setAttribute('viewBox', `0 0 ${rw} 18`); tSvg.innerHTML = topTicks;

      let lSvg = leftR.querySelector('svg.pc-r-svg');
      if (!lSvg) { leftR.insertAdjacentHTML('afterbegin', '<svg class="pc-r-svg" xmlns="http://www.w3.org/2000/svg" style="color:var(--ruler-ink)"></svg><div class="pc-tick-y" id="pc-tick-y"></div>'); lSvg = leftR.querySelector('svg.pc-r-svg'); }
      lSvg.setAttribute('viewBox', `0 0 18 ${rh}`); lSvg.innerHTML = leftTicks;
    }
    window.PressCraftRedrawRulers = drawRulers;
    drawRulers();
    corner.onclick = () => {
      const idx = UNIT_ORDER.indexOf(rulerUnit);
      rulerUnit = UNIT_ORDER[(idx + 1) % UNIT_ORDER.length];
      if (window.PressCraftMarginsTabs && window.PressCraftMarginsTabs.setUnit) window.PressCraftMarginsTabs.setUnit(rulerUnit);
      else { try { localStorage.setItem('presscraft-margin-unit', rulerUnit); } catch {} }
      drawRulers();
      updateSheetSize();
    };

    // Monochrome Vector 38px Left Tool Strip
    const strip = document.createElement('div');
    strip.className = 'pc-toolstrip';
    const addTool = (svg, title, fn, cls) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = svg; b.title = title;
      if (cls) b.className = cls;
      b.onclick = () => fn(b);
      strip.appendChild(b); return b;
    };
    const addHr = () => strip.appendChild(document.createElement('hr'));

    // Unified Color-Coded Left/Right Dockable Panel Manager (Assets, Layers, Colors, Properties)
    const railL = document.createElement('div'); railL.id = 'pc-rail-left'; railL.className = 'pc-edge-rail left';
    const railR = document.createElement('div'); railR.id = 'pc-rail-right'; railR.className = 'pc-edge-rail right';
    work.append(railL, railR);

    let btnLeftTool = null, btnRightTool = null, btnStaticTool = null;
    let isStaticCanvas = false;
    try { isStaticCanvas = localStorage.getItem('presscraft-static-center') === '1'; } catch {}
    let savedSides = {};
    try { savedSides = JSON.parse(localStorage.getItem('presscraft-dock-sides-v1') || '{}') || {}; } catch {}

    const panels = new Map();

    const triggerRefit = () => {
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
        const fitBtn = document.querySelector('.zb-fit');
        if (fitBtn && !isStaticCanvas) fitBtn.click();
      }, 175);
    };

    const syncWorkPadding = () => {
      let hasL = false, hasR = false;
      panels.forEach((p) => {
        if (p.open) {
          if (p.side === 'left') hasL = true;
          else hasR = true;
        }
      });
      work.classList.toggle('pc-has-left', hasL);
      work.classList.toggle('pc-has-right', hasR);
      const pAssets = panels.get('assets'), pProps = panels.get('props');
      if (btnLeftTool && pAssets) btnLeftTool.classList.toggle('on', pAssets.open);
      if (btnRightTool && pProps) btnRightTool.classList.toggle('on', pProps.open);
    };

    const setStaticCanvas = (on) => {
      isStaticCanvas = !!on;
      work.classList.toggle('pc-static-canvas', isStaticCanvas);
      if (btnStaticTool) {
        btnStaticTool.classList.toggle('on', isStaticCanvas);
        btnStaticTool.title = isStaticCanvas
          ? 'Canvas Position: STATIC (locked in place — click for Auto-Center to View Space)'
          : 'Canvas Position: AUTO-CENTER (shifts to optimize view space — click to Keep Static)';
      }
      try { localStorage.setItem('presscraft-static-center', isStaticCanvas ? '1' : '0'); } catch {}
      triggerRefit();
    };

    function syncPanelDom(p) {
      p.el.dataset.dockSide = p.side;
      p.el.classList.toggle('pc-dock-hidden', !p.open);
      p.tab.hidden = p.open;
      p.tab.textContent = p.side === 'left' ? `▸ ${p.tabLabel}` : `◂ ${p.tabLabel}`;
      p.tab.title = `Open ${p.label} (${p.side} border)`;
      const targetRail = p.side === 'left' ? railL : railR;
      if (p.tab.parentNode !== targetRail) targetRail.appendChild(p.tab);
      const hd = p.el.querySelector('.pc-flt-hd');
      if (hd) {
        const mv = hd.querySelector('.pc-flt-move');
        const mn = hd.querySelector('.pc-flt-min');
        if (mv) mv.title = p.side === 'left' ? 'Move panel to right border' : 'Move panel to left border';
        if (mn) mn.textContent = p.side === 'left' ? '◂ Hide' : 'Hide ▸';
      }
    }

    function setPanelOpen(id, open, silent) {
      const p = panels.get(id);
      if (!p) return;
      if (open) {
        // Minimize other open panels on the SAME side so they never overlap
        panels.forEach((other) => {
          if (other.id !== id && other.side === p.side && other.open) {
            other.open = false;
            syncPanelDom(other);
          }
        });
      }
      p.open = !!open;
      syncPanelDom(p);
      if (p.open && p.onOpen) p.onOpen();
      try { localStorage.setItem(`presscraft-dock-open-${id}`, p.open ? '1' : '0'); } catch {}
      syncWorkPadding();
      if (!silent && !isStaticCanvas) triggerRefit();
    }

    function flipPanelSide(id) {
      const p = panels.get(id);
      if (!p) return;
      const nextSide = p.side === 'left' ? 'right' : 'left';
      p.side = nextSide;
      savedSides[id] = nextSide;
      try { localStorage.setItem('presscraft-dock-sides-v1', JSON.stringify(savedSides)); } catch {}
      if (p.open) {
        panels.forEach((other) => {
          if (other.id !== id && other.side === nextSide && other.open) {
            other.open = false;
            syncPanelDom(other);
          }
        });
      }
      syncPanelDom(p);
      syncWorkPadding();
      if (!isStaticCanvas) triggerRefit();
    }

    function buildDockHeader(p) {
      const hd = document.createElement('div');
      hd.className = 'pc-flt-hd';
      if (p.stickyHeader) hd.style.cssText = 'position:sticky;top:0;z-index:10;margin:0;width:100%';
      const ttl = document.createElement('span');
      ttl.textContent = p.label;
      const acts = document.createElement('div');
      acts.className = 'pc-flt-acts';
      if (p.extraHeaderBtns) p.extraHeaderBtns(acts);
      const bMove = document.createElement('button');
      bMove.type = 'button'; bMove.className = 'pc-flt-move'; bMove.textContent = '⇄';
      bMove.title = p.side === 'left' ? 'Move panel to right border' : 'Move panel to left border';
      bMove.onclick = (e) => { e.stopPropagation(); flipPanelSide(p.id); };
      const bMin = document.createElement('button');
      bMin.type = 'button'; bMin.className = 'pc-flt-min';
      bMin.textContent = p.side === 'left' ? '◂ Hide' : 'Hide ▸';
      bMin.title = 'Minimize to border tab';
      bMin.onclick = (e) => { e.stopPropagation(); setPanelOpen(p.id, false); };
      acts.append(bMove, bMin);
      hd.append(ttl, acts);
      return hd;
    }

    function registerDock(cfg) {
      if (!cfg || !cfg.el || panels.has(cfg.id)) return;
      const el = cfg.el;
      el.classList.add('pc-dock-panel');
      el.style.setProperty('--dock-accent', cfg.accent || '#0d7377');
      el.style.setProperty('--dock-hi', cfg.hi || '#14b8a6');
      if (el.parentNode !== work) work.appendChild(el);

      const tab = document.createElement('button');
      tab.id = `pc-tab-${cfg.id}`; tab.type = 'button'; tab.className = 'pc-edge-tab';
      tab.style.setProperty('--dock-accent', cfg.accent || '#0d7377');
      tab.style.setProperty('--dock-hi', cfg.hi || '#14b8a6');
      tab.onclick = () => setPanelOpen(cfg.id, true);

      const side = savedSides[cfg.id] || cfg.defaultSide || 'left';
      let initOpen = !!cfg.defaultOpen;
      if (window.innerWidth <= 980) initOpen = false;
      else {
        try {
          const sv = localStorage.getItem(`presscraft-dock-open-${cfg.id}`);
          if (sv !== null) initOpen = sv === '1';
        } catch {}
      }

      const p = { ...cfg, el, tab, side, open: initOpen };
      panels.set(cfg.id, p);

      const ensureHd = () => {
        if (!el.querySelector('.pc-flt-hd')) {
          el.prepend(buildDockHeader(p));
          syncPanelDom(p);
        }
      };
      ensureHd();
      if (cfg.observeHeader) {
        new MutationObserver(() => ensureHd()).observe(el, { childList: true });
      }
      syncPanelDom(p);
      syncWorkPadding();
      return p;
    }

    window.PressCraftDock = {
      register: registerDock,
      setOpen: setPanelOpen,
      flipSide: flipPanelSide,
      toggle(id) { const p = panels.get(id); if (p) setPanelOpen(id, !p.open); },
      get(id) { return panels.get(id); },
    };

    const leftSide = document.querySelector('.side.left') || document.getElementById('left');
    const rightSide = document.querySelector('.side.right') || document.getElementById('props');
    if (leftSide) {
      registerDock({ id: 'assets', label: 'Pages & Assets', tabLabel: 'ASSETS', el: leftSide, defaultSide: 'left', defaultOpen: true, accent: '#0d7377', hi: '#14b8a6' });
    }
    if (rightSide) {
      registerDock({ id: 'props', label: 'Properties', tabLabel: 'PROPS', el: rightSide, defaultSide: 'right', defaultOpen: true, accent: '#b45309', hi: '#f59e0b', stickyHeader: true, observeHeader: true });
    }

    btnLeftTool = addTool(ICO.leftPane, 'Toggle Left Pages & Assets Pane', () => window.PressCraftDock.toggle('assets'), 'on');
    btnRightTool = addTool(ICO.rightPane, 'Toggle Right Properties Inspector', () => window.PressCraftDock.toggle('props'), 'on');
    btnStaticTool = addTool(ICO.pinStatic, 'Canvas Position: AUTO-CENTER (click to Keep Static)', () => setStaticCanvas(!isStaticCanvas));
    btnStaticTool.id = 'pc-btn-static-center';
    work.classList.toggle('pc-static-canvas', isStaticCanvas);
    if (btnStaticTool) btnStaticTool.classList.toggle('on', isStaticCanvas);
    syncWorkPadding();

    addHr();
    addTool(ICO.pages, 'Pages & Spreads', () => { setPanelOpen('assets', true); document.querySelector('.tab[data-tab="pages"]')?.click(); });
    addTool(ICO.assets, 'Picture & Graphic Assets', () => { setPanelOpen('assets', true); document.querySelector('.tab[data-tab="art"]')?.click(); });
    addTool(ICO.borders, 'Page & Frame Borders', () => { setPanelOpen('assets', true); document.querySelector('.tab[data-tab="borders"]')?.click(); });
    addTool(ICO.pattern, 'Geometric & Procedural Patterns', () => { setPanelOpen('assets', true); document.querySelector('.tab[data-tab="magic"]')?.click(); });
    addTool(ICO.glyphs, 'Glyphs & Symbols', () => { setPanelOpen('assets', true); document.querySelector('.tab[data-tab="dingbats"]')?.click(); });
    addHr();
    addTool(ICO.studio, 'Publication Templates, Spirograph & Stationery', () => openStudio());
    addTool(ICO.borderLab, 'Border Designer (16-Spot / 386 Vector Icons)', () => {
      if (window.PC && window.PC.ui && window.PC.ui.openBorderDesigner) { window.PC.ui.openBorderDesigner(); return; }
      const tab = document.querySelector('.tab[data-tab="borders"]'); if (tab) tab.click();
      const ownBtn = document.querySelector('#my-borders button');
      if (ownBtn) ownBtn.click();
    });
    addTool(ICO.paramBorder, 'ABDCraft — Art Border Decorations Craft (Plugin Slot)', () => {
      openBorderStudioPlugin('border');
    });
    addTool(ICO.proof3d, '3D Print Proof Preview', openLive3DPreview);
    addHr();
    addTool(ICO.bleed, 'Toggle Bleed & Safe-Margin Guides', (b) => { if (guides) b.classList.toggle('on', guides.classList.toggle('show-bleed')); });
    addTool(ICO.cols, 'Toggle 3-Column / Tri-Fold Guides', (b) => { if (guides) b.classList.toggle('on', guides.classList.toggle('show-cols')); });
    addTool(ICO.layers, 'Layers & Object Stack (DesignCraft)', () => window.PressCraftDesignPub && window.PressCraftDesignPub.openLayersPanel());
    addTool(ICO.tree, 'Intelligent Content & Section Tree', () => window.PressCraftContentTree && window.PressCraftContentTree.open());

    // Concise 26px Top Measurement & Control Strip
    const bar = document.createElement('div');
    bar.id = 'pc-pro-bar'; bar.className = 'pc-pro-bar';

    const xy = document.createElement('div');
    xy.className = 'pc-xy';
    xy.innerHTML = '<span>X <b id="pc-mx">0.00 in</b></span><span>Y <b id="pc-my">0.00 in</b></span>';

    const dpiSel = document.createElement('select');
    dpiSel.id = 'pc-dpi-sel';
    dpiSel.title = 'Document Resolution (DPI) — applies to Print, PDF, PNG/JPEG export, Image DPI checks & Craft Studio';
    dpiSel.style.cssText = 'height:20px;border:1px solid var(--line);border-radius:4px;background:var(--bg);color:var(--fg);font:600 10.5px/1 inherit;padding:0 4px;cursor:pointer';
    [72, 96, 150, 200, 300, 600, 1200, 2400].forEach((v) => {
      const o = document.createElement('option'); o.value = String(v); o.textContent = `${v} DPI`;
      if (v === 300) o.selected = true;
      dpiSel.appendChild(o);
    });
    const syncDpiSel = () => {
      if (!window.PC || !window.PC.doc || !window.PC.getDocDpi) return;
      const cur = window.PC.getDocDpi();
      if (!Array.from(dpiSel.options).some((o) => Number(o.value) === cur)) {
        const opt = document.createElement('option'); opt.value = String(cur); opt.textContent = `${cur} DPI`;
        dpiSel.appendChild(opt);
      }
      dpiSel.value = String(cur);
      const p = window.PC.doc.panels && window.PC.doc.panels[window.PC.cur];
      if (p && window.PC.pagePixels) {
        const pxSz = window.PC.pagePixels(p, cur);
        dpiSel.title = `Document Resolution: ${cur} DPI (${pxSz.w.toLocaleString()} × ${pxSz.h.toLocaleString()} px)`;
      }
    };
    dpiSel.onchange = () => {
      if (window.PC && window.PC.setDocDpi) {
        window.PC.setDocDpi(Number(dpiSel.value));
        if (window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps();
        syncDpiSel();
      }
    };
    if (window.PC && window.PC.on) {
      window.PC.on('dpi', syncDpiSel);
      window.PC.on('panel', syncDpiSel);
    }
    setTimeout(syncDpiSel, 500);

    const sep = document.createElement('span'); sep.className = 'pc-pro-sep';

    const bTpl = document.createElement('button');
    bTpl.type = 'button'; bTpl.className = 'pc-pro-btn pri'; bTpl.textContent = 'Templates';
    bTpl.title = 'Open Publication Templates, Spirograph Borders & Stationery Suite';
    bTpl.onclick = () => openStudio();

    const bParam = document.createElement('button');
    bParam.id = 'pc-btn-param-border';
    bParam.type = 'button'; bParam.className = 'pc-pro-btn'; bParam.textContent = 'ABDCraft';
    bParam.style.cssText = 'background:#0f766e;border-color:#14b8a6;color:#fff;font-weight:600';
    bParam.title = 'Open ABDCraft — Art Border Decorations Craft (Plugin Slot)';
    bParam.addEventListener('click', (e) => { e.stopPropagation(); openBorderStudioPlugin('border'); });

    const b3d = document.createElement('button');
    b3d.type = 'button'; b3d.className = 'pc-pro-btn'; b3d.textContent = '3D';
    b3d.title = '3D Proof Preview';
    b3d.onclick = openLive3DPreview;

    const bKeys = document.createElement('button');
    bKeys.id = 'pc-btn-shortcuts';
    bKeys.type = 'button'; bKeys.className = 'pc-pro-btn'; bKeys.textContent = '?';
    bKeys.title = 'Keyboard & Canvas Shortcuts (? or F1)';
    bKeys.onclick = openShortcutsHelp;

    const sp = document.createElement('div'); sp.className = 'pc-pro-sp';

    const bRib = document.createElement('button');
    bRib.type = 'button'; bRib.className = 'pc-pro-btn'; bRib.textContent = 'Ribbon ▴';
    bRib.title = 'Collapse or expand top ribbon';
    bRib.onclick = () => {
      if (!app) return;
      const c = app.classList.toggle('pc-compact-ribbon');
      bRib.textContent = c ? 'Ribbon ▾' : 'Ribbon ▴';
      bRib.classList.toggle('on', c);
    };

    bar.append(xy, sep, bTpl, bParam, b3d, bKeys, sp, bRib);
    bar.addEventListener('wheel', (e) => {
      if (bar.scrollWidth > bar.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        bar.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });
    desk.prepend(leftR, topR, corner, strip, bar);

    // Also inject a clean launch bar inside the Borders tab alongside classic 386-Icon Border Lab
    const tabBorders = document.getElementById('tab-borders');
    if (tabBorders && !document.getElementById('pc-tab-param-launch')) {
      const box = document.createElement('div');
      box.id = 'pc-tab-param-launch';
      box.style.cssText = 'padding:8px 8px 0;display:flex;gap:6px';
      box.innerHTML = `<button type="button" class="btn primary sm" id="pc-open-param-b" style="flex:1">ABDCraft (Art Border Plugin)</button>`;
      tabBorders.prepend(box);
      box.querySelector('#pc-open-param-b').onclick = () => openBorderStudioPlugin('border');
    }

    // Live Dual-Unit (in + mm/cm) X/Y & Sheet Dimension Readout
    const mx = document.getElementById('pc-mx');
    const my = document.getElementById('pc-my');
    const msz = document.getElementById('pc-msz');

    const fmtMmPair = (mm) => {
      const u = window._pcActiveUnit || rulerUnit || 'in';
      const dpi = (window.PC && window.PC.getDocDpi ? window.PC.getDocDpi() : 300) || 300;
      if (u === 'mm') return `${mm.toFixed(1)} mm`;
      if (u === 'cm') return `${(mm / 10).toFixed(2)} cm`;
      if (u === 'px') return `${Math.round((mm / 25.4) * dpi)} px`;
      if (u === 'pt') return `${((mm / 25.4) * 72).toFixed(0)} pt`;
      return `${(mm / 25.4).toFixed(2)} in`;
    };

    function updateSheetSize() {
      if (!msz) return;
      const p = window.PC && window.PC.doc && window.PC.doc.panels && window.PC.doc.panels[window.PC.cur];
      if (p && p.w > 0 && p.h > 0) {
        const wi = p.w / 25.4, hi = p.h / 25.4;
        msz.textContent = `${wi.toFixed(2)}×${hi.toFixed(2)}" (${p.w.toFixed(0)}×${p.h.toFixed(0)}mm)`;
        drawRulers();
        return;
      }
      const c = document.getElementById('c');
      if (c && c.width > 0) {
        const z = (window.PC && window.PC.zoom) || 1;
        const wi = (c.width / z) / 150, hi = (c.height / z) / 150;
        msz.textContent = `${wi.toFixed(2)}×${hi.toFixed(2)}" (${(wi * 25.4).toFixed(0)}×${(hi * 25.4).toFixed(0)}mm)`;
      }
    }
    setInterval(updateSheetSize, 1200);
    desk.addEventListener('scroll', drawRulers);
    window.addEventListener('resize', drawRulers);
    updateSheetSize();

    desk.addEventListener('mousemove', (e) => {
      const dr = desk.getBoundingClientRect();
      const tx = document.getElementById('pc-tick-x');
      const ty = document.getElementById('pc-tick-y');
      if (tx) tx.style.left = Math.max(0, Math.round(e.clientX - dr.left - 56)) + 'px';
      if (ty) ty.style.top = Math.max(0, Math.round(e.clientY - dr.top - 44)) + 'px';
      const m = getPhysMetrics();
      if (m && mx && my) {
        // Exact physical page coordinates (zoom- and monitor-DPI-independent!)
        const mmX = ((e.clientX - m.cr.left) / m.cr.width) * m.p.w;
        const mmY = ((e.clientY - m.cr.top) / m.cr.height) * m.p.h;
        mx.textContent = fmtMmPair(mmX);
        my.textContent = fmtMmPair(mmY);
      }
    });
  }

  /* --- Rebuilt Tabbed "New Publication" Start Hub (InDesign / Publisher / QuarkXPress style) --- */
  const HUB_TABS = [
    { id: 'all', label: 'All Publications' },
    { id: 'editorial', label: 'Editorial & Print' },
    { id: 'cards', label: 'Cards & Invitations' },
    { id: 'business', label: 'Business & Stationery' },
    { id: 'labels', label: 'Labels & Media' },
    { id: 'plan', label: 'Calendars' },
    { id: 'borders', label: 'Borders & Spirograph' },
  ];

  const SCHEMATIC = {
    broadsheet: '<svg viewBox="0 0 116 82"><rect x="4" y="4" width="53" height="74" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="59" y="4" width="53" height="74" rx="1.5" fill="#f8fafc" stroke="#0d9488" stroke-width="1.3"/><line x1="58" y1="4" x2="58" y2="78" stroke="#0d9488" stroke-dasharray="3 2" stroke-width="1.3"/><rect x="9" y="9" width="43" height="8" fill="#0d9488"/><rect x="9" y="21" width="13" height="51" fill="#e2e8f0"/><rect x="24" y="21" width="13" height="51" fill="#e2e8f0"/><rect x="39" y="21" width="13" height="51" fill="#e2e8f0"/><rect x="64" y="9" width="43" height="6" fill="#334155"/><rect x="64" y="19" width="20" height="24" fill="#cbd5e1"/><rect x="87" y="19" width="20" height="53" fill="#e2e8f0"/><rect x="64" y="47" width="20" height="25" fill="#e2e8f0"/></svg>',
    book: '<svg viewBox="0 0 92 86"><rect x="6" y="8" width="36" height="70" rx="1.5" fill="#132a33" stroke="#0d9488" stroke-width="1.2"/><rect x="42" y="8" width="8" height="70" fill="#0f172a" stroke="#c9a252" stroke-width="1"/><rect x="50" y="8" width="36" height="70" rx="1.5" fill="#0f2730" stroke="#0d9488" stroke-width="1.2"/><rect x="55" y="14" width="26" height="58" fill="none" stroke="#c9a252" stroke-width="0.9"/><rect x="59" y="24" width="18" height="5" fill="#ffffff"/><rect x="62" y="33" width="12" height="2" fill="#c9a252"/><rect x="60" y="59" width="16" height="3" fill="#5eead4"/><rect x="11" y="20" width="26" height="3" fill="#94a3b8"/><rect x="11" y="27" width="22" height="2" fill="#64748b"/><rect x="11" y="32" width="24" height="2" fill="#64748b"/><rect x="21" y="61" width="16" height="11" fill="#ffffff"/></svg>',
    pamphlet: '<svg viewBox="0 0 116 80"><polygon points="6,10 34,4 34,70 6,76" fill="#0f2d34" stroke="#0d9488" stroke-width="1.2"/><polygon points="34,4 62,10 62,76 34,70" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><polygon points="62,10 90,4 90,70 62,76" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/><polygon points="90,4 110,10 110,76 90,70" fill="#f0fdfa" stroke="#0d9488" stroke-width="1"/><rect x="12" y="22" width="16" height="4" fill="#c9a252"/><rect x="12" y="30" width="16" height="3" fill="#ffffff"/><rect x="40" y="18" width="16" height="4" fill="#0d9488"/><rect x="40" y="26" width="16" height="32" fill="#e2e8f0"/><rect x="68" y="18" width="16" height="18" fill="#cbd5e1"/><rect x="68" y="40" width="16" height="20" fill="#e2e8f0"/></svg>',
    magazine: '<svg viewBox="0 0 74 92"><rect x="8" y="6" width="60" height="82" rx="1.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/><rect x="4" y="3" width="60" height="82" rx="1.5" fill="#ffffff" stroke="#0d9488" stroke-width="1.3"/><rect x="4" y="3" width="60" height="17" rx="1" fill="#0f172a"/><rect x="12" y="8" width="44" height="6" fill="#ffffff" opacity=".92"/><rect x="10" y="25" width="48" height="32" rx="1" fill="#cbd5e1"/><rect x="10" y="62" width="32" height="5" fill="#0d9488"/><rect x="10" y="70" width="26" height="3" fill="#64748b"/><rect x="44" y="65" width="14" height="14" rx="1" fill="#077568"/></svg>',
    legal: '<svg viewBox="0 0 62 96"><rect x="4" y="4" width="54" height="88" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="9" y="9" width="44" height="8" rx="1" fill="#0d9488"/><rect x="9" y="22" width="44" height="18" rx="1" fill="#cbd5e1"/><rect x="9" y="45" width="20" height="41" fill="#e2e8f0"/><rect x="33" y="45" width="20" height="41" fill="#e2e8f0"/></svg>',
    newsletter: '<svg viewBox="0 0 70 90"><rect x="4" y="4" width="62" height="82" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="9" y="9" width="52" height="9" rx="1" fill="#0d9488"/><line x1="9" y1="21" x2="61" y2="21" stroke="#94a3b8" stroke-width="1"/><rect x="9" y="25" width="32" height="19" rx="1" fill="#cbd5e1"/><rect x="44" y="25" width="17" height="3" fill="#475569"/><rect x="44" y="31" width="15" height="2" fill="#94a3b8"/><rect x="44" y="36" width="17" height="2" fill="#94a3b8"/><rect x="44" y="41" width="13" height="2" fill="#94a3b8"/><rect x="9" y="49" width="15" height="31" rx="1" fill="#e2e8f0"/><rect x="27.5" y="49" width="15" height="31" rx="1" fill="#e2e8f0"/><rect x="46" y="49" width="15" height="31" rx="1" fill="#e2e8f0"/></svg>',
    brochure: '<svg viewBox="0 0 112 80"><rect x="4" y="6" width="34" height="68" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1"/><rect x="38" y="6" width="36" height="68" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="74" y="6" width="34" height="68" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/><line x1="38" y1="6" x2="38" y2="74" stroke="#0d9488" stroke-dasharray="3 2" stroke-width="1.2"/><line x1="74" y1="6" x2="74" y2="74" stroke="#0d9488" stroke-dasharray="3 2" stroke-width="1.2"/><rect x="9" y="14" width="24" height="14" rx="1" fill="#cbd5e1"/><rect x="9" y="32" width="24" height="3" fill="#94a3b8"/><rect x="9" y="38" width="18" height="3" fill="#cbd5e1"/><rect x="44" y="14" width="24" height="4" fill="#475569"/><rect x="44" y="22" width="24" height="38" rx="1" fill="#e2e8f0"/><rect x="79" y="14" width="24" height="10" rx="1" fill="#0d9488"/><rect x="79" y="29" width="24" height="24" rx="1" fill="#cbd5e1"/></svg>',
    flyer: '<svg viewBox="0 0 70 90"><rect x="4" y="4" width="62" height="82" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="9" y="9" width="52" height="16" rx="1" fill="#0d9488"/><rect x="15" y="15" width="40" height="4" fill="#ffffff" opacity=".85"/><rect x="9" y="29" width="52" height="28" rx="1" fill="#cbd5e1"/><rect x="9" y="61" width="34" height="3" fill="#64748b"/><line x1="4" y1="71" x2="66" y2="71" stroke="#94a3b8" stroke-dasharray="2 2"/><line x1="20" y1="71" x2="20" y2="86" stroke="#cbd5e1"/><line x1="35" y1="71" x2="35" y2="86" stroke="#cbd5e1"/><line x1="50" y1="71" x2="50" y2="86" stroke="#cbd5e1"/></svg>',
    sign: '<svg viewBox="0 0 100 72"><rect x="4" y="4" width="92" height="64" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="10" y="10" width="80" height="52" fill="none" stroke="#0d9488" stroke-width="2"/><rect x="14" y="14" width="72" height="44" fill="none" stroke="#94a3b8" stroke-width=".8"/><rect x="22" y="24" width="56" height="10" rx="1" fill="#334155"/><rect x="30" y="40" width="40" height="5" rx="1" fill="#94a3b8"/></svg>',
    banner: '<svg viewBox="0 0 120 46"><rect x="4" y="8" width="112" height="30" rx="1" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><line x1="41" y1="8" x2="41" y2="38" stroke="#0d9488" stroke-dasharray="2 2"/><line x1="78" y1="8" x2="78" y2="38" stroke="#0d9488" stroke-dasharray="2 2"/><rect x="12" y="16" width="96" height="14" rx="1" fill="#0d9488" opacity=".88"/><rect x="24" y="21" width="72" height="4" fill="#ffffff" opacity=".85"/></svg>',
    card: '<svg viewBox="0 0 96 72"><rect x="4" y="6" width="44" height="60" rx="1" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1"/><rect x="48" y="6" width="44" height="60" rx="1" fill="#ffffff" stroke="#0d9488" stroke-width="1.4"/><rect x="54" y="12" width="32" height="48" fill="none" stroke="#0d9488" stroke-width=".9" stroke-dasharray="2 2"/><rect x="60" y="24" width="20" height="5" fill="#334155"/><rect x="63" y="33" width="14" height="3" fill="#94a3b8"/></svg>',
    invitation: '<svg viewBox="0 0 68 92"><rect x="4" y="4" width="60" height="84" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="10" y="10" width="48" height="72" fill="none" stroke="#0d9488" stroke-width="1.5"/><rect x="13" y="13" width="42" height="66" fill="none" stroke="#cbd5e1" stroke-width=".8"/><rect x="20" y="24" width="28" height="6" rx="1" fill="#334155"/><line x1="22" y1="37" x2="46" y2="37" stroke="#0d9488" stroke-width="1.2"/><polygon points="34,34 37,37 34,40 31,37" fill="#0d9488"/><rect x="17" y="46" width="34" height="16" rx="1" fill="#f1f5f9" stroke="#cbd5e1" stroke-width=".8"/><rect x="23" y="69" width="22" height="3" fill="#94a3b8"/></svg>',
    postcard: '<svg viewBox="0 0 104 68"><rect x="4" y="4" width="96" height="60" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><line x1="54" y1="10" x2="54" y2="58" stroke="#cbd5e1" stroke-width="1.2"/><rect x="80" y="10" width="14" height="16" fill="#f1f5f9" stroke="#0d9488" stroke-width="1.1"/><line x1="60" y1="38" x2="93" y2="38" stroke="#cbd5e1" stroke-width="1.8"/><line x1="60" y1="45" x2="93" y2="45" stroke="#cbd5e1" stroke-width="1.8"/><line x1="60" y1="52" x2="84" y2="52" stroke="#cbd5e1" stroke-width="1.8"/><rect x="10" y="12" width="38" height="24" rx="1" fill="#e2e8f0"/><rect x="10" y="41" width="34" height="3" fill="#64748b"/><rect x="10" y="48" width="26" height="3" fill="#94a3b8"/></svg>',
    bcard: '<svg viewBox="0 0 100 60"><rect x="4" y="4" width="92" height="52" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="4" y="4" width="92" height="7" fill="#0d9488"/><rect x="12" y="18" width="42" height="6" rx="1" fill="#334155"/><rect x="12" y="28" width="32" height="3.5" fill="#94a3b8"/><rect x="12" y="38" width="38" height="2.5" fill="#cbd5e1"/><rect x="12" y="43" width="30" height="2.5" fill="#cbd5e1"/><rect x="72" y="28" width="17" height="17" rx="1" fill="#f1f5f9" stroke="#0d9488" stroke-dasharray="2 2"/></svg>',
    stationery: '<svg viewBox="0 0 112 82"><rect x="4" y="4" width="52" height="72" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="10" y="10" width="40" height="5" fill="#0d9488"/><rect x="10" y="21" width="36" height="2.5" fill="#cbd5e1"/><rect x="10" y="27" width="32" height="2.5" fill="#e2e8f0"/><rect x="10" y="33" width="38" height="2.5" fill="#e2e8f0"/><rect x="62" y="10" width="46" height="24" rx="1.5" fill="#ffffff" stroke="#0d9488" stroke-width="1.2"/><polyline points="62,10 85,23 108,10" fill="none" stroke="#cbd5e1" stroke-width="1"/><rect x="62" y="42" width="38" height="22" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="62" y="42" width="38" height="4" fill="#0d9488"/></svg>',
    letterhead: '<svg viewBox="0 0 70 90"><rect x="4" y="4" width="62" height="82" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="10" y="10" width="50" height="7" rx="1" fill="#0d9488"/><line x1="10" y1="24" x2="60" y2="24" stroke="#94a3b8" stroke-width="1.4"/><line x1="10" y1="32" x2="54" y2="32" stroke="#cbd5e1" stroke-width="1.8"/><line x1="10" y1="39" x2="58" y2="39" stroke="#e2e8f0" stroke-width="1.8"/><line x1="10" y1="46" x2="50" y2="46" stroke="#e2e8f0" stroke-width="1.8"/><line x1="10" y1="76" x2="60" y2="76" stroke="#cbd5e1" stroke-width="1"/></svg>',
    forms: '<svg viewBox="0 0 70 90"><rect x="4" y="4" width="62" height="82" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="10" y="10" width="50" height="8" rx="1" fill="#334155"/><rect x="10" y="24" width="50" height="48" fill="none" stroke="#94a3b8"/><rect x="10" y="24" width="50" height="10" fill="#e2e8f0"/><line x1="10" y1="34" x2="60" y2="34" stroke="#94a3b8"/><line x1="10" y1="46" x2="60" y2="46" stroke="#cbd5e1"/><line x1="10" y1="58" x2="60" y2="58" stroke="#cbd5e1"/><line x1="38" y1="24" x2="38" y2="72" stroke="#cbd5e1"/></svg>',
    certificate: '<svg viewBox="0 0 104 76"><rect x="4" y="4" width="96" height="68" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="10" y="10" width="84" height="56" fill="none" stroke="#0d9488" stroke-width="2"/><rect x="14" y="14" width="76" height="48" fill="none" stroke="#cbd5e1" stroke-width=".9"/><rect x="26" y="22" width="52" height="7" rx="1" fill="#334155"/><rect x="34" y="34" width="36" height="3.5" fill="#94a3b8"/><circle cx="76" cy="50" r="8" fill="#0d9488"/><circle cx="76" cy="50" r="5" fill="none" stroke="#ffffff" stroke-width="1"/></svg>',
    labels: '<svg viewBox="0 0 74 90"><rect x="4" y="4" width="66" height="82" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>' + [0,1,2,3].map((r)=>[0,1].map((c)=>`<rect x="${10+c*29}" y="${10+r*18}" width="25" height="14" rx="2" fill="#f1f5f9" stroke="#0d9488" stroke-width=".9"/>`).join('')).join('') + '</svg>',
    cd: '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="#ffffff" stroke="#0d9488" stroke-width="2"/><circle cx="40" cy="40" r="24" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 2"/><circle cx="40" cy="40" r="10" fill="#d9dfe7" stroke="#94a3b8" stroke-width="1.2"/></svg>',
    calendar: '<svg viewBox="0 0 92 76"><rect x="4" y="4" width="84" height="68" rx="1.5" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/><rect x="4" y="4" width="84" height="14" fill="#0d9488"/>' + [0,1,2].map((r)=>[0,1,2,3,4,5].map((c)=>`<rect x="${10+c*12.5}" y="${24+r*14}" width="10" height="10" rx="1" fill="#f1f5f9" stroke="#cbd5e1" stroke-width=".7"/>`).join('')).join('') + '</svg>',
    spiro: '<svg viewBox="0 0 88 88"><rect x="4" y="4" width="80" height="80" rx="2" fill="#ffffff" stroke="#0d9488" stroke-width="1.6"/><circle cx="44" cy="44" r="26" fill="none" stroke="#0d9488" stroke-width="1.3"/><circle cx="44" cy="44" r="16" fill="none" stroke="#0284c7" stroke-width="1.1" stroke-dasharray="3 2"/><polygon points="44,12 52,36 76,44 52,52 44,76 36,52 12,44 36,36" fill="none" stroke="#0f766e" stroke-width="1.2"/><circle cx="44" cy="44" r="3.5" fill="#0d9488"/></svg>',
  };

  const PUBLICATIONS = [
    { id: 'book', cat: 'editorial', name: 'Book (Paperback / Hardcover)', spec: '8 Trim Sizes · Auto Spine + Interior', mm: '6×9, 5.5×8.5, 5×8, A5, Square, 8.5×11', stock: '60 lb Cream / 50 lb White / 80 lb Photo', layout: 'Wrap Cover + Spine, Title, Copyright, TOC, Chapters', desc: 'Complete book studio with 8 industry trim sizes, automatic spine-width calculator, Perfect Bound / Hardcover / Saddle-Stitch / Spiral options, facing-page folios, and KDP/IngramSpark-ready cover & interior export.', kind: 'book', studio: null, art: 'book', related: ['magazine', 'broadsheet', 'newsletter', 'legal'] },
    { id: 'broadsheet', cat: 'editorial', name: 'Folding Newspaper (4-Pane)', spec: '11×17 / 17×22 in · 4 Panes', mm: 'Tabloid / Broadsheet Fold', stock: 'Tabloid 11×17 or Broadsheet 17×22', layout: '4 Panes: Front, Inside L/R, Back', desc: 'Classic 4-pane folding newspaper signature with masthead, threaded 3-column stories, both-sides wrap, pull quote, and directory footer.', kind: 'broadsheet', studio: null, art: 'broadsheet', related: ['book', 'magazine', 'newsletter', 'tabloid'] },
    { id: 'magazine', cat: 'editorial', name: 'Magazine (Saddle-Stitch)', spec: '8.5 × 11 in · 4–12 Pages', mm: '215.9 × 279.4 mm · Duplex Spreads', stock: 'Letter / A4 / Tabloid Signature', layout: 'Cover, TOC, Feature Spreads & Back', desc: 'Commercial saddle-stitched magazine with cover masthead, table of contents, multi-column feature spreads, and CMYK / B&W prepress separation support.', kind: 'magazine', studio: null, art: 'magazine', related: ['book', 'pamphlet', 'broadsheet', 'newsletter'] },
    { id: 'pamphlet', cat: 'editorial', name: 'Pamphlet (Z-Fold / Gate / 4-Panel)', spec: '4, 6, or 8 Folded Panels · Duplex', mm: 'Letter / Legal / Tabloid / A4', stock: 'Z-Fold, Gate Fold, 4-Panel Roll, Double-Parallel', layout: 'Duplex Folded Panels + Fold Marks', desc: 'Folded civic guide, event program, or wellness handout in 5 commercial fold styles with automatic duplex panel imposition and fold-line marks.', kind: 'pamphlet', studio: null, art: 'pamphlet', related: ['magazine', 'book', 'brochure', 'flyer'] },
    { id: 'newsletter', cat: 'editorial', name: 'Newsletter / Full Page', spec: '8.5 × 11 in · Letter / A4', mm: '215.9 × 279.4 mm', stock: 'Letter / Legal / Tabloid / A4', layout: '1–6 Threaded Columns + Copy Desk', desc: 'Masthead, headlines, pull quotes, and multi-column stories that flow around images.', kind: 'newsletter', studio: 'newsletter', art: 'newsletter', related: ['broadsheet', 'legal', 'tabloid', 'brochure'] },
    { id: 'legal', cat: 'editorial', name: 'Legal Publication / Brief', spec: '8.5 × 14 in · US Legal', mm: '215.9 × 355.6 mm', stock: 'US Legal (8.5 × 14 in)', layout: 'Tall Multi-Column Editorial / Forms', desc: 'Full US Legal format for tall newsletters, menus, programs, legal notices, and bulletins.', kind: 'newsletter', paper: 'Legal', studio: null, art: 'legal', related: ['newsletter', 'broadsheet', 'tabloid', 'forms'] },
    { id: 'tabloid', cat: 'editorial', name: 'Tabloid Sheet / Ledger', spec: '11 × 17 in · US Tabloid', mm: '279.4 × 431.8 mm', stock: 'US Tabloid / Ledger (11 × 17 in)', layout: 'Large Format Editorial / Poster', desc: 'Full 11×17 tabloid sheet for broad-column spreads, posters, wall schedules, and folded newspapers.', kind: 'newsletter', paper: 'Tabloid', studio: null, art: 'broadsheet', related: ['broadsheet', 'newsletter', 'legal', 'sign'] },
    { id: 'brochure', cat: 'editorial', name: 'Tri-Fold / Bi-Fold Brochure', spec: '11 × 8.5 in · 3-Panel', mm: '279.4 × 215.9 mm', stock: 'Letter / A4 Landscape', layout: 'Tri-Fold (6 panels) or Bi-Fold', desc: 'Front cover, back, inside flap, and 3-panel interior with optional per-panel borders.', kind: 'brochure', studio: 'brochure', art: 'brochure', related: ['newsletter', 'flyer', 'postcard', 'stationery'] },
    { id: 'flyer', cat: 'editorial', name: 'Promotional Flyer', spec: '8.5 × 11 in · Tear-Off', mm: '215.9 × 279.4 mm', stock: 'Letter / A4', layout: 'Single Sheet + Optional Tear-Off Tabs', desc: 'Event or promotional sheet with bold display type, photo frame, QR code, and tear-off strips.', kind: 'flyer', studio: null, art: 'flyer', related: ['sign', 'brochure', 'newsletter', 'announcement'] },
    { id: 'sign', cat: 'editorial', name: 'Poster & Sign', spec: '8.5 × 11 / 11 × 8.5 in', mm: '215.9 × 279.4 mm', stock: 'Letter / A4', layout: 'Portrait or Landscape Single Page', desc: 'High-impact indoor/window signage with crisp vector borders and QR code support.', kind: 'sign', studio: null, art: 'sign', related: ['flyer', 'banner', 'announcement', 'certificate'] },
    { id: 'banner', cat: 'editorial', name: 'Multi-Page Banner', spec: '2–12 Tiled Sheets', mm: 'Tiled w/ Trim Marks', stock: 'Letter / A4 Tiled', layout: '2 to 12 Landscape Sheets', desc: 'Oversized continuous banner split across sheets with registration and trim marks.', kind: 'banner', studio: null, art: 'banner', related: ['sign', 'flyer', 'newsletter'] },

    { id: 'emailcard', cat: 'cards', name: 'Email Greeting Card (E-Card)', spec: '600 × 800 px · Web/Mail', mm: '158.8 × 211.7 mm', stock: 'Responsive HTML + PNG', layout: 'Full-Page Layered Bg + Sendable E-Card', desc: 'Design rich layered Email Cards with transparent photo cutouts and export ready-to-send HTML Email + PNG.', kind: 'emailcard', studio: null, art: 'invite', related: ['invitation', 'card', 'postcard', 'flyer'] },
    { id: 'invitation', cat: 'cards', name: 'Formal Invitation', spec: '5 × 7 in · A7 Card', mm: '127 × 177.8 mm', stock: 'A7 Cardstock / 2-Up Letter', layout: 'Front + Inside / Back', desc: 'Wedding, gala, or event invitation with ornament dividers, RSVP block, and 3D fold proof.', kind: 'card', studio: 'invitation', art: 'invitation', related: ['announcement', 'card', 'postcard', 'stationery'] },
    { id: 'announcement', cat: 'cards', name: 'Announcement Card', spec: '5 × 7 in · A7 Print', mm: '127 × 177.8 mm', stock: 'A7 Cardstock / 2-Up Letter', layout: 'Single or Double-Sided', desc: 'Milestone, moving, launch, or birth announcement with photo window and decorative border.', kind: 'card', studio: 'announcement', art: 'invitation', related: ['invitation', 'postcard', 'card', 'flyer'] },
    { id: 'card', cat: 'cards', name: 'Folded Greeting Card', spec: '5 × 7 in · 4-Panel Fold', mm: 'Quarter or Half-Fold', stock: 'Letter / A4 Cardstock', layout: 'Front, Inside Left, Inside Right, Back', desc: 'Quarter-fold or half-fold cards with automatic panel orientation for clean folding.', kind: 'card', studio: 'card', art: 'card', related: ['invitation', 'announcement', 'postcard', 'stationery'] },
    { id: 'postcard', cat: 'cards', name: 'Postcard (2-Sided)', spec: '6 × 4 in · 2 or 4-Up', mm: '152.4 × 101.6 mm', stock: 'Avery 8387 / A6 / 4×6', layout: 'Front Art + Back Address & Stamp', desc: 'Double-sided postcard aligned for duplex printing with address lines and stamp box.', kind: 'postcard', studio: 'postcard', art: 'postcard', related: ['invitation', 'announcement', 'bcard', 'brochure'] },

    { id: 'bcard', cat: 'business', name: 'Business Cards (10-Up)', spec: '3.5 × 2 in · Avery 8371', mm: '88.9 × 50.8 mm', stock: '10 per Sheet (Letter / A4)', layout: 'Front + Aligned Back + QR vCard', desc: 'Standard business cards tiled 10 to a sheet with vCard QR code and duplex back alignment.', kind: 'businesscard', studio: 'bcard', art: 'bcard', related: ['stationery', 'letterhead', 'postcard', 'forms'] },
    { id: 'stationery', cat: 'business', name: 'Coordinated Stationery Suite', spec: 'Letter + #10 Env + Card', mm: '3-Piece Brand Suite', stock: 'Letter + #10/DL + 10-Up', layout: 'Matching Letterhead, Envelope & Card', desc: 'Unified brand or personal stationery set with 3D Desk Suite visualizer.', kind: 'stationery', studio: 'stationery', art: 'stationery', related: ['letterhead', 'bcard', 'invitation', 'forms'] },
    { id: 'letterhead', cat: 'business', name: 'Letterhead', spec: '8.5 × 11 in · Official', mm: '215.9 × 279.4 mm', stock: 'Letter / A4 Bond', layout: 'Header, Margins & Footer', desc: 'Clean corporate or personal letterhead with custom rules, monogram crest, and footer.', kind: 'letterhead', studio: 'stationery', art: 'letterhead', related: ['stationery', 'bcard', 'forms', 'certificate'] },
    { id: 'forms', cat: 'business', name: 'Business Forms & Invoices', spec: '8.5 × 11 in · Tables', mm: '215.9 × 279.4 mm', stock: 'Letter / A4', layout: 'Invoice, Receipts, Order, Fax, Memo', desc: 'Structured business forms built with editable tables and clean print grids.', kind: 'forms', studio: null, art: 'forms', related: ['letterhead', 'stationery', 'bcard', 'certificate'] },
    { id: 'certificate', cat: 'business', name: 'Award Certificate', spec: '11 × 8.5 in · Landscape', mm: '279.4 × 215.9 mm', stock: 'Letter / A4 Cardstock', layout: 'Ornamental Frame + Seal + Signatures', desc: 'Formal certificate with double/guilloché border, embossed seal, and signature lines.', kind: 'certificate', studio: null, art: 'certificate', related: ['invitation', 'letterhead', 'sign', 'spiro'] },

    { id: 'labels', cat: 'labels', name: 'Mailing & Shipping Labels', spec: 'Avery 5160–8126 / L7160', mm: '12 Standard Stocks', stock: 'US Letter & A4 Sheets', layout: '4 to 80 Labels/Sheet + Mail Merge', desc: 'Precision Avery address, return, and shipping labels with batch address merge.', kind: 'labels', studio: null, art: 'labels', related: ['cd', 'bcard', 'postcard', 'stationery'] },
    { id: 'cd', cat: 'labels', name: 'CD / DVD Label & Case', spec: '118 mm Disc · 2-Up', mm: 'Avery 8931 / L7676', stock: 'Letter / A4 Disc Stock', layout: 'Disc + Front Insert + Back Spines', desc: 'Die-cut disc labels with center hole mask plus jewel-case front and spine inserts.', kind: 'cd', studio: null, art: 'cd', related: ['labels', 'postcard', 'bcard'] },

    { id: 'calendar', cat: 'plan', name: 'Monthly Wall Calendar', spec: '11 × 8.5 in · Any Month', mm: '279.4 × 215.9 mm', stock: 'Letter / A4', layout: 'Sun/Mon Start + Daily Notes', desc: 'Printable monthly calendar grid with top artwork frame and per-day notes.', kind: 'calendar', studio: null, art: 'calendar', related: ['newsletter', 'sign', 'flyer'] },

    { id: 'spiro', cat: 'borders', name: 'Spirograph & Panel Frames', spec: 'Parametric Vector SVG', mm: 'Scalable 300+ DPI', stock: 'Any Page / Transparent', layout: 'Full Page, Panel, Banner or Divider', desc: 'Mathematical hypotrochoid Spirograph borders, Art Deco frames, dividers, and watermarks.', kind: null, studio: 'invitation', art: 'spiro', related: ['borderlab', 'invitation', 'certificate', 'stationery'] },
    { id: 'paramborder', cat: 'borders', name: 'ABDCraft (Art Border Plugin)', spec: 'External Plugin', mm: 'SVG & PNG Vector Frame', stock: 'Page, Object, Cell or Box', layout: 'Art Border Decorations Craft', desc: 'Reserved plugin slot for ABDCraft (Art Border Decorations Craft). Connect its URL and insert vector borders & decorations directly onto any page.', kind: null, studio: 'paramborder', art: 'spiro', related: ['borderlab', 'spiro', 'certificate', 'invitation'] },
    { id: 'borderlab', cat: 'borders', name: '386-Icon 16-Spot Border Lab', spec: 'Custom SVG / PNG Frame', mm: '16 Visual Page Spots', stock: 'Shared Across Craft Apps', layout: 'Spots, Flowing Along, or Placed', desc: 'Full ShiftCraft/PressCraft Border Designer with 386 vector icons and drag-and-drop page map.', kind: null, studio: 'borderlab', art: 'spiro', related: ['paramborder', 'spiro', 'certificate', 'invitation'] },
  ];

  function buildNewPublicationHub() {
    const startIn = document.querySelector('.start-in');
    if (!startIn || document.getElementById('pc-hub')) return;

    let activeTab = 'all';
    let query = '';
    let selectedId = 'newsletter';

    const hub = document.createElement('div');
    hub.id = 'pc-hub'; hub.className = 'pc-hub';
    hub.innerHTML = `
      <div class="pc-hub-top">
        <div class="pc-hub-brand">
          <h1>PressCraft Publishing Studio</h1>
          <span>New Publication · Page Layout, Print Production &amp; Stationery</span>
        </div>
        <input type="search" class="pc-hub-search" id="pc-hub-q" placeholder="Filter formats, sizes, Avery codes...">
        <a class="pc-pro-btn" href="browse.html" style="text-decoration:none" title="Open the public Template &amp; Example Gallery viewable by everyone">Browse Templates</a>
        <button type="button" class="pc-pro-btn" id="pc-hub-open">Open Project...</button>
        <button type="button" class="pc-pro-btn pri" id="pc-hub-resume" hidden>Resume Last</button>
      </div>
      <div class="pc-hub-tabs" id="pc-hub-tabs" role="tablist"></div>
      <div class="pc-hub-body">
        <div class="pc-hub-grid" id="pc-hub-grid"></div>
        <aside class="pc-hub-insp" id="pc-hub-insp"></aside>
      </div>`;
    startIn.prepend(hub);

    const tabsEl = hub.querySelector('#pc-hub-tabs');
    const gridEl = hub.querySelector('#pc-hub-grid');
    const inspEl = hub.querySelector('#pc-hub-insp');
    const qInp = hub.querySelector('#pc-hub-q');
    const openBtn = hub.querySelector('#pc-hub-open');
    const resumeBtn = hub.querySelector('#pc-hub-resume');

    openBtn.onclick = () => document.getElementById('start-open')?.click();
    resumeBtn.onclick = () => document.getElementById('start-resume')?.click();

    // Mirror #start-resume visibility cleanly
    const syncResume = () => {
      const orig = document.getElementById('start-resume');
      if (orig) resumeBtn.hidden = orig.hidden;
    };
    setInterval(syncResume, 400);
    syncResume();

    function launchNative(pub) {
      if (pub.studio === 'paramborder') {
        if (window.PressCraftParametricStudio) {
          window.PressCraftParametricStudio.open('border');
          return;
        }
      }
      if (pub.studio === 'borderlab') {
        if (window.PC && window.PC.ui && window.PC.ui.openBorderDesigner) {
          window.PC.ui.openBorderDesigner({ fromStart: true });
          return;
        }
      }
      if (pub.kind) {
        const nativeBtn = document.querySelector(`#kinds [data-kind="${pub.kind}"]`);
        if (nativeBtn) {
          nativeBtn.click();
          if (pub.paper) {
            setTimeout(() => {
              const pRadio = document.querySelector(`#setup-body input[name="paper"][value="${pub.paper}"]`);
              if (pRadio) pRadio.checked = true;
            }, 30);
          }
          return;
        }
      }
      openStudio(pub.studio || 'invitation');
    }

    function renderInspector() {
      const pub = PUBLICATIONS.find((p) => p.id === selectedId) || PUBLICATIONS[0];
      inspEl.innerHTML = '';

      const prev = document.createElement('div'); prev.className = 'pc-insp-prev';
      prev.innerHTML = SCHEMATIC[pub.art] || SCHEMATIC.newsletter;

      const h = document.createElement('h3'); h.className = 'pc-insp-title'; h.textContent = pub.name;
      const d = document.createElement('p'); d.className = 'pc-insp-desc'; d.textContent = pub.desc;

      const dl = document.createElement('dl'); dl.className = 'pc-spec-table';
      dl.innerHTML = `<dt>Size</dt><dd>${pub.spec}</dd><dt>Metric</dt><dd>${pub.mm}</dd><dt>Stock</dt><dd>${pub.stock}</dd><dt>Layout</dt><dd>${pub.layout}</dd>`;

      // Microsoft Publisher-style Customize Schemes & Business Info right in Start Hub
      const custWrap = document.createElement('div');
      custWrap.style.cssText = 'display:grid;gap:5px;padding:7px 8px;background:var(--panel);border:1px solid var(--line);border-radius:4px';
      if (window.PressCraftPublisher) {
        const P = window.PressCraftPublisher;
        const cSel = document.createElement('select'); cSel.className = 'input'; cSel.title = 'Color Scheme';
        P.SCHEMES.forEach((s) => { const o = document.createElement('option'); o.value = s.id; o.textContent = 'Color: ' + s.name; if (s.id === P.getScheme().id) o.selected = true; cSel.appendChild(o); });
        cSel.onchange = () => P.setScheme(cSel.value);
        const fSel = document.createElement('select'); fSel.className = 'input'; fSel.title = 'Font Scheme';
        P.FONT_SCHEMES.forEach((f) => { const o = document.createElement('option'); o.value = f.id; o.textContent = 'Fonts: ' + f.name.split(' (')[0]; if (f.id === P.getFontScheme().id) o.selected = true; fSel.appendChild(o); });
        fSel.onchange = () => P.setFontScheme(fSel.value);
        const bBiz = document.createElement('button'); bBiz.type = 'button'; bBiz.className = 'pc-pro-btn'; bBiz.style.cssText = 'justify-content:center;border:1px solid var(--line)';
        bBiz.textContent = 'Business Info: ' + (P.getProfile().org || 'Set Profile...');
        bBiz.onclick = () => P.openBusinessInfo();
        custWrap.append(cSel, fSel, bBiz);
      }

      const acts = document.createElement('div'); acts.className = 'pc-insp-acts';
      const bMain = document.createElement('button'); bMain.type = 'button'; bMain.className = 'pc-pro-btn pri';
      bMain.textContent = pub.kind ? 'Create Publication' : (pub.studio === 'paramborder' ? 'Open ABDCraft Plugin Slot' : (pub.studio === 'borderlab' ? 'Open 386-Icon Border Lab' : 'Open Spirograph & Frames'));
      bMain.onclick = () => launchNative(pub);
      acts.appendChild(bMain);

      if (pub.studio && pub.studio !== 'borderlab' && pub.kind) {
        const bTpl = document.createElement('button'); bTpl.type = 'button'; bTpl.className = 'pc-pro-btn';
        bTpl.textContent = 'Start from Styled Templates & 3D';
        bTpl.onclick = () => openStudio(pub.studio);
        acts.appendChild(bTpl);
      }

      const simH = document.createElement('div'); simH.className = 'pc-sim-head'; simH.textContent = 'Similar & Related Formats';
      const simList = document.createElement('div'); simList.className = 'pc-sim-list';
      (pub.related || []).forEach((rid) => {
        const rp = PUBLICATIONS.find((x) => x.id === rid);
        if (!rp) return;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-sim-item';
        b.innerHTML = `<b>${rp.name}</b><span>${rp.spec.split('·')[0].trim()}</span>`;
        b.onclick = () => { selectedId = rp.id; renderGrid(); renderInspector(); };
        simList.appendChild(b);
      });

      inspEl.append(prev, h, d, dl, custWrap, acts, simH, simList);
    }

    function renderGrid() {
      gridEl.innerHTML = '';
      const q = query.trim().toLowerCase();
      const list = PUBLICATIONS.filter((p) => {
        if (activeTab !== 'all' && p.cat !== activeTab) return false;
        if (q && !`${p.name} ${p.spec} ${p.stock} ${p.desc}`.toLowerCase().includes(q)) return false;
        return true;
      });
      if (!list.length) {
        gridEl.innerHTML = '<div style="grid-column:1/-1;color:var(--muted);padding:20px">No matching publication formats.</div>';
        return;
      }
      if (!list.some((p) => p.id === selectedId)) selectedId = list[0].id;
      list.forEach((p) => {
        const card = document.createElement('button'); card.type = 'button';
        card.className = 'pc-pub-card' + (p.id === selectedId ? ' on' : '');
        card.innerHTML = `<div class="pc-pub-thumb">${SCHEMATIC[p.art] || SCHEMATIC.newsletter}</div>
          <div class="pc-pub-name">${p.name}</div>
          <div class="pc-pub-spec">${p.spec}</div>
          ${p.studio && p.studio !== 'borderlab' ? '<span class="pc-pub-tag">Templates + 3D</span>' : ''}`;
        card.onclick = () => { selectedId = p.id; renderGrid(); renderInspector(); };
        card.ondblclick = () => launchNative(p);
        gridEl.appendChild(card);
      });
    }

    function renderTabs() {
      tabsEl.innerHTML = '';
      HUB_TABS.forEach((t) => {
        const b = document.createElement('button'); b.type = 'button'; b.role = 'tab';
        b.className = 'pc-hub-tab' + (activeTab === t.id ? ' on' : '');
        b.textContent = t.label;
        b.onclick = () => { activeTab = t.id; renderTabs(); renderGrid(); renderInspector(); };
        tabsEl.appendChild(b);
      });
    }

    qInp.oninput = () => { query = qInp.value; renderGrid(); renderInspector(); };
    renderTabs();
    renderGrid();
    renderInspector();
  }

  function wireStartAndBorders() {
    const bordersTab = document.getElementById('tab-borders');
    if (bordersTab && !document.getElementById('pc-open-studio-btn')) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'padding:6px 8px 2px;display:flex;gap:4px';
      const btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'pc-open-studio-btn'; btn.className = 'btn primary';
      btn.style.cssText = 'width:100%;font-size:11px';
      btn.textContent = 'Templates, Frames & Spirograph';
      btn.onclick = () => openStudio();
      wrap.appendChild(btn);
      bordersTab.prepend(wrap);
    }
    buildNewPublicationHub();
  }

  function init() {
    buildPrecisionChrome();
    wireStartAndBorders();
    // Deep-link from public browse.html (?studio=1&tpl=...)
    try {
      const qs = new URLSearchParams(location.search);
      if (qs.get('studio') === '1') {
        const tpl = qs.get('tpl') || '';
        setTimeout(() => openStudio('invitation', { templateId: tpl || undefined }), 350);
      }
    } catch {}
  }

  window.PressCraftStudioOpen = openStudio;
  window.PressCraftLive3D = openLive3DPreview;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
