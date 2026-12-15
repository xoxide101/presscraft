/* PressCraft Complex Trimmed Photo Cutouts (100% Offline Procedural PNGs)
   Generates detailed multi-tone transparent cutouts with complex irregular silhouettes
   (Botanical Bouquet, Vintage Camera, Round Editorial Portrait, Jagged Alpine Peaks)
   for realistic Contour, Round, Oval, Square & Proportional text-wrap testing. */
(function () {
  'use strict';

  const SAMPLES = [
    { id: 'bouquet',  name: 'Floral Bouquet (Trimmed)',  shape: 'contour', desc: 'Asymmetric roses, petals & fern fronds on transparent alpha' },
    { id: 'camera',   name: 'Vintage Camera (Trimmed)',  shape: 'contour', desc: 'Stepped lens barrel, viewfinder & brushed metal body' },
    { id: 'portrait', name: 'Studio Portrait (Round)',   shape: 'round',   desc: 'Warm studio-lit circular portrait medallion' },
    { id: 'alpine',   name: 'Alpine Peaks (Cutout)',     shape: 'contour', desc: 'Jagged twin mountain peaks & pine silhouette' },
  ];

  const cache = new Map();

  function makeCutoutDataUrl(id) {
    if (cache.has(id)) return cache.get(id);
    const S = 360;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const x = c.getContext('2d');
    x.clearRect(0, 0, S, S);

    if (id === 'bouquet') {
      // Diagonal fern stems & leaves sticking out asymmetrically
      const leaf = (cx, cy, ang, len, wid, col1, col2) => {
        x.save(); x.translate(cx, cy); x.rotate(ang);
        const g = x.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, col1); g.addColorStop(1, col2);
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, 0);
        x.quadraticCurveTo(len * 0.45, -wid, len, 0);
        x.quadraticCurveTo(len * 0.45, wid, 0, 0);
        x.fill();
        x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 1.4;
        x.beginPath(); x.moveTo(4, 0); x.lineTo(len * 0.85, 0); x.stroke();
        x.restore();
      };
      // Stems
      x.strokeStyle = '#2d5a27'; x.lineWidth = 7; x.lineCap = 'round';
      [[175, 190, 140, 340], [185, 195, 185, 346], [195, 190, 222, 336]].forEach(([x0, y0, x1, y1]) => {
        x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(182, 265, x1, y1); x.stroke();
      });
      // Asymmetric foliage fronds
      leaf(150, 145, -2.5, 130, 28, '#1b4332', '#52b788');
      leaf(210, 140, -0.55, 138, 30, '#1b4332', '#40916c');
      leaf(145, 200, 2.75, 118, 24, '#2d6a4f', '#74c69d');
      leaf(225, 195, 0.35, 122, 26, '#2d6a4f', '#52b788');
      leaf(185, 120, -1.55, 112, 24, '#1b4332', '#74c69d');
      // Layered multi-tone blossoms
      const rose = (cx, cy, R, cOuter, cMid, cCore) => {
        for (let ring = 3; ring >= 1; ring--) {
          const cnt = ring * 5, rr = R * (ring / 3);
          for (let i = 0; i < cnt; i++) {
            const a = (i / cnt) * Math.PI * 2 + ring * 0.4;
            const px = cx + Math.cos(a) * rr * 0.42, py = cy + Math.sin(a) * rr * 0.42;
            const g = x.createRadialGradient(px - rr * 0.1, py - rr * 0.1, 2, px, py, rr * 0.62);
            g.addColorStop(0, ring === 1 ? cCore : cMid);
            g.addColorStop(1, cOuter);
            x.fillStyle = g;
            x.beginPath(); x.arc(px, py, rr * 0.52, 0, Math.PI * 2); x.fill();
          }
        }
      };
      rose(180, 138, 64, '#9b2226', '#e63946', '#ffb4a2');
      rose(122, 185, 50, '#ca6702', '#ee9b00', '#ffe8a3');
      rose(242, 178, 52, '#7209b7', '#b5179e', '#f7b2d9');
      rose(186, 212, 46, '#ae2012', '#f4a261', '#fff3b0');
      // Ribbon bow around stems
      x.fillStyle = '#0d7377';
      x.beginPath(); x.roundRect(156, 260, 56, 18, 6); x.fill();
      x.strokeStyle = '#99f6e4'; x.lineWidth = 2; x.stroke();
    } else if (id === 'camera') {
      // Asymmetric vintage rangefinder camera cutout
      // Top viewfinder hump + flash hotshoe + shutter dial
      const metal = x.createLinearGradient(0, 72, 0, 140);
      metal.addColorStop(0, '#f1f5f9'); metal.addColorStop(0.5, '#cbd5e1'); metal.addColorStop(1, '#94a3b8');
      x.fillStyle = metal;
      // Pentaprism / viewfinder turret (asymmetric left-of-center)
      x.beginPath();
      x.moveTo(118, 122); x.lineTo(138, 64); x.lineTo(228, 64); x.lineTo(246, 122); x.closePath();
      x.fill(); x.strokeStyle = '#334155'; x.lineWidth = 2.5; x.stroke();
      // Shutter button & rewind crank on right/left
      x.fillStyle = '#e2e8f0'; x.fillRect(262, 92, 26, 30); x.strokeRect(262, 92, 26, 30);
      x.fillStyle = '#ef4444'; x.beginPath(); x.arc(275, 88, 9, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#94a3b8'; x.fillRect(62, 102, 34, 22); x.strokeRect(62, 102, 34, 22);
      // Main camera chassis (top brushed chrome + leatherette body)
      x.fillStyle = metal;
      x.beginPath(); x.roundRect(34, 120, 292, 48, 12); x.fill(); x.stroke();
      const leath = x.createLinearGradient(34, 162, 326, 300);
      leath.addColorStop(0, '#1e293b'); leath.addColorStop(0.5, '#0f172a'); leath.addColorStop(1, '#1e293b');
      x.fillStyle = leath;
      x.beginPath(); x.roundRect(34, 158, 292, 146, 14); x.fill(); x.strokeStyle = '#475569'; x.stroke();
      // Viewfinder window
      x.fillStyle = '#0ea5e9'; x.fillRect(60, 131, 34, 20); x.strokeStyle = '#1e293b'; x.strokeRect(60, 131, 34, 20);
      // Multi-ring telephoto glass lens protruding slightly below center
      const lx = 186, ly = 228;
      [[86, '#334155'], [76, '#0f172a'], [64, '#475569'], [54, '#020617']].forEach(([r, col]) => {
        x.fillStyle = col; x.beginPath(); x.arc(lx, ly, r, 0, Math.PI * 2); x.fill();
      });
      const glass = x.createRadialGradient(lx - 16, ly - 16, 4, lx, ly, 48);
      glass.addColorStop(0, '#38bdf8'); glass.addColorStop(0.35, '#1d4ed8'); glass.addColorStop(0.75, '#0f172a'); glass.addColorStop(1, '#020617');
      x.fillStyle = glass; x.beginPath(); x.arc(lx, ly, 46, 0, Math.PI * 2); x.fill();
      // Specular lens glint
      x.fillStyle = 'rgba(255,255,255,0.68)';
      x.beginPath(); x.ellipse(lx - 17, ly - 15, 11, 6, -0.6, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(lx + 15, ly + 14, 4, 0, Math.PI * 2); x.fill();
    } else if (id === 'portrait') {
      // Round-trimmed warm studio editorial portrait medallion
      x.save();
      x.beginPath(); x.arc(180, 180, 166, 0, Math.PI * 2); x.clip();
      const bg = x.createRadialGradient(135, 110, 20, 180, 180, 190);
      bg.addColorStop(0, '#fde68a'); bg.addColorStop(0.55, '#d97706'); bg.addColorStop(1, '#1e293b');
      x.fillStyle = bg; x.fillRect(0, 0, S, S);
      // Shoulders & blazer
      const coat = x.createLinearGradient(80, 240, 280, 360);
      coat.addColorStop(0, '#0d7377'); coat.addColorStop(1, '#0f172a');
      x.fillStyle = coat;
      x.beginPath(); x.ellipse(180, 336, 128, 96, 0, Math.PI, 0); x.fill();
      // Collar shirt
      x.fillStyle = '#f8fafc';
      x.beginPath(); x.moveTo(150, 248); x.lineTo(180, 294); x.lineTo(210, 248); x.closePath(); x.fill();
      // Neck & Head with studio lighting gradient
      x.fillStyle = '#d49a6a'; x.fillRect(160, 214, 40, 44);
      const face = x.createRadialGradient(164, 146, 10, 180, 162, 68);
      face.addColorStop(0, '#f7cba2'); face.addColorStop(0.7, '#d99b6c'); face.addColorStop(1, '#9c6644');
      x.fillStyle = face;
      x.beginPath(); x.ellipse(180, 162, 56, 68, 0, 0, Math.PI * 2); x.fill();
      // Hair silhouette
      x.fillStyle = '#292524';
      x.beginPath();
      x.arc(180, 140, 60, Math.PI * 0.98, Math.PI * 2.02);
      x.quadraticCurveTo(222, 104, 180, 118);
      x.quadraticCurveTo(138, 106, 120, 146);
      x.fill();
      // Glasses + subtle smile
      x.strokeStyle = '#1e293b'; x.lineWidth = 3.5;
      x.strokeRect(142, 152, 30, 20); x.strokeRect(188, 152, 30, 20);
      x.beginPath(); x.moveTo(172, 162); x.lineTo(188, 162); x.stroke();
      x.beginPath(); x.arc(180, 192, 16, 0.2, Math.PI - 0.2); x.strokeStyle = '#7c2d12'; x.lineWidth = 2.6; x.stroke();
      x.restore();
      // Crisp outer medallion rim
      x.strokeStyle = '#ffffff'; x.lineWidth = 6;
      x.beginPath(); x.arc(180, 180, 163, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#0d7377'; x.lineWidth = 2.5;
      x.beginPath(); x.arc(180, 180, 166, 0, Math.PI * 2); x.stroke();
    } else {
      // Alpine Peaks & Pines jagged cutout (transparent sky!)
      // Left tall peak
      const m1 = x.createLinearGradient(40, 30, 220, 320);
      m1.addColorStop(0, '#f8fafc'); m1.addColorStop(0.32, '#cbd5e1'); m1.addColorStop(0.65, '#475569'); m1.addColorStop(1, '#1e293b');
      x.fillStyle = m1;
      x.beginPath(); x.moveTo(18, 320); x.lineTo(136, 36); x.lineTo(258, 320); x.closePath(); x.fill();
      // Snow shadow ridge
      x.fillStyle = 'rgba(15,23,42,0.28)';
      x.beginPath(); x.moveTo(136, 36); x.lineTo(154, 156); x.lineTo(258, 320); x.lineTo(136, 320); x.closePath(); x.fill();
      // Right secondary peak
      const m2 = x.createLinearGradient(170, 90, 340, 320);
      m2.addColorStop(0, '#f1f5f9'); m2.addColorStop(0.4, '#64748b'); m2.addColorStop(1, '#0f172a');
      x.fillStyle = m2;
      x.beginPath(); x.moveTo(148, 320); x.lineTo(252, 92); x.lineTo(346, 320); x.closePath(); x.fill();
      // Foreground jagged evergreen pine silhouettes
      const pine = (cx, baseY, h, col) => {
        x.fillStyle = col;
        x.beginPath();
        x.moveTo(cx, baseY - h);
        x.lineTo(cx + h * 0.24, baseY - h * 0.56);
        x.lineTo(cx + h * 0.14, baseY - h * 0.56);
        x.lineTo(cx + h * 0.34, baseY - h * 0.24);
        x.lineTo(cx + h * 0.18, baseY - h * 0.24);
        x.lineTo(cx + h * 0.42, baseY);
        x.lineTo(cx - h * 0.42, baseY);
        x.lineTo(cx - h * 0.18, baseY - h * 0.24);
        x.lineTo(cx - h * 0.34, baseY - h * 0.24);
        x.lineTo(cx - h * 0.14, baseY - h * 0.56);
        x.lineTo(cx - h * 0.24, baseY - h * 0.56);
        x.closePath(); x.fill();
      };
      pine(68, 336, 118, '#064e3b');
      pine(118, 342, 94, '#065f46');
      pine(286, 338, 128, '#064e3b');
      pine(236, 344, 88, '#047857');
      pine(182, 348, 72, '#065f46');
    }

    const url = c.toDataURL('image/png');
    cache.set(id, url);
    return url;
  }

  function insertSample(id, opts = {}) {
    const PC = window.PC;
    if (!PC || !PC.canvas || !PC.doc) return Promise.resolve(null);
    const meta = SAMPLES.find((s) => s.id === id) || SAMPLES[0];
    const url = makeCutoutDataUrl(meta.id);
    return new Promise((resolve) => {
      fabric.Image.fromURL(url, (img) => {
        if (!img) return resolve(null);
        const p = PC.doc.panels[PC.cur] || { w: 215.9, h: 279.4 };
        const targetMm = opts.sizeMm || 42;
        const sc = PC.px(targetMm) / Math.max(1, img.width);
        img.set({
          kind: 'image',
          origSrc: url,
          scaleX: sc, scaleY: sc,
          wrap: true,
          wrapMode: opts.wrapMode || 'both',
          wrapShape: opts.wrapShape || meta.shape || 'contour',
          wrapJustify: true,
          wrapProp: !!opts.wrapProp,
          wrapPropPct: opts.wrapPropPct ?? 4,
          wrapAlpha: opts.wrapAlpha ?? 24,
          wrapMargin: opts.wrapMargin || { t: 1.2, r: 1.4, b: 1.2, l: 1.4 },
        });
        const cx = opts.xMm != null ? PC.px(opts.xMm) : PC.px(p.w / 2);
        const cy = opts.yMm != null ? PC.px(opts.yMm) : PC.px(p.h * 0.42);
        img.setPositionByOrigin(new fabric.Point(cx, cy), 'center', 'center');
        PC.canvas.add(img);
        img.setCoords();
        if (opts.select !== false) PC.canvas.setActiveObject(img);
        if (PC.flow) PC.flow(PC.canvas, PC.cur);
        PC.canvas.requestRenderAll();
        if (PC.changed) PC.changed();
        if (PC.ui && PC.ui.showProps) PC.ui.showProps();
        resolve(img);
      }, { crossOrigin: 'anonymous' });
    });
  }

  // Inject quick "Trimmed Photo Cutouts (Wrap Test)" strip into PressCraft's Pictures tab
  function injectIntoPicturesTab() {
    const tabArt = document.getElementById('tab-art');
    if (!tabArt || document.getElementById('pc-cutout-strip')) return;
    const box = document.createElement('div');
    box.id = 'pc-cutout-strip';
    box.style.cssText = 'padding:6px 8px;border-bottom:1px solid var(--line);display:grid;gap:4px';
    box.innerHTML = '<div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)">Trimmed Photo Cutouts (Wrap Test)</div>';
    const row = document.createElement('div');
    row.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px';
    SAMPLES.forEach((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.title = `${s.name} — ${s.desc}`;
      b.style.cssText = 'border:1px solid var(--line);background:var(--bg);border-radius:5px;padding:3px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;color:var(--fg)';
      b.innerHTML = `<img src="${makeCutoutDataUrl(s.id)}" alt="" style="width:36px;height:36px;object-fit:contain;display:block"><span>${s.id}</span>`;
      b.onclick = () => insertSample(s.id);
      row.appendChild(b);
    });
    box.appendChild(row);
    const grid = document.getElementById('art-grid');
    if (grid && grid.parentNode === tabArt) tabArt.insertBefore(box, grid);
    else tabArt.prepend(box);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectIntoPicturesTab);
    else injectIntoPicturesTab();
  }

  window.PressCraftCutouts = { SAMPLES, makeCutoutDataUrl, insertSample };
})();
