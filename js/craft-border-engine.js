/* Craft Ecosystem — Parametric Ornamental Border & Universal Framing Engine (v2)
   Full Architecture:
   - Universal Target: Full Page, Selected Object / Picture / Cell, or Custom W × H
   - 4 Corners (C0..C3) + 4 Side Centers (M0..M3) + 8 Half-Edge Segments (E0..E7)
   - 8 Non-Breaking Quarter-Midpoint Overlays (Q0..Q7) placed over each half-edge segment
   - Geometric Skew / Symmetric Taper math (affine skewX toward meeting points on each side)
   - 40 Exact Connection / Weld Points (10 per side: 8 Corner-Edge + 8 Midpoint-Edge + 16 Quarter-Flank + 8 Corner-Miter)
   - 2 Distinct Connection Approaches:
       1) Geometry Connection (mathematical tangent continuity + G1 Cubic Bézier bridges)
       2) Explicit Welds (ornamental SVG weld components over selectable connection rings)
   100% offline. */
(function (root) {
  'use strict';

  function f2(n) { return (+n).toFixed(2); }

  function defaultRecipe(o = {}) {
    const midEnabled = { M0: true, M1: true, M2: true, M3: true, ...(o.midEnabled || (o.midpoints && o.midpoints.enabled) || {}) };
    const qOn = o.quartersOn !== undefined ? !!o.quartersOn : (o.quarters && o.quarters.enabled !== undefined ? !!o.quarters.enabled : true);
    return {
      schema: 'craft-parametric-border-v2',
      name: o.name || 'Parametric Ornamental Frame',
      targetMode: o.targetMode || 'page',   // 'page' | 'selection' | 'custom'
      w: Number(o.w || 215.9),              // mm
      h: Number(o.h || 279.4),              // mm
      inset: Number(o.inset ?? 10),         // mm from outer frame edge
      band: Number(o.band ?? 12),           // mm ornament band width
      fitPolicy: o.fitPolicy || 'repeat',   // 'repeat' | 'stretch' | 'rigid'
      joinMode: o.joinMode || 'hybrid',     // 'bridge' (Geometry) | 'weld' (Welds) | 'hybrid' (Both) | 'none'
      showDiagnostics: !!o.showDiagnostics,
      geometry: {
        skewDeg: Number(o.skewDeg ?? (o.geometry && o.geometry.skewDeg) ?? 0), // -24..+24 deg affine skew
        symmetricSkew: (o.geometry && o.geometry.symmetricSkew !== undefined) ? !!o.geometry.symmetricSkew : true,
      },
      corners: {
        master: o.cornerId || (o.corners && o.corners.master) || 'bi_corner_deco',
        overrides: { ...((o.corners && o.corners.overrides) || {}) },
      },
      midpoints: {
        enabled: midEnabled,
        mode: o.midMode || (o.midpoints && o.midpoints.mode) || 'split', // 'split' | 'overlay'
        master: o.midpointId || (o.midpoints && o.midpoints.master) || 'bi_mid_rosette',
        overrides: { ...((o.midpoints && o.midpoints.overrides) || {}) },
      },
      quarters: {
        enabled: qOn,
        master: o.quarterId || (o.quarters && o.quarters.master) || 'bi_q_diamond',
        scale: Number((o.quarters && o.quarters.scale) ?? 0.92),
        overrides: { ...((o.quarters && o.quarters.overrides) || {}) },
      },
      edges: {
        master: o.edgeId || (o.edges && o.edges.master) || 'bi_edge_deco',
        mirrorAlt: o.mirrorAlt !== false,
        overrides: { ...((o.edges && o.edges.overrides) || {}) },
      },
      welds: {
        enabled: o.weldsEnabled !== false,
        master: o.weldId || (o.welds && o.welds.master) || 'bi_weld_diamond',
        scale: Number((o.welds && o.welds.scale) ?? 0.58),
        rings: {
          cornerEdge: true,     // 8 points (2 per side)
          midpointEdge: true,   // 8 points (2 per side)
          quarterFlank: false,  // 16 points (4 per side, flanking Q0..Q7)
          cornerMiter: false,   // 8 points (2 per corner: inner & outer miter)
          ...((o.welds && o.welds.rings) || {}),
        },
      },
      tolerances: { gapMm: 0.15, angleDeg: 2.0, widthPct: 8.0 },
    };
  }

  function innerSvgOf(asset) {
    if (!asset) return '';
    if (asset.inner) return asset.inner;
    return String(asset.svgSnapshot || '').replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
  }

  function assemble(recipeInput) {
    const Lib = root.CraftArtworkLib;
    if (!Lib) return { svg: '', diagnostics: [], counts: { total: 0, cornerEdge: 0, midpointEdge: 0, quarterFlank: 0, cornerMiter: 0 }, recipe: recipeInput };
    const r = defaultRecipe(recipeInput || {});
    if (recipeInput) {
      if (recipeInput.geometry) r.geometry = { ...r.geometry, ...recipeInput.geometry };
      if (recipeInput.corners) r.corners = { ...r.corners, ...recipeInput.corners, overrides: { ...(recipeInput.corners.overrides || {}) } };
      if (recipeInput.midpoints) r.midpoints = { ...r.midpoints, ...recipeInput.midpoints, enabled: { ...r.midpoints.enabled, ...(recipeInput.midpoints.enabled || {}) }, overrides: { ...(recipeInput.midpoints.overrides || {}) } };
      if (recipeInput.quarters) r.quarters = { ...r.quarters, ...recipeInput.quarters, overrides: { ...(recipeInput.quarters.overrides || {}) } };
      if (recipeInput.edges) r.edges = { ...r.edges, ...recipeInput.edges, overrides: { ...(recipeInput.edges.overrides || {}) } };
      if (recipeInput.welds) r.welds = { ...r.welds, ...recipeInput.welds, rings: { ...r.welds.rings, ...(recipeInput.welds.rings || {}) } };
    }

    const W = Math.max(24, r.w), H = Math.max(24, r.h);
    const ins = Math.max(0, Math.min(Math.min(W, H) * 0.3, r.inset));
    const B = Math.max(3, Math.min(Math.min(W, H) * 0.28, r.band));
    const x0 = ins, y0 = ins, x1 = W - ins, y1 = H - ins;
    const innerW = Math.max(12, x1 - x0), innerH = Math.max(12, y1 - y0);
    const cxMid = (x0 + x1) / 2, cyMid = (y0 + y1) / 2;
    const skewDeg = Math.max(-24, Math.min(24, Number(r.geometry.skewDeg || 0)));

    const getAsset = (id) => Lib.getAssetById(id);

    let layerEdges = '', layerCorners = '', layerMidpoints = '', layerQuarters = '', layerBridges = '', layerWelds = '', layerDiag = '';
    const diagnostics = [];
    const counts = { total: 0, cornerEdge: 0, midpointEdge: 0, quarterFlank: 0, cornerMiter: 0 };

    const stamp = (asset, cx, cy, sw, sh, rotDeg = 0, flipX = false, skewX = 0) => {
      if (!asset) return '';
      const sx = (sw / 100) * (flipX ? -1 : 1), sy = sh / 100;
      const sk = Math.abs(skewX) > 0.05 ? ` skewX(${f2(skewX)})` : '';
      return `<g transform="translate(${f2(cx)},${f2(cy)}) rotate(${rotDeg})${sk} scale(${f2(sx)},${f2(sy)}) translate(-50,-50)">${innerSvgOf(asset)}</g>`;
    };

    const weldAsset = r.welds.enabled ? getAsset(r.welds.master) : null;
    const weldSz = B * Math.max(0.3, Math.min(1.15, r.welds.scale || 0.58));

    function evaluatePoint(ifaceId, ring, pA, pB, dir, wA, wB) {
      const gap = Math.hypot(pB.x - pA.x, pB.y - pA.y);
      const wErr = Math.abs(wA - wB) / Math.max(0.5, wA, wB) * 100;
      const score = (gap * gap) * 10 + (wErr * wErr) * 0.02;
      const anomaly = gap > r.tolerances.gapMm ? 'Gap' : wErr > r.tolerances.widthPct ? 'Thickness step' : 'Clean';
      const status = anomaly === 'Clean' ? 'ok' : (gap > B * 0.35 ? 'err' : 'warn');
      const mx = (pA.x + pB.x) / 2, my = (pA.y + pB.y) / 2;

      diagnostics.push({ id: ifaceId, ring, x: +mx.toFixed(2), y: +my.toFixed(2), gap: +gap.toFixed(2), widthPct: +wErr.toFixed(1), score: +score.toFixed(2), anomaly, status });
      counts.total++;
      if (counts[ring] !== undefined) counts[ring]++;

      // Approach 1: Geometry Connection (G1 Cubic Bézier bridge)
      if ((r.joinMode === 'bridge' || r.joinMode === 'hybrid') && gap > 0.04) {
        layerBridges += Lib.buildCubicBridgeSvg(pA, dir, pB, dir, wA * (B / 100), wB * (B / 100), '#0d7377');
      }
      // Approach 2: Explicit Weld Overlay (per selectable ring across the 40 points)
      if (weldAsset && (r.joinMode === 'weld' || r.joinMode === 'hybrid') && r.welds.rings[ring]) {
        const sz = ring === 'quarterFlank' || ring === 'cornerMiter' ? weldSz * 0.72 : weldSz;
        layerWelds += stamp(weldAsset, mx, my, sz, sz, 0, false, 0);
      }
      if (r.showDiagnostics) {
        const ringColor = ring === 'quarterFlank' ? '#38bdf8' : ring === 'cornerMiter' ? '#a78bfa' : (status === 'ok' ? '#10b981' : status === 'warn' ? '#f59e0b' : '#ef4444');
        layerDiag += `<circle cx="${f2(mx)}" cy="${f2(my)}" r="${f2(B * 0.13)}" fill="${ringColor}" stroke="#ffffff" stroke-width="0.4"/>`;
      }
    }

    // 1. Place 4 Corners (C0=TL, C1=TR, C2=BR, C3=BL) + 8 Corner Miter Points (2 per corner)
    const cornerSpecs = [
      { id: 'C0', cx: x0 + B / 2, cy: y0 + B / 2, rot: 0,   ox: x0 + B * 0.14, oy: y0 + B * 0.14, ix: x0 + B * 0.86, iy: y0 + B * 0.86 },
      { id: 'C1', cx: x1 - B / 2, cy: y0 + B / 2, rot: 90,  ox: x1 - B * 0.14, oy: y0 + B * 0.14, ix: x1 - B * 0.86, iy: y0 + B * 0.86 },
      { id: 'C2', cx: x1 - B / 2, cy: y1 - B / 2, rot: 180, ox: x1 - B * 0.14, oy: y1 - B * 0.14, ix: x1 - B * 0.86, iy: y1 - B * 0.86 },
      { id: 'C3', cx: x0 + B / 2, cy: y1 - B / 2, rot: 270, ox: x0 + B * 0.14, oy: y1 - B * 0.14, ix: x0 + B * 0.86, iy: y1 - B * 0.86 },
    ];
    cornerSpecs.forEach((cs) => {
      const asset = getAsset(r.corners.overrides[cs.id] || r.corners.master);
      layerCorners += stamp(asset, cs.cx, cs.cy, B, B, cs.rot, false, 0);
      const cw = (asset && asset.ports && asset.ports[0] && asset.ports[0].width) || 2.4;
      evaluatePoint(`${cs.id}·Miter-Out`, 'cornerMiter', { x: cs.ox, y: cs.oy }, { x: cs.ox, y: cs.oy }, { x: 1, y: 0 }, cw, cw);
      evaluatePoint(`${cs.id}·Miter-In`, 'cornerMiter', { x: cs.ix, y: cs.iy }, { x: cs.ix, y: cs.iy }, { x: 1, y: 0 }, cw, cw);
    });

    // 2. Define 4 Sides -> 8 Half-Edge Segments (E0..E7), 4 Side Centers (M0..M3), 8 Quarter Overlays (Q0..Q7)
    const sides = [
      { mId: 'M0', eA: 'E0', eB: 'E1', qA: 'Q0', qB: 'Q1', rot: 0,   sx: x0 + B, sy: y0 + B / 2, ex: x1 - B, ey: y0 + B / 2, mx: cxMid, my: y0 + B / 2, len: innerW - 2 * B, dx: 1, dy: 0 },
      { mId: 'M1', eA: 'E2', eB: 'E3', qA: 'Q2', qB: 'Q3', rot: 90,  sx: x1 - B / 2, sy: y0 + B, ex: x1 - B / 2, ey: y1 - B, mx: x1 - B / 2, my: cyMid, len: innerH - 2 * B, dx: 0, dy: 1 },
      { mId: 'M2', eA: 'E4', eB: 'E5', qA: 'Q4', qB: 'Q5', rot: 180, sx: x1 - B, sy: y1 - B / 2, ex: x0 + B, ey: y1 - B / 2, mx: cxMid, my: y1 - B / 2, len: innerW - 2 * B, dx: -1, dy: 0 },
      { mId: 'M3', eA: 'E6', eB: 'E7', qA: 'Q6', qB: 'Q7', rot: 270, sx: x0 + B / 2, sy: y1 - B, ex: x0 + B / 2, ey: y0 + B, mx: x0 + B / 2, my: cyMid, len: innerH - 2 * B, dx: 0, dy: -1 },
    ];

    function fillSpan(spanId, pStart, spanLen, dir, rotDeg, altFlip, spanSkew) {
      if (spanLen <= 1) return { firstPt: pStart, lastPt: pStart, midPt: pStart, w: 2 };
      const asset = getAsset(r.edges.overrides[spanId] || r.edges.master);
      const nomW = (asset && asset.ports && asset.ports[0] && asset.ports[0].width) || 2.2;
      const midPt = { x: pStart.x + dir.x * (spanLen / 2), y: pStart.y + dir.y * (spanLen / 2) };
      const q = B * 1.15;
      if (r.fitPolicy === 'stretch') {
        layerEdges += stamp(asset, midPt.x, midPt.y, spanLen, B, rotDeg, altFlip, spanSkew);
        return { firstPt: pStart, lastPt: { x: pStart.x + dir.x * spanLen, y: pStart.y + dir.y * spanLen }, midPt, w: nomW };
      }
      const n = Math.max(1, Math.round(spanLen / q));
      const tileW = r.fitPolicy === 'rigid' ? Math.min(q, spanLen / n) : spanLen / n;
      const residual = Math.max(0, spanLen - n * tileW);
      const gap = n > 1 ? residual / (n - 1) : 0;
      const startOff = n === 1 ? residual / 2 : 0;
      for (let k = 0; k < n; k++) {
        const dist = startOff + k * (tileW + gap) + tileW / 2;
        const cx = pStart.x + dir.x * dist, cy = pStart.y + dir.y * dist;
        layerEdges += stamp(asset, cx, cy, tileW, B, rotDeg, r.edges.mirrorAlt && (k % 2 === 1) ? !altFlip : altFlip, spanSkew);
      }
      return {
        firstPt: { x: pStart.x + dir.x * startOff, y: pStart.y + dir.y * startOff },
        lastPt: { x: pStart.x + dir.x * (spanLen - startOff), y: pStart.y + dir.y * (spanLen - startOff) },
        midPt,
        w: nomW,
      };
    }

    function placeQuarterOverlay(qId, centerPt, dir, rotDeg, edgeW, qSkew) {
      if (!r.quarters.enabled) return;
      const qAsset = getAsset(r.quarters.overrides[qId] || r.quarters.master);
      if (!qAsset) return;
      const qSz = B * Math.max(0.5, Math.min(1.4, r.quarters.scale || 0.92));
      layerQuarters += stamp(qAsset, centerPt.x, centerPt.y, qSz, qSz, rotDeg, false, qSkew);
      const qW = (qAsset.ports && qAsset.ports[0] && qAsset.ports[0].width) || edgeW;
      const fl = { x: centerPt.x - dir.x * (qSz * 0.44), y: centerPt.y - dir.y * (qSz * 0.44) };
      const fr = { x: centerPt.x + dir.x * (qSz * 0.44), y: centerPt.y + dir.y * (qSz * 0.44) };
      evaluatePoint(`${qId}·Left`, 'quarterFlank', fl, fl, dir, edgeW, qW);
      evaluatePoint(`${qId}·Right`, 'quarterFlank', fr, fr, dir, qW, edgeW);
    }

    sides.forEach((s, si) => {
      const midOn = !!r.midpoints.enabled[s.mId];
      const midAsset = midOn ? getAsset(r.midpoints.overrides[s.mId] || r.midpoints.master) : null;
      const dir = { x: s.dx, y: s.dy };
      const cA = getAsset(r.corners.overrides[`C${si}`] || r.corners.master);
      const cB = getAsset(r.corners.overrides[`C${(si + 1) % 4}`] || r.corners.master);
      const wCA = (cA && cA.ports && cA.ports[0] && cA.ports[0].width) || 2.4;
      const wCB = (cB && cB.ports && cB.ports[0] && cB.ports[0].width) || 2.4;
      const skewA = skewDeg;
      const skewB = r.geometry.symmetricSkew ? -skewDeg : skewDeg;

      if (midOn && r.midpoints.mode === 'split') {
        const midW = B * 1.1;
        const halfLen = Math.max(2, (s.len - midW) / 2);
        const fA = fillSpan(s.eA, { x: s.sx, y: s.sy }, halfLen, dir, s.rot, false, skewA);
        const midStart = { x: s.mx - dir.x * (midW / 2), y: s.my - dir.y * (midW / 2) };
        const midEnd = { x: s.mx + dir.x * (midW / 2), y: s.my + dir.y * (midW / 2) };
        const fB = fillSpan(s.eB, midEnd, halfLen, dir, s.rot, true, skewB);
        layerMidpoints += stamp(midAsset, s.mx, s.my, midW, B * 1.15, s.rot, false, 0);
        const wM = (midAsset && midAsset.ports && midAsset.ports[0] && midAsset.ports[0].width) || 2.0;

        evaluatePoint(`C${si}↔${s.eA}`, 'cornerEdge', { x: s.sx, y: s.sy }, fA.firstPt, dir, wCA, fA.w);
        evaluatePoint(`${s.eA}↔${s.mId}`, 'midpointEdge', fA.lastPt, midStart, dir, fA.w, wM);
        evaluatePoint(`${s.mId}↔${s.eB}`, 'midpointEdge', midEnd, fB.firstPt, dir, wM, fB.w);
        evaluatePoint(`${s.eB}↔C${(si + 1) % 4}`, 'cornerEdge', fB.lastPt, { x: s.ex, y: s.ey }, dir, fB.w, wCB);

        // Non-breaking Quarter-Midpoint Overlays placed directly over E_a and E_b centers
        placeQuarterOverlay(s.qA, fA.midPt, dir, s.rot, fA.w, skewA * 0.5);
        placeQuarterOverlay(s.qB, fB.midPt, dir, s.rot, fB.w, skewB * 0.5);
      } else {
        // Continuous span (Midpoint off or Free Overlay): still places Q_a & Q_b at 25% & 75% if enabled
        const fAll = fillSpan(s.eA, { x: s.sx, y: s.sy }, s.len, dir, s.rot, false, skewA);
        if (midOn && midAsset) {
          layerMidpoints += stamp(midAsset, s.mx, s.my, B * 1.25, B * 1.25, s.rot, false, 0);
        }
        evaluatePoint(`C${si}↔${s.eA}`, 'cornerEdge', { x: s.sx, y: s.sy }, fAll.firstPt, dir, wCA, fAll.w);
        evaluatePoint(`${s.eA}↔C${(si + 1) % 4}`, 'cornerEdge', fAll.lastPt, { x: s.ex, y: s.ey }, dir, fAll.w, wCB);

        const q1Pt = { x: s.sx + dir.x * (s.len * 0.25), y: s.sy + dir.y * (s.len * 0.25) };
        const q2Pt = { x: s.sx + dir.x * (s.len * 0.75), y: s.sy + dir.y * (s.len * 0.75) };
        placeQuarterOverlay(s.qA, q1Pt, dir, s.rot, fAll.w, skewA * 0.5);
        placeQuarterOverlay(s.qB, q2Pt, dir, s.rot, fAll.w, skewB * 0.5);
      }
    });

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(W)} ${f2(H)}" width="${f2(W)}mm" height="${f2(H)}mm">`
      + `<g id="layer-edges">${layerEdges}</g>`
      + `<g id="layer-corners">${layerCorners}</g>`
      + `<g id="layer-midpoints">${layerMidpoints}</g>`
      + `<g id="layer-quarters">${layerQuarters}</g>`
      + `<g id="layer-bridges">${layerBridges}</g>`
      + `<g id="layer-welds">${layerWelds}</g>`
      + (layerDiag ? `<g id="layer-diagnostics">${layerDiag}</g>` : '')
      + `</svg>`;

    return { svg, diagnostics, counts, recipe: r };
  }

  const api = { v: 2, defaultRecipe, assemble };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CraftBorderEngine = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
