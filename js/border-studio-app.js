/* Standalone Border Studio App & Plugin (js/border-studio-app.js)
 * Runs solo (border-studio.html) OR embedded as a plugin inside PressCraft / any Craft app via postMessage.
 * Features:
 *   - Smooth Wheel Zoom (25%–500%) & Drag/Middle-Click Pan stage
 *   - Per-Segment Editor (override any of the 8 half-edge segments E0..E7, 4 corners C0..C3, 4 centers M0..M3, 8 quarters Q0..Q7)
 *   - 40-Point Connection & Weld Matrix (Geometry Bridges vs. Explicit Welds) + Symmetric Skew Math
 *   - Pure-SVG Vector Converter (converts .SVG, AutoCAD .DXF, PostScript .EPS/.PS, or raw SVG <path d="..."> into normalized 100×100 Component Clipart!)
 *   - Full Import / Export (SVG, 300-DPI PNG, Editable JSON Recipe, Copy SVG, Insert as Object into Host App)
 * 100% offline. */
(function (root) {
  'use strict';

  const Lib = root.CraftArtworkLib;
  const Eng = root.CraftBorderEngine;
  if (!Lib || !Eng) return;

  const qs = new URLSearchParams(location.search);
  const hostApp = qs.get('host') || '';
  const isEmbedded = (window.parent && window.parent !== window) || !!hostApp;

  function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
  function f2(n) { return (+n).toFixed(2); }

  function toast(msg) {
    const old = document.querySelector('.bs-toast');
    if (old) old.remove();
    const d = document.createElement('div');
    d.className = 'bs-toast';
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2500);
  }

  function downloadFile(name, content, mime) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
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
        } catch (err) { reject(err); }
      };
      img.onerror = () => reject(new Error('SVG rasterization failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
  }

  /* --- Universal Vector-to-SVG Converter (DXF, EPS/PS, Raw Path, SVG -> Normalized 0 0 100 100 SVG) --- */
  function convertVectorToSvg(rawText, fileName, strokeColor = '#0d7377', strokeWidth = 2.0) {
    const text = String(rawText || '').trim();
    const ext = (fileName || '').split('.').pop().toLowerCase();

    // 1. Native SVG -> sanitize & normalize viewBox
    if (ext === 'svg' || /<svg[\s>]/i.test(text)) {
      const safe = Lib.sanitizeSvg(text);
      const vbMatch = /viewBox="([^"]+)"/i.exec(safe);
      const inner = safe.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
      if (!vbMatch) {
        return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`, format: 'SVG', primitives: 1 };
      }
      const [vx, vy, vw, vh] = vbMatch[1].trim().split(/[\s,]+/).map(Number);
      if (vw > 0 && vh > 0) {
        const s = 92 / Math.max(vw, vh);
        const tx = 50 - (vx + vw / 2) * s;
        const ty = 50 - (vy + vh / 2) * s;
        const norm = `<g transform="translate(${f2(tx)},${f2(ty)}) scale(${f2(s)})">${inner}</g>`;
        return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${norm}</svg>`, format: 'SVG (Normalized)', primitives: 1 };
      }
      return { svg: safe, format: 'SVG', primitives: 1 };
    }

    // 2. AutoCAD DXF 2D Vector Parser (LINE, LWPOLYLINE, CIRCLE, ARC)
    if (ext === 'dxf' || /\bENTITIES\b/.test(text)) {
      const lines = text.split(/\r?\n/).map((l) => l.trim());
      const segs = [];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const track = (x, y) => { if (isFinite(x) && isFinite(y)) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); } };
      for (let i = 0; i < lines.length - 1; i += 2) {
        const code = lines[i], val = lines[i + 1];
        if (code === '0' && val === 'LINE') {
          let x1 = 0, y1 = 0, x2 = 0, y2 = 0;
          for (let j = i + 2; j < lines.length - 1; j += 2) {
            const c = lines[j], v = lines[j + 1];
            if (c === '0') { i = j - 2; break; }
            if (c === '10') x1 = parseFloat(v);
            else if (c === '20') y1 = parseFloat(v);
            else if (c === '11') x2 = parseFloat(v);
            else if (c === '21') y2 = parseFloat(v);
          }
          track(x1, y1); track(x2, y2);
          segs.push({ t: 'line', x1, y1, x2, y2 });
        } else if (code === '0' && val === 'CIRCLE') {
          let cx = 0, cy = 0, r = 0;
          for (let j = i + 2; j < lines.length - 1; j += 2) {
            const c = lines[j], v = lines[j + 1];
            if (c === '0') { i = j - 2; break; }
            if (c === '10') cx = parseFloat(v);
            else if (c === '20') cy = parseFloat(v);
            else if (c === '40') r = parseFloat(v);
          }
          track(cx - r, cy - r); track(cx + r, cy + r);
          segs.push({ t: 'circle', cx, cy, r });
        } else if (code === '0' && val === 'LWPOLYLINE') {
          const pts = []; let cx = null, closed = false;
          for (let j = i + 2; j < lines.length - 1; j += 2) {
            const c = lines[j], v = lines[j + 1];
            if (c === '0') { i = j - 2; break; }
            if (c === '70' && (parseInt(v, 10) & 1)) closed = true;
            if (c === '10') cx = parseFloat(v);
            else if (c === '20' && cx !== null) { const cy = parseFloat(v); pts.push([cx, cy]); track(cx, cy); cx = null; }
          }
          if (pts.length > 1) segs.push({ t: 'poly', pts, closed });
        }
      }
      if (segs.length && isFinite(minX)) {
        const w = Math.max(0.001, maxX - minX), h = Math.max(0.001, maxY - minY);
        const s = 88 / Math.max(w, h);
        const mx = (x) => 50 + (x - (minX + maxX) / 2) * s;
        const my = (y) => 50 - (y - (minY + maxY) / 2) * s; // DXF Y is up
        let body = '';
        segs.forEach((g) => {
          if (g.t === 'line') body += `<line x1="${f2(mx(g.x1))}" y1="${f2(my(g.y1))}" x2="${f2(mx(g.x2))}" y2="${f2(my(g.y2))}" stroke="${esc(strokeColor)}" stroke-width="${f2(strokeWidth)}" stroke-linecap="round"/>`;
          else if (g.t === 'circle') body += `<circle cx="${f2(mx(g.cx))}" cy="${f2(my(g.cy))}" r="${f2(g.r * s)}" fill="none" stroke="${esc(strokeColor)}" stroke-width="${f2(strokeWidth)}"/>`;
          else if (g.t === 'poly') body += `<path d="${g.pts.map((p, idx) => `${idx ? 'L' : 'M'}${f2(mx(p[0]))} ${f2(my(p[1]))}`).join(' ')}${g.closed ? ' Z' : ''}" fill="none" stroke="${esc(strokeColor)}" stroke-width="${f2(strokeWidth)}" stroke-linejoin="round"/>`;
        });
        return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g>${body}</g></svg>`, format: 'DXF → SVG', primitives: segs.length };
      }
    }

    // 3. PostScript / EPS Vector Path Extractor (moveto/lineto/curveto/closepath)
    if (ext === 'eps' || ext === 'ps' || /moveto|lineto|curveto/.test(text)) {
      const cmds = [];
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const track = (x, y) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
      const re = /(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(?:(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+(-?\d*\.?\d+)\s+)?(moveto|lineto|curveto|m|l|c)\b|closepath/gi;
      let m;
      while ((m = re.exec(text)) !== null) {
        if (m[0].toLowerCase() === 'closepath') { cmds.push({ op: 'Z' }); continue; }
        const op = m[7].toLowerCase();
        if (op === 'curveto' || op === 'c') {
          const pts = [1, 2, 3, 4, 5, 6].map((idx) => parseFloat(m[idx]));
          if (pts.every(isFinite)) { track(pts[0], pts[1]); track(pts[2], pts[3]); track(pts[4], pts[5]); cmds.push({ op: 'C', pts }); }
        } else {
          const x = parseFloat(m[1]), y = parseFloat(m[2]);
          if (isFinite(x) && isFinite(y)) { track(x, y); cmds.push({ op: (op === 'moveto' || op === 'm') ? 'M' : 'L', x, y }); }
        }
      }
      if (cmds.length && isFinite(minX)) {
        const w = Math.max(0.001, maxX - minX), h = Math.max(0.001, maxY - minY);
        const s = 88 / Math.max(w, h);
        const mx = (x) => 50 + (x - (minX + maxX) / 2) * s;
        const my = (y) => 50 - (y - (minY + maxY) / 2) * s;
        const d = cmds.map((c) => c.op === 'Z' ? 'Z' : c.op === 'C' ? `C${f2(mx(c.pts[0]))} ${f2(my(c.pts[1]))} ${f2(mx(c.pts[2]))} ${f2(my(c.pts[3]))} ${f2(mx(c.pts[4]))} ${f2(my(c.pts[5]))}` : `${c.op}${f2(mx(c.x))} ${f2(my(c.y))}`).join(' ');
        return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${d}" fill="none" stroke="${esc(strokeColor)}" stroke-width="${f2(strokeWidth)}" stroke-linecap="round" stroke-linejoin="round"/></svg>`, format: 'EPS/PS → SVG', primitives: cmds.length };
      }
    }

    // 4. Raw SVG Path `d="..."` or coordinate list
    if (/^[Mm]\s*-?\d/.test(text)) {
      return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${esc(text)}" fill="none" stroke="${esc(strokeColor)}" stroke-width="${f2(strokeWidth)}" stroke-linecap="round" stroke-linejoin="round"/></svg>`, format: 'SVG Path → SVG', primitives: 1 };
    }

    return null;
  }

  /* --- Application State --- */
  const initW = Number(qs.get('w')) || 215.9;
  const initH = Number(qs.get('h')) || 279.4;

  const state = {
    tab: qs.get('tab') || 'border',
    activePresetId: 'rec_deco_diploma',
    selectedSegment: 'E0', // E0..E7 per-segment editor
    zoom: 1.0,
    panX: 0,
    panY: 0,
    diagExpanded: false,
    recipe: Eng.defaultRecipe({ w: initW, h: initH, targetMode: qs.get('target') || 'page', showDiagnostics: true }),
    // Generator
    genKind: 'snowflake',
    genTitle: 'Winter Crystal Snowflake',
    genRoles: { clipart: true, midpoint: true, quarter: true, weld: false, corner: false, edge: false },
    genParams: {
      snowflake: { arms: 6, branches: 3, branchAngle: 48, thickness: 2.2, tipStyle: 'crystal', hollow: false, seed: 2026, color: '#0d7377', accent: '#38bdf8' },
      rosette: { petals: 8, innerRadius: 14, outerRadius: 42, strokeWidth: 1.8, seed: 101, color: '#0d7377', accent: '#f59e0b' },
      edge: { style: 'guilloche', amplitude: 16, wavelength: 2, strokeWidth: 2.0, seed: 303, color: '#0d7377', accent: '#14b8a6' },
      corner: { style: 'artdeco', strokeWidth: 2.2, color: '#0d7377', accent: '#f59e0b' },
      quarter: { style: 'diamond_bar', strokeWidth: 1.9, color: '#0d7377', accent: '#f59e0b' },
      weld: { style: 'diamond', strokeWidth: 2.0, color: '#0d7377', accent: '#f59e0b' },
    },
    libFilter: 'all',
    libSearch: '',
    // Vector converter
    convTitle: 'Converted Vector Component',
    convColor: '#0d7377',
    convStroke: 2.2,
    convInput: '0\nSECTION\n2\nENTITIES\n0\nLWPOLYLINE\n70\n1\n10\n0\n20\n50\n10\n25\n20\n80\n10\n50\n20\n50\n10\n75\n20\n20\n10\n100\n20\n50\n10\n75\n20\n80\n10\n50\n20\n50\n10\n25\n20\n20\n0\nENDSEC\n0\nEOF',
    convFileName: 'sample-diamond-wave.dxf',
    convRoles: { clipart: true, edge: true, corner: false, midpoint: false, quarter: true, weld: false },
    convResult: null,
  };

  let lastAssembled = null;

  // Host integration UI setup
  const badgeEl = document.getElementById('bs-mode-badge');
  const insertHostBtn = document.getElementById('bs-insert-host');
  const closeHostBtn = document.getElementById('bs-close-host');
  if (isEmbedded) {
    badgeEl.textContent = hostApp ? `Plugin · ${hostApp}` : 'Embedded Plugin';
    insertHostBtn.hidden = false;
    closeHostBtn.hidden = false;
  }

  const bodyEl = document.getElementById('bs-body');

  function assetsByRole(role) {
    const all = Lib.getAllAssets();
    if (!role || role === 'all') return all;
    const filtered = all.filter((a) => Array.isArray(a.roles) && a.roles.includes(role));
    return filtered.length ? filtered : all;
  }

  function optionsHtml(list, selectedId, includeInherit = false) {
    let h = includeInherit ? `<option value="">(Inherit Master)</option>` : '';
    list.forEach((a) => { h += `<option value="${esc(a.id)}"${a.id === selectedId ? ' selected' : ''}>${esc(a.title)}</option>`; });
    return h;
  }

  function buildGeneratedArtwork() {
    const k = state.genKind, p = state.genParams[k];
    if (k === 'snowflake') return Lib.genSnowflake(p);
    if (k === 'rosette') return Lib.genRosette(p);
    if (k === 'edge') return Lib.genEdgePattern(p);
    if (k === 'corner') return Lib.genCorner(p);
    if (k === 'quarter') return Lib.genQuarterAccent(p);
    return Lib.genWeld(p);
  }

  /* --- Tab 1: 40-Point Framing & Per-Segment Editor --- */
  function renderBorderTab() {
    const r = state.recipe;
    const corners = assetsByRole('corner');
    const edges = assetsByRole('edge');
    const mids = assetsByRole('midpoint');
    const quarters = assetsByRole('quarter');
    const welds = assetsByRole('weld');
    const presets = Lib.MASTER_RECIPES || [];
    const segNames = { E0: 'Top-L', E1: 'Top-R', E2: 'Right-T', E3: 'Right-B', E4: 'Bot-R', E5: 'Bot-L', E6: 'Left-B', E7: 'Left-T' };

    bodyEl.innerHTML = `
      <aside class="bs-side">
        <div class="bs-sec">
          <div class="bs-sec-t"><span>Frame Size &amp; Band</span><span>${r.w.toFixed(0)} × ${r.h.toFixed(0)} mm</span></div>
          <div class="bs-grid2">
            <label class="bs-fld"><span>Width (mm)</span><input class="bs-inp" id="b-w" type="number" min="25" max="800" step="1" value="${Math.round(r.w)}"></label>
            <label class="bs-fld"><span>Height (mm)</span><input class="bs-inp" id="b-h" type="number" min="25" max="800" step="1" value="${Math.round(r.h)}"></label>
          </div>
          <div class="bs-grid2">
            <label class="bs-fld"><span>Inset <b id="v-inset">${r.inset}mm</b></span><input class="bs-range" id="b-inset" type="range" min="0" max="32" step="1" value="${r.inset}"></label>
            <label class="bs-fld"><span>Band <b id="v-band">${r.band}mm</b></span><input class="bs-range" id="b-band" type="range" min="4" max="30" step="1" value="${r.band}"></label>
          </div>
        </div>

        <div class="bs-sec">
          <div class="bs-sec-t"><span>8 Segments (E0–E7) &amp; Skew Math</span></div>
          <label class="bs-fld"><span>Master Edge Segment</span><select class="bs-sel" id="b-edge-master">${optionsHtml(edges, r.edges.master)}</select></label>
          <div class="bs-fld"><span>Click a Segment to Override Individually</span>
            <div class="bs-seg-map" id="b-seg-map">
              ${Object.keys(segNames).map((sid) => `<button type="button" class="bs-seg-btn${state.selectedSegment === sid ? ' on' : ''}${r.edges.overrides[sid] ? ' ov' : ''}" data-sid="${sid}" title="${sid} (${segNames[sid]})">${sid} ${segNames[sid]}</button>`).join('')}
            </div>
          </div>
          <label class="bs-fld"><span>Override for <b id="b-seg-lbl">${state.selectedSegment} (${segNames[state.selectedSegment]})</b></span>
            <select class="bs-sel" id="b-seg-ov">${optionsHtml(edges, r.edges.overrides[state.selectedSegment] || '', true)}</select>
          </label>
          <div class="bs-grid2">
            <label class="bs-fld"><span>Fit Policy</span>
              <select class="bs-sel" id="b-fit">
                <option value="repeat"${r.fitPolicy === 'repeat' ? ' selected' : ''}>Repeat (Tile)</option>
                <option value="stretch"${r.fitPolicy === 'stretch' ? ' selected' : ''}>Stretch</option>
                <option value="rigid"${r.fitPolicy === 'rigid' ? ' selected' : ''}>Rigid Pitch</option>
              </select>
            </label>
            <label class="bs-fld"><span>Skew Angle <b id="v-skew">${r.geometry.skewDeg}°</b></span><input class="bs-range" id="b-skew" type="range" min="-24" max="24" step="1" value="${r.geometry.skewDeg}"></label>
          </div>
          <div class="bs-row" style="justify-content:space-between">
            <label class="bs-chk"><input type="checkbox" id="b-sym-skew"${r.geometry.symmetricSkew ? ' checked' : ''}> Symmetric side skew</label>
            <label class="bs-chk"><input type="checkbox" id="b-mirror"${r.edges.mirrorAlt ? ' checked' : ''}> Mirror alt tiles</label>
          </div>
        </div>

        <div class="bs-sec">
          <div class="bs-sec-t"><span>4 Corners (C0–C3) &amp; 4 Centers (M0–M3)</span></div>
          <label class="bs-fld"><span>Master Corner</span><select class="bs-sel" id="b-corner-master">${optionsHtml(corners, r.corners.master)}</select></label>
          <label class="bs-fld"><span>Master Side Center</span><select class="bs-sel" id="b-mid-master">${optionsHtml(mids, r.midpoints.master)}</select></label>
          <label class="bs-fld"><span>Side Center Mode</span>
            <select class="bs-sel" id="b-mid-mode">
              <option value="split"${r.midpoints.mode === 'split' ? ' selected' : ''}>Split 8 Segments (E0..E7)</option>
              <option value="overlay"${r.midpoints.mode === 'overlay' ? ' selected' : ''}>Overlay on Continuous Side</option>
            </select>
          </label>
          <div class="bs-grid4">
            ${[['M0', 'Top'], ['M1', 'Right'], ['M2', 'Bot'], ['M3', 'Left']].map(([id, lbl]) => `
              <label class="bs-chk"><input type="checkbox" class="b-mid-en" data-mid="${id}"${r.midpoints.enabled[id] ? ' checked' : ''}> ${id} ${lbl}</label>
            `).join('')}
          </div>
        </div>

        <div class="bs-sec">
          <div class="bs-sec-t"><span>8 Quarter Overlays (Q0–Q7)</span><span>Non-breaking</span></div>
          <label class="bs-chk"><input type="checkbox" id="b-q-en"${r.quarters.enabled ? ' checked' : ''}> Place 8 Quarter Accents over half-edge segments</label>
          <label class="bs-fld"><span>Quarter Overlay Component</span><select class="bs-sel" id="b-q-master">${optionsHtml(quarters, r.quarters.master)}</select></label>
          <label class="bs-fld"><span>Quarter Scale <b id="v-qscale">${Math.round(r.quarters.scale * 100)}%</b></span><input class="bs-range" id="b-q-scale" type="range" min="0.5" max="1.35" step="0.05" value="${r.quarters.scale}"></label>
        </div>

        <div class="bs-sec">
          <div class="bs-sec-t"><span>40 Connection / Weld Points</span><span>2 Approaches</span></div>
          <label class="bs-fld"><span>Connection Approach</span>
            <select class="bs-sel" id="b-join">
              <option value="hybrid"${r.joinMode === 'hybrid' ? ' selected' : ''}>Both (Geometry Bridges + Explicit Welds)</option>
              <option value="bridge"${r.joinMode === 'bridge' ? ' selected' : ''}>Approach 1: Pure Geometry Connection (G1)</option>
              <option value="weld"${r.joinMode === 'weld' ? ' selected' : ''}>Approach 2: Explicit Ornamental Welds</option>
              <option value="none"${r.joinMode === 'none' ? ' selected' : ''}>None (Raw Placement)</option>
            </select>
          </label>
          <label class="bs-fld"><span>Weld Ornament</span><select class="bs-sel" id="b-weld-master">${optionsHtml(welds, r.welds.master)}</select></label>
          <label class="bs-fld"><span>Weld Scale <b id="v-wscale">${Math.round(r.welds.scale * 100)}%</b></span><input class="bs-range" id="b-weld-scale" type="range" min="0.3" max="1.1" step="0.05" value="${r.welds.scale}"></label>
          <div class="bs-grid2">
            <label class="bs-chk"><input type="checkbox" class="b-wring" data-ring="cornerEdge"${r.welds.rings.cornerEdge ? ' checked' : ''}> Corner-Edge (8)</label>
            <label class="bs-chk"><input type="checkbox" class="b-wring" data-ring="midpointEdge"${r.welds.rings.midpointEdge ? ' checked' : ''}> Mid-Edge (8)</label>
            <label class="bs-chk"><input type="checkbox" class="b-wring" data-ring="quarterFlank"${r.welds.rings.quarterFlank ? ' checked' : ''}> Quarter Flanks (16)</label>
            <label class="bs-chk"><input type="checkbox" class="b-wring" data-ring="cornerMiter"${r.welds.rings.cornerMiter ? ' checked' : ''}> Corner Miters (8)</label>
          </div>
          <label class="bs-chk"><input type="checkbox" id="b-diag"${r.showDiagnostics ? ' checked' : ''}> Show 40-point connection pins</label>
        </div>
      </aside>

      <section class="bs-stage-col">
        <div class="bs-presets" id="bs-presets">
          <span style="font-size:10px;font-weight:700;text-transform:uppercase;color:#64748b;margin-right:2px">Recipes:</span>
          ${presets.map((pr) => `<button type="button" class="bs-chip${state.activePresetId === pr.id ? ' on' : ''}" data-pid="${esc(pr.id)}">${esc(pr.name)}</button>`).join('')}
        </div>
        <div class="bs-toolbar">
          <span id="bs-topo-badge" class="bs-pill"></span>
          <span style="color:#64748b">Wheel = Zoom · Drag = Pan</span>
          <div style="flex:1"></div>
          <button type="button" class="bs-btn sm" id="z-out">−</button>
          <span id="z-lbl" class="bs-pill" style="min-width:52px;justify-content:center">${Math.round(state.zoom * 100)}%</span>
          <button type="button" class="bs-btn sm" id="z-in">+</button>
          <button type="button" class="bs-btn sm" id="z-fit">Fit</button>
          <button type="button" class="bs-btn sm" id="z-200">200%</button>
        </div>
        <div class="bs-stage" id="bs-stage">
          <div class="bs-sheet" id="bs-sheet"></div>
        </div>
        <div class="bs-diag-bar">
          <div class="bs-diag-top">
            <strong style="color:#f8fafc">Connection &amp; Weld Points</strong>
            <span class="bs-pill" id="d-total">0 total</span>
            <span class="bs-pill ok" id="d-ce">8 Corner-Edge</span>
            <span class="bs-pill ok" id="d-me">8 Mid-Edge</span>
            <span class="bs-pill info" id="d-qf">16 Quarter-Flank</span>
            <span class="bs-pill vio" id="d-cm">8 Corner-Miter</span>
            <div style="flex:1"></div>
            <button type="button" class="bs-btn sm" id="d-toggle-tbl">${state.diagExpanded ? 'Hide Table ▾' : 'Inspect All Points ▴'}</button>
          </div>
          <div class="bs-diag-tbl" id="d-tbl-wrap" ${state.diagExpanded ? '' : 'hidden'}></div>
        </div>
      </section>
    `;

    const stage = bodyEl.querySelector('#bs-stage');
    const sheet = bodyEl.querySelector('#bs-sheet');
    const zLbl = bodyEl.querySelector('#z-lbl');

    function applyTransform() {
      if (!sheet) return;
      sheet.style.transform = `translate(${f2(state.panX)}px, ${f2(state.panY)}px) scale(${f2(state.zoom)})`;
      if (zLbl) zLbl.textContent = `${Math.round(state.zoom * 100)}%`;
    }

    function updateBorderPreview() {
      lastAssembled = Eng.assemble(state.recipe);
      if (sheet && stage) {
        const aspect = state.recipe.w / Math.max(1, state.recipe.h);
        const maxH = Math.max(260, stage.clientHeight - 48);
        const maxW = Math.max(260, stage.clientWidth - 48);
        let sh = maxH, sw = sh * aspect;
        if (sw > maxW) { sw = maxW; sh = sw / aspect; }
        sheet.style.width = `${Math.round(sw)}px`;
        sheet.style.height = `${Math.round(sh)}px`;
        sheet.innerHTML = lastAssembled.svg;
        applyTransform();
      }
      const diags = lastAssembled.diagnostics || [];
      const c = lastAssembled.counts || { total: diags.length, cornerEdge: 0, midpointEdge: 0, quarterFlank: 0, cornerMiter: 0 };
      const ovCount = Object.keys(state.recipe.edges.overrides || {}).length;
      const badge = bodyEl.querySelector('#bs-topo-badge');
      if (badge) badge.textContent = `${c.total} Pts (${(c.total / 4).toFixed(1)}/side) · Skew ${state.recipe.geometry.skewDeg}°${ovCount ? ` · ${ovCount} Seg Override${ovCount > 1 ? 's' : ''}` : ''}`;
      const setTxt = (id, t) => { const el = bodyEl.querySelector(id); if (el) el.textContent = t; };
      setTxt('#d-total', `${c.total} total`);
      setTxt('#d-ce', `${c.cornerEdge} Corner-Edge`);
      setTxt('#d-me', `${c.midpointEdge} Mid-Edge`);
      setTxt('#d-qf', `${c.quarterFlank} Quarter-Flank`);
      setTxt('#d-cm', `${c.cornerMiter} Corner-Miter`);

      const tbl = bodyEl.querySelector('#d-tbl-wrap');
      if (tbl) {
        tbl.innerHTML = `<table><thead><tr><th>Point</th><th>Ring</th><th>Gap (mm)</th><th>Width Δ</th><th>Status</th></tr></thead><tbody>`
          + diags.map((d) => `<tr><td><b>${esc(d.id)}</b></td><td>${esc(d.ring)}</td><td>${d.gap.toFixed(2)}</td><td>${d.widthPct.toFixed(1)}%</td><td><span class="bs-pill ok">${esc(d.anomaly)}</span></td></tr>`).join('')
          + `</tbody></table>`;
      }
    }

    // Wheel Zoom & Drag/Middle-Click Pan
    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      state.zoom = Math.max(0.25, Math.min(5.0, state.zoom * factor));
      applyTransform();
    }, { passive: false });
    let dragging = false, sx = 0, sy = 0, px0 = 0, py0 = 0;
    stage.addEventListener('mousedown', (e) => {
      if (e.button === 0 || e.button === 1) {
        dragging = true; sx = e.clientX; sy = e.clientY; px0 = state.panX; py0 = state.panY;
        stage.classList.add('panning');
        e.preventDefault();
      }
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      state.panX = px0 + (e.clientX - sx);
      state.panY = py0 + (e.clientY - sy);
      applyTransform();
    });
    window.addEventListener('mouseup', () => { dragging = false; stage.classList.remove('panning'); });

    bodyEl.querySelector('#z-out').onclick = () => { state.zoom = Math.max(0.25, state.zoom / 1.2); applyTransform(); };
    bodyEl.querySelector('#z-in').onclick = () => { state.zoom = Math.min(5.0, state.zoom * 1.2); applyTransform(); };
    bodyEl.querySelector('#z-fit').onclick = () => { state.zoom = 1.0; state.panX = 0; state.panY = 0; applyTransform(); };
    bodyEl.querySelector('#z-200').onclick = () => { state.zoom = 2.0; applyTransform(); };

    // Presets
    bodyEl.querySelectorAll('.bs-chip').forEach((btn) => {
      btn.onclick = () => {
        const pr = presets.find((x) => x.id === btn.dataset.pid);
        if (!pr) return;
        state.activePresetId = pr.id;
        state.recipe = Eng.defaultRecipe({ ...pr, w: state.recipe.w, h: state.recipe.h, inset: state.recipe.inset, band: state.recipe.band, showDiagnostics: state.recipe.showDiagnostics });
        renderBorderTab();
      };
    });

    // Dimensions & Band
    bodyEl.querySelector('#b-w').onchange = (e) => { state.recipe.w = Math.max(25, Number(e.target.value) || 215.9); updateBorderPreview(); };
    bodyEl.querySelector('#b-h').onchange = (e) => { state.recipe.h = Math.max(25, Number(e.target.value) || 279.4); updateBorderPreview(); };
    bodyEl.querySelector('#b-inset').oninput = (e) => { state.recipe.inset = Number(e.target.value); bodyEl.querySelector('#v-inset').textContent = `${state.recipe.inset}mm`; updateBorderPreview(); };
    bodyEl.querySelector('#b-band').oninput = (e) => { state.recipe.band = Number(e.target.value); bodyEl.querySelector('#v-band').textContent = `${state.recipe.band}mm`; updateBorderPreview(); };

    // Segments E0..E7
    bodyEl.querySelector('#b-edge-master').onchange = (e) => { state.recipe.edges.master = e.target.value; updateBorderPreview(); };
    bodyEl.querySelectorAll('.bs-seg-btn').forEach((b) => {
      b.onclick = () => {
        state.selectedSegment = b.dataset.sid;
        bodyEl.querySelectorAll('.bs-seg-btn').forEach((x) => x.classList.toggle('on', x === b));
        bodyEl.querySelector('#b-seg-lbl').textContent = `${state.selectedSegment} (${segNames[state.selectedSegment]})`;
        bodyEl.querySelector('#b-seg-ov').value = state.recipe.edges.overrides[state.selectedSegment] || '';
      };
    });
    bodyEl.querySelector('#b-seg-ov').onchange = (e) => {
      if (e.target.value) state.recipe.edges.overrides[state.selectedSegment] = e.target.value;
      else delete state.recipe.edges.overrides[state.selectedSegment];
      const activeBtn = bodyEl.querySelector(`.bs-seg-btn[data-sid="${state.selectedSegment}"]`);
      if (activeBtn) activeBtn.classList.toggle('ov', !!e.target.value);
      updateBorderPreview();
    };
    bodyEl.querySelector('#b-fit').onchange = (e) => { state.recipe.fitPolicy = e.target.value; updateBorderPreview(); };
    bodyEl.querySelector('#b-skew').oninput = (e) => { state.recipe.geometry.skewDeg = Number(e.target.value); bodyEl.querySelector('#v-skew').textContent = `${state.recipe.geometry.skewDeg}°`; updateBorderPreview(); };
    bodyEl.querySelector('#b-sym-skew').onchange = (e) => { state.recipe.geometry.symmetricSkew = e.target.checked; updateBorderPreview(); };
    bodyEl.querySelector('#b-mirror').onchange = (e) => { state.recipe.edges.mirrorAlt = e.target.checked; updateBorderPreview(); };

    // Corners & Side Centers
    bodyEl.querySelector('#b-corner-master').onchange = (e) => { state.recipe.corners.master = e.target.value; updateBorderPreview(); };
    bodyEl.querySelector('#b-mid-master').onchange = (e) => { state.recipe.midpoints.master = e.target.value; updateBorderPreview(); };
    bodyEl.querySelector('#b-mid-mode').onchange = (e) => { state.recipe.midpoints.mode = e.target.value; updateBorderPreview(); };
    bodyEl.querySelectorAll('.b-mid-en').forEach((cb) => { cb.onchange = () => { state.recipe.midpoints.enabled[cb.dataset.mid] = cb.checked; updateBorderPreview(); }; });

    // Quarters & Welds
    bodyEl.querySelector('#b-q-en').onchange = (e) => { state.recipe.quarters.enabled = e.target.checked; updateBorderPreview(); };
    bodyEl.querySelector('#b-q-master').onchange = (e) => { state.recipe.quarters.master = e.target.value; updateBorderPreview(); };
    bodyEl.querySelector('#b-q-scale').oninput = (e) => { state.recipe.quarters.scale = Number(e.target.value); bodyEl.querySelector('#v-qscale').textContent = `${Math.round(state.recipe.quarters.scale * 100)}%`; updateBorderPreview(); };
    bodyEl.querySelector('#b-join').onchange = (e) => { state.recipe.joinMode = e.target.value; updateBorderPreview(); };
    bodyEl.querySelector('#b-weld-master').onchange = (e) => { state.recipe.welds.master = e.target.value; updateBorderPreview(); };
    bodyEl.querySelector('#b-weld-scale').oninput = (e) => { state.recipe.welds.scale = Number(e.target.value); bodyEl.querySelector('#v-wscale').textContent = `${Math.round(state.recipe.welds.scale * 100)}%`; updateBorderPreview(); };
    bodyEl.querySelectorAll('.b-wring').forEach((cb) => { cb.onchange = () => { state.recipe.welds.rings[cb.dataset.ring] = cb.checked; updateBorderPreview(); }; });
    bodyEl.querySelector('#b-diag').onchange = (e) => { state.recipe.showDiagnostics = e.target.checked; updateBorderPreview(); };
    bodyEl.querySelector('#d-toggle-tbl').onclick = (e) => {
      state.diagExpanded = !state.diagExpanded;
      bodyEl.querySelector('#d-tbl-wrap').hidden = !state.diagExpanded;
      e.target.textContent = state.diagExpanded ? 'Hide Table ▾' : 'Inspect All Points ▴';
    };

    requestAnimationFrame(updateBorderPreview);
  }

  /* --- Tab 2: Component Clipart & Mathematical Generators --- */
  function renderArtworkTab() {
    const k = state.genKind, p = state.genParams[k];
    let paramFields = '';
    if (k === 'snowflake') {
      paramFields = `
        <label class="bs-fld"><span>Arms <b id="gv-arms">${p.arms}</b></span><input class="bs-range g-p" data-k="arms" type="range" min="4" max="12" step="1" value="${p.arms}"></label>
        <label class="bs-fld"><span>Branches <b id="gv-branches">${p.branches}</b></span><input class="bs-range g-p" data-k="branches" type="range" min="1" max="5" step="1" value="${p.branches}"></label>
        <label class="bs-fld"><span>Branch Angle <b id="gv-branchAngle">${p.branchAngle}°</b></span><input class="bs-range g-p" data-k="branchAngle" type="range" min="18" max="72" step="2" value="${p.branchAngle}"></label>
        <label class="bs-fld"><span>Thickness <b id="gv-thickness">${p.thickness}</b></span><input class="bs-range g-p" data-k="thickness" type="range" min="0.8" max="4.5" step="0.2" value="${p.thickness}"></label>
        <label class="bs-fld"><span>Tip Style</span><select class="bs-sel g-p" data-k="tipStyle"><option value="crystal"${p.tipStyle === 'crystal' ? ' selected' : ''}>Crystal Spear</option><option value="round"${p.tipStyle === 'round' ? ' selected' : ''}>Rounded Soft</option><option value="diamond"${p.tipStyle === 'diamond' ? ' selected' : ''}>Diamond Studded</option></select></label>
        <label class="bs-chk"><input type="checkbox" class="g-p" data-k="hollow"${p.hollow ? ' checked' : ''}> Hollow crystal core</label>`;
    } else if (k === 'rosette') {
      paramFields = `
        <label class="bs-fld"><span>Petals <b id="gv-petals">${p.petals}</b></span><input class="bs-range g-p" data-k="petals" type="range" min="4" max="16" step="1" value="${p.petals}"></label>
        <label class="bs-fld"><span>Inner Radius <b id="gv-innerRadius">${p.innerRadius}</b></span><input class="bs-range g-p" data-k="innerRadius" type="range" min="4" max="26" step="1" value="${p.innerRadius}"></label>
        <label class="bs-fld"><span>Outer Radius <b id="gv-outerRadius">${p.outerRadius}</b></span><input class="bs-range g-p" data-k="outerRadius" type="range" min="24" max="46" step="1" value="${p.outerRadius}"></label>
        <label class="bs-fld"><span>Stroke <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="bs-range g-p" data-k="strokeWidth" type="range" min="0.6" max="4" step="0.2" value="${p.strokeWidth}"></label>`;
    } else if (k === 'edge') {
      paramFields = `
        <label class="bs-fld"><span>Edge Pattern Formula</span><select class="bs-sel g-p" data-k="style">${['guilloche', 'braid', 'celtic_twist', 'greekkey', 'vine', 'artdeco_rail', 'chain', 'beaded', 'scallop', 'sine', 'zigzag', 'double'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}</select></label>
        <label class="bs-fld"><span>Amplitude <b id="gv-amplitude">${p.amplitude}</b></span><input class="bs-range g-p" data-k="amplitude" type="range" min="4" max="34" step="1" value="${p.amplitude}"></label>
        <label class="bs-fld"><span>Wavelength <b id="gv-wavelength">${p.wavelength}</b></span><input class="bs-range g-p" data-k="wavelength" type="range" min="1" max="5" step="1" value="${p.wavelength}"></label>
        <label class="bs-fld"><span>Stroke <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="bs-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>`;
    } else if (k === 'corner') {
      paramFields = `
        <label class="bs-fld"><span>90° Corner Motif</span><select class="bs-sel g-p" data-k="style">${['artdeco', 'scroll', 'filigree', 'greekkey', 'celtic', 'botanical', 'miter_bevel', 'bracket'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}</select></label>
        <label class="bs-fld"><span>Stroke <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="bs-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>`;
    } else if (k === 'quarter') {
      paramFields = `
        <label class="bs-fld"><span>Quarter Overlay Motif</span><select class="bs-sel g-p" data-k="style">${['diamond_bar', 'crest', 'leaf_pair', 'bowtie', 'shield', 'star_cluster'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}</select></label>
        <label class="bs-fld"><span>Stroke <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="bs-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>`;
    } else {
      paramFields = `
        <label class="bs-fld"><span>Weld Ornament Motif</span><select class="bs-sel g-p" data-k="style">${['diamond', 'medallion', 'starburst', 'clasp', 'rivet', 'knot', 'fleur', 'rosette'].map((st) => `<option value="${st}"${p.style === st ? ' selected' : ''}>${st}</option>`).join('')}</select></label>
        <label class="bs-fld"><span>Stroke <b id="gv-strokeWidth">${p.strokeWidth}</b></span><input class="bs-range g-p" data-k="strokeWidth" type="range" min="0.8" max="4.5" step="0.2" value="${p.strokeWidth}"></label>`;
    }

    bodyEl.innerHTML = `
      <aside class="bs-side">
        <div class="bs-sec">
          <div class="bs-sec-t"><span>Mathematical Vector Generator</span></div>
          <label class="bs-fld"><span>Component Family</span>
            <select class="bs-sel" id="g-kind">
              <option value="snowflake"${k === 'snowflake' ? ' selected' : ''}>Snowflake (Polar Crystal)</option>
              <option value="rosette"${k === 'rosette' ? ' selected' : ''}>Polar Rosette / Mandala</option>
              <option value="edge"${k === 'edge' ? ' selected' : ''}>Edge Segment Run (12 Formulas)</option>
              <option value="corner"${k === 'corner' ? ' selected' : ''}>90° Corner Component (8 Styles)</option>
              <option value="quarter"${k === 'quarter' ? ' selected' : ''}>Quarter-Midpoint Overlay (6 Styles)</option>
              <option value="weld"${k === 'weld' ? ' selected' : ''}>Explicit Seam Weld (8 Styles)</option>
            </select>
          </label>
          ${paramFields}
          <div class="bs-grid2">
            <label class="bs-fld"><span>Primary Color</span><input class="bs-inp g-p" data-k="color" type="color" value="${p.color}"></label>
            <label class="bs-fld"><span>Accent Color</span><input class="bs-inp g-p" data-k="accent" type="color" value="${p.accent}"></label>
          </div>
          ${p.seed !== undefined ? `<div class="bs-row"><label class="bs-fld" style="flex:1"><span>Seed</span><input class="bs-inp g-p" data-k="seed" type="number" value="${p.seed}"></label><button type="button" class="bs-btn" id="g-reseed" style="margin-top:15px">🎲 Reseed</button></div>` : ''}
        </div>
        <div class="bs-sec">
          <div class="bs-sec-t"><span>Save to Component Clipart</span></div>
          <label class="bs-fld"><span>Title</span><input class="bs-inp" id="g-title" type="text" value="${esc(state.genTitle)}"></label>
          <div class="bs-row" style="flex-wrap:wrap;gap:7px">
            ${['clipart', 'corner', 'edge', 'midpoint', 'quarter', 'weld'].map((rl) => `<label class="bs-chk"><input type="checkbox" class="g-role" data-role="${rl}"${state.genRoles[rl] ? ' checked' : ''}> ${rl}</label>`).join('')}
          </div>
          <button type="button" class="bs-btn pri" id="g-save">+ Save to Component Clipart</button>
          <button type="button" class="bs-btn" id="g-use-frame">Use in 40-Point Frame</button>
        </div>
      </aside>
      <section class="bs-art-split">
        <div class="bs-art-prev-wrap">
          <div class="bs-art-box" id="g-preview"></div>
          <div class="bs-art-meta" id="g-meta"></div>
        </div>
        <div class="bs-lib-wrap">
          <div class="bs-lib-bar">
            <strong style="font-size:12px;color:#f8fafc;margin-right:4px">SVG Component Clipart</strong>
            ${['all', 'corner', 'edge', 'midpoint', 'quarter', 'weld', 'clipart'].map((rf) => `<button type="button" class="bs-btn sm lib-f${state.libFilter === rf ? ' pri' : ''}" data-rf="${rf}">${rf}</button>`).join('')}
            <input class="bs-inp" id="lib-search" type="search" placeholder="Filter components..." value="${esc(state.libSearch)}" style="width:165px;height:24px;margin-left:auto">
            <button type="button" class="bs-btn sm pri" id="lib-go-conv">⬆ Import Vector → SVG</button>
          </div>
          <div class="bs-lib-grid" id="lib-grid"></div>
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
        meta.innerHTML = `<div style="font-size:14px;font-weight:700;color:#f8fafc">${esc(state.genTitle)}</div>
          <div>Pure Vector SVG · <b>${esc(g.id || state.genKind)}</b> v${esc(g.version || '2.0')}${g.seed !== undefined ? ` · Seed <b>${g.seed}</b>` : ''}</div>
          <div>ViewBox: <code>${esc(curGen.viewBox)}</code> · Typed Ports: <b>${(curGen.ports || []).length}</b></div>`;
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
        return `<div class="bs-card" data-aid="${esc(a.id)}">
          <div class="bs-card-thumb">${a.svgSnapshot}</div>
          <div class="bs-card-title" title="${esc(a.title)}">${esc(a.title)}</div>
          <div class="bs-card-tags">${(a.roles || []).map((rl) => `<span class="bs-tag">${esc(rl)}</span>`).join('')}</div>
          <div class="bs-card-acts">
            <button type="button" class="bs-btn sm lib-use">Use in Frame</button>
            <button type="button" class="bs-btn sm lib-seg" title="Assign to selected segment ${state.selectedSegment}">→ ${state.selectedSegment}</button>
            ${isCustom ? `<button type="button" class="bs-btn sm danger lib-del" title="Delete">✕</button>` : ''}
          </div>
        </div>`;
      }).join('');

      grid.querySelectorAll('.bs-card').forEach((card) => {
        const aid = card.dataset.aid;
        const asset = Lib.getAssetById(aid);
        if (!asset) return;
        card.querySelector('.lib-use').onclick = () => {
          const roles = asset.roles || [];
          if (roles.includes('corner')) state.recipe.corners.master = asset.id;
          else if (roles.includes('edge')) state.recipe.edges.master = asset.id;
          else if (roles.includes('quarter')) { state.recipe.quarters.master = asset.id; state.recipe.quarters.enabled = true; }
          else if (roles.includes('weld')) state.recipe.welds.master = asset.id;
          else state.recipe.midpoints.master = asset.id;
          state.tab = 'border'; renderAll(); toast(`Assigned "${asset.title}" to Frame`);
        };
        card.querySelector('.lib-seg').onclick = () => {
          state.recipe.edges.overrides[state.selectedSegment] = asset.id;
          state.tab = 'border'; renderAll(); toast(`Assigned "${asset.title}" to segment ${state.selectedSegment}`);
        };
        const del = card.querySelector('.lib-del');
        if (del) del.onclick = () => { Lib.deleteAsset(aid); renderLibGrid(); toast('Removed component'); };
      });
    }

    bodyEl.querySelector('#g-kind').onchange = (e) => { state.genKind = e.target.value; renderArtworkTab(); };
    bodyEl.querySelectorAll('.g-p').forEach((el) => {
      const h = () => {
        const key = el.dataset.k;
        const val = el.type === 'checkbox' ? el.checked : (el.type === 'range' || el.type === 'number') ? Number(el.value) : el.value;
        state.genParams[state.genKind][key] = val;
        const lbl = bodyEl.querySelector(`#gv-${key}`);
        if (lbl) lbl.textContent = key === 'branchAngle' ? `${val}°` : String(val);
        updateGenPreview();
      };
      el.oninput = h; el.onchange = h;
    });
    const reseedBtn = bodyEl.querySelector('#g-reseed');
    if (reseedBtn) reseedBtn.onclick = () => { const n = Math.floor(1000 + Math.random() * 89999); state.genParams[state.genKind].seed = n; bodyEl.querySelector('.g-p[data-k="seed"]').value = String(n); updateGenPreview(); };
    bodyEl.querySelector('#g-title').oninput = (e) => { state.genTitle = e.target.value; updateGenPreview(); };
    bodyEl.querySelectorAll('.g-role').forEach((cb) => { cb.onchange = () => { state.genRoles[cb.dataset.role] = cb.checked; }; });

    function saveGen() {
      if (!curGen) updateGenPreview();
      const roles = Object.keys(state.genRoles).filter((rk) => state.genRoles[rk]);
      const saved = Lib.saveAsset({ title: state.genTitle.trim() || 'Generated Component', sourceType: 'generated', mediaType: 'image/svg+xml', ...curGen, roles: roles.length ? roles : ['clipart'], tags: [state.genKind, ...roles] });
      renderLibGrid(); toast(`Saved "${saved.title}"`); return saved;
    }
    bodyEl.querySelector('#g-save').onclick = saveGen;
    bodyEl.querySelector('#g-use-frame').onclick = () => {
      const saved = saveGen();
      const roles = saved.roles || [];
      if (roles.includes('corner')) state.recipe.corners.master = saved.id;
      else if (roles.includes('edge')) state.recipe.edges.master = saved.id;
      else if (roles.includes('quarter')) { state.recipe.quarters.master = saved.id; state.recipe.quarters.enabled = true; }
      else if (roles.includes('weld')) state.recipe.welds.master = saved.id;
      else state.recipe.midpoints.master = saved.id;
      state.tab = 'border'; renderAll();
    };
    bodyEl.querySelectorAll('.lib-f').forEach((b) => { b.onclick = () => { state.libFilter = b.dataset.rf; bodyEl.querySelectorAll('.lib-f').forEach((x) => x.classList.toggle('pri', x === b)); renderLibGrid(); }; });
    bodyEl.querySelector('#lib-search').oninput = (e) => { state.libSearch = e.target.value; renderLibGrid(); };
    bodyEl.querySelector('#lib-go-conv').onclick = () => { state.tab = 'convert'; renderAll(); };

    updateGenPreview();
    renderLibGrid();
  }

  /* --- Tab 3: Vector -> SVG Converter (.SVG, AutoCAD .DXF, PostScript .EPS/.PS, Raw Path) --- */
  function renderConverterTab() {
    bodyEl.innerHTML = `
      <aside class="bs-side">
        <div class="bs-sec">
          <div class="bs-sec-t"><span>Import Vector File</span><span>100% Offline</span></div>
          <p style="margin:0;color:#94a3b8;font-size:11px">Import <b>.SVG</b>, AutoCAD <b>.DXF</b> (LINE / LWPOLYLINE / CIRCLE), PostScript <b>.EPS / .PS</b>, or paste raw vector markup/path data below. Automatically sanitized &amp; normalized to <code>0 0 100 100</code> SVG.</p>
          <button type="button" class="bs-btn pri" id="cv-pick-file">⬆ Choose Vector File (.svg, .dxf, .eps, .ps)</button>
          <label class="bs-fld"><span>Or Paste Vector / DXF / EPS / SVG Path</span><textarea class="bs-ta" id="cv-text">${esc(state.convInput)}</textarea></label>
          <div class="bs-grid2">
            <label class="bs-fld"><span>Stroke Color</span><input class="bs-inp" id="cv-col" type="color" value="${state.convColor}"></label>
            <label class="bs-fld"><span>Stroke Width <b id="cv-sw-v">${state.convStroke}</b></span><input class="bs-range" id="cv-sw" type="range" min="0.6" max="5" step="0.2" value="${state.convStroke}"></label>
          </div>
          <button type="button" class="bs-btn" id="cv-run">⚙ Convert to Normalized SVG</button>
        </div>

        <div class="bs-sec">
          <div class="bs-sec-t"><span>Save Converted SVG as Component</span></div>
          <label class="bs-fld"><span>Component Name</span><input class="bs-inp" id="cv-title" type="text" value="${esc(state.convTitle)}"></label>
          <div class="bs-row" style="flex-wrap:wrap;gap:7px">
            ${['clipart', 'edge', 'corner', 'midpoint', 'quarter', 'weld'].map((rl) => `<label class="bs-chk"><input type="checkbox" class="cv-role" data-role="${rl}"${state.convRoles[rl] ? ' checked' : ''}> ${rl}</label>`).join('')}
          </div>
          <button type="button" class="bs-btn pri" id="cv-save">+ Save to Component Clipart</button>
          <button type="button" class="bs-btn" id="cv-use-seg">Assign to Segment ${state.selectedSegment} &amp; View</button>
        </div>
      </aside>
      <section class="bs-stage-col">
        <div class="bs-toolbar">
          <span>Converted Pure-SVG Component Preview</span>
          <span class="bs-pill ok" id="cv-fmt-badge">Ready</span>
          <div style="flex:1"></div>
          <button type="button" class="bs-btn sm" id="cv-dl-svg">⬇ Download Converted SVG</button>
        </div>
        <div class="bs-stage" style="flex-direction:column;gap:14px">
          <div class="bs-art-box" id="cv-preview" style="width:280px;height:280px"></div>
          <div id="cv-code-info" style="color:#94a3b8;font-size:11px"></div>
        </div>
      </section>
    `;

    function runConvert() {
      const res = convertVectorToSvg(state.convInput, state.convFileName, state.convColor, state.convStroke);
      state.convResult = res;
      const prev = bodyEl.querySelector('#cv-preview');
      const badge = bodyEl.querySelector('#cv-fmt-badge');
      const info = bodyEl.querySelector('#cv-code-info');
      if (res) {
        prev.innerHTML = res.svg;
        badge.textContent = `${res.format} · ${res.primitives} primitive${res.primitives === 1 ? '' : 's'}`;
        info.textContent = `Normalized viewBox="0 0 100 100" · ${res.svg.length} bytes (pure sanitized vector SVG)`;
      } else {
        prev.innerHTML = `<div style="color:#64748b;text-align:center;font-size:11px">Paste or choose a valid .svg, .dxf, .eps/.ps, or SVG path.</div>`;
        badge.textContent = 'Unsupported / Empty';
        info.textContent = '';
      }
    }

    bodyEl.querySelector('#cv-pick-file').onclick = () => document.getElementById('bs-vec-file').click();
    bodyEl.querySelector('#cv-text').oninput = (e) => { state.convInput = e.target.value; state.convFileName = ''; runConvert(); };
    bodyEl.querySelector('#cv-col').oninput = (e) => { state.convColor = e.target.value; runConvert(); };
    bodyEl.querySelector('#cv-sw').oninput = (e) => { state.convStroke = Number(e.target.value); bodyEl.querySelector('#cv-sw-v').textContent = String(state.convStroke); runConvert(); };
    bodyEl.querySelector('#cv-run').onclick = runConvert;
    bodyEl.querySelector('#cv-title').oninput = (e) => { state.convTitle = e.target.value; };
    bodyEl.querySelectorAll('.cv-role').forEach((cb) => { cb.onchange = () => { state.convRoles[cb.dataset.role] = cb.checked; }; });

    function saveConverted() {
      if (!state.convResult) { toast('Convert a vector first'); return null; }
      const roles = Object.keys(state.convRoles).filter((rk) => state.convRoles[rk]);
      const saved = Lib.importSvgAsset(state.convTitle.trim() || 'Converted Vector', state.convResult.svg, roles.length ? roles : ['clipart']);
      toast(`Saved "${saved.title}" to Component Clipart`);
      return saved;
    }
    bodyEl.querySelector('#cv-save').onclick = saveConverted;
    bodyEl.querySelector('#cv-use-seg').onclick = () => {
      const saved = saveConverted();
      if (!saved) return;
      state.recipe.edges.overrides[state.selectedSegment] = saved.id;
      state.tab = 'border';
      renderAll();
    };
    bodyEl.querySelector('#cv-dl-svg').onclick = () => {
      if (!state.convResult) return;
      downloadFile(`${(state.convTitle || 'converted').toLowerCase().replace(/\s+/g, '-')}.svg`, state.convResult.svg, 'image/svg+xml');
    };

    runConvert();
  }

  function renderAll() {
    document.querySelectorAll('.bs-tab').forEach((b) => b.classList.toggle('on', b.dataset.t === state.tab));
    if (state.tab === 'border') renderBorderTab();
    else if (state.tab === 'artwork') renderArtworkTab();
    else renderConverterTab();
  }

  // Global Header Wire-up
  document.querySelectorAll('.bs-tab').forEach((b) => { b.onclick = () => { state.tab = b.dataset.t; renderAll(); }; });

  function getCurrentExportSvg() {
    if (state.tab === 'border') {
      const clean = JSON.parse(JSON.stringify(state.recipe));
      clean.showDiagnostics = false;
      return { svg: Eng.assemble(clean).svg, w: clean.w, h: clean.h, name: clean.name || 'Parametric Frame', recipe: clean };
    }
    if (state.tab === 'convert' && state.convResult) {
      return { svg: state.convResult.svg, w: 100, h: 100, name: state.convTitle || 'Converted Vector', recipe: null };
    }
    const gen = buildGeneratedArtwork();
    return { svg: gen.svgSnapshot, w: 100, h: 100, name: state.genTitle || 'Component Clipart', recipe: gen.generator };
  }

  document.getElementById('bs-exp-svg').onclick = () => {
    const out = getCurrentExportSvg();
    downloadFile(`${out.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`, out.svg, 'image/svg+xml');
    toast('Exported clean vector SVG');
  };
  document.getElementById('bs-exp-png').onclick = async () => {
    const out = getCurrentExportSvg();
    const scale = Math.min(2400 / Math.max(out.w, out.h), 300 / 25.4);
    const dataUrl = await svgToPngDataUrl(out.svg, out.w * scale, out.h * scale);
    const a = document.createElement('a'); a.href = dataUrl; a.download = `${out.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`; a.click();
    toast('Exported 300 DPI PNG');
  };
  document.getElementById('bs-copy-svg').onclick = async () => {
    const out = getCurrentExportSvg();
    try { await navigator.clipboard.writeText(out.svg); toast('Copied SVG vector markup to clipboard'); }
    catch { toast('Clipboard blocked — use Export SVG'); }
  };
  document.getElementById('bs-exp-json').onclick = () => {
    downloadFile('border-studio-recipe.json', JSON.stringify(state.recipe, null, 2), 'application/json');
    toast('Exported editable JSON recipe');
  };
  document.getElementById('bs-imp-json').onclick = () => document.getElementById('bs-json-file').click();
  document.getElementById('bs-json-file').onchange = (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try { state.recipe = Eng.defaultRecipe(JSON.parse(String(rd.result || '{}'))); state.tab = 'border'; renderAll(); toast('Loaded JSON recipe'); }
      catch { toast('Invalid JSON recipe'); }
    };
    rd.readAsText(f); e.target.value = '';
  };
  document.getElementById('bs-vec-file').onchange = (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      state.convInput = String(rd.result || '');
      state.convFileName = f.name;
      state.convTitle = f.name.replace(/\.[^.]+$/, '');
      state.tab = 'convert';
      renderAll();
      toast(`Loaded "${f.name}" for SVG conversion`);
    };
    rd.readAsText(f); e.target.value = '';
  };

  // Host Plugin Insert (postMessage back to PressCraft or any Craft app)
  insertHostBtn.onclick = async () => {
    const out = getCurrentExportSvg();
    const scale = Math.min(2000 / Math.max(out.w, out.h), 300 / 25.4);
    const pngDataUrl = await svgToPngDataUrl(out.svg, out.w * scale, out.h * scale);
    const payload = {
      type: 'craft-border-insert',
      mode: state.tab === 'border' ? 'frame' : 'artwork',
      name: out.name,
      wMm: out.w,
      hMm: out.h,
      svg: out.svg,
      pngDataUrl,
      recipe: out.recipe,
    };
    if (window.parent && window.parent !== window) window.parent.postMessage(payload, '*');
    else if (window.opener) window.opener.postMessage(payload, '*');
    toast('Sent object to host app');
  };
  closeHostBtn.onclick = () => {
    if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'craft-border-close' }, '*');
    else window.close();
  };

  renderAll();
})(window);
