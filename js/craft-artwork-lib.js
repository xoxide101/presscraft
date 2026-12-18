/* Craft Ecosystem — Component Clipart Library & Mathematical Pattern Generators (v2)
   Implements:
   - Pure SVG/Vector Component Clipart Catalog (Corners, Edge Runs, Side Centers, Quarter Accents, Welds, Clipart)
   - Deterministic seeded generators: Snowflake, Rosette, 12 Edge Formulas, 8 Corners, 8 Welds, 6 Quarter Accents
   - G1 Cubic Bézier Geometry Bridges + SVG Sanitizer + 12 Curated Master Frame Recipes
   100% offline. */
(function (root) {
  'use strict';

  const LIB_KEY = 'craft-artwork-library-v1';

  function mulberry32(seed) {
    let a = (Number(seed) >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function esc(s) { return String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m])); }
  function f2(n) { return (+n).toFixed(2); }

  /* --- SVG Sanitizer --- */
  function sanitizeSvg(raw) {
    let s = String(raw || '');
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
    s = s.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '');
    s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    s = s.replace(/(href|xlink:href)\s*=\s*["']\s*(javascript:|https?:|\/\/)[^"']*["']/gi, '');
    return s.trim();
  }

  /* --- 1. Snowflake Reference Generator --- */
  function genSnowflake(params = {}) {
    const arms = Math.max(4, Math.min(12, Math.round(Number(params.arms ?? 6))));
    const branches = Math.max(1, Math.min(5, Math.round(Number(params.branches ?? 3))));
    const branchAngle = Math.max(18, Math.min(72, Number(params.branchAngle ?? 48))) * Math.PI / 180;
    const thickness = Math.max(0.8, Math.min(5, Number(params.thickness ?? 2.2)));
    const tipStyle = params.tipStyle || 'crystal';
    const hollow = !!params.hollow;
    const seed = Math.round(Number(params.seed ?? 2026));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#38bdf8';
    const rng = mulberry32(seed);

    const cx = 50, cy = 50, R = 42;
    const armSegs = [];
    for (let b = 0; b < branches; b++) {
      const frac = 0.28 + (b / Math.max(1, branches)) * 0.54 + (rng() - 0.5) * 0.04;
      const len = (0.36 - b * 0.055) * R * (0.85 + rng() * 0.3);
      armSegs.push({ frac, len });
    }

    let paths = '';
    for (let i = 0; i < arms; i++) {
      const a = (i * 2 * Math.PI) / arms - Math.PI / 2;
      const dx = Math.cos(a), dy = Math.sin(a);
      const x1 = cx + dx * R, y1 = cy + dy * R;
      paths += `<line x1="${f2(cx)}" y1="${f2(cy)}" x2="${f2(x1)}" y2="${f2(y1)}" stroke="${esc(color)}" stroke-width="${f2(thickness)}" stroke-linecap="${tipStyle === 'round' ? 'round' : 'butt'}"/>`;
      armSegs.forEach(({ frac, len }) => {
        const bx = cx + dx * R * frac, by = cy + dy * R * frac;
        [-1, 1].forEach((side) => {
          const ba = a + side * branchAngle;
          const ex = bx + Math.cos(ba) * len, ey = by + Math.sin(ba) * len;
          paths += `<line x1="${f2(bx)}" y1="${f2(by)}" x2="${f2(ex)}" y2="${f2(ey)}" stroke="${esc(color)}" stroke-width="${f2(thickness * 0.78)}" stroke-linecap="${tipStyle === 'round' ? 'round' : 'butt'}"/>`;
          if (tipStyle === 'diamond') {
            paths += `<circle cx="${f2(ex)}" cy="${f2(ey)}" r="${f2(thickness * 0.65)}" fill="${esc(accent)}"/>`;
          }
        });
      });
      if (tipStyle === 'crystal') {
        const tx = cx + dx * (R + 2.5), ty = cy + dy * (R + 2.5);
        const px = -dy * thickness * 1.4, py = dx * thickness * 1.4;
        const mx = cx + dx * (R - 4), my = cy + dy * (R - 4);
        paths += `<polygon points="${f2(tx)},${f2(ty)} ${f2(mx + px)},${f2(my + py)} ${f2(mx - px)},${f2(my - py)}" fill="${hollow ? 'none' : esc(accent)}" stroke="${esc(color)}" stroke-width="0.9"/>`;
      }
    }
    const coreR = 7 + (rng() * 3);
    const polyPts = Array.from({ length: arms }, (_, i) => {
      const a = (i * 2 * Math.PI) / arms - Math.PI / 2;
      return `${f2(cx + Math.cos(a) * coreR)},${f2(cy + Math.sin(a) * coreR)}`;
    }).join(' ');
    paths += `<polygon points="${polyPts}" fill="${hollow ? 'none' : esc(accent)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(thickness * 0.85)}"/>`;

    const inner = `<g>${paths}</g>`;
    return {
      generator: { id: 'snowflake', version: '2.0', seed, parameters: { arms, branches, branchAngle: Math.round(branchAngle * 180 / Math.PI), thickness, tipStyle, hollow, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'left', x: 8, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: thickness, layer: 'main', compatibility: 'centerline' },
        { id: 'right', x: 92, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: thickness, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['clipart', 'midpoint', 'quarter', 'weld'],
      categories: ['Seasonal', 'Side Centers', 'Component Clipart'],
    };
  }

  /* --- 2. Radial Rosette / Polar Rose Generator --- */
  function genRosette(params = {}) {
    const petals = Math.max(4, Math.min(16, Math.round(Number(params.petals ?? 8))));
    const innerR = Math.max(4, Math.min(28, Number(params.innerRadius ?? 14)));
    const outerR = Math.max(innerR + 6, Math.min(46, Number(params.outerRadius ?? 42)));
    const strokeWidth = Math.max(0.6, Math.min(4, Number(params.strokeWidth ?? 1.8)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#f59e0b';
    const seed = Math.round(Number(params.seed ?? 101));

    const pts = [];
    const steps = 240;
    for (let i = 0; i <= steps; i++) {
      const th = (i / steps) * Math.PI * 2;
      const r = innerR + (outerR - innerR) * Math.pow(0.5 + 0.5 * Math.cos(petals * th), 1.2);
      pts.push(`${i ? 'L' : 'M'}${f2(50 + r * Math.cos(th))} ${f2(50 + r * Math.sin(th))}`);
    }
    const inner = `<g>`
      + `<path d="${pts.join(' ')} Z" fill="${esc(accent)}" fill-opacity="0.18" stroke="${esc(color)}" stroke-width="${f2(strokeWidth)}"/>`
      + `<circle cx="50" cy="50" r="${f2(innerR * 0.58)}" fill="${esc(color)}" fill-opacity="0.22" stroke="${esc(color)}" stroke-width="${f2(strokeWidth * 0.85)}"/>`
      + `<circle cx="50" cy="50" r="${f2(innerR * 0.22)}" fill="${esc(accent)}"/>`
      + `</g>`;

    return {
      generator: { id: 'rosette', version: '2.0', seed, parameters: { petals, innerRadius: innerR, outerRadius: outerR, strokeWidth, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'left', x: 50 - outerR, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: strokeWidth, layer: 'main', compatibility: 'centerline' },
        { id: 'right', x: 50 + outerR, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: strokeWidth, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['clipart', 'midpoint', 'quarter', 'weld'],
      categories: ['Geometric', 'Side Centers', 'Component Clipart'],
    };
  }

  /* --- 3. Edge Pattern Generator (12 Architectural / Ornamental Formulas) --- */
  function genEdgePattern(params = {}) {
    const style = params.style || 'guilloche';
    const amp = Math.max(4, Math.min(36, Number(params.amplitude ?? 18)));
    const cycles = Math.max(1, Math.min(6, Math.round(Number(params.wavelength ?? 2))));
    const sw = Math.max(0.8, Math.min(5, Number(params.strokeWidth ?? 2.0)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#14b8a6';
    const seed = Math.round(Number(params.seed ?? 303));

    let body = '';
    const N = 80;
    if (style === 'sine' || style === 'guilloche') {
      const p1 = [], p2 = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, x = t * 100;
        const y1 = 50 + Math.sin(t * cycles * Math.PI * 2) * amp;
        const y2 = 50 - Math.sin(t * cycles * Math.PI * 2) * amp;
        p1.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y1)}`);
        p2.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y2)}`);
      }
      body += `<path d="${p1.join(' ')}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
      if (style === 'guilloche') {
        body += `<path d="${p2.join(' ')}" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.85)}" stroke-opacity="0.88"/>`;
        body += `<line x1="0" y1="50" x2="100" y2="50" stroke="${esc(color)}" stroke-width="${f2(sw * 0.45)}" stroke-dasharray="3 3"/>`;
      }
    } else if (style === 'braid' || style === 'celtic_twist') {
      const strands = style === 'celtic_twist' ? 3 : 2;
      for (let s = 0; s < strands; s++) {
        const pts = [];
        const ph = (s * Math.PI * 2) / strands;
        for (let i = 0; i <= N; i++) {
          const t = i / N, x = t * 100;
          const y = 50 + Math.sin(t * cycles * Math.PI * 2 + ph) * amp;
          pts.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y)}`);
        }
        const stroke = s === 0 ? color : (s === 1 ? accent : color);
        body += `<path d="${pts.join(' ')}" fill="none" stroke="#ffffff" stroke-width="${f2(sw * 2.1)}" stroke-linecap="round"/>`;
        body += `<path d="${pts.join(' ')}" fill="none" stroke="${esc(stroke)}" stroke-width="${f2(sw)}" stroke-linecap="round"/>`;
      }
    } else if (style === 'scallop') {
      const step = 100 / cycles;
      let d = 'M0 50';
      for (let c = 0; c < cycles; c++) {
        const x1 = c * step, x2 = (c + 1) * step;
        d += ` Q${f2((x1 + x2) / 2)} ${f2(50 - amp * 1.4)} ${f2(x2)} 50`;
      }
      body += `<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
      body += `<line x1="0" y1="50" x2="100" y2="50" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.7)}"/>`;
    } else if (style === 'zigzag') {
      const step = 100 / (cycles * 2);
      let d = 'M0 50';
      for (let i = 1; i <= cycles * 2; i++) {
        const x = i * step;
        const y = i % 2 === 1 ? 50 - amp : 50 + amp;
        d += ` L${f2(x)} ${f2(i === cycles * 2 ? 50 : y)}`;
      }
      body += `<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}" stroke-linejoin="miter"/>`;
      body += `<line x1="0" y1="50" x2="100" y2="50" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.5)}"/>`;
    } else if (style === 'greekkey') {
      const step = 100 / cycles;
      const top = 50 - amp, bot = 50 + amp;
      let d = 'M0 50';
      for (let c = 0; c < cycles; c++) {
        const x0 = c * step, w = step;
        d += ` L${f2(x0 + w * 0.12)} 50 L${f2(x0 + w * 0.12)} ${f2(top)} L${f2(x0 + w * 0.86)} ${f2(top)} L${f2(x0 + w * 0.86)} ${f2(bot)} L${f2(x0 + w * 0.36)} ${f2(bot)} L${f2(x0 + w * 0.36)} ${f2(50 - amp * 0.32)} L${f2(x0 + w * 0.62)} ${f2(50 - amp * 0.32)} L${f2(x0 + w * 0.62)} ${f2(50 + amp * 0.32)} L${f2(x0 + w)} ${f2(50 + amp * 0.32)} L${f2(x0 + w)} 50`;
      }
      body += `<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}" stroke-linejoin="miter"/>`;
      body += `<line x1="0" y1="${f2(top - 4)}" x2="100" y2="${f2(top - 4)}" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.6)}"/>`;
      body += `<line x1="0" y1="${f2(bot + 4)}" x2="100" y2="${f2(bot + 4)}" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.6)}"/>`;
    } else if (style === 'vine') {
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, x = t * 100;
        pts.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(50 + Math.sin(t * cycles * Math.PI * 2) * amp * 0.72)}`);
      }
      body += `<path d="${pts.join(' ')}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
      for (let c = 0; c < cycles * 2; c++) {
        const t = (c + 0.5) / (cycles * 2);
        const x = t * 100, dir = c % 2 === 0 ? -1 : 1;
        const y = 50 + Math.sin(t * cycles * Math.PI * 2) * amp * 0.72;
        body += `<path d="M${f2(x)} ${f2(y)} Q${f2(x + 6)} ${f2(y + dir * amp * 0.9)} ${f2(x + 12)} ${f2(y + dir * amp * 0.25)} Q${f2(x + 5)} ${f2(y + dir * amp * 0.15)} ${f2(x)} ${f2(y)} Z" fill="${esc(accent)}" fill-opacity="0.72" stroke="${esc(color)}" stroke-width="${f2(sw * 0.55)}"/>`;
      }
    } else if (style === 'chain') {
      const n = cycles * 3, step = 100 / n;
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.5) * step;
        body += `<ellipse cx="${f2(cx)}" cy="50" rx="${f2(step * 0.56)}" ry="${f2(amp * 0.65)}" fill="none" stroke="${esc(i % 2 ? accent : color)}" stroke-width="${f2(sw)}"/>`;
      }
    } else if (style === 'artdeco_rail') {
      body += `<line x1="0" y1="${f2(50 - amp)}" x2="100" y2="${f2(50 - amp)}" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}"/>`;
      body += `<line x1="0" y1="${f2(50 + amp)}" x2="100" y2="${f2(50 + amp)}" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}"/>`;
      body += `<line x1="0" y1="50" x2="100" y2="50" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.7)}"/>`;
      const n = cycles * 2, step = 100 / n;
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.5) * step;
        body += `<polygon points="${f2(cx)},${f2(50 - amp * 0.7)} ${f2(cx + step * 0.34)},50 ${f2(cx)},${f2(50 + amp * 0.7)} ${f2(cx - step * 0.34)},50" fill="${esc(accent)}" fill-opacity="0.25" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`;
      }
    } else if (style === 'beaded') {
      body += `<line x1="0" y1="50" x2="100" y2="50" stroke="${esc(color)}" stroke-width="${f2(sw * 0.65)}"/>`;
      const n = cycles * 4, step = 100 / n;
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.5) * step;
        const r = i % 2 === 0 ? amp * 0.42 : amp * 0.26;
        body += `<circle cx="${f2(cx)}" cy="50" r="${f2(r)}" fill="${esc(i % 2 === 0 ? accent : color)}" stroke="${esc(color)}" stroke-width="${f2(sw * 0.5)}"/>`;
      }
    } else {
      // double parallel rails with ornamental center
      body += `<line x1="0" y1="${f2(50 - amp * 0.7)}" x2="100" y2="${f2(50 - amp * 0.7)}" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
      body += `<line x1="0" y1="${f2(50 + amp * 0.7)}" x2="100" y2="${f2(50 + amp * 0.7)}" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
      body += `<line x1="0" y1="50" x2="100" y2="50" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.65)}" stroke-dasharray="6 4"/>`;
    }

    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'edge-pattern', version: '2.0', seed, parameters: { style, amplitude: amp, wavelength: cycles, strokeWidth: sw, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'in', x: 0, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'main', compatibility: 'centerline' },
        { id: 'out', x: 100, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['edge', 'clipart'],
      categories: ['Sides & Runs', 'Component Clipart'],
    };
  }

  /* --- 4. 90° Corner Component Generator (8 Styles) --- */
  function genCorner(params = {}) {
    const style = params.style || 'artdeco';
    const sw = Math.max(0.8, Math.min(5, Number(params.strokeWidth ?? 2.4)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#f59e0b';

    let body = '';
    if (style === 'artdeco') {
      body = `<path d="M50 100 L50 50 L100 50" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.3)}"/>`
        + `<path d="M36 100 L36 36 L100 36" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.9)}"/>`
        + `<path d="M64 100 L64 64 L100 64" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`
        + `<rect x="26" y="26" width="24" height="24" fill="${esc(accent)}" fill-opacity="0.22" stroke="${esc(color)}" stroke-width="${f2(sw * 0.9)}"/>`
        + `<polygon points="38,20 56,38 38,56 20,38" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`;
    } else if (style === 'scroll') {
      body = `<path d="M50 100 L50 56 C50 32 32 50 32 32 C32 18 52 18 52 34 C52 44 42 46 38 42" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}" stroke-linecap="round"/>`
        + `<path d="M100 50 L56 50 C32 50 50 32 32 32" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}" stroke-linecap="round"/>`
        + `<circle cx="32" cy="32" r="5" fill="${esc(accent)}"/>`;
    } else if (style === 'filigree') {
      body = `<path d="M50 100 Q50 50 100 50" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.25)}"/>`
        + `<path d="M34 100 Q34 34 100 34" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<polygon points="44,44 64,24 50,50 24,64" fill="${esc(accent)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<circle cx="34" cy="34" r="6" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 0.85)}"/>`;
    } else if (style === 'greekkey') {
      body = `<path d="M50 100 L50 50 L100 50" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.1)}"/>`
        + `<path d="M32 100 L32 32 L100 32" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<path d="M22 68 L22 22 L68 22 L68 42 L42 42 L42 68 Z" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
    } else if (style === 'celtic') {
      body = `<path d="M50 100 C50 62 20 62 20 38 C20 18 42 18 52 32 C62 46 62 50 100 50" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.25)}" stroke-linecap="round"/>`
        + `<path d="M36 100 C36 74 64 56 64 34 C64 16 26 16 26 42 C26 60 54 64 100 64" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.9)}" stroke-linecap="round"/>`;
    } else if (style === 'botanical') {
      body = `<path d="M50 100 Q50 50 100 50" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}"/>`
        + `<path d="M50 50 C25 44 18 22 22 18 C28 16 48 26 50 50 Z" fill="${esc(accent)}" fill-opacity="0.55" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<path d="M56 54 C42 74 22 76 18 68 C22 56 38 52 56 54 Z" fill="${esc(color)}" fill-opacity="0.25" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`
        + `<path d="M54 56 C74 42 76 22 68 18 C56 22 52 38 54 56 Z" fill="${esc(color)}" fill-opacity="0.25" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`;
    } else if (style === 'miter_bevel') {
      body = `<polygon points="18,18 100,18 100,36 36,36 36,100 18,100" fill="${esc(color)}" fill-opacity="0.22" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<polygon points="36,36 100,36 100,64 64,64 64,100 36,100" fill="${esc(accent)}" fill-opacity="0.2" stroke="${esc(color)}" stroke-width="${f2(sw * 0.9)}"/>`
        + `<line x1="18" y1="18" x2="64" y2="64" stroke="${esc(color)}" stroke-width="${f2(sw * 1.1)}"/>`;
    } else {
      body = `<path d="M50 100 L50 50 L100 50" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.4)}"/>`
        + `<path d="M32 100 L32 32 L100 32" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`
        + `<rect x="26" y="26" width="12" height="12" fill="${esc(accent)}"/>`;
    }

    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'corner', version: '2.0', parameters: { style, strokeWidth: sw, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'east', x: 100, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'main', compatibility: 'centerline' },
        { id: 'south', x: 50, y: 100, dx: 0, dy: 1, tx: 0, ty: 1, width: sw, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['corner', 'clipart'],
      categories: ['Corners', 'Component Clipart'],
    };
  }

  /* --- 5. Quarter-Midpoint Overlay Accent Generator (6 Styles for Q0..Q7) --- */
  function genQuarterAccent(params = {}) {
    const style = params.style || 'diamond_bar';
    const sw = Math.max(0.8, Math.min(4.5, Number(params.strokeWidth ?? 1.9)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#f59e0b';

    let body = '';
    if (style === 'diamond_bar') {
      body = `<polygon points="50,18 82,50 50,82 18,50" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<polygon points="50,30 70,50 50,70 30,50" fill="${esc(accent)}" fill-opacity="0.45" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`
        + `<circle cx="50" cy="50" r="5" fill="${esc(color)}"/>`;
    } else if (style === 'crest') {
      body = `<path d="M20 50 Q50 12 80 50 Q50 88 20 50 Z" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<circle cx="50" cy="50" r="14" fill="${esc(accent)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<circle cx="50" cy="50" r="5" fill="${esc(color)}"/>`;
    } else if (style === 'leaf_pair') {
      body = `<path d="M50 50 C34 24 14 26 12 50 C14 74 34 76 50 50 Z" fill="${esc(accent)}" fill-opacity="0.45" stroke="${esc(color)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<path d="M50 50 C66 24 86 26 88 50 C86 74 66 76 50 50 Z" fill="${esc(accent)}" fill-opacity="0.45" stroke="${esc(color)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<circle cx="50" cy="50" r="7" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
    } else if (style === 'bowtie') {
      body = `<polygon points="14,24 50,46 86,24 86,76 50,54 14,76" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<rect x="42" y="38" width="16" height="24" rx="4" fill="${esc(accent)}" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`;
    } else if (style === 'shield') {
      body = `<path d="M26 22 H74 V52 C74 72 50 84 50 84 C50 84 26 72 26 52 Z" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<path d="M35 32 H65 V52 C65 65 50 74 50 74 C50 74 35 65 35 52 Z" fill="${esc(accent)}" fill-opacity="0.35"/>`;
    } else {
      // star_cluster
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const r = i % 2 === 0 ? 34 : 15;
        pts.push(`${f2(50 + Math.cos(a) * r)},${f2(50 + Math.sin(a) * r)}`);
      }
      body = `<polygon points="${pts.join(' ')}" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<circle cx="50" cy="50" r="9" fill="${esc(accent)}"/>`;
    }

    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'quarter-accent', version: '2.0', parameters: { style, strokeWidth: sw, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'left', x: 16, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'overlay', compatibility: 'overlay' },
        { id: 'right', x: 84, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'overlay', compatibility: 'overlay' },
      ],
      roles: ['quarter', 'midpoint', 'clipart'],
      categories: ['Quarter Accents', 'Component Clipart'],
    };
  }

  /* --- 6. Explicit Seam Weld Component Generator (8 Styles) --- */
  function genWeld(params = {}) {
    const style = params.style || 'diamond';
    const sw = Math.max(0.8, Math.min(4.5, Number(params.strokeWidth ?? 2.0)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#f59e0b';

    let body = '';
    if (style === 'diamond') {
      body = `<polygon points="50,14 86,50 50,86 14,50" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<polygon points="50,28 72,50 50,72 28,50" fill="${esc(accent)}" fill-opacity="0.45" stroke="${esc(color)}" stroke-width="${f2(sw * 0.75)}"/>`;
    } else if (style === 'medallion') {
      body = `<circle cx="50" cy="50" r="34" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<circle cx="50" cy="50" r="22" fill="${esc(accent)}" fill-opacity="0.3" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<circle cx="50" cy="50" r="7" fill="${esc(color)}"/>`;
    } else if (style === 'starburst') {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const r = i % 2 === 0 ? 38 : 18;
        pts.push(`${f2(50 + Math.cos(a) * r)},${f2(50 + Math.sin(a) * r)}`);
      }
      body = `<polygon points="${pts.join(' ')}" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<circle cx="50" cy="50" r="10" fill="${esc(accent)}"/>`;
    } else if (style === 'clasp') {
      body = `<rect x="20" y="24" width="60" height="52" rx="10" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<rect x="32" y="34" width="36" height="32" rx="5" fill="${esc(accent)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<line x1="20" y1="50" x2="80" y2="50" stroke="${esc(color)}" stroke-width="${f2(sw * 0.7)}"/>`;
    } else if (style === 'rivet') {
      body = `<circle cx="50" cy="50" r="24" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw * 1.1)}"/>`
        + `<circle cx="50" cy="50" r="11" fill="${esc(accent)}" stroke="${esc(color)}" stroke-width="${f2(sw * 0.7)}"/>`;
    } else if (style === 'knot') {
      body = `<rect x="24" y="24" width="52" height="52" rx="14" transform="rotate(45 50 50)" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<rect x="24" y="24" width="52" height="52" rx="14" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.9)}"/>`;
    } else if (style === 'fleur') {
      body = `<circle cx="50" cy="50" r="28" fill="#ffffff" stroke="${esc(color)}" stroke-width="${f2(sw * 0.8)}"/>`
        + `<path d="M50 18 C58 34 62 42 50 58 C38 42 42 34 50 18 Z" fill="${esc(accent)}" stroke="${esc(color)}" stroke-width="${f2(sw * 0.65)}"/>`
        + `<path d="M24 52 C38 44 44 48 50 64 C36 64 26 60 24 52 Z" fill="${esc(color)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(sw * 0.65)}"/>`
        + `<path d="M76 52 C62 44 56 48 50 64 C64 64 74 60 76 52 Z" fill="${esc(color)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(sw * 0.65)}"/>`;
    } else {
      return { ...genRosette({ petals: 6, innerRadius: 12, outerRadius: 34, strokeWidth: sw, color, accent }), roles: ['weld', 'midpoint', 'clipart'] };
    }

    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'weld', version: '2.0', parameters: { style, strokeWidth: sw, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [],
      roles: ['weld', 'clipart'],
      categories: ['Welds & Bridges', 'Component Clipart'],
    };
  }

  /* --- 7. G1 Cubic Bézier Geometry Bridge Generator --- */
  function buildCubicBridgeSvg(pA, tA, pB, tB, wA, wB, color) {
    const dist = Math.hypot(pB.x - pA.x, pB.y - pA.y);
    const h = Math.max(0.4, dist * 0.36);
    const c1 = { x: pA.x + tA.x * h, y: pA.y + tA.y * h };
    const c2 = { x: pB.x - tB.x * h, y: pB.y - tB.y * h };
    const sw = Math.max(0.35, (wA + wB) / 2);
    return `<path d="M${f2(pA.x)} ${f2(pA.y)} C${f2(c1.x)} ${f2(c1.y)} ${f2(c2.x)} ${f2(c2.y)} ${f2(pB.x)} ${f2(pB.y)}" fill="none" stroke="${esc(color || '#0d7377')}" stroke-width="${f2(sw)}" stroke-linecap="round"/>`;
  }

  /* --- 8. Curated Built-In Component Clipart Catalog (34 Pure Vector Components) --- */
  function builtInAssets() {
    const mk = (id, title, gen, extraTags = []) => ({
      id,
      title,
      sourceType: 'generated',
      mediaType: 'image/svg+xml',
      ...gen,
      tags: [gen.generator.id, ...gen.roles, ...extraTags],
      createdAt: '2026-12-17T00:00:00Z',
      updatedAt: '2026-12-17T00:00:00Z',
      version: 2,
      protectedRegions: [],
      validationWarnings: [],
    });
    return [
      // 8 Corners
      mk('bi_corner_deco', 'Art Deco 90° Corner', genCorner({ style: 'artdeco', color: '#0d7377', accent: '#f59e0b' }), ['deco']),
      mk('bi_corner_scroll', 'Classic Scroll Corner', genCorner({ style: 'scroll', color: '#1e293b', accent: '#0d7377' }), ['classic']),
      mk('bi_corner_filigree', 'Diamond Filigree Corner', genCorner({ style: 'filigree', color: '#486389', accent: '#9c88eb' }), ['filigree']),
      mk('bi_corner_bracket', 'Stepped Bracket Corner', genCorner({ style: 'bracket', color: '#7c2d12', accent: '#d97706' }), ['bracket']),
      mk('bi_corner_greek', 'Greek Key Meander Corner', genCorner({ style: 'greekkey', color: '#1e293b', accent: '#ca8a04' }), ['classical']),
      mk('bi_corner_celtic', 'Celtic Interlace Corner', genCorner({ style: 'celtic', color: '#166534', accent: '#d97706' }), ['celtic']),
      mk('bi_corner_botanical', 'Botanical Leaf Corner', genCorner({ style: 'botanical', color: '#14532d', accent: '#10b981' }), ['floral']),
      mk('bi_corner_bevel', 'Mitered Frame Bevel Corner', genCorner({ style: 'miter_bevel', color: '#334155', accent: '#94a3b8' }), ['molding']),
      // 11 Edge Runs
      mk('bi_edge_guilloche', 'Guilloché Wave Run', genEdgePattern({ style: 'guilloche', amplitude: 16, wavelength: 2, color: '#0d7377', accent: '#14b8a6' }), ['banknote']),
      mk('bi_edge_braid', 'Interlaced Braid Run', genEdgePattern({ style: 'braid', amplitude: 14, wavelength: 2, color: '#486389', accent: '#9c88eb' }), ['weave']),
      mk('bi_edge_celtic', '3-Strand Celtic Twist', genEdgePattern({ style: 'celtic_twist', amplitude: 15, wavelength: 2, color: '#166534', accent: '#d97706' }), ['celtic']),
      mk('bi_edge_greek', 'Greek Key Meander Run', genEdgePattern({ style: 'greekkey', amplitude: 16, wavelength: 3, color: '#1e293b', accent: '#ca8a04' }), ['classical']),
      mk('bi_edge_vine', 'Botanical Leaf Vine', genEdgePattern({ style: 'vine', amplitude: 15, wavelength: 2, color: '#14532d', accent: '#10b981' }), ['floral']),
      mk('bi_edge_deco', 'Art Deco Diamond Rail', genEdgePattern({ style: 'artdeco_rail', amplitude: 16, wavelength: 2, color: '#0d7377', accent: '#f59e0b' }), ['deco']),
      mk('bi_edge_chain', 'Linked Chain Molding', genEdgePattern({ style: 'chain', amplitude: 15, wavelength: 2, color: '#334155', accent: '#0ea5e9' }), ['chain']),
      mk('bi_edge_beaded', 'Pearl Beaded Trim', genEdgePattern({ style: 'beaded', amplitude: 16, wavelength: 2, color: '#7c2d12', accent: '#f59e0b' }), ['pearl']),
      mk('bi_edge_scallop', 'Scallop Lace Run', genEdgePattern({ style: 'scallop', amplitude: 16, wavelength: 3, color: '#991b1b', accent: '#f59e0b' }), ['lace']),
      mk('bi_edge_double', 'Double Parallel Rule', genEdgePattern({ style: 'double', amplitude: 18, color: '#1e293b', accent: '#0d7377' }), ['editorial']),
      mk('bi_edge_zigzag', 'Geometric Sawtooth', genEdgePattern({ style: 'zigzag', amplitude: 16, wavelength: 3, color: '#0f766e', accent: '#38bdf8' }), ['geometric']),
      // 3 Side Centerpieces
      mk('bi_mid_rosette', '8-Petal Polar Rosette', genRosette({ petals: 8, innerRadius: 14, outerRadius: 42, color: '#0d7377', accent: '#f59e0b' }), ['mandala']),
      mk('bi_mid_snowflake', '6-Arm Crystal Snowflake', genSnowflake({ arms: 6, branches: 3, branchAngle: 48, seed: 2026, color: '#0284c7', accent: '#a8d5ff' }), ['winter']),
      mk('bi_mid_mandala12', '12-Petal Royal Mandala', genRosette({ petals: 12, innerRadius: 16, outerRadius: 44, color: '#486389', accent: '#9c88eb' }), ['royal']),
      // 6 Quarter-Midpoint Overlays (Q0..Q7)
      mk('bi_q_diamond', 'Quarter Diamond Bar', genQuarterAccent({ style: 'diamond_bar', color: '#0d7377', accent: '#f59e0b' }), ['overlay']),
      mk('bi_q_crest', 'Quarter Oval Crest', genQuarterAccent({ style: 'crest', color: '#1e293b', accent: '#ca8a04' }), ['overlay']),
      mk('bi_q_leaf', 'Quarter Leaf Pair', genQuarterAccent({ style: 'leaf_pair', color: '#14532d', accent: '#10b981' }), ['overlay']),
      mk('bi_q_bowtie', 'Quarter Deco Bowtie', genQuarterAccent({ style: 'bowtie', color: '#0d7377', accent: '#f59e0b' }), ['overlay']),
      mk('bi_q_shield', 'Quarter Heraldic Shield', genQuarterAccent({ style: 'shield', color: '#7c2d12', accent: '#d97706' }), ['overlay']),
      mk('bi_q_star', 'Quarter Starburst Accent', genQuarterAccent({ style: 'star_cluster', color: '#486389', accent: '#9c88eb' }), ['overlay']),
      // 7 Explicit Welds
      mk('bi_weld_diamond', 'Diamond Seam Weld', genWeld({ style: 'diamond', color: '#0d7377', accent: '#f59e0b' })),
      mk('bi_weld_medallion', 'Medallion Seam Weld', genWeld({ style: 'medallion', color: '#486389', accent: '#9c88eb' })),
      mk('bi_weld_starburst', 'Starburst Seam Weld', genWeld({ style: 'starburst', color: '#991b1b', accent: '#f59e0b' })),
      mk('bi_weld_clasp', 'Architectural Clasp Weld', genWeld({ style: 'clasp', color: '#1e293b', accent: '#ca8a04' })),
      mk('bi_weld_rivet', 'Precision Rivet Weld', genWeld({ style: 'rivet', color: '#334155', accent: '#38bdf8' })),
      mk('bi_weld_knot', 'Interlace Knot Weld', genWeld({ style: 'knot', color: '#166534', accent: '#d97706' })),
      mk('bi_weld_fleur', 'Fleur-de-Lis Weld', genWeld({ style: 'fleur', color: '#7c2d12', accent: '#f59e0b' })),
    ];
  }

  /* --- 9. 12 Curated Master Frame Recipes (Instant Inspiration Gallery) --- */
  const MASTER_RECIPES = [
    { id: 'rec_deco_diploma', name: 'Art Deco Diploma', cornerId: 'bi_corner_deco', edgeId: 'bi_edge_deco', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_bowtie', weldId: 'bi_weld_diamond', joinMode: 'hybrid', skewDeg: 0, quartersOn: true },
    { id: 'rec_banknote', name: 'Banknote Guilloché', cornerId: 'bi_corner_filigree', edgeId: 'bi_edge_guilloche', midpointId: 'bi_mid_mandala12', quarterId: 'bi_q_crest', weldId: 'bi_weld_medallion', joinMode: 'hybrid', skewDeg: 6, quartersOn: true },
    { id: 'rec_greek_classic', name: 'Classical Greek Key', cornerId: 'bi_corner_greek', edgeId: 'bi_edge_greek', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_crest', weldId: 'bi_weld_clasp', joinMode: 'weld', skewDeg: 0, quartersOn: true },
    { id: 'rec_celtic_manuscript', name: 'Celtic Manuscript', cornerId: 'bi_corner_celtic', edgeId: 'bi_edge_celtic', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_shield', weldId: 'bi_weld_knot', joinMode: 'hybrid', skewDeg: 0, quartersOn: true },
    { id: 'rec_botanical_invite', name: 'Botanical Invitation', cornerId: 'bi_corner_botanical', edgeId: 'bi_edge_vine', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_leaf', weldId: 'bi_weld_fleur', joinMode: 'bridge', skewDeg: 4, quartersOn: true },
    { id: 'rec_winter_gala', name: 'Winter Snowflake Gala', cornerId: 'bi_corner_filigree', edgeId: 'bi_edge_braid', midpointId: 'bi_mid_snowflake', quarterId: 'bi_q_star', weldId: 'bi_weld_diamond', joinMode: 'hybrid', skewDeg: 0, quartersOn: true },
    { id: 'rec_miter_gallery', name: 'Skewed Picture Molding', cornerId: 'bi_corner_bevel', edgeId: 'bi_edge_double', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_diamond', weldId: 'bi_weld_rivet', joinMode: 'bridge', skewDeg: 14, quartersOn: false, midEnabled: { M0: false, M1: false, M2: false, M3: false } },
    { id: 'rec_victorian_lace', name: 'Victorian Scallop Lace', cornerId: 'bi_corner_scroll', edgeId: 'bi_edge_scallop', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_crest', weldId: 'bi_weld_starburst', joinMode: 'weld', skewDeg: 0, quartersOn: true },
    { id: 'rec_editorial_news', name: 'Editorial Newspaper Rule', cornerId: 'bi_corner_bracket', edgeId: 'bi_edge_double', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_diamond', weldId: 'bi_weld_rivet', joinMode: 'bridge', skewDeg: 0, quartersOn: false, midEnabled: { M0: true, M1: false, M2: true, M3: false } },
    { id: 'rec_pearl_wedding', name: 'Pearl Beaded Crest', cornerId: 'bi_corner_scroll', edgeId: 'bi_edge_beaded', midpointId: 'bi_mid_mandala12', quarterId: 'bi_q_diamond', weldId: 'bi_weld_fleur', joinMode: 'hybrid', skewDeg: 0, quartersOn: true },
    { id: 'rec_tech_blueprint', name: 'Geometric Sawtooth Grid', cornerId: 'bi_corner_bevel', edgeId: 'bi_edge_zigzag', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_star', weldId: 'bi_weld_rivet', joinMode: 'hybrid', skewDeg: -8, quartersOn: true },
    { id: 'rec_heraldic_chain', name: 'Heraldic Chain Plaque', cornerId: 'bi_corner_bracket', edgeId: 'bi_edge_chain', midpointId: 'bi_mid_rosette', quarterId: 'bi_q_shield', weldId: 'bi_weld_clasp', joinMode: 'weld', skewDeg: 0, quartersOn: true },
  ];

  function loadUserAssets() {
    try { const arr = JSON.parse(localStorage.getItem(LIB_KEY) || '[]'); return Array.isArray(arr) ? arr : []; }
    catch { return []; }
  }
  function saveUserAssets(arr) {
    try { localStorage.setItem(LIB_KEY, JSON.stringify(arr.slice(0, 100))); } catch {}
  }
  function getAllAssets() {
    return [...loadUserAssets(), ...builtInAssets()];
  }
  function getAssetById(id) {
    return getAllAssets().find((a) => a.id === id) || null;
  }
  function saveAsset(asset) {
    const list = loadUserAssets();
    const clean = {
      ...asset,
      id: asset.id || ('art_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5)),
      svgSnapshot: sanitizeSvg(asset.svgSnapshot),
      updatedAt: new Date().toISOString(),
      createdAt: asset.createdAt || new Date().toISOString(),
      version: (asset.version || 0) + 1,
    };
    const idx = list.findIndex((x) => x.id === clean.id);
    if (idx >= 0) list[idx] = clean; else list.unshift(clean);
    saveUserAssets(list);
    return clean;
  }
  function deleteAsset(id) {
    saveUserAssets(loadUserAssets().filter((x) => x.id !== id));
  }
  function importSvgAsset(title, rawSvg, roles = ['clipart']) {
    const safe = sanitizeSvg(rawSvg);
    const vbMatch = /viewBox="([^"]+)"/i.exec(safe);
    const viewBox = vbMatch ? vbMatch[1] : '0 0 100 100';
    const inner = safe.replace(/^[\s\S]*?<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
    return saveAsset({
      title: title || 'Imported SVG',
      sourceType: 'imported-vector',
      mediaType: 'image/svg+xml',
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${inner}</svg>`,
      inner,
      viewBox,
      tags: ['imported', ...roles],
      categories: ['Component Clipart', 'Imports'],
      roles,
      ports: roles.includes('edge')
        ? [{ id: 'in', x: 0, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: 2, layer: 'main', compatibility: 'centerline' }, { id: 'out', x: 100, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: 2, layer: 'main', compatibility: 'centerline' }]
        : [],
      protectedRegions: [],
      validationWarnings: [],
    });
  }

  const api = {
    v: 2,
    mulberry32,
    sanitizeSvg,
    genSnowflake,
    genRosette,
    genEdgePattern,
    genCorner,
    genQuarterAccent,
    genWeld,
    buildCubicBridgeSvg,
    MASTER_RECIPES,
    getAllAssets,
    getAssetById,
    loadUserAssets,
    saveAsset,
    deleteAsset,
    importSvgAsset,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CraftArtworkLib = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
