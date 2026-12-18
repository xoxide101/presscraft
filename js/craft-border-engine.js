/* Craft Ecosystem — Parametric Ornamental Border Engine (Draft 0.1 MVP + Phase 2 Diagnostics)
   Rectangular topology:
   - 4 Corner nodes: C0 (TL), C1 (TR), C2 (BR), C3 (BL) clockwise
   - 4 Optional Midpoint nodes: M0 (Top), M1 (Right), M2 (Bottom), M3 (Left)
   - 8 Directed Half-Edge spans: E0..E7 (merges cleanly into 4 continuous edges when midpoints off)
   - 16 Individually diagnosable endpoint interfaces with seam residual scoring,
     G1 Cubic Bézier bridging, explicit Weld overlays, and editable JSON recipe export.
   100% offline. */
(function (root) {
  'use strict';

  function f2(n) { return (+n).toFixed(2); }
  function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }

  function defaultRecipe(o = {}) {
    return {
      schema: 'craft-parametric-border-v1',
      name: o.name || 'Parametric Ornamental Frame',
      w: Number(o.w || 215.9),       // mm
      h: Number(o.h || 279.4),       // mm
      inset: Number(o.inset ?? 10),  // mm from page edge
      band: Number(o.band ?? 12),    // mm ornament band width
      fitPolicy: o.fitPolicy || 'repeat',     // 'repeat' | 'stretch' | 'rigid'
      joinMode: o.joinMode || 'hybrid',       // 'bridge' | 'weld' | 'hybrid' | 'none'
      showDiagnostics: !!o.showDiagnostics,
      corners: {
        master: o.cornerId || 'bi_corner_deco',
        overrides: {}, // C0..C3 -> assetId
      },
      midpoints: {
        enabled: { M0: true, M1: true, M2: true, M3: true, ...(o.midEnabled || {}) },
        mode: o.midMode || 'split', // 'split' | 'overlay'
        master: o.midpointId || 'bi_mid_rosette',
        overrides: {}, // M0..M3 -> assetId
      },
      edges: {
        master: o.edgeId || 'bi_edge_guilloche',
        mirrorAlt: o.mirrorAlt !== false,
        overrides: {}, // E0..E7 -> assetId
      },
      welds: {
        enabled: o.weldsEnabled !== false,
        master: o.weldId || 'bi_weld_diamond',
        scale: Number(o.weldScale ?? 0.68),
      },
      tolerances: { gapMm: 0.15, angleDeg: 2.0, widthPct: 8.0 },
    };
  }

  function innerSvgOf(asset) {
    if (!asset) return '';
    if (asset.inner) return asset.inner;
    return String(asset.svgSnapshot || '').replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
  }

  /* --- Assemble & Diagnose Rectangular Parametric Border --- */
  function assemble(recipeInput) {
    const Lib = root.CraftArtworkLib;
    if (!Lib) return { svg: '', diagnostics: [], recipe: recipeInput };
    const r = defaultRecipe(recipeInput || {});
    if (recipeInput) {
      if (recipeInput.corners) r.corners = { ...r.corners, ...recipeInput.corners, overrides: { ...(recipeInput.corners.overrides || {}) } };
      if (recipeInput.midpoints) r.midpoints = { ...r.midpoints, ...recipeInput.midpoints, enabled: { ...r.midpoints.enabled, ...(recipeInput.midpoints.enabled || {}) }, overrides: { ...(recipeInput.midpoints.overrides || {}) } };
      if (recipeInput.edges) r.edges = { ...r.edges, ...recipeInput.edges, overrides: { ...(recipeInput.edges.overrides || {}) } };
      if (recipeInput.welds) r.welds = { ...r.welds, ...recipeInput.welds };
    }

    const W = r.w, H = r.h, ins = r.inset, B = Math.max(4, r.band);
    const x0 = ins, y0 = ins, x1 = W - ins, y1 = H - ins;
    const innerW = Math.max(20, x1 - x0), innerH = Math.max(20, y1 - y0);
    const cxMid = (x0 + x1) / 2, cyMid = (y0 + y1) / 2;

    const getAsset = (id) => Lib.getAssetById(id);

    let layerEdges = '', layerCorners = '', layerMidpoints = '', layerBridges = '', layerWelds = '', layerDiag = '';
    const diagnostics = [];

    // Helper: stamp a 100x100 component centered at (cx, cy) with size (sw, sh), rotation deg, flipX
    const stamp = (asset, cx, cy, sw, sh, rotDeg = 0, flipX = false) => {
      if (!asset) return '';
      const sx = (sw / 100) * (flipX ? -1 : 1), sy = sh / 100;
      return `<g transform="translate(${f2(cx)},${f2(cy)}) rotate(${rotDeg}) scale(${f2(sx)},${f2(sy)}) translate(-50,-50)">${innerSvgOf(asset)}</g>`;
    };

    // 1. Place 4 Rigid Corner Nodes (C0=TL, C1=TR, C2=BR, C3=BL) clockwise
    const cornerSpecs = [
      { id: 'C0', cx: x0 + B / 2, cy: y0 + B / 2, rot: 0 },
      { id: 'C1', cx: x1 - B / 2, cy: y0 + B / 2, rot: 90 },
      { id: 'C2', cx: x1 - B / 2, cy: y1 - B / 2, rot: 180 },
      { id: 'C3', cx: x0 + B / 2, cy: y1 - B / 2, rot: 270 },
    ];
    cornerSpecs.forEach((cs) => {
      const aId = r.corners.overrides[cs.id] || r.corners.master;
      const asset = getAsset(aId);
      layerCorners += stamp(asset, cs.cx, cs.cy, B, B, cs.rot, false);
    });

    // 2. Define 4 Sides (Top, Right, Bottom, Left) -> 8 Half-Edge Spans E0..E7 & 4 Optional Midpoints M0..M3
    const sides = [
      { mId: 'M0', eA: 'E0', eB: 'E1', rot: 0,   sx: x0 + B, sy: y0 + B / 2, ex: x1 - B, ey: y0 + B / 2, mx: cxMid, my: y0 + B / 2, len: innerW - 2 * B, dx: 1, dy: 0 },
      { mId: 'M1', eA: 'E2', eB: 'E3', rot: 90,  sx: x1 - B / 2, sy: y0 + B, ex: x1 - B / 2, ey: y1 - B, mx: x1 - B / 2, my: cyMid, len: innerH - 2 * B, dx: 0, dy: 1 },
      { mId: 'M2', eA: 'E4', eB: 'E5', rot: 180, sx: x1 - B, sy: y1 - B / 2, ex: x0 + B, ey: y1 - B / 2, mx: cxMid, my: y1 - B / 2, len: innerW - 2 * B, dx: -1, dy: 0 },
      { mId: 'M3', eA: 'E6', eB: 'E7', rot: 270, sx: x0 + B / 2, sy: y1 - B, ex: x0 + B / 2, ey: y0 + B, mx: x0 + B / 2, my: cyMid, len: innerH - 2 * B, dx: 0, dy: -1 },
    ];

    const weldAsset = r.welds.enabled ? getAsset(r.welds.master) : null;
    const weldSz = B * Math.max(0.35, Math.min(1.2, r.welds.scale || 0.68));

    function evaluateInterface(ifaceId, pA, pB, dir, wA, wB) {
      const gap = Math.hypot(pB.x - pA.x, pB.y - pA.y);
      const wErr = Math.abs(wA - wB) / Math.max(0.5, wA, wB) * 100;
      const score = (gap * gap) * 10 + (wErr * wErr) * 0.02;
      const anomaly = gap > r.tolerances.gapMm ? 'Gap' : wErr > r.tolerances.widthPct ? 'Thickness step' : 'Clean';
      const status = anomaly === 'Clean' ? 'ok' : (gap > r.band * 0.35 ? 'err' : 'warn');
      diagnostics.push({ id: ifaceId, x: (pA.x + pB.x) / 2, y: (pA.y + pB.y) / 2, gap: +gap.toFixed(2), widthPct: +wErr.toFixed(1), score: +score.toFixed(2), anomaly, status });

      if (gap > 0.05 && (r.joinMode === 'bridge' || r.joinMode === 'hybrid')) {
        layerBridges += Lib.buildCubicBridgeSvg(pA, dir, pB, dir, wA * (B / 100), wB * (B / 100), '#0d7377');
      }
      if (weldAsset && (r.joinMode === 'weld' || r.joinMode === 'hybrid')) {
        layerWelds += stamp(weldAsset, (pA.x + pB.x) / 2, (pA.y + pB.y) / 2, weldSz, weldSz, 0, false);
      }
      if (r.showDiagnostics) {
        const col = status === 'ok' ? '#10b981' : status === 'warn' ? '#f59e0b' : '#ef4444';
        layerDiag += `<circle cx="${f2((pA.x + pB.x) / 2)}" cy="${f2((pA.y + pB.y) / 2)}" r="${f2(B * 0.16)}" fill="${col}" stroke="#ffffff" stroke-width="0.45"/>`;
      }
    }

    function fillSpan(spanId, pStart, spanLen, dir, rotDeg, altFlip) {
      if (spanLen <= 1) return { firstPt: pStart, lastPt: pStart, w: 2 };
      const aId = r.edges.overrides[spanId] || r.edges.master;
      const asset = getAsset(aId);
      const nomW = (asset && asset.ports && asset.ports[0] && asset.ports[0].width) || 2.2;
      const q = B * 1.15; // nominal tile pitch along span
      if (r.fitPolicy === 'stretch') {
        const cx = pStart.x + dir.x * (spanLen / 2), cy = pStart.y + dir.y * (spanLen / 2);
        layerEdges += stamp(asset, cx, cy, spanLen, B, rotDeg, altFlip);
        return { firstPt: pStart, lastPt: { x: pStart.x + dir.x * spanLen, y: pStart.y + dir.y * spanLen }, w: nomW };
      }
      const n = Math.max(1, Math.round(spanLen / q));
      const tileW = r.fitPolicy === 'rigid' ? Math.min(q, spanLen / n) : spanLen / n;
      const residual = Math.max(0, spanLen - n * tileW);
      const gap = n > 1 ? residual / (n - 1) : 0;
      const startOff = n === 1 ? residual / 2 : 0;
      for (let k = 0; k < n; k++) {
        const dist = startOff + k * (tileW + gap) + tileW / 2;
        const cx = pStart.x + dir.x * dist, cy = pStart.y + dir.y * dist;
        layerEdges += stamp(asset, cx, cy, tileW, B, rotDeg, r.edges.mirrorAlt && (k % 2 === 1) ? !altFlip : altFlip);
      }
      return {
        firstPt: { x: pStart.x + dir.x * startOff, y: pStart.y + dir.y * startOff },
        lastPt: { x: pStart.x + dir.x * (spanLen - startOff), y: pStart.y + dir.y * (spanLen - startOff) },
        w: nomW,
      };
    }

    sides.forEach((s, si) => {
      const midOn = !!r.midpoints.enabled[s.mId];
      const midAsset = midOn ? getAsset(r.midpoints.overrides[s.mId] || r.midpoints.master) : null;
      const dir = { x: s.dx, y: s.dy };
      const cA = getAsset(r.corners.overrides[`C${si}`] || r.corners.master);
      const cB = getAsset(r.corners.overrides[`C${(si + 1) % 4}`] || r.corners.master);
      const wCA = (cA && cA.ports && cA.ports[0] && cA.ports[0].width) || 2.4;
      const wCB = (cB && cB.ports && cB.ports[0] && cB.ports[0].width) || 2.4;

      if (midOn && r.midpoints.mode === 'split') {
        const midW = B * 1.1;
        const halfLen = Math.max(2, (s.len - midW) / 2);
        const fA = fillSpan(s.eA, { x: s.sx, y: s.sy }, halfLen, dir, s.rot, false);
        const midStart = { x: s.mx - dir.x * (midW / 2), y: s.my - dir.y * (midW / 2) };
        const midEnd = { x: s.mx + dir.x * (midW / 2), y: s.my + dir.y * (midW / 2) };
        const fB = fillSpan(s.eB, midEnd, halfLen, dir, s.rot, true);
        layerMidpoints += stamp(midAsset, s.mx, s.my, midW, B * 1.15, s.rot, false);
        const wM = (midAsset && midAsset.ports && midAsset.ports[0] && midAsset.ports[0].width) || 2.0;

        evaluateInterface(`C${si}↔${s.eA}`, { x: s.sx, y: s.sy }, fA.firstPt, dir, wCA, fA.w);
        evaluateInterface(`${s.eA}↔${s.mId}`, fA.lastPt, midStart, dir, fA.w, wM);
        evaluateInterface(`${s.mId}↔${s.eB}`, midEnd, fB.firstPt, dir, wM, fB.w);
        evaluateInterface(`${s.eB}↔C${(si + 1) % 4}`, fB.lastPt, { x: s.ex, y: s.ey }, dir, fB.w, wCB);
      } else {
        // Midpoint off (or Free Overlay): single continuous span with zero phantom join!
        const fAll = fillSpan(s.eA, { x: s.sx, y: s.sy }, s.len, dir, s.rot, false);
        if (midOn && midAsset) {
          layerMidpoints += stamp(midAsset, s.mx, s.my, B * 1.25, B * 1.25, s.rot, false);
        }
        evaluateInterface(`C${si}↔${s.eA}`, { x: s.sx, y: s.sy }, fAll.firstPt, dir, wCA, fAll.w);
        evaluateInterface(`${s.eA}↔C${(si + 1) % 4}`, fAll.lastPt, { x: s.ex, y: s.ey }, dir, fAll.w, wCB);
      }
    });

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(W)} ${f2(H)}" width="${f2(W)}mm" height="${f2(H)}mm">`
      + `<g id="layer-edges">${layerEdges}</g>`
      + `<g id="layer-corners">${layerCorners}</g>`
      + `<g id="layer-midpoints">${layerMidpoints}</g>`
      + `<g id="layer-bridges">${layerBridges}</g>`
      + `<g id="layer-welds">${layerWelds}</g>`
      + (layerDiag ? `<g id="layer-diagnostics">${layerDiag}</g>` : '')
      + `</svg>`;

    return { svg, diagnostics, recipe: r };
  }

  const api = { v: 1, defaultRecipe, assemble };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CraftBorderEngine = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
