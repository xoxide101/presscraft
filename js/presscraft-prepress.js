/* PressCraft Commercial Prepress Engine (js/presscraft-prepress.js)
 * Authentic commercial print production features:
 * - Color Output Modes: Full Color (Composite), B&W / Grayscale (K-Only),
 *   4-Color CMYK Separations (Tinted Process Plates & Pressroom Film Density Plates)
 * - Commercial Edge Marks & Separation Tests around ALL 4 edges:
 *   Crop & Bleed marks, 4-edge Registration targets (all plates),
 *   CMYK Progressive Color Control Bar + Overprint Traps + 25/50/75/100% Tint Ramps,
 *   11-Step Grayscale Densitometer Wedge (B&W + Color gray balance),
 *   Star Target / Slur & Resolution Bars, and Press Slug metadata
 * - Live Interactive CMYK / B&W Separations Inspector with real-time TAC% ink coverage */
(function () {
  'use strict';

  const COLOR_MODES = [
    ['color', 'Full Color (Composite CMYK / RGB)'],
    ['bw', 'Black & White / Grayscale (K-Only Plate)'],
    ['cmyk-tinted', '4-Color CMYK Separations (Tinted Process Plates: C, M, Y, K)'],
    ['cmyk-film', '4-Color CMYK Separations (Press Film K-Density: C, M, Y, K)'],
  ];

  const ALL_PLATES = {
    c:  { key: 'c',  name: 'CYAN PLATE (C)', short: 'C', angle: '15°', ink: [0, 174, 239], hex: '#00aeef' },
    m:  { key: 'm',  name: 'MAGENTA PLATE (M)', short: 'M', angle: '75°', ink: [236, 0, 140], hex: '#ec008c' },
    y:  { key: 'y',  name: 'YELLOW PLATE (Y)', short: 'Y', angle: '0°', ink: [255, 242, 0], hex: '#fff200' },
    k:  { key: 'k',  name: 'BLACK / KEY PLATE (K)', short: 'K', angle: '45°', ink: [17, 17, 17], hex: '#111111' },
    lc: { key: 'lc', name: 'LIGHT CYAN (Lc)', short: 'Lc', angle: '15°', ink: [118, 212, 248], hex: '#76d4f8' },
    lm: { key: 'lm', name: 'LIGHT MAGENTA (Lm)', short: 'Lm', angle: '75°', ink: [246, 148, 200], hex: '#f694c8' },
    lk: { key: 'lk', name: 'LIGHT BLACK / GRAY (Lk)', short: 'Lk', angle: '45°', ink: [122, 122, 122], hex: '#7a7a7a' },
    o:  { key: 'o',  name: 'ORANGE PLATE (O)', short: 'O', angle: '30°', ink: [255, 106, 0], hex: '#ff6a00' },
    g:  { key: 'g',  name: 'GREEN PLATE (G)', short: 'G', angle: '60°', ink: [0, 166, 81], hex: '#00a651' },
    v:  { key: 'v',  name: 'VIOLET PLATE (V)', short: 'V', angle: '105°', ink: [109, 40, 217], hex: '#6d28d9' },
  };
  const PLATES = [ALL_PLATES.c, ALL_PLATES.m, ALL_PLATES.y, ALL_PLATES.k];

  const COLOR_SYSTEMS = {
    cmyk:          { id: 'cmyk',          name: 'CMYK (4-Ink Process)',              short: 'CMYK',         channels: ['c', 'm', 'y', 'k'] },
    cmyklclm:      { id: 'cmyklclm',      name: 'CMYKLcLm (6-Ink Photo)',            short: 'CMYKLcLm',     channels: ['c', 'm', 'y', 'k', 'lc', 'lm'] },
    cmykog:        { id: 'cmykog',        name: 'CMYKOG (6-Ink Hexachrome)',         short: 'CMYKOG',       channels: ['c', 'm', 'y', 'k', 'o', 'g'] },
    cmykogv:       { id: 'cmykogv',       name: 'CMYKOGV (7-Ink Expanded Gamut)',    short: 'CMYKOGV',      channels: ['c', 'm', 'y', 'k', 'o', 'g', 'v'] },
    cmyklclmog:    { id: 'cmyklclmog',    name: 'CMYKLcLmOG (8-Ink Wide-Gamut)',     short: 'CMYKLcLmOG',   channels: ['c', 'm', 'y', 'k', 'lc', 'lm', 'o', 'g'] },
    cmyklclmogvlk: { id: 'cmyklclmogvlk', name: 'CMYKLcLmOGV+Lk (10-Ink Fine-Art)',  short: '10-Ink Pro',   channels: ['c', 'm', 'y', 'k', 'lc', 'lm', 'lk', 'o', 'g', 'v'] },
  };

  const MARGIN_MM = 14; // commercial prepress slug & marks margin around all 4 edges

  // Standard RGB [0..255] -> CMYK [0..1] with UCR/GCR neutral black generation
  function rgbToCmyk(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const k = 1 - Math.max(rn, gn, bn);
    if (k >= 0.999) return [0, 0, 0, 1];
    const inv = 1 / (1 - k);
    return [(1 - rn - k) * inv, (1 - gn - k) * inv, (1 - bn - k) * inv, k];
  }

  // Multi-ink separation for 4, 6, 7, 8, and 10-channel print color systems
  function rgbToSystemInks(r, g, b, sysId) {
    let [c, m, y, k] = rgbToCmyk(r, g, b);
    let lc = 0, lm = 0, lk = 0, o = 0, gr = 0, v = 0;
    const ch = (COLOR_SYSTEMS[sysId] || COLOR_SYSTEMS.cmyk).channels;
    if (ch.includes('o')) {
      o = Math.min(m, y) * 0.85;
      m = Math.max(0, m - o * 0.65);
      y = Math.max(0, y - o * 0.65);
    }
    if (ch.includes('g')) {
      gr = Math.min(c, y) * 0.85;
      c = Math.max(0, c - gr * 0.65);
      y = Math.max(0, y - gr * 0.65);
    }
    if (ch.includes('v')) {
      v = Math.min(c, m) * 0.85;
      c = Math.max(0, c - v * 0.65);
      m = Math.max(0, m - v * 0.65);
    }
    if (ch.includes('lc')) {
      lc = c <= 0.42 ? c / 0.42 : Math.max(0, 1 - (c - 0.42) / 0.35);
      c = c <= 0.32 ? 0 : (c - 0.32) / 0.68;
    }
    if (ch.includes('lm')) {
      lm = m <= 0.42 ? m / 0.42 : Math.max(0, 1 - (m - 0.42) / 0.35);
      m = m <= 0.32 ? 0 : (m - 0.32) / 0.68;
    }
    if (ch.includes('lk')) {
      lk = k <= 0.45 ? k / 0.45 : Math.max(0, 1 - (k - 0.45) / 0.35);
      k = k <= 0.35 ? 0 : (k - 0.35) / 0.65;
    }
    return { c, m, y, k, lc, lm, lk, o, g: gr, v };
  }

  function blendInksToRgb(inks, activeKeys) {
    let R = 1, G = 1, B = 1;
    for (let j = 0; j < activeKeys.length; j++) {
      const k = activeKeys[j];
      const d = inks[k] || 0;
      if (d <= 0.001) continue;
      const p = ALL_PLATES[k];
      R *= 1 - d * (1 - p.ink[0] / 255);
      G *= 1 - d * (1 - p.ink[1] / 255);
      B *= 1 - d * (1 - p.ink[2] / 255);
    }
    return [Math.round(R * 255), Math.round(G * 255), Math.round(B * 255)];
  }

  // Draw Registration Target (crosshair + circle) at (cx, cy) with radius r
  function drawRegTarget(ctx, cx, cy, r, lw) {
    ctx.save();
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.55, cy); ctx.lineTo(cx + r * 1.55, cy);
    ctx.moveTo(cx, cy - r * 1.55); ctx.lineTo(cx, cy + r * 1.55);
    ctx.stroke();
    ctx.restore();
  }

  // Draw Star Target (slur / dot-gain radial test) at (cx, cy)
  function drawStarTarget(ctx, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#000000';
    const wedges = 18;
    for (let i = 0; i < wedges; i++) {
      const a0 = (i * 2 * Math.PI) / wedges;
      const a1 = a0 + Math.PI / wedges;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Draw color calibration strips BEFORE separation so C/M/Y/K swatches separate authentically per plate!
  function drawColorCalibrationStrips(ctx, W, H, m, k, isBW) {
    ctx.save();
    const trimW = W - 2 * m, trimH = H - 2 * m;
    const patchH = Math.max(4, 4.6 * k);
    const barY = Math.max(2, (m - patchH) * 0.45);
    const lw = Math.max(0.7, 0.18 * k);

    // 1. TOP EDGE: CMYK Progressive Color Control Bar + Overprint Traps + Tint Ramps (25/50/75/100%)
    const swatches = isBW
      ? [
          ['K100', '#000000'], ['K90', '#1a1a1a'], ['K80', '#333333'], ['K70', '#4d4d4d'],
          ['K60', '#666666'], ['K50', '#808080'], ['K40', '#999999'], ['K30', '#b3b3b3'],
          ['K20', '#cccccc'], ['K10', '#e6e6e6'], ['K5', '#f2f2f2'], ['0%', '#ffffff'],
        ]
      : [
          ['C100', '#00aeef'], ['C75', '#40c2f3'], ['C50', '#80d6f7'], ['C25', '#bfeafb'],
          ['M100', '#ec008c'], ['M75', '#f140a9'], ['M50', '#f580c5'], ['M25', '#fabfe2'],
          ['Y100', '#fff200'], ['Y75', '#fff540'], ['Y50', '#fff880'], ['Y25', '#fffcbf'],
          ['K100', '#000000'], ['K75', '#404040'], ['K50', '#808080'], ['K25', '#bfbfbf'],
          ['R(MY)', '#ed1c24'], ['G(CY)', '#00a651'], ['B(CM)', '#2e3192'], ['3C', '#231f20'],
        ];
    const barW = Math.min(trimW * 0.72, swatches.length * 6.5 * k);
    const barX = m + (trimW - barW) / 2;
    const swW = barW / swatches.length;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = lw;
    swatches.forEach(([, col], idx) => {
      const sx = barX + idx * swW;
      ctx.fillStyle = col;
      ctx.fillRect(sx, barY, swW, patchH);
      ctx.strokeRect(sx, barY, swW, patchH);
    });

    // 2. RIGHT EDGE: 11-Step Grayscale Densitometer Step Wedge (0% -> 100% K)
    const wedgeW = Math.max(4, 4.6 * k);
    const wedgeX = W - m + (m - wedgeW) * 0.55;
    const steps = 11;
    const wedgeH = Math.min(trimH * 0.58, steps * 7.5 * k);
    const wedgeY = m + (trimH - wedgeH) / 2;
    const stepH = wedgeH / steps;
    for (let i = 0; i < steps; i++) {
      const v = Math.round(255 * (1 - i / (steps - 1)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(wedgeX, wedgeY + i * stepH, wedgeW, stepH);
      ctx.strokeRect(wedgeX, wedgeY + i * stepH, wedgeW, stepH);
    }

    // 3. LEFT EDGE: Gray Balance Pair (CMY neutral vs 50%K) + Resolution Line-Pairs + Star Target
    const leftCx = m * 0.5;
    const patchS = Math.max(4, 4.6 * k);
    const balY = m + trimH * 0.25;
    // 50C 40M 40Y neutral gray balance patch vs 50K reference
    ctx.fillStyle = isBW ? '#808080' : '#7f8080';
    ctx.fillRect(leftCx - patchS / 2, balY, patchS, patchS);
    ctx.strokeRect(leftCx - patchS / 2, balY, patchS, patchS);
    ctx.fillStyle = '#808080';
    ctx.fillRect(leftCx - patchS / 2, balY + patchS, patchS, patchS);
    ctx.strokeRect(leftCx - patchS / 2, balY + patchS, patchS, patchS);

    // Line-pair slur/resolution bars (horizontal & vertical)
    const resY = m + trimH * 0.68;
    const barLen = patchS;
    const pitch = Math.max(1.2, 0.65 * k);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = Math.max(0.6, 0.25 * k);
    for (let i = 0; i < 6; i++) {
      const yy = resY + i * pitch;
      ctx.beginPath(); ctx.moveTo(leftCx - barLen / 2, yy); ctx.lineTo(leftCx + barLen / 2, yy); ctx.stroke();
      const xx = leftCx - barLen / 2 + i * pitch;
      ctx.beginPath(); ctx.moveTo(xx, resY + barLen + 2 * k); ctx.lineTo(xx, resY + barLen * 2 + 2 * k); ctx.stroke();
    }
    ctx.restore();
  }

  // Draw Registration Marks, Crop/Bleed Marks, Star Target & Slug AFTER separation so they appear on ALL plates!
  function drawRegistrationAndSlug(ctx, W, H, m, k, slugText) {
    ctx.save();
    const trimW = W - 2 * m, trimH = H - 2 * m;
    const lw = Math.max(0.8, 0.22 * k);
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = lw;

    // 4-Corner Crop Marks + Outer Bleed Marks
    const gap = 2.5 * k, len = 7.5 * k, bleed = 3 * k;
    const corners = [
      [m, m, -1, -1],
      [W - m, m, 1, -1],
      [m, H - m, -1, 1],
      [W - m, H - m, 1, 1],
    ];
    corners.forEach(([cx, cy, sx, sy]) => {
      // Trim crop lines
      ctx.beginPath();
      ctx.moveTo(cx + sx * gap, cy); ctx.lineTo(cx + sx * (gap + len), cy);
      ctx.moveTo(cx, cy + sy * gap); ctx.lineTo(cx, cy + sy * (gap + len));
      ctx.stroke();
      // Bleed ticks (3mm outside trim)
      ctx.beginPath();
      ctx.moveTo(cx + sx * bleed, cy + sy * (gap + 1.5 * k)); ctx.lineTo(cx + sx * bleed, cy + sy * (gap + len * 0.7));
      ctx.moveTo(cx + sx * (gap + 1.5 * k), cy + sy * bleed); ctx.lineTo(cx + sx * (gap + len * 0.7), cy + sy * bleed);
      ctx.stroke();
    });

    // 4-Edge Registration Targets (Top, Bottom, Left, Right)
    const regR = Math.max(3, 2.6 * k);
    drawRegTarget(ctx, m + trimW * 0.08, m * 0.5, regR, lw);
    drawRegTarget(ctx, W - m - trimW * 0.08, m * 0.5, regR, lw);
    drawRegTarget(ctx, m * 0.5, H / 2, regR, lw);
    drawRegTarget(ctx, W - m * 0.5, H / 2, regR, lw);
    drawRegTarget(ctx, m + trimW * 0.08, H - m * 0.5, regR, lw);
    drawRegTarget(ctx, W - m - trimW * 0.08, H - m * 0.5, regR, lw);

    // Star Target (slur / doubling check) on top-left & bottom-right slug
    drawStarTarget(ctx, m * 0.5, m + trimH * 0.14, Math.max(3, 2.4 * k));
    drawStarTarget(ctx, W - m * 0.5, H - m - trimH * 0.14, Math.max(3, 2.4 * k));

    // Bottom Edge Press Slug Info
    const fs = Math.max(7, Math.min(13, 2.8 * k));
    ctx.fillStyle = '#000000';
    ctx.font = `600 ${fs}px "Segoe UI", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slugText, W / 2, H - m * 0.5);
    ctx.restore();
  }

  // Wrap a sheet canvas in a prepress frame with optional color calibration bars
  function wrapWithMarksBase(srcCanvas, wMm, hMm, isBW) {
    const k = srcCanvas.width / Math.max(1, wMm); // pixels per mm
    const m = Math.round(MARGIN_MM * k);
    const c = document.createElement('canvas');
    c.width = srcCanvas.width + 2 * m;
    c.height = srcCanvas.height + 2 * m;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(srcCanvas, m, m);
    drawColorCalibrationStrips(ctx, c.width, c.height, m, k, isBW);
    return { canvas: c, w: wMm + 2 * MARGIN_MM, h: hMm + 2 * MARGIN_MM, m, k };
  }

  // Convert a canvas to Grayscale (B&W K-Only)
  function toGrayscaleCanvas(src) {
    const c = document.createElement('canvas');
    c.width = src.width; c.height = src.height;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
      d[i] = d[i + 1] = d[i + 2] = lum;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // Separate a composite canvas into 4 CMYK plate canvases (tinted or film K-density)
  function separateCMYK(src, tinted) {
    const w = src.width, h = src.height;
    const sCtx = src.getContext('2d', { willReadFrequently: true });
    const srcData = sCtx.getImageData(0, 0, w, h).data;
    return PLATES.map((plate, pIdx) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      const out = ctx.createImageData(w, h), od = out.data;
      const [ir, ig, ib] = plate.ink;
      for (let i = 0; i < srcData.length; i += 4) {
        const cmyk = rgbToCmyk(srcData[i], srcData[i + 1], srcData[i + 2]);
        const v = cmyk[pIdx]; // 0 = white/paper, 1 = 100% plate ink
        if (tinted) {
          od[i] = Math.round(255 - v * (255 - ir));
          od[i + 1] = Math.round(255 - v * (255 - ig));
          od[i + 2] = Math.round(255 - v * (255 - ib));
        } else {
          const g = Math.round(255 * (1 - v));
          od[i] = od[i + 1] = od[i + 2] = g;
        }
        od[i + 3] = 255;
      }
      ctx.putImageData(out, 0, 0);
      return { plate, canvas: c };
    });
  }

  // Main pipeline hook called by output.js on every rendered sheet
  function processSheets(renderedSheets, doc) {
    const pr = (doc && doc.print) || {};
    const mode = pr.colorMode || 'color';
    const marks = !!pr.pressMarks;
    if (mode === 'color' && !marks) return renderedSheets;

    const jobName = (doc && doc.name) || 'PressCraft';
    const dpi = pr.dpi || 300;
    const stamp = new Date().toLocaleDateString();
    const out = [];

    renderedSheets.forEach((sh, idx) => {
      const sheetNum = idx + 1;
      const baseW = sh.w, baseH = sh.h;
      const dimLabel = `${(baseW / 25.4).toFixed(2)}×${(baseH / 25.4).toFixed(2)}in (${baseW.toFixed(0)}×${baseH.toFixed(0)}mm)`;
      const isBW = mode === 'bw';

      const framed = marks ? wrapWithMarksBase(sh.canvas, baseW, baseH, isBW) : { canvas: sh.canvas, w: baseW, h: baseH, m: 0, k: sh.canvas.width / Math.max(1, baseW) };

      if (mode === 'color') {
        if (marks) {
          const ctx = framed.canvas.getContext('2d');
          drawRegistrationAndSlug(ctx, framed.canvas.width, framed.canvas.height, framed.m, framed.k,
            `${jobName} · Sheet ${sheetNum} · COMPOSITE COLOR (CMYK) · ${dimLabel} · ${dpi} DPI · ${stamp}`);
        }
        out.push({ canvas: framed.canvas, w: framed.w, h: framed.h, label: sh.label || `Sheet ${sheetNum} (Color)` });
      } else if (mode === 'bw') {
        const bwC = toGrayscaleCanvas(framed.canvas);
        if (marks) {
          const ctx = bwC.getContext('2d');
          drawRegistrationAndSlug(ctx, bwC.width, bwC.height, framed.m, framed.k,
            `${jobName} · Sheet ${sheetNum} · B&W GRAYSCALE (K-ONLY) · ${dimLabel} · ${dpi} DPI · ${stamp}`);
        }
        out.push({ canvas: bwC, w: framed.w, h: framed.h, label: `Sheet ${sheetNum} · B&W (K-Only)` });
      } else {
        const tinted = mode === 'cmyk-tinted';
        const plates = separateCMYK(framed.canvas, tinted);
        plates.forEach(({ plate, canvas }) => {
          const ctx = canvas.getContext('2d');
          if (marks) {
            drawRegistrationAndSlug(ctx, canvas.width, canvas.height, framed.m, framed.k,
              `${jobName} · Sheet ${sheetNum} · ${plate.name} · Screen ${plate.angle} · ${dimLabel} · ${dpi} DPI · ${stamp}`);
          } else {
            // Subtle plate badge in top-left corner when marks are off
            const fs = Math.max(9, Math.round(canvas.width * 0.014));
            ctx.save();
            ctx.fillStyle = 'rgba(255,255,255,0.88)';
            ctx.fillRect(6, 6, fs * 13, fs * 1.6);
            ctx.fillStyle = tinted ? plate.hex : '#111111';
            ctx.font = `700 ${fs}px "Segoe UI", Arial, sans-serif`;
            ctx.fillText(`${plate.name} · ${plate.angle}`, 10, 6 + fs * 1.15);
            ctx.restore();
          }
          out.push({
            canvas,
            w: framed.w,
            h: framed.h,
            label: `Sheet ${sheetNum} · ${plate.name} (${plate.angle})`,
          });
        });
      }
    });
    return out;
  }

  /* --- Live Interactive CMYK & B&W Separations Proof Inspector --- */
  function openSeparationsInspector() {
    const old = document.getElementById('pc-sep-ov');
    if (old) old.remove();
    const srcCanvas = document.getElementById('c');
    if (!srcCanvas || !window.PC || !window.PC.doc) return;

    const ov = document.createElement('div');
    ov.id = 'pc-sep-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483030;background:rgba(15,23,42,0.84);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;font:12px/1.4 "Segoe UI",system-ui,sans-serif;color:#f1f5f9';

    const card = document.createElement('div');
    card.style.cssText = 'background:#1e293b;border:1px solid #334155;border-radius:8px;box-shadow:0 24px 64px rgba(0,0,0,0.55);width:min(1040px,96vw);max-height:92vh;display:flex;flex-direction:column;overflow:hidden';

    const head = document.createElement('div');
    head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#0f172a;border-bottom:1px solid #334155';
    head.innerHTML = '<div><strong style="font-size:13.5px;color:#fff">Prepress Separations & Color Control Proof</strong><span style="margin-left:10px;color:#94a3b8;font-size:11px">4-Color CMYK Plates · B&amp;W K-Only · Edge Calibration &amp; TAC%</span></div>';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button'; closeBtn.className = 'pc-pro-btn'; closeBtn.style.cssText = 'color:#f1f5f9;background:#1e293b;border-color:#475569'; closeBtn.textContent = 'Close ✕';
    closeBtn.onclick = () => ov.remove();
    head.appendChild(closeBtn);

    const body = document.createElement('div');
    body.style.cssText = 'display:grid;grid-template-columns:1fr 270px;min-height:420px;flex:1;overflow:hidden';

    const stage = document.createElement('div');
    stage.style.cssText = 'background:#0b1120;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto';
    const previewCanvas = document.createElement('canvas');
    previewCanvas.style.cssText = 'max-width:100%;max-height:72vh;box-shadow:0 12px 36px rgba(0,0,0,0.6);background:#fff';
    stage.appendChild(previewCanvas);

    const side = document.createElement('div');
    side.style.cssText = 'background:#1e293b;border-left:1px solid #334155;padding:12px;display:flex;flex-direction:column;gap:10px;overflow:auto';

    // Capture current page at crisp preview scale
    const p = window.PC.doc.panels[window.PC.cur] || { w: 215.9, h: 279.4 };
    const baseSnap = document.createElement('canvas');
    const scale = Math.min(1, 680 / Math.max(srcCanvas.width, srcCanvas.height, 1));
    baseSnap.width = Math.max(120, Math.round(srcCanvas.width * scale));
    baseSnap.height = Math.max(120, Math.round(srcCanvas.height * scale));
    baseSnap.getContext('2d').drawImage(srcCanvas, 0, 0, baseSnap.width, baseSnap.height);

    let curSysId = miniSystem || 'cmyk';
    const state = { bw: false, film: false, marks: true };
    Object.keys(ALL_PLATES).forEach((k) => { state[k] = true; });

    const sData = baseSnap.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, baseSnap.width, baseSnap.height).data;
    const nPx = sData.length / 4;
    let peakTac = 0;
    let avgs = {};
    function recalcCoverage() {
      const sys = COLOR_SYSTEMS[curSysId] || COLOR_SYSTEMS.cmyk;
      const sums = {};
      sys.channels.forEach((k) => { sums[k] = 0; });
      peakTac = 0;
      for (let i = 0; i < sData.length; i += 4) {
        const inks = rgbToSystemInks(sData[i], sData[i + 1], sData[i + 2], curSysId);
        let tac = 0;
        sys.channels.forEach((k) => { sums[k] += inks[k]; tac += inks[k] * 100; });
        if (tac > peakTac) peakTac = tac;
      }
      avgs = {};
      sys.channels.forEach((k) => { avgs[k] = ((sums[k] / Math.max(1, nPx)) * 100).toFixed(1) + '%'; });
    }
    recalcCoverage();

    function renderProof() {
      const sys = COLOR_SYSTEMS[curSysId] || COLOR_SYSTEMS.cmyk;
      const framed = state.marks ? wrapWithMarksBase(baseSnap, p.w, p.h, state.bw) : { canvas: baseSnap, m: 0, k: baseSnap.width / Math.max(1, p.w) };
      const w = framed.canvas.width, h = framed.canvas.height;
      previewCanvas.width = w; previewCanvas.height = h;
      const pCtx = previewCanvas.getContext('2d');

      if (state.bw) {
        const bwC = toGrayscaleCanvas(framed.canvas);
        pCtx.drawImage(bwC, 0, 0);
      } else {
        const fd = framed.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
        const out = pCtx.createImageData(w, h), od = out.data;
        const activeKeys = sys.channels.filter((k) => state[k]);
        const soloKey = state.film && activeKeys.length === 1 ? activeKeys[0] : null;
        for (let i = 0; i < fd.length; i += 4) {
          const inks = rgbToSystemInks(fd[i], fd[i + 1], fd[i + 2], curSysId);
          if (soloKey) {
            const g = Math.round(255 * (1 - (inks[soloKey] || 0)));
            od[i] = od[i + 1] = od[i + 2] = g;
          } else {
            const [rr, gg, bb] = blendInksToRgb(inks, activeKeys);
            od[i] = rr; od[i + 1] = gg; od[i + 2] = bb;
          }
          od[i + 3] = 255;
        }
        pCtx.putImageData(out, 0, 0);
      }
      if (state.marks) {
        const activeList = state.bw ? 'B&W (K-ONLY)' : sys.channels.filter((k) => state[k]).map((k) => ALL_PLATES[k].short).join('+') || 'NONE';
        const docDpi = window.PC && window.PC.getDocDpi ? window.PC.getDocDpi() : 300;
        drawRegistrationAndSlug(pCtx, w, h, framed.m, framed.k,
          `${window.PC.doc.name || 'PressCraft'} · ${sys.short}: ${activeList} · ${(p.w / 25.4).toFixed(2)}×${(p.h / 25.4).toFixed(2)}in · ${docDpi} DPI`);
      }
    }

    const sysWrap = document.createElement('div');
    sysWrap.style.cssText = 'display:grid;gap:4px;background:#0f172a;padding:9px;border-radius:6px;border:1px solid #334155';
    sysWrap.innerHTML = '<div style="font-weight:700;font-size:11px;text-transform:uppercase;color:#94a3b8;letter-spacing:.05em">Color Ink System</div>';
    const sysSel = document.createElement('select');
    sysSel.style.cssText = 'background:#1e293b;color:#f1f5f9;border:1px solid #475569;border-radius:4px;padding:5px 7px;font:600 11.5px/1.2 inherit';
    Object.values(COLOR_SYSTEMS).forEach((s) => {
      const opt = document.createElement('option'); opt.value = s.id; opt.textContent = s.name;
      if (s.id === curSysId) opt.selected = true;
      sysSel.appendChild(opt);
    });
    sysWrap.appendChild(sysSel);

    const plateBox = document.createElement('div');
    plateBox.style.cssText = 'display:grid;gap:5px;background:#0f172a;padding:9px;border-radius:6px;border:1px solid #334155';
    const plateChecks = {};

    function rebuildPlateRows() {
      const sys = COLOR_SYSTEMS[curSysId] || COLOR_SYSTEMS.cmyk;
      plateBox.innerHTML = `<div style="font-weight:700;font-size:11px;text-transform:uppercase;color:#94a3b8;letter-spacing:.05em">Plates (${sys.channels.length}-Ink ${sys.short})</div>`;
      sys.channels.forEach((k) => {
        const pl = ALL_PLATES[k];
        const row = document.createElement('label');
        row.style.cssText = 'display:flex;align-items:center;gap:7px;cursor:pointer;font-size:11.5px';
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = state[k] !== false;
        plateChecks[k] = cb;
        cb.onchange = () => { state.bw = false; bwCb.checked = false; state[k] = cb.checked; renderProof(); };
        const sw = document.createElement('span');
        sw.style.cssText = `width:12px;height:12px;border-radius:2px;background:${pl.hex};border:1px solid rgba(255,255,255,0.35);display:inline-block;flex:none`;
        const tx = document.createElement('span'); tx.style.flex = '1'; tx.textContent = `${pl.short} · ${pl.angle}`;
        const pc = document.createElement('span'); pc.style.cssText = 'color:#94a3b8;font-variant-numeric:tabular-nums'; pc.textContent = avgs[k] || '0.0%';
        const solo = document.createElement('button'); solo.type = 'button'; solo.className = 'pc-pro-btn'; solo.style.cssText = 'padding:1px 7px;font-size:10px;color:#f1f5f9;background:#1e293b;border-color:#475569'; solo.textContent = 'Solo';
        solo.onclick = (e) => {
          e.preventDefault(); state.bw = false; bwCb.checked = false;
          sys.channels.forEach((x) => { state[x] = x === k; if (plateChecks[x]) plateChecks[x].checked = state[x]; });
          renderProof();
        };
        row.append(cb, sw, tx, pc, solo);
        plateBox.appendChild(row);
      });
      const bAll = document.createElement('button'); bAll.type = 'button'; bAll.className = 'pc-pro-btn'; bAll.style.cssText = 'justify-content:center;color:#f1f5f9;background:#1e293b;border-color:#475569;margin-top:2px'; bAll.textContent = `All ${sys.channels.length} Plates (Composite)`;
      bAll.onclick = () => { state.bw = false; bwCb.checked = false; sys.channels.forEach((x) => { state[x] = true; if (plateChecks[x]) plateChecks[x].checked = true; }); renderProof(); };
      plateBox.appendChild(bAll);
    }
    rebuildPlateRows();
    sysSel.onchange = () => {
      curSysId = sysSel.value;
      recalcCoverage();
      rebuildPlateRows();
      const tacWarn2 = peakTac > 300;
      tacBox.innerHTML = `<div style="font-weight:700;color:${tacWarn2 ? '#fbbf24' : '#34d399'}">Peak Total Ink (TAC): ${peakTac.toFixed(0)}%</div>`
        + `<div style="color:#94a3b8;margin-top:3px">${tacWarn2 ? 'Exceeds 300% coated offset limit — consider reducing rich blacks.' : 'Within 300% commercial offset print limit.'}</div>`;
      renderProof();
    };

    const optBox = document.createElement('div');
    optBox.style.cssText = 'display:grid;gap:7px;background:#0f172a;padding:9px;border-radius:6px;border:1px solid #334155';
    const mkChk = (lbl, init, fn) => {
      const l = document.createElement('label'); l.style.cssText = 'display:flex;align-items:center;gap:8px;cursor:pointer;font-size:12px';
      const c = document.createElement('input'); c.type = 'checkbox'; c.checked = init; c.onchange = () => fn(c.checked);
      l.append(c, document.createTextNode(lbl)); return { l, c };
    };
    const { l: bwL, c: bwCb } = mkChk('B&W / Grayscale (K-Only Proof)', false, (v) => { state.bw = v; renderProof(); });
    const { l: filmL } = mkChk('Press Film Density (on Solo plate)', false, (v) => { state.film = v; renderProof(); });
    const { l: marksL } = mkChk('Edge Marks, Color Bars & Step Wedge', true, (v) => { state.marks = v; renderProof(); });
    optBox.append(bwL, filmL, marksL);

    const tacBox = document.createElement('div');
    tacBox.style.cssText = 'background:#0f172a;padding:9px;border-radius:6px;border:1px solid #334155;font-size:11.5px';
    const tacWarn = peakTac > 300;
    tacBox.innerHTML = `<div style="font-weight:700;color:${tacWarn ? '#fbbf24' : '#34d399'}">Peak Total Ink (TAC): ${peakTac.toFixed(0)}%</div>`
      + `<div style="color:#94a3b8;margin-top:3px">${tacWarn ? 'Exceeds 300% coated offset limit — consider reducing rich blacks.' : 'Within 300% commercial offset print limit.'}</div>`;

    const bPrint = document.createElement('button');
    bPrint.type = 'button'; bPrint.className = 'pc-pro-btn pri'; bPrint.style.cssText = 'justify-content:center;padding:7px 10px';
    bPrint.textContent = 'Export / Print Separations…';
    bPrint.onclick = () => {
      window.PC.doc.print = window.PC.doc.print || { dpi: 300, media: 'plain' };
      window.PC.doc.print.pressMarks = state.marks;
      window.PC.doc.print.colorMode = state.bw ? 'bw' : (state.film ? 'cmyk-film' : 'cmyk-tinted');
      ov.remove();
      if (window.PC.openPrint) window.PC.openPrint();
    };

    side.append(sysWrap, plateBox, optBox, tacBox, bPrint);
    body.append(stage, side);
    card.append(head, body);
    ov.appendChild(card);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    renderProof();
  }

  /* --- Lower-Left Live Color & Multi-Ink Separation Mini-Preview Dock --- */
  let miniSystem = 'cmyk'; // 'cmyk' | 'cmyklclm' | 'cmykog' | 'cmykogv' | 'cmyklclmog' | 'cmyklclmogvlk'
  try { const ms = localStorage.getItem('presscraft-color-system'); if (ms && COLOR_SYSTEMS[ms]) miniSystem = ms; } catch {}
  let miniMode = 'rgb'; // 'rgb' | 'cmyk' | 'bw' | 'quad' | any plate key ('c','m','y','k','lc','lm','lk','o','g','v')
  let miniApplyMain = false;
  let miniSize = 'normal'; // 'min' | 'normal' | 'expanded'
  try { const sv = localStorage.getItem('presscraft-color-dock-size'); if (sv === 'min' || sv === 'normal' || sv === 'expanded') miniSize = sv; } catch {}
  let miniTimer = 0;

  function applyMainCanvasViewFilter() {
    const frame = document.getElementById('frame');
    if (!frame) return;
    if (!miniApplyMain || miniMode === 'rgb' || miniMode === 'quad') {
      frame.style.filter = '';
      return;
    }
    if (miniMode === 'bw') frame.style.filter = 'grayscale(1) contrast(1.04)';
    else if (miniMode === 'cmyk') frame.style.filter = 'saturate(0.88) contrast(0.97)';
    else if (miniMode === 'c' || miniMode === 'lc') frame.style.filter = 'grayscale(1) sepia(1) hue-rotate(155deg) saturate(3.0)';
    else if (miniMode === 'm' || miniMode === 'lm') frame.style.filter = 'grayscale(1) sepia(1) hue-rotate(285deg) saturate(3.2)';
    else if (miniMode === 'y') frame.style.filter = 'grayscale(1) sepia(1) hue-rotate(12deg) saturate(3.8) brightness(1.08)';
    else if (miniMode === 'o') frame.style.filter = 'grayscale(1) sepia(1) hue-rotate(-14deg) saturate(4.0)';
    else if (miniMode === 'g') frame.style.filter = 'grayscale(1) sepia(1) hue-rotate(85deg) saturate(3.2)';
    else if (miniMode === 'v') frame.style.filter = 'grayscale(1) sepia(1) hue-rotate(235deg) saturate(3.2)';
    else if (miniMode === 'k' || miniMode === 'lk') frame.style.filter = 'grayscale(1) contrast(1.35)';
  }

  function renderMiniPreview() {
    const stack = document.getElementById('pc-ll-stack');
    const dock = document.getElementById('pc-color-dock');
    const startEl = document.getElementById('start');
    if (!dock) return;
    const hide = !window.PC || !window.PC.doc || (startEl && !startEl.hidden) || !!document.querySelector('.bl-back');
    if (stack) stack.style.display = hide ? 'none' : 'flex';
    if (!dock.classList.contains('pc-dock-panel')) dock.style.display = hide ? 'none' : 'flex';
    if (hide) return;
    renderLayerDock();
    const dockEntry = window.PressCraftDock && window.PressCraftDock.get('colors');
    if (dockEntry && !dockEntry.open) return;
    if (miniSize === 'min' && !dockEntry) return;

    const src = document.getElementById('c');
    const mc = document.getElementById('pc-mini-cv');
    const stat = document.getElementById('pc-mini-stat');
    if (!src || !mc || !src.width || !src.height) return;

    const sys = COLOR_SYSTEMS[miniSystem] || COLOR_SYSTEMS.cmyk;
    const isBig = miniSize === 'expanded';
    const maxW = isBig ? 390 : 196, maxH = isBig ? 290 : 148;
    const ratio = src.width / Math.max(1, src.height);
    let w = maxW, h = Math.round(maxW / ratio);
    if (h > maxH) { h = maxH; w = Math.round(maxH * ratio); }
    w = Math.max(60, w); h = Math.max(60, h);

    if (miniMode === 'quad') {
      const ch = sys.channels;
      const cols = ch.length <= 4 ? 2 : ch.length <= 6 ? 3 : ch.length <= 8 ? 4 : 5;
      const rows = Math.ceil(ch.length / cols);
      const cw = Math.max(38, Math.round(w / cols)), chH = Math.max(40, Math.round(cw / ratio));
      mc.width = cols * cw + (cols - 1) * 3;
      mc.height = rows * chH + (rows - 1) * 3;
      const ctx = mc.getContext('2d');
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, mc.width, mc.height);
      const tmp = document.createElement('canvas'); tmp.width = cw; tmp.height = chH;
      const tCtx = tmp.getContext('2d', { willReadFrequently: true });
      tCtx.fillStyle = '#ffffff'; tCtx.fillRect(0, 0, cw, chH);
      tCtx.drawImage(src, 0, 0, cw, chH);
      const sd = tCtx.getImageData(0, 0, cw, chH).data;
      ch.forEach((key, idx) => {
        const pl = ALL_PLATES[key];
        const out = ctx.createImageData(cw, chH), od = out.data;
        const [ir, ig, ib] = pl.ink;
        for (let i = 0; i < sd.length; i += 4) {
          const v = rgbToSystemInks(sd[i], sd[i + 1], sd[i + 2], miniSystem)[key] || 0;
          od[i] = Math.round(255 - v * (255 - ir));
          od[i + 1] = Math.round(255 - v * (255 - ig));
          od[i + 2] = Math.round(255 - v * (255 - ib));
          od[i + 3] = 255;
        }
        const ox = (idx % cols) * (cw + 3), oy = Math.floor(idx / cols) * (chH + 3);
        ctx.putImageData(out, ox, oy);
        ctx.fillStyle = 'rgba(15,23,42,0.84)'; ctx.fillRect(ox + 1, oy + 1, pl.short.length > 1 ? 20 : 15, 12);
        ctx.fillStyle = key === 'k' ? '#ffffff' : pl.hex;
        ctx.font = '700 9px "Segoe UI",sans-serif'; ctx.fillText(pl.short, ox + 4, oy + 10);
      });
      if (stat) stat.textContent = `${ch.length}-Up ${sys.short} Plates`;
      return;
    }

    mc.width = w; mc.height = h;
    const ctx = mc.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(src, 0, 0, w, h);

    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    const sums = {};
    sys.channels.forEach((k) => { sums[k] = 0; });
    let peak = 0;
    const plate = ALL_PLATES[miniMode];

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const inks = rgbToSystemInks(r, g, b, miniSystem);
      let tac = 0;
      for (let j = 0; j < sys.channels.length; j++) {
        const k = sys.channels[j];
        sums[k] += inks[k];
        tac += inks[k] * 100;
      }
      if (tac > peak) peak = tac;

      if (miniMode === 'bw') {
        const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        d[i] = d[i + 1] = d[i + 2] = lum;
      } else if (miniMode === 'cmyk') {
        const [rr, gg, bb] = blendInksToRgb(inks, sys.channels);
        d[i] = Math.round(rr * 0.985);
        d[i + 1] = Math.round(gg * 0.98);
        d[i + 2] = Math.round(bb * 0.97);
      } else if (plate) {
        const v = inks[miniMode] || 0;
        const [ir, ig, ib] = plate.ink;
        d[i] = Math.round(255 - v * (255 - ir));
        d[i + 1] = Math.round(255 - v * (255 - ig));
        d[i + 2] = Math.round(255 - v * (255 - ib));
      }
    }
    if (miniMode !== 'rgb') ctx.putImageData(img, 0, 0);

    if (stat) {
      const n = Math.max(1, d.length / 4);
      const pct = (v) => Math.round((v / n) * 100) + '%';
      const chStr = sys.channels.slice(0, 6).map((k) => `${ALL_PLATES[k].short} ${pct(sums[k])}`).join(' · ');
      stat.textContent = `${chStr}${sys.channels.length > 6 ? ' · …' : ''} · TAC ${Math.round(peak)}%`;
    }
  }

  function scheduleMiniRender() {
    clearTimeout(miniTimer);
    miniTimer = setTimeout(renderMiniPreview, 90);
  }

  /* --- Docked Layer Explorer (Stacked Directly Above Color / CMYK Preview) --- */
  let layerDockOpen = false;
  try { layerDockOpen = localStorage.getItem('presscraft-layer-dock-open') === '1'; } catch {}

  function layerNameOf(o, idx) {
    if (o.masterRole) return `Master · ${o.masterRole}`;
    if (o.kind === 'border') return 'Page Border';
    if (o.kind === 'art') return 'Story Columns';
    if (o.kind === 'title' && o.title && o.title.text) return `Title: ${o.title.text.replace(/\s+/g, ' ').slice(0, 18)}`;
    if (typeof o.text === 'string' && o.text.trim()) return o.text.replace(/\s+/g, ' ').trim().slice(0, 20);
    if (o.kind === 'shape') return `Shape (${(o.shape && o.shape.type) || 'vec'})`;
    if (o.kind === 'clip' && o.clip) return `Art (${o.clip.id || 'clip'})`;
    return `${o.kind || o.type || 'Layer'} #${idx + 1}`;
  }

  const PS_ICO = {
    eyeOn: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 8s2.6-4.5 6.5-4.5S14.5 8 14.5 8s-2.6 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none"/></svg>',
    eyeOff: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"><path d="M1.5 8s2.6-4.5 6.5-4.5S14.5 8 14.5 8s-2.6 4.5-6.5 4.5S1.5 8 1.5 8z"/><path d="M2.5 13.5L13.5 2.5"/></svg>',
    locked: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7" width="9" height="6.5" rx="1.3" fill="currentColor" fill-opacity="0.22"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
    unlocked: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"><rect x="3.5" y="7" width="9" height="6.5" rx="1.3"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.7-1.2"/></svg>',
    tree: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.8" y="2" width="4.2" height="3.2" rx="0.6"/><rect x="9.5" y="6.4" width="4.7" height="3.2" rx="0.6"/><rect x="9.5" y="11" width="4.7" height="3.2" rx="0.6"/><path d="M3.9 5.2V12.6h5.6M3.9 8h5.6"/></svg>',
  };

  function renderLayerDock() {
    const list = document.getElementById('pc-ld-list');
    const cnt = document.getElementById('pc-ld-cnt');
    const c = window.PC && window.PC.canvas;
    if (!c || !list) return;
    const objs = c.getObjects();
    if (cnt) cnt.textContent = `(${objs.length})`;
    const layerDock = window.PressCraftDock && window.PressCraftDock.get('layers');
    const isOpen = layerDock ? layerDock.open : layerDockOpen;
    if (!isOpen) return;

    list.innerHTML = '';
    if (!objs.length) {
      list.innerHTML = '<div style="color:#94a3b8;padding:4px">No layers on this page.</div>';
      return;
    }
    const act = c.getActiveObject();
    for (let i = objs.length - 1; i >= 0; i--) {
      const o = objs[i];
      const isSel = act === o;
      const isVis = o.visible !== false;
      const isLck = !!o.lockMovementX;
      const row = document.createElement('div');
      row.className = 'pc-ld-row';
      row.style.cssText = `display:flex;align-items:center;gap:3px;padding:3px 5px;border-radius:3px;border:1px solid ${isSel ? '#14b8a6' : '#334155'};background:${isSel ? 'rgba(13,148,136,0.22)' : '#0f172a'};cursor:pointer`;
      row.onclick = (e) => {
        if (e.target.closest('button')) return;
        if (o.selectable !== false) { c.setActiveObject(o); c.requestRenderAll(); }
        renderLayerDock();
      };

      const lbl = document.createElement('span');
      lbl.style.cssText = `flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;opacity:${isVis ? 1 : 0.42}`;
      lbl.textContent = layerNameOf(o, i);

      const mkB = (html, tip, fn, extraStyle = '') => {
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.title = tip; b.setAttribute('aria-label', tip);
        b.style.cssText = `display:inline-flex;align-items:center;justify-content:center;width:20px;height:19px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;border-radius:3px;padding:0;font-size:9.5px;line-height:1;cursor:pointer;flex:none;${extraStyle}`;
        b.onclick = (e) => { e.stopPropagation(); fn(); c.requestRenderAll(); window.PC.changed(); renderLayerDock(); };
        return b;
      };
      row.append(
        mkB(isVis ? PS_ICO.eyeOn : PS_ICO.eyeOff, isVis ? 'Visible (click to hide layer)' : 'Hidden (click to show layer)', () => { o.visible = !isVis; }, isVis ? 'color:#5eead4;border-color:#264653' : 'color:#64748b'),
        lbl,
        mkB(isLck ? PS_ICO.locked : PS_ICO.unlocked, isLck ? 'Locked (click to unlock layer)' : 'Unlocked (click to lock layer)', () => {
          const lk = !isLck;
          o.set({ lockMovementX: lk, lockMovementY: lk, lockScalingX: lk, lockScalingY: lk, lockRotation: lk, hasControls: !lk });
        }, isLck ? 'color:#fbbf24;border-color:#92400e;background:rgba(245,158,11,0.16)' : 'color:#94a3b8'),
        mkB('▲', 'Move layer up', () => c.bringForward(o), 'width:17px'),
        mkB('▼', 'Move layer down', () => c.sendBackwards(o), 'width:17px'),
        mkB('✕', 'Delete layer', () => c.remove(o), 'width:17px;color:#fda4af'),
      );
      list.appendChild(row);
    }
  }

  function buildMiniColorDock() {
    if (document.getElementById('pc-color-dock')) return;
    if (!window.PressCraftDock) return; // Wait for PressCraftDock so Layers & Colors always snap into the Left/Right tab rail!

    // Shared lower-left flex stack so Layer Explorer sits cleanly right above Color / CMYK Preview
    const stack = document.createElement('div');
    stack.id = 'pc-ll-stack';
    stack.style.cssText = 'position:fixed;left:calc(var(--craft-rail, 0px) + 44px);bottom:32px;z-index:2147483016;display:none;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none';

    // 1. Layer Explorer Dock (Top of lower-left stack, opens & closes cleanly)
    const lDock = document.createElement('div');
    lDock.id = 'pc-layer-dock';
    lDock.style.cssText = 'pointer-events:auto;display:flex;flex-direction:column;width:224px;background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:7px;box-shadow:0 10px 28px rgba(0,0,0,0.38);overflow:hidden;font:11px/1.3 "Segoe UI",system-ui,sans-serif';

    const lHd = document.createElement('div');
    lHd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:5px 8px;background:linear-gradient(90deg,#1e293b,#0f172a);border-bottom:1px solid #334155;color:#fff;cursor:pointer;user-select:none';
    lHd.title = 'Click to open or close Layer Explorer';
    lHd.innerHTML = '<div style="display:flex;align-items:center;gap:5px"><strong style="font-size:11px">Layer Explorer</strong><span id="pc-ld-cnt" style="font-size:10px;color:#5eead4">(0)</span></div>';

    const lActs = document.createElement('div'); lActs.style.cssText = 'display:flex;gap:3px';
    const mkLB = (html, tip, fn, isIcon) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.title = tip; b.setAttribute('aria-label', tip);
      b.style.cssText = `display:inline-flex;align-items:center;justify-content:center;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.1);color:#fff;border-radius:3px;padding:${isIcon ? '2px 5px' : '1px 6px'};font-size:10px;cursor:pointer`;
      b.onclick = (e) => { e.stopPropagation(); fn(); }; return b;
    };
    const lBody = document.createElement('div');
    lBody.id = 'pc-ld-list';
    lBody.style.cssText = 'display:none;padding:6px;max-height:190px;overflow:auto;gap:3px';

    const applyLayerOpen = (on) => {
      layerDockOpen = on;
      try { localStorage.setItem('presscraft-layer-dock-open', on ? '1' : '0'); } catch {}
      lBody.style.display = on ? 'grid' : 'none';
      lDock.style.width = on ? '264px' : '224px';
      bLToggle.textContent = on ? 'Close' : 'Open';
      if (on) renderLayerDock();
    };
    const bTree = mkLB(PS_ICO.tree, 'Open Pictorial Content & Section Tree', () => window.PressCraftContentTree && window.PressCraftContentTree.open(), true);
    const bLToggle = mkLB('Open', 'Open / Close Layer Explorer', () => applyLayerOpen(!layerDockOpen), false);
    lHd.onclick = () => applyLayerOpen(!layerDockOpen);
    lActs.append(bTree, bLToggle);
    lHd.appendChild(lActs);
    lDock.append(lBody);

    // 2. Color / CMYK Preview Dock (Bottom of lower-left stack)
    const dock = document.createElement('div');
    dock.id = 'pc-color-dock';
    dock.style.cssText = 'pointer-events:auto;display:flex;flex-direction:column;width:224px;background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:7px;box-shadow:0 12px 32px rgba(0,0,0,0.42);overflow:hidden;font:11px/1.3 "Segoe UI",system-ui,sans-serif';

    const hd = document.createElement('div');
    hd.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:5px 8px;background:linear-gradient(90deg,#075e54,#14363a);color:#fff;cursor:pointer;user-select:none';
    hd.title = 'Click header to minimize or expand';
    const title = document.createElement('strong');
    title.id = 'pc-mini-title';
    title.style.fontSize = '11px';
    title.textContent = 'Color / CMYK Preview';

    const hdActs = document.createElement('div');
    hdActs.style.cssText = 'display:flex;gap:3px';
    const mkHB = (txt, tip, fn) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.title = tip;
      b.style.cssText = 'border:1px solid rgba(255,255,255,0.28);background:rgba(255,255,255,0.12);color:#fff;border-radius:3px;padding:1px 5px;font-size:10px;cursor:pointer';
      b.onclick = (e) => { e.stopPropagation(); fn(); }; return b;
    };

    const applySize = (next) => {
      miniSize = next;
      try { localStorage.setItem('presscraft-color-dock-size', miniSize); } catch {}
      body.style.display = miniSize === 'min' ? 'none' : 'grid';
      dock.style.width = miniSize === 'min' ? '196px' : miniSize === 'expanded' ? '420px' : '224px';
      mc.style.maxHeight = miniSize === 'expanded' ? '290px' : '148px';
      bExp.textContent = miniSize === 'expanded' ? '⤡' : '⤢';
      bExp.title = miniSize === 'expanded' ? 'Normal Mini-Preview size' : 'Expand larger preview';
      bMin.textContent = miniSize === 'min' ? 'Expand' : '—';
      bMin.title = miniSize === 'min' ? 'Expand Color Preview' : 'Minimize to pill';
      if (miniSize !== 'min') renderMiniPreview();
    };

    const bFull = mkHB('Full', 'Open full Prepress Separations & 4-Edge Calibration Proof', openSeparationsInspector);
    const bExp = mkHB('⤢', 'Expand larger preview', () => applySize(miniSize === 'expanded' ? 'normal' : 'expanded'));
    const bMin = mkHB('—', 'Minimize to pill', () => applySize(miniSize === 'min' ? 'normal' : 'min'));
    hd.onclick = () => applySize(miniSize === 'min' ? 'normal' : 'min');
    hdActs.append(bFull, bExp, bMin);
    hd.append(title, hdActs);

    const body = document.createElement('div');
    body.id = 'pc-mini-body';
    body.style.cssText = 'padding:7px 8px;display:grid;gap:6px';

    const sysSelect = document.createElement('select');
    sysSelect.id = 'pc-mini-sys';
    sysSelect.title = 'Select Print Ink Color System (4, 6, 7, 8, or 10 inks)';
    sysSelect.style.cssText = 'width:100%;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:4px;padding:3px 6px;font:600 10.5px/1.2 inherit;cursor:pointer';
    Object.values(COLOR_SYSTEMS).forEach((s) => {
      const opt = document.createElement('option'); opt.value = s.id; opt.textContent = s.name;
      if (s.id === miniSystem) opt.selected = true;
      sysSelect.appendChild(opt);
    });

    const modesRow = document.createElement('div');
    modesRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:3px';
    const chanRow = document.createElement('div');
    chanRow.id = 'pc-mini-chans';
    chanRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:3px';
    let modeBtns = [];

    const CH_BG = {
      c: '#0284c7', m: '#db2777', y: '#ca8a04', k: '#111827',
      lc: '#0ea5e9', lm: '#ec4899', lk: '#52525b',
      o: '#ea580c', g: '#16a34a', v: '#7c3aed',
    };

    function syncModeBtnStyles() {
      modeBtns.forEach(({ btn, id, bg }) => {
        btn.style.background = id === miniMode ? bg : '#0f172a';
        btn.style.borderColor = id === miniMode ? '#14b8a6' : '#334155';
      });
    }

    function mkModeBtn(m, lbl, col, tip) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.cmode = m;
      b.textContent = lbl; if (tip) b.title = tip;
      b.style.cssText = `padding:3px 2px;border-radius:3px;border:1px solid ${m === miniMode ? '#14b8a6' : '#334155'};background:${m === miniMode ? col : '#0f172a'};color:#f8fafc;font:700 10px/1.2 inherit;cursor:pointer`;
      b.onclick = () => {
        miniMode = m;
        syncModeBtnStyles();
        applyMainCanvasViewFilter();
        renderMiniPreview();
      };
      modeBtns.push({ btn: b, id: m, bg: col });
      return b;
    }

    function rebuildMiniButtons() {
      const sys = COLOR_SYSTEMS[miniSystem] || COLOR_SYSTEMS.cmyk;
      if (ALL_PLATES[miniMode] && !sys.channels.includes(miniMode)) miniMode = 'cmyk';
      modesRow.innerHTML = '';
      chanRow.innerHTML = '';
      modeBtns = [];
      [
        ['rgb', 'RGB', '#334155', 'Full RGB view'],
        ['cmyk', 'Proof', '#077568', `${sys.short} Composite Soft-Proof`],
        ['bw', 'B&W', '#475569', 'Black & White K-Only Proof'],
        ['quad', `${sys.channels.length}-Up`, '#0f766e', `All ${sys.channels.length} plates side-by-side`],
      ].forEach(([m, lbl, col, tip]) => modesRow.appendChild(mkModeBtn(m, lbl, col, tip)));

      const cols = sys.channels.length <= 4 ? 4 : sys.channels.length <= 6 ? 6 : sys.channels.length <= 8 ? 4 : 5;
      chanRow.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      sys.channels.forEach((k) => {
        const pl = ALL_PLATES[k];
        chanRow.appendChild(mkModeBtn(k, pl.short, CH_BG[k] || '#334155', `${pl.name} (${pl.angle})`));
      });
    }
    rebuildMiniButtons();

    sysSelect.onchange = () => {
      miniSystem = sysSelect.value;
      try { localStorage.setItem('presscraft-color-system', miniSystem); } catch {}
      rebuildMiniButtons();
      applyMainCanvasViewFilter();
      renderMiniPreview();
    };

    const stage = document.createElement('div');
    stage.style.cssText = 'background:#0b1120;border:1px solid #334155;border-radius:4px;padding:4px;display:grid;place-items:center;min-height:112px';
    const mc = document.createElement('canvas'); mc.id = 'pc-mini-cv';
    mc.style.cssText = 'max-width:100%;max-height:148px;display:block;border-radius:2px';
    stage.appendChild(mc);

    const stat = document.createElement('div');
    stat.id = 'pc-mini-stat';
    stat.style.cssText = 'font-size:10px;color:#94a3b8;text-align:center;font-variant-numeric:tabular-nums';
    stat.textContent = 'RGB Live Proof';

    const mainChk = document.createElement('label');
    mainChk.style.cssText = 'display:flex;align-items:center;gap:5px;cursor:pointer;font-size:10.5px;color:#cbd5e1';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = miniApplyMain;
    cb.onchange = () => { miniApplyMain = cb.checked; applyMainCanvasViewFilter(); };
    mainChk.append(cb, document.createTextNode('Apply view mode to main canvas'));

    body.append(sysSelect, modesRow, chanRow, stage, stat, mainChk);
    lDock.append(lBody);
    dock.append(body);
    if (window.PressCraftDock) {
      lBody.style.display = 'grid';
      lBody.style.maxHeight = '420px';
      body.style.display = 'grid';
      window.PressCraftDock.register({
        id: 'layers', label: 'Layer Explorer', tabLabel: 'LAYERS', el: lDock,
        defaultSide: 'left', defaultOpen: false, accent: '#6d28d9', hi: '#a78bfa',
        onOpen: () => renderLayerDock(),
        extraHeaderBtns: (acts) => {
          const bT = mkLB(PS_ICO.tree, 'Open Pictorial Content & Section Tree', () => window.PressCraftContentTree && window.PressCraftContentTree.open(), true);
          acts.appendChild(bT);
        },
      });
      window.PressCraftDock.register({
        id: 'colors', label: 'Color / CMYK', tabLabel: 'COLORS', el: dock,
        defaultSide: 'left', defaultOpen: false, accent: '#0284c7', hi: '#38bdf8',
        onOpen: () => renderMiniPreview(),
        extraHeaderBtns: (acts) => {
          const bF = mkHB('Full', 'Open full Prepress Separations & 4-Edge Calibration Proof', openSeparationsInspector);
          acts.appendChild(bF);
        },
      });
    } else {
      lDock.prepend(lHd);
      dock.prepend(hd);
      stack.append(lDock, dock);
      document.body.appendChild(stack);
      applyLayerOpen(layerDockOpen);
      applySize(miniSize);
    }
  }

  let miniTries = 0;
  const miniIv = setInterval(() => {
    buildMiniColorDock();
    const c = window.PC && window.PC.canvas;
    if (c && !c.__pcMiniHooked) {
      c.__pcMiniHooked = true;
      c.on('after:render', scheduleMiniRender);
      if (window.PC.on) window.PC.on('panel', scheduleMiniRender);
      scheduleMiniRender();
    }
    const startObsEl = document.getElementById('start');
    if (startObsEl && !startObsEl.__pcMiniObs) {
      startObsEl.__pcMiniObs = true;
      new MutationObserver(() => renderMiniPreview()).observe(startObsEl, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
    }
    if (document.getElementById('pc-color-dock') && window.PC && window.PC.doc) renderMiniPreview();
    if (++miniTries > 40) clearInterval(miniIv);
  }, 300);

  window.PressCraftPrepress = {
    COLOR_MODES,
    PLATES,
    processSheets,
    openSeparationsInspector,
    renderMiniPreview,
    refreshMini: renderMiniPreview,
    setMiniMode(m) {
      miniMode = m;
      const b = document.querySelector(`#pc-color-dock button[data-cmode="${m}"]`);
      if (b) b.click();
    },
  };
})();
