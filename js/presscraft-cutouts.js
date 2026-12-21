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
    { id: 'monstera', name: 'Potted Monstera (Cutout)',  shape: 'contour', desc: 'Fenestrated tropical leaves & terracotta pot silhouette' },
    { id: 'coffee',   name: 'Artisan Coffee & Croissant', shape: 'contour', desc: 'Steaming espresso cup, saucer & curved golden croissant' },
    { id: 'guitar',   name: 'Acoustic Guitar (Cutout)',  shape: 'contour', desc: 'Hourglass waist & slender neck — ideal both-sides contour wrap' },
    { id: 'seal',     name: 'Gold Ribbon Seal (Cutout)', shape: 'contour', desc: 'Embossed gold foil medallion with twin notched ribbon tails' },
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
    } else if (id === 'alpine') {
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
    } else if (id === 'monstera') {
      // Fenestrated tropical Monstera leaves + terracotta pot (irregular silhouette)
      const drawLeaf = (cx, cy, ang, sc, c1, c2) => {
        x.save(); x.translate(cx, cy); x.rotate(ang); x.scale(sc, sc);
        const g = x.createLinearGradient(-40, -60, 50, 60);
        g.addColorStop(0, c1); g.addColorStop(1, c2);
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, 62);
        x.bezierCurveTo(-56, 38, -68, -28, 0, -68);
        x.bezierCurveTo(68, -28, 56, 38, 0, 62);
        x.closePath();
        x.fill();
        // Cut transparent fenestration notches along edges
        x.globalCompositeOperation = 'destination-out';
        [[-46, -18, 22, 7, -0.3], [-42, 12, 20, 6.5, -0.1], [46, -16, 22, 7, 0.3], [42, 14, 20, 6.5, 0.1]].forEach(([nx, ny, rx, ry, rot]) => {
          x.beginPath(); x.ellipse(nx, ny, rx, ry, rot, 0, Math.PI * 2); x.fill();
        });
        x.globalCompositeOperation = 'source-over';
        x.strokeStyle = 'rgba(209,250,229,0.45)'; x.lineWidth = 2.4;
        x.beginPath(); x.moveTo(0, 60); x.lineTo(0, -56); x.stroke();
        x.restore();
      };
      // Stems
      x.strokeStyle = '#14532d'; x.lineWidth = 6.5; x.lineCap = 'round';
      [[180, 232, 118, 128], [180, 232, 184, 96], [180, 232, 248, 134]].forEach(([x0, y0, x1, y1]) => {
        x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(180, 175, x1, y1); x.stroke();
      });
      drawLeaf(112, 124, -0.58, 0.96, '#15803d', '#14532d');
      drawLeaf(248, 130, 0.56, 0.94, '#16a34a', '#166534');
      drawLeaf(182, 92, 0.04, 1.06, '#22c55e', '#15803d');
      // Terracotta pot
      const potG = x.createLinearGradient(118, 224, 242, 344);
      potG.addColorStop(0, '#ea580c'); potG.addColorStop(0.55, '#c2410c'); potG.addColorStop(1, '#7c2d12');
      x.fillStyle = potG;
      x.beginPath();
      x.moveTo(122, 228); x.lineTo(238, 228); x.lineTo(222, 342); x.lineTo(138, 342); x.closePath();
      x.fill();
      x.fillStyle = '#c2410c';
      x.beginPath(); x.roundRect(112, 214, 136, 22, 7); x.fill();
      x.strokeStyle = 'rgba(255,237,213,0.45)'; x.lineWidth = 2; x.stroke();
    } else if (id === 'coffee') {
      // Steaming artisan espresso cup + saucer + curved golden croissant
      // Steam wisps
      x.strokeStyle = 'rgba(148,163,184,0.65)'; x.lineWidth = 5; x.lineCap = 'round';
      [[118, 122, 108, 62], [146, 112, 152, 46], [174, 124, 166, 68]].forEach(([x0, y0, x1, y1]) => {
        x.beginPath(); x.moveTo(x0, y0); x.bezierCurveTo(x0 - 16, y0 - 20, x1 + 16, y1 + 20, x1, y1); x.stroke();
      });
      // Saucer
      const sau = x.createLinearGradient(36, 250, 260, 290);
      sau.addColorStop(0, '#f8fafc'); sau.addColorStop(1, '#cbd5e1');
      x.fillStyle = sau;
      x.beginPath(); x.ellipse(146, 268, 114, 30, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#94a3b8'; x.lineWidth = 2; x.stroke();
      // Cup handle
      x.strokeStyle = '#e2e8f0'; x.lineWidth = 14;
      x.beginPath(); x.arc(216, 206, 26, -Math.PI * 0.45, Math.PI * 0.48); x.stroke();
      x.strokeStyle = '#94a3b8'; x.lineWidth = 2;
      x.beginPath(); x.arc(216, 206, 33, -Math.PI * 0.45, Math.PI * 0.48); x.stroke();
      // Cup body
      const cup = x.createLinearGradient(76, 150, 214, 265);
      cup.addColorStop(0, '#ffffff'); cup.addColorStop(0.6, '#e2e8f0'); cup.addColorStop(1, '#94a3b8');
      x.fillStyle = cup;
      x.beginPath();
      x.moveTo(76, 156); x.lineTo(216, 156); x.bezierCurveTo(212, 238, 190, 266, 146, 266); x.bezierCurveTo(102, 266, 80, 238, 76, 156); x.closePath();
      x.fill(); x.strokeStyle = '#64748b'; x.lineWidth = 2; x.stroke();
      // Espresso crema top
      x.fillStyle = '#451a03';
      x.beginPath(); x.ellipse(146, 156, 68, 18, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#b45309';
      x.beginPath(); x.ellipse(146, 156, 56, 13, 0, 0, Math.PI * 2); x.fill();
      // Latte art heart
      x.fillStyle = '#fef3c7';
      x.beginPath(); x.arc(138, 154, 9, 0, Math.PI * 2); x.arc(154, 154, 9, 0, Math.PI * 2); x.lineTo(146, 165); x.closePath(); x.fill();
      // Curved golden croissant on right-bottom
      x.save(); x.translate(254, 286); x.rotate(-0.28);
      const crG = x.createLinearGradient(-70, -35, 70, 35);
      crG.addColorStop(0, '#f59e0b'); crG.addColorStop(0.5, '#d97706'); crG.addColorStop(1, '#92400e');
      x.fillStyle = crG;
      x.beginPath();
      x.moveTo(-76, 14); x.quadraticCurveTo(0, -52, 76, 14); x.quadraticCurveTo(46, 36, 24, 18); x.quadraticCurveTo(0, 28, -24, 18); x.quadraticCurveTo(-46, 36, -76, 14);
      x.closePath(); x.fill();
      x.strokeStyle = '#78350f'; x.lineWidth = 2.2; x.stroke();
      x.restore();
    } else if (id === 'guitar') {
      // Classic acoustic guitar — hourglass waist curves for dramatic both-sides contour wrapping
      // Headstock & neck
      x.fillStyle = '#451a03';
      x.beginPath(); x.roundRect(160, 14, 40, 48, 6); x.fill();
      x.fillStyle = '#d97706';
      [24, 38, 52].forEach((py) => {
        x.beginPath(); x.arc(155, py, 4.5, 0, Math.PI * 2); x.arc(205, py, 4.5, 0, Math.PI * 2); x.fill();
      });
      x.fillStyle = '#78350f';
      x.fillRect(169, 60, 22, 118);
      // Fret wires
      x.strokeStyle = '#fde68a'; x.lineWidth = 1.4;
      for (let fy = 72; fy <= 168; fy += 12) { x.beginPath(); x.moveTo(169, fy); x.lineTo(191, fy); x.stroke(); }
      // Acoustic hourglass body
      const wood = x.createRadialGradient(170, 248, 12, 180, 260, 112);
      wood.addColorStop(0, '#fbbf24'); wood.addColorStop(0.55, '#d97706'); wood.addColorStop(0.88, '#92400e'); wood.addColorStop(1, '#451a03');
      x.fillStyle = wood;
      x.beginPath();
      x.moveTo(180, 166);
      x.bezierCurveTo(234, 166, 248, 206, 224, 232); // upper right bout -> waist
      x.bezierCurveTo(268, 252, 272, 344, 180, 346); // lower right bout
      x.bezierCurveTo(88, 344, 92, 252, 136, 232);   // lower left bout -> waist
      x.bezierCurveTo(112, 206, 126, 166, 180, 166); // upper left bout
      x.closePath(); x.fill();
      x.strokeStyle = '#fef3c7'; x.lineWidth = 3; x.stroke();
      // Soundhole & rosette
      x.fillStyle = '#1c1917'; x.beginPath(); x.arc(180, 226, 26, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#fde68a'; x.lineWidth = 3; x.beginPath(); x.arc(180, 226, 31, 0, Math.PI * 2); x.stroke();
      // Bridge & 6 strings
      x.fillStyle = '#292524'; x.beginPath(); x.roundRect(150, 286, 60, 14, 4); x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 1;
      for (let s = 0; s < 6; s++) { const sx = 172 + s * 3.2; x.beginPath(); x.moveTo(sx, 36); x.lineTo(sx, 290); x.stroke(); }
    } else if (id === 'seal') {
      // Embossed gold foil medallion with twin notched ribbon tails
      const rib = x.createLinearGradient(110, 210, 250, 346);
      rib.addColorStop(0, '#0f766e'); rib.addColorStop(1, '#115e59');
      x.fillStyle = rib;
      // Left ribbon tail
      x.beginPath(); x.moveTo(154, 210); x.lineTo(102, 336); x.lineTo(136, 318); x.lineTo(162, 346); x.lineTo(186, 220); x.closePath(); x.fill();
      // Right ribbon tail
      x.beginPath(); x.moveTo(206, 210); x.lineTo(258, 336); x.lineTo(224, 318); x.lineTo(198, 346); x.lineTo(174, 220); x.closePath(); x.fill();
      // Scalloped gold starburst seal
      const g = x.createRadialGradient(156, 130, 12, 180, 152, 114);
      g.addColorStop(0, '#fef08a'); g.addColorStop(0.45, '#eab308'); g.addColorStop(0.85, '#b45309'); g.addColorStop(1, '#78350f');
      x.fillStyle = g;
      x.beginPath();
      const spikes = 36;
      for (let i = 0; i < spikes * 2; i++) {
        const a = (i / (spikes * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? 108 : 96;
        const px = 180 + Math.cos(a) * r, py = 152 + Math.sin(a) * r;
        if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.closePath(); x.fill();
      x.strokeStyle = '#fef9c3'; x.lineWidth = 3;
      x.beginPath(); x.arc(180, 152, 82, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = '#78350f'; x.lineWidth = 2;
      x.beginPath(); x.arc(180, 152, 74, 0, Math.PI * 2); x.stroke();
      // Center 5-point embossed star
      x.fillStyle = '#fef08a';
      x.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const r = i % 2 === 0 ? 44 : 18;
        const px = 180 + Math.cos(a) * r, py = 152 + Math.sin(a) * r;
        if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
      }
      x.closePath(); x.fill(); x.strokeStyle = '#92400e'; x.lineWidth = 2; x.stroke();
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

  /* --- Full-Page Artistic Layered Backgrounds (100% Offline Procedural PNGs) --- */
  const bgCache = new Map();
  function makeLayeredBgDataUrl(style = 'editorial_teal', W = 850, H = 1100) {
    const key = `${style}_${W}x${H}`;
    if (bgCache.has(key)) return bgCache.get(key);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');

    if (style === 'midnight_gold') {
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#091521'); g.addColorStop(0.55, '#0f2933'); g.addColorStop(1, '#111827');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // Soft atmospheric gold spotlight glow
      const glow = x.createRadialGradient(W * 0.5, H * 0.34, 20, W * 0.5, H * 0.34, W * 0.62);
      glow.addColorStop(0, 'rgba(245,158,11,0.28)'); glow.addColorStop(0.55, 'rgba(13,115,119,0.16)'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = glow; x.fillRect(0, 0, W, H);
      // Subtle diagonal architectural lines
      x.strokeStyle = 'rgba(245,158,11,0.12)'; x.lineWidth = 2;
      for (let i = -H; i < W + H; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H * 0.45, H); x.stroke(); }
      // Top & bottom gold trim rules
      x.strokeStyle = 'rgba(251,191,36,0.55)'; x.lineWidth = 3;
      x.strokeRect(26, 26, W - 52, H - 52);
    } else if (style === 'watercolor_botanical') {
      const g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#fdfbf7'); g.addColorStop(1, '#f3f7f4');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // Soft organic sage & blush watercolor washes in corners
      [
        [W * 0.12, H * 0.1, W * 0.45, 'rgba(16,185,129,0.14)'],
        [W * 0.88, H * 0.14, W * 0.4, 'rgba(251,191,36,0.13)'],
        [W * 0.85, H * 0.88, W * 0.48, 'rgba(13,115,119,0.15)'],
        [W * 0.14, H * 0.86, W * 0.38, 'rgba(244,114,182,0.10)'],
      ].forEach(([cx, cy, r, col]) => {
        const rg = x.createRadialGradient(cx, cy, 10, cx, cy, r);
        rg.addColorStop(0, col); rg.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = rg; x.fillRect(0, 0, W, H);
      });
      // Delicate double gold frame
      x.strokeStyle = 'rgba(180,83,9,0.38)'; x.lineWidth = 2.5;
      x.strokeRect(30, 30, W - 60, H - 60);
      x.strokeStyle = 'rgba(13,115,119,0.28)'; x.lineWidth = 1.2;
      x.strokeRect(42, 42, W - 84, H - 84);
    } else if (style === 'warm_linen') {
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#fefaf3'); g.addColorStop(1, '#f5ebe0');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // Fine subtle linen weave texture
      x.strokeStyle = 'rgba(120,53,15,0.045)'; x.lineWidth = 1;
      for (let y = 0; y < H; y += 8) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
      for (let i = 0; i < W; i += 10) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
      // Warm espresso top header band
      x.fillStyle = '#3f2314'; x.fillRect(0, 0, W, H * 0.13);
      x.fillStyle = '#d97706'; x.fillRect(0, H * 0.13, W, 6);
    } else if (style === 'guilloche_cream') {
      const g = x.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f3ede0');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // Subtle center watermark rosette
      x.save(); x.translate(W * 0.5, H * 0.5);
      x.strokeStyle = 'rgba(180,83,9,0.08)'; x.lineWidth = 1.6;
      for (let i = 0; i < 24; i++) {
        x.rotate(Math.PI / 12);
        x.beginPath(); x.ellipse(0, 0, W * 0.28, W * 0.08, 0, 0, Math.PI * 2); x.stroke();
      }
      x.restore();
      x.strokeStyle = '#0d7377'; x.lineWidth = 6; x.strokeRect(24, 24, W - 48, H - 48);
      x.strokeStyle = '#d97706'; x.lineWidth = 2; x.strokeRect(36, 36, W - 72, H - 72);
    } else {
      // editorial_teal: clean diagonal studio split
      x.fillStyle = '#f8fafc'; x.fillRect(0, 0, W, H);
      const g = x.createLinearGradient(0, 0, W, H * 0.42);
      g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#0d7377');
      x.fillStyle = g;
      x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W, H * 0.34); x.lineTo(0, H * 0.44); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(94,234,212,0.45)'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(0, H * 0.445); x.lineTo(W, H * 0.345); x.stroke();
    }

    const url = c.toDataURL('image/png');
    bgCache.set(key, url);
    return url;
  }

  function placeLayeredBackground(style = 'editorial_teal') {
    const PC = window.PC;
    if (!PC || !PC.canvas || !PC.doc) return Promise.resolve(null);
    const p = PC.doc.panels[PC.cur] || { w: 215.9, h: 279.4 };
    const ratio = p.w / Math.max(1, p.h);
    const H = 1000, W = Math.round(H * ratio);
    const url = makeLayeredBgDataUrl(style, W, H);
    return new Promise((resolve) => {
      fabric.Image.fromURL(url, (img) => {
        if (!img) return resolve(null);
        const pw = PC.px(p.w), ph = PC.px(p.h);
        img.set({
          left: pw / 2, top: ph / 2, originX: 'center', originY: 'center',
          scaleX: pw / img.width, scaleY: ph / img.height,
          kind: 'bg', name: `Background Layer (${style})`,
          wrap: false, selectable: true,
        });
        PC.canvas.add(img);
        PC.canvas.sendToBack(img);
        PC.canvas.requestRenderAll();
        resolve(img);
      }, { crossOrigin: 'anonymous' });
    });
  }

  window.PressCraftCutouts = { SAMPLES, makeCutoutDataUrl, insertSample, makeLayeredBgDataUrl, placeLayeredBackground };
})();
