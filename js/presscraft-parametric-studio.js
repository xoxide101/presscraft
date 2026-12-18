/* PressCraft — Parametric 16-Interface Border Engine & Artwork Generator Studio
 * Implements full UI for:
 *   1. Parametric Ornamental Border Engine (C0..C3, M0..M3, E0..E7, 8/16 interfaces, G1 Bridges, Welds, Diagnostics, JSON Recipes)
 *   2. Mathematical Artwork Generator (Snowflake, Rosette, Edge Pattern, Corner, Weld) & Shared Sanitized Clipart Library
 * 100% offline. Studio Gray + Publisher Teal theme. */
(function (root) {
  'use strict';

  const MODAL_ID = 'pc-param-studio-ov';
  const STYLE_ID = 'pc-param-studio-css';

  function esc(s) {
    return String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      #${MODAL_ID}{position:fixed;inset:0;z-index:99980;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#e2e8f0}
      #${MODAL_ID} *{box-sizing:border-box}
      .pcps-win{width:min(1320px,97vw);height:min(880px,95vh);background:#1e2329;border:1px solid #334155;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.55)}
      .pcps-head{height:48px;background:#161a1f;border-bottom:1px solid #2d3640;display:flex;align-items:center;gap:10px;padding:0 14px;flex-shrink:0}
      .pcps-brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13.5px;color:#f8fafc;letter-spacing:.2px}
      .pcps-brand-dot{width:10px;height:10px;border-radius:3px;background:#0d7377;box-shadow:0 0 0 2px rgba(13,115,119,.35)}
      .pcps-tabs{display:flex;gap:4px;margin-left:10px;background:#0f1317;padding:3px;border-radius:7px;border:1px solid #2a323c}
      .pcps-tab{border:0;background:transparent;color:#94a3b8;font:600 12px/1 inherit;padding:7px 12px;border-radius:5px;cursor:pointer;transition:.15s}
      .pcps-tab:hover{color:#e2e8f0}
      .pcps-tab.on{background:#0d7377;color:#fff}
      .pcps-head-sp{flex:1}
      .pcps-btn{height:30px;padding:0 11px;border-radius:6px;border:1px solid #364152;background:#262d36;color:#e2e8f0;font:600 11.5px/1 inherit;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
      .pcps-btn:hover{background:#303945;border-color:#4b5a6e}
      .pcps-btn.pri{background:#0d7377;border-color:#0f868b;color:#fff}
      .pcps-btn.pri:hover{background:#0f868b}
      .pcps-btn.sm{height:24px;padding:0 8px;font-size:11px}
      .pcps-btn.danger{border-color:#7f1d1d;color:#fca5a5}
      .pcps-btn.danger:hover{background:#7f1d1d;color:#fff}
      .pcps-body{flex:1;min-height:0;display:flex;overflow:hidden}
      .pcps-side{width:330px;flex-shrink:0;background:#191e24;border-right:1px solid #2d3640;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}
      .pcps-sec{background:#21272f;border:1px solid #2f3844;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px}
      .pcps-sec-t{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;color:#5eead4;display:flex;align-items:center;justify-content:space-between}
      .pcps-row{display:flex;align-items:center;gap:7px}
      .pcps-grid2{display:grid;grid-template-columns:1fr 1fr;gap:7px}
      .pcps-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
      .pcps-fld{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#cbd5e1}
      .pcps-fld span{display:flex;justify-content:space-between;color:#94a3b8;font-size:10.5px}
      .pcps-fld b{color:#e2e8f0;font-weight:600}
      .pcps-inp,.pcps-sel{width:100%;height:28px;border-radius:5px;border:1px solid #364152;background:#14181d;color:#f1f5f9;font:500 11.5px/1 inherit;padding:0 8px}
      .pcps-inp[type="color"]{padding:2px;cursor:pointer}
      .pcps-range{width:100%;accent-color:#14b8a6;cursor:pointer}
      .pcps-chk{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#cbd5e1;cursor:pointer;user-select:none}
      .pcps-chk input{accent-color:#14b8a6;margin:0}
      .pcps-stage-col{flex:1;min-width:0;display:flex;flex-direction:column;background:#13171c}
      .pcps-toolbar{height:36px;background:#191e24;border-bottom:1px solid #2d3640;display:flex;align-items:center;gap:8px;padding:0 12px;font-size:11.5px;color:#94a3b8;flex-shrink:0}
      .pcps-stage{flex:1;min-height:0;overflow:auto;display:flex;align-items:center;justify-content:center;padding:22px;background:radial-gradient(circle at 50% 50%,#1d242c 0%,#12161b 100%)}
      .pcps-sheet{background:#fff;box-shadow:0 14px 40px rgba(0,0,0,.55);border-radius:2px;position:relative;display:flex;align-items:center;justify-content:center;transition:transform .12s}
      .pcps-sheet svg{display:block;width:100%;height:100%}
      .pcps-diag-bar{background:#161b21;border-top:1px solid #2d3640;padding:8px 12px;flex-shrink:0;display:flex;flex-direction:column;gap:6px}
      .pcps-diag-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11.5px}
      .pcps-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:99px;font-size:10.5px;font-weight:700;background:#262f3a;color:#e2e8f0}
      .pcps-pill.ok{background:rgba(16,185,129,.18);color:#6ee7b7}
      .pcps-pill.warn{background:rgba(245,158,11,.18);color:#fcd34d}
      .pcps-pill.err{background:rgba(239,68,68,.2);color:#fca5a5}
      .pcps-diag-tbl{max-height:132px;overflow:auto;border:1px solid #2a333f;border-radius:6px;background:#11151a}
      .pcps-diag-tbl table{width:100%;border-collapse:collapse;font-size:10.5px}
      .pcps-diag-tbl th,.pcps-diag-tbl td{padding:4px 8px;text-align:left;border-bottom:1px solid #1e252e}
      .pcps-diag-tbl th{color:#94a3b8;background:#181e26;position:sticky;top:0}
      .pcps-art-split{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
      .pcps-art-prev-wrap{height:250px;flex-shrink:0;display:flex;align-items:center;justify-content:center;gap:20px;padding:16px;background:radial-gradient(circle at 50% 50%,#1d242c 0%,#12161b 100%);border-bottom:1px solid #2d3640}
      .pcps-art-box{width:205px;height:205px;background:#fff;border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:10px}
      .pcps-art-box svg{width:100%;height:100%;display:block}
      .pcps-art-meta{max-width:340px;display:flex;flex-direction:column;gap:8px;font-size:11.5px;color:#cbd5e1}
      .pcps-lib-wrap{flex:1;min-height:0;display:flex;flex-direction:column;background:#15191f}
      .pcps-lib-bar{padding:8px 12px;border-bottom:1px solid #2a333f;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
      .pcps-lib-grid{flex:1;min-height:0;overflow-y:auto;padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:10px;align-content:start}
      .pcps-card{background:#1f252d;border:1px solid #2f3946;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px}
      .pcps-card:hover{border-color:#0d7377}
      .pcps-card-thumb{height:92px;background:#fff;border-radius:5px;display:flex;align-items:center;justify-content:center;padding:6px;overflow:hidden}
      .pcps-card-thumb svg{width:100%;height:100%;display:block}
      .pcps-card-title{font-size:11.5px;font-weight:600;color:#f1f5f9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .pcps-card-tags{display:flex;gap:4px;flex-wrap:wrap}
      .pcps-tag{font-size:9.5px;padding:1px 5px;border-radius:4px;background:#2b3440;color:#94a3b8}
      .pcps-card-acts{display:flex;gap:4px;margin-top:auto}
      .pcps-card-acts .pcps-btn{flex:1;justify-content:center;padding:0 5px;font-size:10.5px}
      .pcps-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0d7377;color:#fff;padding:8px 16px;border-radius:8px;font:600 12px/1.2 system-ui,sans-serif;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.4)}
    `;
    document.head.appendChild(st);
  }

  function toast(msg) {
    const old = document.querySelector('.pcps-toast');
    if (old) old.remove();
    const d = document.createElement('div');
    d.className = 'pcps-toast';
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2400);
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  function svgToPngDataUrl(svgStr, outW, outH) {
    return new Promise((resolve, reject) => {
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
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('SVG rasterization failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
  }

  function getActivePageMetrics() {
    const PC = root.PC;
    const p = PC && PC.doc && PC.doc.panels && PC.doc.panels[PC.cur];
    if (p && p.w > 0 && p.h > 0) return { w: p.w, h: p.h, dpi: (PC.getDocDpi ? PC.getDocDpi() : 300) };
    return { w: 215.9, h: 279.4, dpi: 300 };
  }

  async function applyBorderToPressCraft(assembled) {
    const PC = root.PC;
    if (!PC || !PC.canvas || !root.fabric) {
      toast('Open a PressCraft page first.');
      return false;
    }
    const startEl = document.getElementById('start');
    if (startEl && !startEl.hidden) startEl.hidden = true;

    const p = getActivePageMetrics();
    const maxPx = 2200;
    const scale = Math.min(maxPx / Math.max(p.w, p.h), p.dpi / 25.4);
    const pxW = Math.round(p.w * scale);
    const pxH = Math.round(p.h * scale);

    // Build clean SVG without diagnostic dots for page output
    const cleanRecipe = JSON.parse(JSON.stringify(assembled.recipe));
    cleanRecipe.showDiagnostics = false;
    const cleanOut = root.CraftBorderEngine.assemble(cleanRecipe);
    const dataUrl = await svgToPngDataUrl(cleanOut.svg, pxW, pxH);

    return new Promise((resolve) => {
      root.fabric.Image.fromURL(dataUrl, (img) => {
        if (!img) { resolve(false); return; }
        const canvas = PC.canvas;
        // Remove previous parametric border on this page
        canvas.getObjects().slice().forEach((o) => {
          if (o && o.kind === 'parametric-border') canvas.remove(o);
        });
        const cw = canvas.getWidth() / (canvas.getZoom ? canvas.getZoom() : 1);
        const ch = canvas.getHeight() / (canvas.getZoom ? canvas.getZoom() : 1);
        // Use PC.px if available for exact physical page dimensions
        const targetW = PC.px ? PC.px(p.w) : cw;
        const targetH = PC.px ? PC.px(p.h) : ch;
        img.set({
          left: targetW / 2,
          top: targetH / 2,
          originX: 'center',
          originY: 'center',
          scaleX: targetW / img.width,
          scaleY: targetH / img.height,
          kind: 'parametric-border',
          name: cleanRecipe.name || 'Parametric Border',
          borderRecipe: cleanRecipe,
          wrap: false,
          selectable: true,
        });
        canvas.add(img);
        canvas.sendToBack(img);
        canvas.requestRenderAll();
        if (PC.saveState) PC.saveState();
        if (PC.ui && PC.ui.refreshLayers) PC.ui.refreshLayers();
        toast('Parametric border applied to PressCraft page');
        resolve(true);
      });
    });
  }

  async function insertArtworkOnPressCraft(asset) {
    const PC = root.PC;
    if (!PC || !PC.canvas || !root.fabric) {
      toast('Open a PressCraft page first.');
      return false;
    }
    const startEl = document.getElementById('start');
    if (startEl && !startEl.hidden) startEl.hidden = true;

    const dataUrl = await svgToPngDataUrl(asset.svgSnapshot, 640, 640);
    return new Promise((resolve) => {
      root.fabric.Image.fromURL(dataUrl, (img) => {
        if (!img) { resolve(false); return; }
        const canvas = PC.canvas;
        const p = getActivePageMetrics();
        const targetMm = Math.min(p.w, p.h) * 0.24;
        const targetPx = PC.px ? PC.px(targetMm) : 160;
        const cx = PC.px ? PC.px(p.w / 2) : canvas.getWidth() / 2;
        const cy = PC.px ? PC.px(p.h / 2) : canvas.getHeight() / 2;
        img.set({
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          scaleX: targetPx / img.width,
          scaleY: targetPx / img.height,
          kind: 'image',
          name: asset.title || 'Generated Artwork',
          artworkAssetId: asset.id || '',
          wrap: true,
        });
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.requestRenderAll();
        if (PC.saveState) PC.saveState();
        toast(`Inserted "${asset.title || 'Artwork'}" onto page`);
        resolve(true);
      });
    });
  }

  /* --- Main Studio Modal --- */
  function open(initialTab = 'border') {
    const Lib = root.CraftArtworkLib;
    const Eng = root.CraftBorderEngine;
    if (!Lib || !Eng) {
      console.error('[Parametric Studio] Missing CraftArtworkLib or CraftBorderEngine');
      return;
    }
    injectStyles();
    const existing = document.getElementById(MODAL_ID);
    if (existing) existing.remove();

    const page = getActivePageMetrics();
    // Try to hydrate recipe from an existing parametric border on the active PressCraft page
    let existingRecipe = null;
    try {
      const objs = root.PC && root.PC.canvas ? root.PC.canvas.getObjects() : [];
      const found = objs.find((o) => o && o.kind === 'parametric-border' && o.borderRecipe);
      if (found) existingRecipe = JSON.parse(JSON.stringify(found.borderRecipe));
    } catch {}

    const state = {
      tab: initialTab === 'artwork' ? 'artwork' : 'border',
      zoom: 1.0,
      diagExpanded: false,
      recipe: Eng.defaultRecipe(existingRecipe || { w: page.w, h: page.h, showDiagnostics: true }),
      // Artwork generator state
      genKind: 'snowflake',
      genTitle: 'Winter Crystal Snowflake',
      genRoles: { clipart: true, midpoint: true, weld: false, corner: false, edge: false },
      genParams: {
        snowflake: { arms: 6, branches: 3, branchAngle: 48, thickness: 2.2, tipStyle: 'crystal', hollow: false, seed: 2026, color: '#0d7377', accent: '#38bdf8' },
        rosette: { petals: 8, innerRadius: 14, outerRadius: 42, strokeWidth: 1.8, seed: 101, color: '#0d7377', accent: '#f59e0b' },
        edge: { style: 'guilloche', amplitude: 16, wavelength: 2, strokeWidth: 2.0, seed: 303, color: '#0d7377', accent: '#14b8a6' },
        corner: { style: 'artdeco', strokeWidth: 2.2, color: '#0d7377', accent: '#f59e0b' },
        weld: { style: 'diamond', strokeWidth: 2.0, color: '#0d7377', accent: '#f59e0b' },
      },
      libFilter: 'all',
      libSearch: '',
    };
    state.recipe.w = page.w;
    state.recipe.h = page.h;

    const ov = document.createElement('div');
    ov.id = MODAL_ID;
    ov.innerHTML = `
      <div class="pcps-win" role="dialog" aria-modal="true" aria-label="Parametric Border and Artwork Studio">
        <div class="pcps-head">
          <div class="pcps-brand"><span class="pcps-brand-dot"></span><span>Parametric Border &amp; Artwork Studio</span></div>
          <div class="pcps-tabs">
            <button type="button" class="pcps-tab" data-t="border">16-Interface Border Engine</button>
            <button type="button" class="pcps-tab" data-t="artwork">Artwork Generator &amp; Clipart Library</button>
          </div>
          <div class="pcps-head-sp"></div>
          <button type="button" class="pcps-btn" id="pcps-imp-json" title="Import editable JSON border recipe">⬆ Import JSON</button>
          <button type="button" class="pcps-btn" id="pcps-exp-json" title="Export editable JSON border recipe">⬇ Recipe JSON</button>
          <button type="button" class="pcps-btn" id="pcps-exp-svg" title="Download clean SVG vector">⬇ Export SVG</button>
          <button type="button" class="pcps-btn pri" id="pcps-apply">✦ Apply to Page</button>
          <button type="button" class="pcps-btn" id="pcps-close">✕ Close</button>
        </div>
        <div class="pcps-body" id="pcps-body"></div>
      </div>
      <input type="file" id="pcps-json-file" accept=".json,application/json" hidden>
      <input type="file" id="pcps-svg-file" accept=".svg,image/svg+xml" hidden>
    `;
    document.body.appendChild(ov);

    const bodyEl = ov.querySelector('#pcps-body');
    let lastAssembled = null;

    function assetsByRole(role) {
      const all = Lib.getAllAssets();
      if (!role || role === 'all') return all;
      const filtered = all.filter((a) => Array.isArray(a.roles) && a.roles.includes(role));
      return filtered.length ? filtered : all;
    }

    function optionsHtml(list, selectedId, includeInherit = false) {
      let h = includeInherit ? `<option value="">(Inherit Master)</option>` : '';
      list.forEach((a) => {
        h += `<option value="${esc(a.id)}"${a.id === selectedId ? ' selected' : ''}>${esc(a.title)}</option>`;
      });
      return h;
    }

    function buildGeneratedArtwork() {
      const k = state.genKind;
      const p = state.genParams[k];
      if (k === 'snowflake') return Lib.genSnowflake(p);
      if (k === 'rosette') return Lib.genRosette(p);
      if (k === 'edge') return Lib.genEdgePattern(p);
      if (k === 'corner') return Lib.genCorner(p);
      return Lib.genWeld(p);
    }

    /* --- Render Tab 1: Parametric 16-Interface Border Engine --- */
    function renderBorderTab() {
      const r = state.recipe;
      const corners = assetsByRole('corner');
      const edges = assetsByRole('edge');
      const mids = assetsByRole('midpoint');
      const welds = assetsByRole('weld');

      bodyEl.innerHTML = `
        <aside class="pcps-side">
          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Frame Geometry</span><span>${r.w.toFixed(0)} × ${r.h.toFixed(0)} mm</span></div>
            <label class="pcps-fld"><span>Page Inset <b id="v-inset">${r.inset} mm</b></span><input class="pcps-range" id="b-inset" type="range" min="2" max="35" step="1" value="${r.inset}"></label>
            <label class="pcps-fld"><span>Band Width <b id="v-band">${r.band} mm</b></span><input class="pcps-range" id="b-band" type="range" min="5" max="32" step="1" value="${r.band}"></label>
          </div>

          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Corners (C0–C3)</span></div>
            <label class="pcps-fld"><span>Master Corner Component</span><select class="pcps-sel" id="b-corner-master">${optionsHtml(corners, r.corners.master)}</select></label>
            <details>
              <summary style="font-size:11px;color:#94a3b8;cursor:pointer">Per-Corner Overrides (C0 TL .. C3 BL)</summary>
              <div class="pcps-grid2" style="margin-top:6px">
                ${['C0', 'C1', 'C2', 'C3'].map((cid) => `<label class="pcps-fld"><span>${cid}</span><select class="pcps-sel b-c-ov" data-cid="${cid}">${optionsHtml(corners, r.corners.overrides[cid] || '', true)}</select></label>`).join('')}
              </div>
            </details>
          </div>

          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Midpoints (M0–M3)</span><span>${Object.values(r.midpoints.enabled).filter(Boolean).length}/4 active</span></div>
            <label class="pcps-fld"><span>Master Midpoint Component</span><select class="pcps-sel" id="b-mid-master">${optionsHtml(mids, r.midpoints.master)}</select></label>
            <label class="pcps-fld"><span>Midpoint Topology Mode</span>
              <select class="pcps-sel" id="b-mid-mode">
                <option value="split"${r.midpoints.mode === 'split' ? ' selected' : ''}>Split Spans (E0..E7 · 16 Interfaces)</option>
                <option value="overlay"${r.midpoints.mode === 'overlay' ? ' selected' : ''}>Free Overlay (Continuous · 8 Interfaces)</option>
              </select>
            </label>
            <div class="pcps-grid4">
              ${[['M0', 'Top'], ['M1', 'Right'], ['M2', 'Bot'], ['M3', 'Left']].map(([id, lbl]) => `
                <label class="pcps-chk"><input type="checkbox" class="b-mid-en" data-mid="${id}"${r.midpoints.enabled[id] ? ' checked' : ''}> ${id} ${lbl}</label>
              `).join('')}
            </div>
          </div>

          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Edge Spans (E0–E7)</span></div>
            <label class="pcps-fld"><span>Master Edge Pattern</span><select class="pcps-sel" id="b-edge-master">${optionsHtml(edges, r.edges.master)}</select></label>
            <div class="pcps-grid2">
              <label class="pcps-fld"><span>Fit Policy</span>
                <select class="pcps-sel" id="b-fit">
                  <option value="repeat"${r.fitPolicy === 'repeat' ? ' selected' : ''}>Repeat (Tile)</option>
                  <option value="stretch"${r.fitPolicy === 'stretch' ? ' selected' : ''}>Stretch (Uniform)</option>
                  <option value="rigid"${r.fitPolicy === 'rigid' ? ' selected' : ''}>Rigid (Exact Pitch)</option>
                </select>
              </label>
              <label class="pcps-fld"><span>Join Mode</span>
                <select class="pcps-sel" id="b-join">
                  <option value="hybrid"${r.joinMode === 'hybrid' ? ' selected' : ''}>Hybrid (Bridge + Weld)</option>
                  <option value="bridge"${r.joinMode === 'bridge' ? ' selected' : ''}>G1 Cubic Bridge</option>
                  <option value="weld"${r.joinMode === 'weld' ? ' selected' : ''}>Explicit Weld Only</option>
                  <option value="none"${r.joinMode === 'none' ? ' selected' : ''}>None (Raw Fit)</option>
                </select>
              </label>
            </div>
            <label class="pcps-chk"><input type="checkbox" id="b-mirror"${r.edges.mirrorAlt ? ' checked' : ''}> Mirror alternating edge tiles</label>
          </div>

          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Explicit Weld &amp; Diagnostics</span></div>
            <label class="pcps-fld"><span>Weld Overlay Component</span><select class="pcps-sel" id="b-weld-master">${optionsHtml(welds, r.welds.master)}</select></label>
            <label class="pcps-fld"><span>Weld Scale <b id="v-wscale">${Math.round(r.welds.scale * 100)}%</b></span><input class="pcps-range" id="b-weld-scale" type="range" min="0.35" max="1.15" step="0.05" value="${r.welds.scale}"></label>
            <label class="pcps-chk"><input type="checkbox" id="b-diag"${r.showDiagnostics ? ' checked' : ''}> Show seam diagnostic pins on preview</label>
          </div>
        </aside>

        <section class="pcps-stage-col">
          <div class="pcps-toolbar">
            <span>Live Rectangular Topology Preview</span>
            <span id="pcps-topo-badge" class="pcps-pill"></span>
            <div style="flex:1"></div>
            <button type="button" class="pcps-btn sm" data-z="0.7">70%</button>
            <button type="button" class="pcps-btn sm" data-z="1">Fit</button>
            <button type="button" class="pcps-btn sm" data-z="1.35">135%</button>
          </div>
          <div class="pcps-stage" id="pcps-stage">
            <div class="pcps-sheet" id="pcps-sheet"></div>
          </div>
          <div class="pcps-diag-bar">
            <div class="pcps-diag-top">
              <strong style="color:#f8fafc">Seam Diagnostics</strong>
              <span class="pcps-pill" id="d-total">0 interfaces</span>
              <span class="pcps-pill ok" id="d-ok">0 Clean</span>
              <span class="pcps-pill warn" id="d-warn">0 Warn</span>
              <span class="pcps-pill err" id="d-err">0 Error</span>
              <div style="flex:1"></div>
              <button type="button" class="pcps-btn sm" id="d-toggle-tbl">${state.diagExpanded ? 'Hide Table ▾' : 'Inspect All Interfaces ▴'}</button>
            </div>
            <div class="pcps-diag-tbl" id="d-tbl-wrap" ${state.diagExpanded ? '' : 'hidden'}></div>
          </div>
        </section>
      `;

      function updateBorderPreview() {
        lastAssembled = Eng.assemble(state.recipe);
        const sheet = bodyEl.querySelector('#pcps-sheet');
        const stage = bodyEl.querySelector('#pcps-stage');
        if (sheet && stage) {
          const aspect = state.recipe.w / Math.max(1, state.recipe.h);
          const maxH = Math.max(260, stage.clientHeight - 44);
          const maxW = Math.max(260, stage.clientWidth - 44);
          let sh = maxH, sw = sh * aspect;
          if (sw > maxW) { sw = maxW; sh = sw / aspect; }
          sheet.style.width = `${Math.round(sw * state.zoom)}px`;
          sheet.style.height = `${Math.round(sh * state.zoom)}px`;
          sheet.innerHTML = lastAssembled.svg;
        }
        const diags = lastAssembled.diagnostics || [];
        const nOk = diags.filter((d) => d.status === 'ok').length;
        const nWarn = diags.filter((d) => d.status === 'warn').length;
        const nErr = diags.filter((d) => d.status === 'err').length;
        const badge = bodyEl.querySelector('#pcps-topo-badge');
        if (badge) badge.textContent = `${diags.length} Active Interfaces · ${state.recipe.midpoints.mode === 'split' ? 'Split' : 'Overlay'}`;
        const setTxt = (id, t) => { const el = bodyEl.querySelector(id); if (el) el.textContent = t; };
        setTxt('#d-total', `${diags.length} interfaces`);
        setTxt('#d-ok', `${nOk} Clean`);
        setTxt('#d-warn', `${nWarn} Warn`);
        setTxt('#d-err', `${nErr} Error`);

        const tbl = bodyEl.querySelector('#d-tbl-wrap');
        if (tbl) {
          tbl.innerHTML = `<table><thead><tr><th>Interface</th><th>Gap (mm)</th><th>Width Δ</th><th>Score E</th><th>Status</th></tr></thead><tbody>`
            + diags.map((d) => `<tr><td><b>${esc(d.id)}</b></td><td>${d.gap.toFixed(2)}</td><td>${d.widthPct.toFixed(1)}%</td><td>${d.score.toFixed(2)}</td><td><span class="pcps-pill ${d.status}">${esc(d.anomaly)}</span></td></tr>`).join('')
            + `</tbody></table>`;
        }
      }

      // Wire controls
      bodyEl.querySelector('#b-inset').oninput = (e) => { state.recipe.inset = Number(e.target.value); bodyEl.querySelector('#v-inset').textContent = `${state.recipe.inset} mm`; updateBorderPreview(); };
      bodyEl.querySelector('#b-band').oninput = (e) => { state.recipe.band = Number(e.target.value); bodyEl.querySelector('#v-band').textContent = `${state.recipe.band} mm`; updateBorderPreview(); };
      bodyEl.querySelector('#b-corner-master').onchange = (e) => { state.recipe.corners.master = e.target.value; updateBorderPreview(); };
      bodyEl.querySelectorAll('.b-c-ov').forEach((sel) => {
        sel.onchange = () => {
          const cid = sel.dataset.cid;
          if (sel.value) state.recipe.corners.overrides[cid] = sel.value;
          else delete state.recipe.corners.overrides[cid];
          updateBorderPreview();
        };
      });
      bodyEl.querySelector('#b-mid-master').onchange = (e) => { state.recipe.midpoints.master = e.target.value; updateBorderPreview(); };
      bodyEl.querySelector('#b-mid-mode').onchange = (e) => { state.recipe.midpoints.mode = e.target.value; updateBorderPreview(); };
      bodyEl.querySelectorAll('.b-mid-en').forEach((cb) => {
        cb.onchange = () => {
          state.recipe.midpoints.enabled[cb.dataset.mid] = cb.checked;
          updateBorderPreview();
        };
      });
      bodyEl.querySelector('#b-edge-master').onchange = (e) => { state.recipe.edges.master = e.target.value; updateBorderPreview(); };
      bodyEl.querySelector('#b-fit').onchange = (e) => { state.recipe.fitPolicy = e.target.value; updateBorderPreview(); };
      bodyEl.querySelector('#b-join').onchange = (e) => { state.recipe.joinMode = e.target.value; updateBorderPreview(); };
      bodyEl.querySelector('#b-mirror').onchange = (e) => { state.recipe.edges.mirrorAlt = e.target.checked; updateBorderPreview(); };
      bodyEl.querySelector('#b-weld-master').onchange = (e) => { state.recipe.welds.master = e.target.value; updateBorderPreview(); };
      bodyEl.querySelector('#b-weld-scale').oninput = (e) => { state.recipe.welds.scale = Number(e.target.value); bodyEl.querySelector('#v-wscale').textContent = `${Math.round(state.recipe.welds.scale * 100)}%`; updateBorderPreview(); };
      bodyEl.querySelector('#b-diag').onchange = (e) => { state.recipe.showDiagnostics = e.target.checked; updateBorderPreview(); };
      bodyEl.querySelectorAll('[data-z]').forEach((b) => { b.onclick = () => { state.zoom = Number(b.dataset.z); updateBorderPreview(); }; });
      bodyEl.querySelector('#d-toggle-tbl').onclick = (e) => {
        state.diagExpanded = !state.diagExpanded;
        bodyEl.querySelector('#d-tbl-wrap').hidden = !state.diagExpanded;
        e.target.textContent = state.diagExpanded ? 'Hide Table ▾' : 'Inspect All Interfaces ▴';
      };

      requestAnimationFrame(updateBorderPreview);
    }

    /* --- Render Tab 2: Artwork Generator & Clipart Library --- */
    function renderArtworkTab() {
      const k = state.genKind;
      const p = state.genParams[k];

      let paramFields = '';
      if (k === 'snowflake') {
        paramFields = `
          <label class="pcps-fld"><span>Arms <b id="gv-arms">${p.arms}</b></span><input class="pcps-range g-p" data-k="arms" type="range" min="4" max="12" step="1" value="${p.arms}"></label>
          <label class="pcps-fld"><span>Branches per Arm <b id="gv-branches">${p.branches}</b></span><input class="pcps-range g-p" data-k="branches" type="range" min="1" max="5" step="1" value="${p.branches}"></label>
          <label class="pcps-fld"><span>Branch Angle <b id="gv-branchAngle">${p.branchAngle}°</b></span><input class="pcps-range g-p" data-k="branchAngle" type="range" min="18" max="72" step="2" value="${p.branchAngle}"></label>
          <label class="pcps-fld"><span>Stroke Thickness <b id="gv-thickness">${p.thickness}</b></span><input class="pcps-range g-p" data-k="thickness" type="range" min="0.8" max="4.5" step="0.2" value="${p.thickness}"></label>
          <label class="pcps-fld"><span>Tip Style</span>
            <select class="pcps-sel g-p" data-k="tipStyle">
              <option value="crystal"${p.tipStyle === 'crystal' ? ' selected' : ''}>Crystal Spear</option>
              <option value="round"${p.tipStyle === 'round' ? ' selected' : ''}>Rounded Soft</option>
              <option value="diamond"${p.tipStyle === 'diamond' ? ' selected' : ''}>Diamond Studded</option>
            </select>
          </label>
          <label class="pcps-chk"><input type="checkbox" class="g-p" data-k="hollow"${p.hollow ? ' checked' : ''}> Hollow crystal core</label>
        `;
      } else if (k === 'rosette') {
        paramFields = `
          <label class="pcps-fld"><span>Petals <b id="gv-petals">${p.petals}</b></span><input class="pcps-range g-p" data-k="petals" type="range" min="4" max="16" step="1" value="${p.petals}"></label>
          <label class="pcps-fld"><span>Inner Radius <b id="gv-innerRadius">${p.innerRadius}</b></span><input class="pcps-range g-p" data-k="innerRadius" type="range" min="4" max="26" step="1" value="${p.innerRadius}"></label>
          <label class="pcps-fld"><span>Outer Radius <b id="gv-outerRadius">${p.outerRadius}</b></span><input class="pcps-range g-p" data-k="outerRadius" type="range" min="24" max="46" step="1" value="${p.outerRadius}"></label>
          <label class="pcps-fld"><span>Stroke Width <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="pcps-range g-p" data-k="strokeWidth" type="range" min="0.6" max="4" step="0.2" value="${p.strokeWidth}"></label>
        `;
      } else if (k === 'edge') {
        paramFields = `
          <label class="pcps-fld"><span>Pattern Formula</span>
            <select class="pcps-sel g-p" data-k="style">
              ${['guilloche', 'braid', 'scallop', 'sine', 'zigzag', 'double'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}
            </select>
          </label>
          <label class="pcps-fld"><span>Amplitude <b id="gv-amplitude">${p.amplitude}</b></span><input class="pcps-range g-p" data-k="amplitude" type="range" min="4" max="34" step="1" value="${p.amplitude}"></label>
          <label class="pcps-fld"><span>Wavelength Cycles <b id="gv-wavelength">${p.wavelength}</b></span><input class="pcps-range g-p" data-k="wavelength" type="range" min="1" max="5" step="1" value="${p.wavelength}"></label>
          <label class="pcps-fld"><span>Stroke Width <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="pcps-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>
        `;
      } else if (k === 'corner') {
        paramFields = `
          <label class="pcps-fld"><span>90° Corner Motif</span>
            <select class="pcps-sel g-p" data-k="style">
              ${['artdeco', 'scroll', 'filigree', 'bracket'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}
            </select>
          </label>
          <label class="pcps-fld"><span>Stroke Width <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="pcps-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>
        `;
      } else {
        paramFields = `
          <label class="pcps-fld"><span>Weld Motif</span>
            <select class="pcps-sel g-p" data-k="style">
              ${['diamond', 'rosette', 'medallion', 'starburst'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}
            </select>
          </label>
          <label class="pcps-fld"><span>Stroke Width <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="pcps-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>
        `;
      }

      bodyEl.innerHTML = `
        <aside class="pcps-side">
          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Mathematical Generator</span></div>
            <label class="pcps-fld"><span>Generator Family</span>
              <select class="pcps-sel" id="g-kind">
                <option value="snowflake"${k === 'snowflake' ? ' selected' : ''}>Snowflake (Spec Reference)</option>
                <option value="rosette"${k === 'rosette' ? ' selected' : ''}>Polar Rosette / Mandala</option>
                <option value="edge"${k === 'edge' ? ' selected' : ''}>Edge Pattern Run</option>
                <option value="corner"${k === 'corner' ? ' selected' : ''}>90° Corner Component</option>
                <option value="weld"${k === 'weld' ? ' selected' : ''}>Explicit Seam Weld</option>
              </select>
            </label>
            ${paramFields}
            <div class="pcps-grid2">
              <label class="pcps-fld"><span>Primary Color</span><input class="pcps-inp g-p" data-k="color" type="color" value="${p.color}"></label>
              <label class="pcps-fld"><span>Accent Color</span><input class="pcps-inp g-p" data-k="accent" type="color" value="${p.accent}"></label>
            </div>
            ${p.seed !== undefined ? `
              <div class="pcps-row">
                <label class="pcps-fld" style="flex:1"><span>Deterministic Seed</span><input class="pcps-inp g-p" data-k="seed" type="number" value="${p.seed}"></label>
                <button type="button" class="pcps-btn" id="g-reseed" style="margin-top:15px">🎲 New Seed</button>
              </div>
            ` : ''}
          </div>

          <div class="pcps-sec">
            <div class="pcps-sec-t"><span>Save &amp; Promote to Library</span></div>
            <label class="pcps-fld"><span>Asset Title</span><input class="pcps-inp" id="g-title" type="text" value="${esc(state.genTitle)}"></label>
            <div class="pcps-row" style="flex-wrap:wrap;gap:8px">
              ${['clipart', 'corner', 'edge', 'midpoint', 'weld'].map((rl) => `
                <label class="pcps-chk"><input type="checkbox" class="g-role" data-role="${rl}"${state.genRoles[rl] ? ' checked' : ''}> ${rl}</label>
              `).join('')}
            </div>
            <button type="button" class="pcps-btn pri" id="g-save">+ Save to Clipart Library</button>
            <div class="pcps-grid2">
              <button type="button" class="pcps-btn" id="g-insert">✦ Insert on Page</button>
              <button type="button" class="pcps-btn" id="g-use-border">Use in Border</button>
            </div>
          </div>
        </aside>

        <section class="pcps-art-split">
          <div class="pcps-art-prev-wrap">
            <div class="pcps-art-box" id="g-preview"></div>
            <div class="pcps-art-meta" id="g-meta"></div>
          </div>
          <div class="pcps-lib-wrap">
            <div class="pcps-lib-bar">
              <strong style="font-size:12px;color:#f8fafc;margin-right:4px">Clipart &amp; Component Library</strong>
              ${['all', 'corner', 'edge', 'midpoint', 'weld', 'clipart'].map((rf) => `
                <button type="button" class="pcps-btn sm lib-f${state.libFilter === rf ? ' pri' : ''}" data-rf="${rf}">${rf}</button>
              `).join('')}
              <input class="pcps-inp" id="lib-search" type="search" placeholder="Filter assets..." value="${esc(state.libSearch)}" style="width:160px;height:24px;margin-left:auto">
              <button type="button" class="pcps-btn sm" id="lib-import-svg">⬆ Import SVG</button>
            </div>
            <div class="pcps-lib-grid" id="lib-grid"></div>
          </div>
        </section>
      `;

      let curGen = null;
      function updateGenPreview() {
        curGen = buildGeneratedArtwork();
        const prev = bodyEl.querySelector('#g-preview');
        const meta = bodyEl.querySelector('#g-meta');
        if (prev) prev.innerHTML = curGen.svgSnapshot;
        if (meta) {
          const g = curGen.generator || {};
          meta.innerHTML = `
            <div style="font-size:14px;font-weight:700;color:#f8fafc">${esc(state.genTitle)}</div>
            <div>Generator: <b>${esc(g.id || state.genKind)}</b> v${esc(g.version || '1.0')}${g.seed !== undefined ? ` · Seed <b>${g.seed}</b>` : ''}</div>
            <div>ViewBox: <code>${esc(curGen.viewBox)}</code> · Ports: <b>${(curGen.ports || []).length}</b></div>
            <div style="color:#94a3b8;font-size:11px">Every generated asset stores both its clean SVG snapshot and reproducible generator recipe so it can be edited, re-seeded, or promoted into a Parametric Border slot.</div>
          `;
        }
      }

      function renderLibGrid() {
        const grid = bodyEl.querySelector('#lib-grid');
        if (!grid) return;
        const q = state.libSearch.trim().toLowerCase();
        const list = Lib.getAllAssets().filter((a) => {
          if (state.libFilter !== 'all' && !(a.roles || []).includes(state.libFilter)) return false;
          if (q && !(a.title || '').toLowerCase().includes(q) && !(a.tags || []).join(' ').toLowerCase().includes(q)) return false;
          return true;
        });
        grid.innerHTML = list.map((a) => {
          const isCustom = !String(a.id || '').startsWith('bi_');
          return `
            <div class="pcps-card" data-aid="${esc(a.id)}">
              <div class="pcps-card-thumb">${a.svgSnapshot}</div>
              <div class="pcps-card-title" title="${esc(a.title)}">${esc(a.title)}</div>
              <div class="pcps-card-tags">${(a.roles || []).map((rl) => `<span class="pcps-tag">${esc(rl)}</span>`).join('')}</div>
              <div class="pcps-card-acts">
                <button type="button" class="pcps-btn sm lib-ins">Insert</button>
                <button type="button" class="pcps-btn sm lib-use">Border</button>
                ${isCustom ? `<button type="button" class="pcps-btn sm danger lib-del" title="Delete">✕</button>` : ''}
              </div>
            </div>
          `;
        }).join('');

        grid.querySelectorAll('.pcps-card').forEach((card) => {
          const aid = card.dataset.aid;
          const asset = Lib.getAssetById(aid);
          if (!asset) return;
          card.querySelector('.lib-ins').onclick = () => insertArtworkOnPressCraft(asset);
          card.querySelector('.lib-use').onclick = () => {
            const roles = asset.roles || [];
            if (roles.includes('corner')) state.recipe.corners.master = asset.id;
            else if (roles.includes('edge')) state.recipe.edges.master = asset.id;
            else if (roles.includes('weld')) state.recipe.welds.master = asset.id;
            else state.recipe.midpoints.master = asset.id;
            state.tab = 'border';
            renderAll();
            toast(`Assigned "${asset.title}" to Border Engine`);
          };
          const del = card.querySelector('.lib-del');
          if (del) {
            del.onclick = () => { Lib.deleteAsset(aid); renderLibGrid(); toast('Removed asset'); };
          }
        });
      }

      // Wire generator controls
      bodyEl.querySelector('#g-kind').onchange = (e) => {
        state.genKind = e.target.value;
        const defaults = { snowflake: 'Winter Crystal Snowflake', rosette: 'Polar Rosette Medallion', edge: 'Custom Edge Pattern', corner: 'Custom 90° Corner', weld: 'Custom Seam Weld' };
        state.genTitle = defaults[state.genKind] || 'Custom Artwork';
        state.genRoles = {
          clipart: true,
          corner: state.genKind === 'corner',
          edge: state.genKind === 'edge',
          midpoint: state.genKind === 'snowflake' || state.genKind === 'rosette',
          weld: state.genKind === 'weld' || state.genKind === 'snowflake',
        };
        renderArtworkTab();
      };
      bodyEl.querySelectorAll('.g-p').forEach((el) => {
        const handler = () => {
          const key = el.dataset.k;
          const val = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.type === 'number') ? Number(el.value) : el.value;
          state.genParams[state.genKind][key] = val;
          const lbl = bodyEl.querySelector(`#gv-${key}`);
          if (lbl) lbl.textContent = key === 'branchAngle' ? `${val}°` : String(val);
          updateGenPreview();
        };
        el.oninput = handler;
        el.onchange = handler;
      });
      const reseedBtn = bodyEl.querySelector('#g-reseed');
      if (reseedBtn) {
        reseedBtn.onclick = () => {
          const next = Math.floor(1000 + Math.random() * 89999);
          state.genParams[state.genKind].seed = next;
          const inp = bodyEl.querySelector('.g-p[data-k="seed"]');
          if (inp) inp.value = String(next);
          updateGenPreview();
        };
      }
      bodyEl.querySelector('#g-title').oninput = (e) => { state.genTitle = e.target.value; updateGenPreview(); };
      bodyEl.querySelectorAll('.g-role').forEach((cb) => { cb.onchange = () => { state.genRoles[cb.dataset.role] = cb.checked; }; });

      function saveCurrentGenerated() {
        if (!curGen) updateGenPreview();
        const roles = Object.keys(state.genRoles).filter((rk) => state.genRoles[rk]);
        const saved = Lib.saveAsset({
          title: state.genTitle.trim() || 'Generated Artwork',
          sourceType: 'generated',
          mediaType: 'image/svg+xml',
          ...curGen,
          roles: roles.length ? roles : ['clipart'],
          tags: [state.genKind, ...roles],
        });
        renderLibGrid();
        toast(`Saved "${saved.title}" to Clipart Library`);
        return saved;
      }

      bodyEl.querySelector('#g-save').onclick = saveCurrentGenerated;
      bodyEl.querySelector('#g-insert').onclick = () => {
        if (!curGen) updateGenPreview();
        insertArtworkOnPressCraft({ title: state.genTitle, svgSnapshot: curGen.svgSnapshot });
      };
      bodyEl.querySelector('#g-use-border').onclick = () => {
        const saved = saveCurrentGenerated();
        const roles = saved.roles || [];
        if (roles.includes('corner')) state.recipe.corners.master = saved.id;
        else if (roles.includes('edge')) state.recipe.edges.master = saved.id;
        else if (roles.includes('weld')) state.recipe.welds.master = saved.id;
        else state.recipe.midpoints.master = saved.id;
        state.tab = 'border';
        renderAll();
      };

      bodyEl.querySelectorAll('.lib-f').forEach((b) => {
        b.onclick = () => {
          state.libFilter = b.dataset.rf;
          bodyEl.querySelectorAll('.lib-f').forEach((x) => x.classList.toggle('pri', x === b));
          renderLibGrid();
        };
      });
      bodyEl.querySelector('#lib-search').oninput = (e) => { state.libSearch = e.target.value; renderLibGrid(); };
      bodyEl.querySelector('#lib-import-svg').onclick = () => ov.querySelector('#pcps-svg-file').click();

      updateGenPreview();
      renderLibGrid();
    }

    function renderAll() {
      ov.querySelectorAll('.pcps-tab').forEach((b) => b.classList.toggle('on', b.dataset.t === state.tab));
      const isBorder = state.tab === 'border';
      ov.querySelector('#pcps-imp-json').hidden = !isBorder;
      ov.querySelector('#pcps-exp-json').hidden = !isBorder;
      ov.querySelector('#pcps-apply').textContent = isBorder ? '✦ Apply Border to Page' : '✦ Insert Artwork on Page';
      if (isBorder) renderBorderTab();
      else renderArtworkTab();
    }

    // Header actions
    ov.querySelectorAll('.pcps-tab').forEach((b) => {
      b.onclick = () => { state.tab = b.dataset.t; renderAll(); };
    });
    ov.querySelector('#pcps-close').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.querySelector('#pcps-exp-svg').onclick = () => {
      if (state.tab === 'border') {
        const clean = JSON.parse(JSON.stringify(state.recipe));
        clean.showDiagnostics = false;
        const out = Eng.assemble(clean);
        downloadFile('presscraft-parametric-border.svg', out.svg, 'image/svg+xml');
        toast('Exported clean vector SVG');
      } else {
        const gen = buildGeneratedArtwork();
        downloadFile(`${state.genKind}-artwork.svg`, gen.svgSnapshot, 'image/svg+xml');
        toast('Exported artwork SVG');
      }
    };
    ov.querySelector('#pcps-exp-json').onclick = () => {
      downloadFile('presscraft-border-recipe.json', JSON.stringify(state.recipe, null, 2), 'application/json');
      toast('Exported editable JSON recipe');
    };
    ov.querySelector('#pcps-imp-json').onclick = () => ov.querySelector('#pcps-json-file').click();
    ov.querySelector('#pcps-json-file').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const parsed = JSON.parse(String(rd.result || '{}'));
          state.recipe = Eng.defaultRecipe(parsed);
          renderAll();
          toast('Loaded border recipe from JSON');
        } catch {
          toast('Invalid JSON recipe file');
        }
      };
      rd.readAsText(f);
      e.target.value = '';
    };
    ov.querySelector('#pcps-svg-file').onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const title = f.name.replace(/\.svg$/i, '');
        Lib.importSvgAsset(title, String(rd.result || ''), ['clipart', 'midpoint', 'corner', 'edge']);
        if (state.tab === 'artwork') renderArtworkTab();
        toast(`Imported sanitized SVG "${title}"`);
      };
      rd.readAsText(f);
      e.target.value = '';
    };
    ov.querySelector('#pcps-apply').onclick = async () => {
      if (state.tab === 'border') {
        if (!lastAssembled) lastAssembled = Eng.assemble(state.recipe);
        const ok = await applyBorderToPressCraft(lastAssembled);
        if (ok) ov.remove();
      } else {
        const gen = buildGeneratedArtwork();
        const ok = await insertArtworkOnPressCraft({ title: state.genTitle, svgSnapshot: gen.svgSnapshot });
        if (ok) ov.remove();
      }
    };

    renderAll();
  }

  root.PressCraftParametricStudio = { v: 1, open };
})(typeof window !== 'undefined' ? window : globalThis);
