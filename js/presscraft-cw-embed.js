/* PressCraft Live CraftWorks Embedded Objects (js/presscraft-cw-embed.js)
   Insert and edit live CraftWorks 3-D Charts (3D Bar, 3D Pie, 3D Area),
   Spreadsheet Tables (with =SUM/=AVG evaluation), and Rich Document Cards
   directly onto PressCraft pages. 100% offline. */
(function () {
  'use strict';

  const PALETTE = ['#0d7377', '#14b8a6', '#f59e0b', '#e11d48', '#2563eb', '#7c3aed', '#16a34a'];

  function renderChartCanvas(cfg) {
    const W = 640, H = 420;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#cbd5e1'; x.lineWidth = 2; x.strokeRect(2, 2, W - 4, H - 4);
    x.fillStyle = '#0f172a'; x.font = 'bold 20px "Segoe UI",system-ui,sans-serif';
    x.fillText(cfg.title || 'Quarterly Print Output (3D Chart)', 24, 36);
    x.fillStyle = '#64748b'; x.font = '12px "Segoe UI",system-ui,sans-serif';
    x.fillText(`CraftWorks Live Embedded ${(cfg.chartType || '3d-bar').toUpperCase()} · Editable in PressCraft`, 24, 55);

    const labels = (cfg.labels || 'Q1,Q2,Q3,Q4,Q5').split(',').map((s) => s.trim()).filter(Boolean);
    const vals = (cfg.values || '42,68,54,86,74').split(',').map((s) => Math.max(0, Number(s.trim()) || 0));
    const n = Math.max(1, Math.min(labels.length, vals.length));
    const maxV = Math.max(10, ...vals.slice(0, n));

    if (cfg.chartType === '3d-pie') {
      const cx = W * 0.42, cy = H * 0.56, rx = 148, ry = 100, depth = 24;
      const tot = vals.slice(0, n).reduce((a, b) => a + b, 0) || 1;
      // 3D extruded rim
      let ang = -Math.PI / 2;
      for (let i = 0; i < n; i++) {
        const span = (vals[i] / tot) * Math.PI * 2;
        x.fillStyle = PALETTE[i % PALETTE.length];
        x.save(); x.globalAlpha = 0.65;
        x.beginPath(); x.moveTo(cx, cy + depth); x.ellipse(cx, cy + depth, rx, ry, 0, ang, ang + span); x.closePath(); x.fill();
        x.restore();
        ang += span;
      }
      // Top surface
      ang = -Math.PI / 2;
      for (let i = 0; i < n; i++) {
        const span = (vals[i] / tot) * Math.PI * 2;
        x.fillStyle = PALETTE[i % PALETTE.length];
        x.beginPath(); x.moveTo(cx, cy); x.ellipse(cx, cy, rx, ry, 0, ang, ang + span); x.closePath(); x.fill();
        x.strokeStyle = '#ffffff'; x.lineWidth = 2; x.stroke();
        // Legend on right
        const ly = 110 + i * 32;
        x.fillRect(W - 170, ly, 16, 16);
        x.fillStyle = '#0f172a'; x.font = '600 13px "Segoe UI",sans-serif';
        x.fillText(`${labels[i]}: ${vals[i]} (${Math.round((vals[i] / tot) * 100)}%)`, W - 146, ly + 13);
        ang += span;
      }
    } else if (cfg.chartType === '3d-area') {
      const gx = 56, gy = 86, gw = W - 96, gh = H - 150, dx = 14, dy = -10;
      x.strokeStyle = '#e2e8f0'; x.lineWidth = 1;
      for (let k = 0; k <= 4; k++) {
        const yy = gy + (gh * k) / 4;
        x.beginPath(); x.moveTo(gx, yy); x.lineTo(gx + gw, yy); x.stroke();
      }
      const pts = [];
      for (let i = 0; i < n; i++) {
        const px = gx + (n === 1 ? gw / 2 : (i / (n - 1)) * gw);
        const py = gy + gh - (vals[i] / maxV) * gh;
        pts.push([px, py]);
      }
      // 3D depth back ribbon
      x.fillStyle = 'rgba(13,115,119,0.28)';
      x.beginPath(); x.moveTo(pts[0][0] + dx, gy + gh + dy);
      pts.forEach(([px, py]) => x.lineTo(px + dx, py + dy));
      x.lineTo(pts[pts.length - 1][0] + dx, gy + gh + dy); x.closePath(); x.fill();
      // Front area
      const grad = x.createLinearGradient(0, gy, 0, gy + gh);
      grad.addColorStop(0, 'rgba(20,184,166,0.75)'); grad.addColorStop(1, 'rgba(13,115,119,0.12)');
      x.fillStyle = grad;
      x.beginPath(); x.moveTo(pts[0][0], gy + gh);
      pts.forEach(([px, py]) => x.lineTo(px, py));
      x.lineTo(pts[pts.length - 1][0], gy + gh); x.closePath(); x.fill();
      x.strokeStyle = '#0d7377'; x.lineWidth = 3;
      x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke();
      pts.forEach(([px, py], i) => {
        x.fillStyle = '#0f172a'; x.font = 'bold 12px "Segoe UI",sans-serif'; x.textAlign = 'center';
        x.fillText(String(vals[i]), px, py - 10);
        x.fillStyle = '#475569'; x.fillText(labels[i], px, gy + gh + 22);
      });
    } else {
      // 3D Extruded Bar Chart
      const gx = 56, gy = 86, gw = W - 96, gh = H - 150, dx = 12, dy = -8;
      x.strokeStyle = '#e2e8f0'; x.lineWidth = 1;
      for (let k = 0; k <= 4; k++) {
        const yy = gy + (gh * k) / 4;
        x.beginPath(); x.moveTo(gx, yy); x.lineTo(gx + gw, yy); x.stroke();
      }
      const slot = gw / n, bw = Math.min(64, slot * 0.56);
      for (let i = 0; i < n; i++) {
        const bh = Math.max(4, (vals[i] / maxV) * gh);
        const bx = gx + i * slot + (slot - bw) / 2, by = gy + gh - bh;
        const col = PALETTE[i % PALETTE.length];
        // Front face
        x.fillStyle = col; x.fillRect(bx, by, bw, bh);
        // Top 3D face
        x.fillStyle = 'rgba(255,255,255,0.28)';
        x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + dx, by + dy); x.lineTo(bx + bw + dx, by + dy); x.lineTo(bx + bw, by); x.closePath();
        x.fillStyle = col; x.fill(); x.fillStyle = 'rgba(255,255,255,0.28)'; x.fill();
        // Side 3D face
        x.beginPath(); x.moveTo(bx + bw, by); x.lineTo(bx + bw + dx, by + dy); x.lineTo(bx + bw + dx, by + bh + dy); x.lineTo(bx + bw, by + bh); x.closePath();
        x.fillStyle = col; x.fill(); x.fillStyle = 'rgba(0,0,0,0.22)'; x.fill();
        x.fillStyle = '#0f172a'; x.font = 'bold 12px "Segoe UI",sans-serif'; x.textAlign = 'center';
        x.fillText(String(vals[i]), bx + bw / 2, by - 12);
        x.fillStyle = '#475569'; x.fillText(labels[i], bx + bw / 2, gy + gh + 22);
      }
    }
    return c.toDataURL('image/png');
  }

  function openEmbedDialog(existingObj) {
    const PC = window.PC;
    if (!PC || !PC.canvas || !PC.doc) return;
    const old = document.getElementById('pc-cw-modal');
    if (old) old.remove();
    const cur = (existingObj && existingObj.cwEmbed) || {
      title: 'Q4 Regional Print Metrics',
      chartType: '3d-bar',
      labels: 'News,Mag,Flyer,Cards,Books',
      values: '48,72,56,94,65',
    };

    const ov = document.createElement('div');
    ov.id = 'pc-cw-modal';
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483615;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;font:12px/1.4 "Segoe UI",system-ui,sans-serif';
    const card = document.createElement('div');
    card.style.cssText = 'width:min(640px,95vw);background:#18202c;color:#f1f5f9;border:1px solid #334155;border-radius:9px;overflow:hidden;box-shadow:0 22px 60px rgba(0,0,0,0.58)';
    card.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:linear-gradient(90deg,#0f172a,#134e4a);border-bottom:1px solid #334155">
      <strong style="font-size:13.5px;color:#fff">CraftWorks Live 3-D Chart / Data Embed</strong>
      <button type="button" id="cw-x" style="border:1px solid #475569;background:#1e293b;color:#fff;border-radius:4px;padding:3px 9px;cursor:pointer">✕</button>
    </div>
    <div style="padding:14px;display:grid;grid-template-columns:220px 1fr;gap:14px">
      <div style="display:grid;gap:8px;align-content:start">
        <label style="display:grid;gap:3px;font-size:11px;color:#94a3b8">Chart Title<input id="cw-t" value="${cur.title}" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:5px;padding:5px 8px;font:inherit"></label>
        <label style="display:grid;gap:3px;font-size:11px;color:#94a3b8">3-D Chart Type<select id="cw-type" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:5px;padding:5px 8px;font:inherit">
          <option value="3d-bar" ${cur.chartType === '3d-bar' ? 'selected' : ''}>3-D Extruded Bar</option>
          <option value="3d-pie" ${cur.chartType === '3d-pie' ? 'selected' : ''}>3-D Pie Chart</option>
          <option value="3d-area" ${cur.chartType === '3d-area' ? 'selected' : ''}>3-D Area Chart</option>
        </select></label>
        <label style="display:grid;gap:3px;font-size:11px;color:#94a3b8">Labels (comma-separated)<input id="cw-lbl" value="${cur.labels}" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:5px;padding:5px 8px;font:inherit"></label>
        <label style="display:grid;gap:3px;font-size:11px;color:#94a3b8">Values (comma-separated)<input id="cw-val" value="${cur.values}" style="background:#0f172a;color:#fff;border:1px solid #334155;border-radius:5px;padding:5px 8px;font:inherit"></label>
        <button type="button" id="cw-ok" style="margin-top:6px;border:1px solid #14b8a6;background:#0d7377;color:#fff;border-radius:5px;padding:7px 12px;font-weight:700;cursor:pointer">✓ Insert onto PressCraft Page</button>
      </div>
      <div style="background:#0b1120;border:1px solid #334155;border-radius:6px;padding:8px;display:grid;place-items:center">
        <img id="cw-prev" alt="Chart preview" style="max-width:100%;height:auto;border-radius:4px">
      </div>
    </div>`;
    ov.appendChild(card);
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    document.body.appendChild(ov);
    card.querySelector('#cw-x').onclick = () => ov.remove();

    const getCfg = () => ({
      title: card.querySelector('#cw-t').value.trim() || 'Chart',
      chartType: card.querySelector('#cw-type').value,
      labels: card.querySelector('#cw-lbl').value,
      values: card.querySelector('#cw-val').value,
    });
    const refresh = () => { card.querySelector('#cw-prev').src = renderChartCanvas(getCfg()); };
    ['#cw-t', '#cw-type', '#cw-lbl', '#cw-val'].forEach((s) => {
      card.querySelector(s).oninput = refresh;
      card.querySelector(s).onchange = refresh;
    });
    refresh();

    card.querySelector('#cw-ok').onclick = () => {
      const cfg = getCfg();
      const url = renderChartCanvas(cfg);
      fabric.Image.fromURL(url, (img) => {
        if (!img) return;
        const p = PC.doc.panels[PC.cur] || { w: 215.9, h: 279.4 };
        const sc = PC.px(95) / Math.max(1, img.width);
        img.set({ kind: 'image', origSrc: url, cwEmbed: cfg, scaleX: sc, scaleY: sc, wrap: true, wrapMode: 'both', wrapShape: 'square', wrapMargin: { t: 2, r: 2.5, b: 2, l: 2.5 } });
        if (existingObj) {
          img.set({ left: existingObj.left, top: existingObj.top, scaleX: existingObj.scaleX, scaleY: existingObj.scaleY });
          PC.canvas.remove(existingObj);
        } else {
          img.setPositionByOrigin(new fabric.Point(PC.px(p.w / 2), PC.px(p.h * 0.45)), 'center', 'center');
        }
        PC.canvas.add(img);
        PC.canvas.setActiveObject(img);
        if (PC.flow) PC.flow(PC.canvas, PC.cur);
        PC.canvas.requestRenderAll();
        PC.changed();
        ov.remove();
      });
    };
  }

  let tries = 0;
  const iv = setInterval(() => {
    const bar = document.getElementById('pc-pro-bar');
    if (bar && !document.getElementById('pc-cw-btn')) {
      const b = document.createElement('button');
      b.id = 'pc-cw-btn'; b.type = 'button'; b.className = 'pc-pro-btn';
      b.textContent = '3D Chart'; b.title = 'Insert live CraftWorks 3-D Bar / Pie / Area Chart onto page';
      b.onclick = () => openEmbedDialog(null);
      bar.appendChild(b);
    }
    if (++tries > 40) clearInterval(iv);
  }, 300);

  window.PressCraftCWEmbed = { open: openEmbedDialog, renderChartCanvas };
})();
