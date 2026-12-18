/* Craft Ecosystem — Artwork Generation & Clipart Library + Mathematical Pattern Generators
   Implements:
   - Artwork Generation & Clipart Library Spec (Draft 0.1)
   - Mathematical Pattern & Connector Generators Spec (Draft 0.1)
   Deterministic seeded SVG + recipe generation, typed connection ports, SVG sanitization,
   and shared local asset catalog. 100% offline. */
(function (root) {
  'use strict';

  const LIB_KEY = 'craft-artwork-library-v1';

  // Deterministic PRNG (Mulberry32) so every recipe reproduces identically from seed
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

  /* --- SVG Sanitizer (Spec §8 / §12: strip scripts, handlers, foreignObject, external fetches) --- */
  function sanitizeSvg(raw) {
    let s = String(raw || '');
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '');
    s = s.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '');
    s = s.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    s = s.replace(/(href|xlink:href)\s*=\s*["']\s*(javascript:|https?:|\/\/)[^"']*["']/gi, '');
    return s.trim();
  }

  /* --- 1. Reference Snowflake Generator (Spec 3 §4) --- */
  function genSnowflake(params = {}) {
    const arms = Math.max(4, Math.min(12, Math.round(Number(params.arms ?? 6))));
    const branches = Math.max(1, Math.min(5, Math.round(Number(params.branches ?? 3))));
    const branchAngle = Math.max(18, Math.min(72, Number(params.branchAngle ?? 48))) * Math.PI / 180;
    const thickness = Math.max(0.8, Math.min(5, Number(params.thickness ?? 2.2)));
    const tipStyle = params.tipStyle || 'crystal'; // 'crystal' | 'round' | 'diamond'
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
    // Central crystal ring
    const coreR = 7 + (rng() * 3);
    const polyPts = Array.from({ length: arms }, (_, i) => {
      const a = (i * 2 * Math.PI) / arms - Math.PI / 2;
      return `${f2(cx + Math.cos(a) * coreR)},${f2(cy + Math.sin(a) * coreR)}`;
    }).join(' ');
    paths += `<polygon points="${polyPts}" fill="${hollow ? 'none' : esc(accent)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="${f2(thickness * 0.85)}"/>`;

    const inner = `<g>${paths}</g>`;
    return {
      generator: { id: 'snowflake', version: '1.0', seed, parameters: { arms, branches, branchAngle: Math.round(branchAngle * 180 / Math.PI), thickness, tipStyle, hollow, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'left', x: 8, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: thickness, layer: 'main', compatibility: 'centerline' },
        { id: 'right', x: 92, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: thickness, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['clipart', 'midpoint', 'weld'],
      categories: ['Natural', 'Seasonal', 'Components'],
    };
  }

  /* --- 2. Radial Rosette / Polar Rose r = a cos(kθ) Generator --- */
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
    const d1 = pts.join(' ') + 'Z';
    const inner = `<g><path d="${d1}" fill="${esc(accent)}" fill-opacity="0.18" stroke="${esc(color)}" stroke-width="${f2(strokeWidth)}"/>`
      + `<circle cx="50" cy="50" r="${f2(innerR * 0.65)}" fill="${esc(color)}" fill-opacity="0.2" stroke="${esc(color)}" stroke-width="${f2(strokeWidth * 0.85)}"/>`
      + `<circle cx="50" cy="50" r="3.2" fill="${esc(accent)}"/></g>`;
    return {
      generator: { id: 'rosette', version: '1.0', seed, parameters: { petals, innerRadius: innerR, outerRadius: outerR, strokeWidth, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'left', x: 50 - outerR, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: strokeWidth, layer: 'main', compatibility: 'centerline' },
        { id: 'right', x: 50 + outerR, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: strokeWidth, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['midpoint', 'weld', 'clipart'],
      categories: ['Geometric', 'Ornamental', 'Components'],
    };
  }

  /* --- 3. Mathematical Repeating Edge Run Generator (Wave, Scallop, Zigzag, Guilloché, Braid, Double-Rail) --- */
  function genEdgePattern(params = {}) {
    const style = params.style || 'guilloche'; // 'sine' | 'scallop' | 'zigzag' | 'guilloche' | 'braid' | 'double'
    const amp = Math.max(2, Math.min(34, Number(params.amplitude ?? 18)));
    const waves = Math.max(1, Math.min(6, Math.round(Number(params.wavelength ?? 2))));
    const sw = Math.max(0.8, Math.min(5, Number(params.strokeWidth ?? 2.2)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#9c88eb';
    const seed = Math.round(Number(params.seed ?? 7));

    let body = '';
    const N = 80;
    if (style === 'double') {
      body = `<line x1="0" y1="${f2(50 - amp * 0.55)}" x2="100" y2="${f2(50 - amp * 0.55)}" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}"/>`
        + `<line x1="0" y1="${f2(50 + amp * 0.55)}" x2="100" y2="${f2(50 + amp * 0.55)}" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.75)}"/>`;
    } else if (style === 'zigzag') {
      const pts = [];
      const k = waves * 2;
      for (let i = 0; i <= k; i++) {
        const x = (i / k) * 100;
        const y = i === 0 || i === k ? 50 : (i % 2 ? 50 - amp : 50 + amp);
        pts.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y)}`);
      }
      body = `<path d="${pts.join(' ')}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}" stroke-linejoin="miter"/>`;
    } else if (style === 'scallop') {
      let d = 'M0 50';
      const step = 100 / waves;
      for (let i = 0; i < waves; i++) {
        const x0 = i * step, x1 = x0 + step;
        d += ` Q${f2(x0 + step / 2)} ${f2(50 - amp * 1.5)} ${f2(x1)} 50`;
      }
      body = `<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<line x1="0" y1="${f2(50 + amp * 0.45)}" x2="100" y2="${f2(50 + amp * 0.45)}" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.6)}"/>`;
    } else if (style === 'braid' || style === 'guilloche') {
      const p1 = [], p2 = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, x = u * 100;
        const y1 = 50 + Math.sin(u * waves * Math.PI * 2) * amp;
        const y2 = 50 - Math.sin(u * waves * Math.PI * 2) * amp;
        p1.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y1)}`);
        p2.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y2)}`);
      }
      body = `<path d="${p1.join(' ')}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<path d="${p2.join(' ')}" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.85)}"/>`;
      if (style === 'guilloche') {
        const p3 = [];
        for (let i = 0; i <= N; i++) {
          const u = i / N, x = u * 100;
          const y3 = 50 + Math.sin(u * waves * Math.PI * 4) * (amp * 0.45);
          p3.push(`${i ? 'L' : 'M'}${f2(x)} ${f2(y3)}`);
        }
        body += `<path d="${p3.join(' ')}" fill="none" stroke="${esc(color)}" stroke-opacity="0.5" stroke-width="${f2(sw * 0.55)}"/>`;
      }
    } else {
      const p1 = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        p1.push(`${i ? 'L' : 'M'}${f2(u * 100)} ${f2(50 + Math.sin(u * waves * Math.PI * 2) * amp)}`);
      }
      body = `<path d="${p1.join(' ')}" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`;
    }
    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'edge', version: '1.0', seed, parameters: { style, amplitude: amp, wavelength: waves, strokeWidth: sw, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'in', x: 0, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'main', compatibility: 'centerline' },
        { id: 'out', x: 100, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['edge'],
      categories: ['Ornamental', 'Components'],
    };
  }

  /* --- 4. 90° Ornamental Corner Turn Generator (Ports East & South at centerline 50) --- */
  function genCorner(params = {}) {
    const style = params.style || 'artdeco'; // 'artdeco' | 'scroll' | 'bracket' | 'filigree'
    const sw = Math.max(0.8, Math.min(5, Number(params.strokeWidth ?? 2.4)));
    const color = params.color || '#0d7377';
    const accent = params.accent || '#f59e0b';
    const seed = Math.round(Number(params.seed ?? 3));

    let body = '';
    if (style === 'scroll') {
      body = `<path d="M100 50 H52 C32 50 22 38 22 24 C22 14 34 12 40 20 C46 28 38 40 50 50 V100" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}" stroke-linecap="round"/>`
        + `<path d="M100 50 C70 50 50 70 50 100" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<circle cx="32" cy="32" r="5" fill="${esc(accent)}"/>`;
    } else if (style === 'filigree') {
      body = `<path d="M100 50 H50 V100" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}"/>`
        + `<polygon points="50,24 76,50 50,76 24,50" fill="${esc(accent)}" fill-opacity="0.22" stroke="${esc(color)}" stroke-width="${f2(sw * 0.85)}"/>`
        + `<circle cx="50" cy="50" r="7" fill="${esc(accent)}"/>`;
    } else if (style === 'bracket') {
      body = `<path d="M100 50 H30 L20 40 L20 20 L40 20 L50 30 V100" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw)}" stroke-linejoin="miter"/>`
        + `<rect x="28" y="28" width="14" height="14" fill="${esc(accent)}" fill-opacity="0.35" stroke="${esc(color)}" stroke-width="1.2"/>`;
    } else {
      // Art Deco stepped geometric 90° turn
      body = `<path d="M100 50 H50 V100" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 1.15)}"/>`
        + `<path d="M100 36 H36 V100" fill="none" stroke="${esc(accent)}" stroke-width="${f2(sw * 0.7)}"/>`
        + `<rect x="22" y="22" width="28" height="28" fill="none" stroke="${esc(color)}" stroke-width="${f2(sw * 0.9)}"/>`
        + `<rect x="30" y="30" width="12" height="12" fill="${esc(accent)}"/>`;
    }
    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'corner', version: '1.0', seed, parameters: { style, strokeWidth: sw, color, accent } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [
        { id: 'east', x: 100, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: sw, layer: 'main', compatibility: 'centerline' },
        { id: 'south', x: 50, y: 100, dx: 0, dy: 1, tx: 0, ty: 1, width: sw, layer: 'main', compatibility: 'centerline' },
      ],
      roles: ['corner'],
      categories: ['Ornamental', 'Components'],
    };
  }

  /* --- 5. Explicit Seam Weld Overlay Generator (Spec 1 §9 & Spec 2 §8) --- */
  function genWeld(params = {}) {
    const style = params.style || 'diamond'; // 'diamond' | 'rosette' | 'medallion' | 'starburst'
    const color = params.color || '#0d7377';
    const accent = params.accent || '#f59e0b';
    const maskBg = params.maskBg || '#ffffff';
    const seed = Math.round(Number(params.seed ?? 9));

    let body = '';
    if (style === 'rosette') {
      const r = genRosette({ petals: 8, innerRadius: 14, outerRadius: 38, strokeWidth: 2, color, accent, seed });
      body = `<circle cx="50" cy="50" r="38" fill="${esc(maskBg)}"/>${r.inner}`;
    } else if (style === 'starburst') {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const rr = i % 2 ? 22 : 40;
        const a = (i * Math.PI) / 8;
        pts.push(`${f2(50 + rr * Math.cos(a))},${f2(50 + rr * Math.sin(a))}`);
      }
      body = `<polygon points="${pts.join(' ')}" fill="${esc(maskBg)}" stroke="${esc(color)}" stroke-width="2.2"/>`
        + `<circle cx="50" cy="50" r="12" fill="${esc(accent)}"/>`;
    } else if (style === 'medallion') {
      body = `<circle cx="50" cy="50" r="36" fill="${esc(maskBg)}" stroke="${esc(color)}" stroke-width="2.6"/>`
        + `<circle cx="50" cy="50" r="26" fill="${esc(accent)}" fill-opacity="0.22" stroke="${esc(accent)}" stroke-width="1.4"/>`
        + `<circle cx="50" cy="50" r="8" fill="${esc(color)}"/>`;
    } else {
      body = `<polygon points="50,12 88,50 50,88 12,50" fill="${esc(maskBg)}" stroke="${esc(color)}" stroke-width="2.5"/>`
        + `<polygon points="50,26 74,50 50,74 26,50" fill="${esc(accent)}" fill-opacity="0.32" stroke="${esc(accent)}" stroke-width="1.4"/>`;
    }
    const inner = `<g>${body}</g>`;
    return {
      generator: { id: 'weld', version: '1.0', seed, parameters: { style, color, accent, maskBg } },
      viewBox: '0 0 100 100',
      inner,
      svgSnapshot: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${inner}</svg>`,
      ports: [],
      roles: ['weld', 'midpoint'],
      categories: ['Ornamental', 'Components'],
    };
  }

  /* --- 6. Cubic Bézier G1 Bridge & Smoothstep Width Transition (Spec 1 §7D & Spec 2 §5) --- */
  function buildCubicBridgeSvg(p0, t0, p3, t1, w0, w1, color) {
    const dist = Math.hypot(p3.x - p0.x, p3.y - p0.y);
    if (dist < 0.05) return '';
    const alpha = Math.max(0.5, dist * 0.35);
    const beta = Math.max(0.5, dist * 0.35);
    const p1 = { x: p0.x + t0.x * alpha, y: p0.y + t0.y * alpha };
    const p2 = { x: p3.x - t1.x * beta, y: p3.y - t1.y * beta };
    const wAvg = (Math.max(0.4, w0 || 1.5) + Math.max(0.4, w1 || 1.5)) / 2;
    return `<path d="M${f2(p0.x)} ${f2(p0.y)} C${f2(p1.x)} ${f2(p1.y)} ${f2(p2.x)} ${f2(p2.y)} ${f2(p3.x)} ${f2(p3.y)}" fill="none" stroke="${esc(color || '#0d7377')}" stroke-width="${f2(wAvg)}" stroke-linecap="round"/>`;
  }

  /* --- Shared Library Store (Built-In Curated + User Saved Assets) --- */
  function builtInAssets() {
    const mk = (id, title, gen) => ({
      id, title, sourceType: 'procedural', mediaType: 'image/svg+xml', builtIn: true,
      svgSnapshot: gen.svgSnapshot, inner: gen.inner, viewBox: gen.viewBox,
      tags: [gen.generator.id, ...gen.roles], categories: gen.categories, roles: gen.roles,
      generator: gen.generator, ports: gen.ports, protectedRegions: [], validationWarnings: [],
      createdAt: '2026-12-17T00:00:00.000Z', version: 1,
    });
    return [
      mk('bi_corner_deco', 'Art Deco 90° Corner', genCorner({ style: 'artdeco', color: '#0d7377', accent: '#f59e0b' })),
      mk('bi_corner_scroll', 'Classic Scroll Corner', genCorner({ style: 'scroll', color: '#1e293b', accent: '#0d7377' })),
      mk('bi_corner_filigree', 'Diamond Filigree Corner', genCorner({ style: 'filigree', color: '#486389', accent: '#9c88eb' })),
      mk('bi_corner_bracket', 'Stepped Bracket Corner', genCorner({ style: 'bracket', color: '#7c2d12', accent: '#d97706' })),
      mk('bi_edge_guilloche', 'Guilloché Wave Run', genEdgePattern({ style: 'guilloche', amplitude: 16, wavelength: 2, color: '#0d7377', accent: '#14b8a6' })),
      mk('bi_edge_braid', 'Interlaced Braid Run', genEdgePattern({ style: 'braid', amplitude: 14, wavelength: 2, color: '#486389', accent: '#9c88eb' })),
      mk('bi_edge_scallop', 'Scallop Lace Run', genEdgePattern({ style: 'scallop', amplitude: 16, wavelength: 3, color: '#991b1b', accent: '#f59e0b' })),
      mk('bi_edge_double', 'Double Parallel Rail', genEdgePattern({ style: 'double', amplitude: 18, color: '#1e293b', accent: '#0d7377' })),
      mk('bi_edge_zigzag', 'Geometric Sawtooth', genEdgePattern({ style: 'zigzag', amplitude: 16, wavelength: 3, color: '#0f766e', accent: '#38bdf8' })),
      mk('bi_mid_snowflake', '6-Arm Crystal Snowflake', genSnowflake({ arms: 6, branches: 3, branchAngle: 48, seed: 2026, color: '#0284c7', accent: '#a8d5ff' })),
      mk('bi_mid_rosette', '8-Petal Polar Rosette', genRosette({ petals: 8, innerRadius: 14, outerRadius: 42, color: '#0d7377', accent: '#f59e0b' })),
      mk('bi_weld_diamond', 'Diamond Seam Weld', genWeld({ style: 'diamond', color: '#0d7377', accent: '#f59e0b' })),
      mk('bi_weld_medallion', 'Medallion Seam Weld', genWeld({ style: 'medallion', color: '#486389', accent: '#9c88eb' })),
      mk('bi_weld_starburst', 'Starburst Seam Weld', genWeld({ style: 'starburst', color: '#991b1b', accent: '#f59e0b' })),
    ];
  }

  function loadUserAssets() {
    try { const arr = JSON.parse(localStorage.getItem(LIB_KEY) || '[]'); return Array.isArray(arr) ? arr : []; }
    catch { return []; }
  }
  function saveUserAssets(arr) {
    try { localStorage.setItem(LIB_KEY, JSON.stringify(arr.slice(0, 80))); } catch {}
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
      categories: ['Imports'],
      roles,
      ports: roles.includes('edge')
        ? [{ id: 'in', x: 0, y: 50, dx: -1, dy: 0, tx: 1, ty: 0, width: 2, layer: 'main', compatibility: 'centerline' }, { id: 'out', x: 100, y: 50, dx: 1, dy: 0, tx: 1, ty: 0, width: 2, layer: 'main', compatibility: 'centerline' }]
        : [],
      protectedRegions: [],
      validationWarnings: [],
    });
  }

  const api = {
    v: 1,
    mulberry32,
    sanitizeSvg,
    genSnowflake,
    genRosette,
    genEdgePattern,
    genCorner,
    genWeld,
    buildCubicBridgeSvg,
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
