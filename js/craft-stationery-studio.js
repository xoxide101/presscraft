/* Craft Stationery, Templates, Expanded Borders & 3D Fold Visualizer (js/craft-stationery-studio.js)
 * Shared zero-dependency plugin for DesignCraft (drop mode), PressCraft (Fabric canvas), and standalone use.
 *
 * Includes:
 *  - 8 Print/Card Studios: Postcard, Newsletter, Business Card, Tri-Fold Brochure, Invitation,
 *    Announcement, Folded Greeting Card, and Coordinated Stationery Suite (Letterhead + Envelope + Card + Postcard)
 *  - Expanded Border & Ornament Engine: 12 vector styles (incl. Spirograph/Guilloche, Art Deco, Botanical,
 *    Air-Mail, Scallop Lace, Stamp Perf) + Panel-Aware borders + Photo Frame / Banner / Divider generators
 *  - 8 Content & Theme Packs (live-editable wording, palettes, fonts, print guides)
 *  - Interactive 3D Fold / Flip & Desk Suite Visualizer
 *  - 1-click Drop to DesignCraft (SVG / 300 DPI PNG), Insert to PressCraft canvas, or Download
 */
(function (root) {
  'use strict';
  if (root && root.CraftStationeryStudio) return;

  const FORMATS = [
    { id: 'postcard', name: 'Postcard', icon: '✉️', w: 600, h: 400, dims: '6 × 4 in', panels: 2, fold: 'flip', desc: 'Front artwork + back message, address lines & stamp box' },
    { id: 'invitation', name: 'Invitation', icon: '💌', w: 500, h: 700, dims: '5 × 7 in', panels: 2, fold: 'card', desc: 'Event invite with ornament divider, venue & RSVP block' },
    { id: 'announcement', name: 'Announcement', icon: '📣', w: 500, h: 700, dims: '5 × 7 in', panels: 1, fold: 'flat', desc: 'Milestone, launch or grand opening announcement card' },
    { id: 'bcard', name: 'Business Card', icon: '💼', w: 525, h: 300, dims: '3.5 × 2 in', panels: 2, fold: 'flip', desc: 'Double-sided business card with contact & QR zone' },
    { id: 'brochure', name: 'Tri-Fold Brochure', icon: '📖', w: 825, h: 638, dims: '11 × 8.5 in', panels: 3, fold: 'trifold', desc: '3-panel tri-fold brochure with per-panel borders' },
    { id: 'newsletter', name: 'Newsletter', icon: '📰', w: 638, h: 825, dims: '8.5 × 11 in', panels: 1, fold: 'flat', desc: 'Masthead, 2-column stories, pull quote & footer' },
    { id: 'card', name: 'Folded Card', icon: '🎂', w: 500, h: 700, dims: '5 × 7 in (folded)', panels: 2, fold: 'card', desc: 'Greeting card cover + inside verse & signature' },
    { id: 'stationery', name: 'Stationery Suite', icon: '🖋️', w: 638, h: 825, dims: 'Letter + #10 + Card', panels: 4, fold: 'desk', desc: 'Matching Letterhead, #10 Envelope, Business Card & Postcard' },
  ];

  const BORDERS = [
    { id: 'double', name: 'Classic Double Rule' },
    { id: 'artdeco', name: 'Art Deco Corners' },
    { id: 'spirograph', name: 'Spirograph Guilloché' },
    { id: 'botanical', name: 'Botanical Flourish' },
    { id: 'scallop', name: 'Scalloped Lace' },
    { id: 'diamond', name: 'Diamond Chain' },
    { id: 'stars', name: 'Starburst Celebration' },
    { id: 'airmail', name: 'Postcard Air-Mail' },
    { id: 'stamp', name: 'Postage Perforation' },
    { id: 'modern', name: 'Modern Accent Frame' },
    { id: 'ribbon', name: 'Corner Ribbons' },
    { id: 'none', name: 'Clean / Borderless' },
  ];

  const PACKS = [
    {
      id: 'wedding', name: 'Wedding & Formal', border: 'botanical',
      bg: '#fbf8f2', accent: '#9c7a3c', accent2: '#4d6b57', ink: '#26211c', font: 'Georgia, "Times New Roman", serif',
      kicker: 'TOGETHER WITH THEIR FAMILIES', title: 'Clara & Julian', subtitle: 'Request the pleasure of your company',
      body: 'Join us for an afternoon ceremony followed by dinner, music, and celebration under the garden lights.',
      meta: 'Saturday, June 20 · 4:00 PM · Willow Creek Conservatory', footer: 'RSVP by May 15 · willowcreek.example',
    },
    {
      id: 'birthday', name: 'Birthday & Party', border: 'stars',
      bg: '#fffaf0', accent: '#e11d48', accent2: '#f59e0b', ink: '#1e1b4b', font: '"Segoe UI", system-ui, sans-serif',
      kicker: 'YOU ARE INVITED TO CELEBRATE', title: 'Happy Birthday!', subtitle: 'Cake, music & good company',
      body: 'Come raise a glass and celebrate another wonderful year. Bring your favorite stories and an appetite!',
      meta: 'Friday, October 9 · 6:30 PM · 412 Maple Avenue', footer: 'Text RSVP to (555) 014-8820',
    },
    {
      id: 'spiro', name: 'Spirograph Geometric', border: 'spirograph',
      bg: '#0f172a', accent: '#38bdf8', accent2: '#fbbf24', ink: '#f8fafc', font: '"Segoe UI", system-ui, sans-serif',
      kicker: 'GEOMETRIC ART & PRINT STUDIO', title: 'Harmonic Forms', subtitle: 'Precision curves & mathematical ornament',
      body: 'Generated with pure parametric hypotrochoid geometry — crisp at any print size from business card to poster.',
      meta: 'Craft Suite · Vector Print Edition · 300 DPI', footer: 'xoxide101.github.io/craftworks',
    },
    {
      id: 'business', name: 'Modern Studio & Brand', border: 'modern',
      bg: '#ffffff', accent: '#1d4ed8', accent2: '#0ea5e9', ink: '#0f172a', font: '"Segoe UI", system-ui, sans-serif',
      kicker: 'CREATIVE STUDIO & CONSULTING', title: 'Northstar Design', subtitle: 'Alex Rivera · Principal Designer',
      body: 'Print systems, brand identity, digital publishing, and custom stationery crafted for independent teams.',
      meta: 'alex@northstar.studio · (555) 019-4400 · Portland, OR', footer: 'www.northstar.studio',
    },
    {
      id: 'newsletter', name: 'Community Newsletter', border: 'double',
      bg: '#fcfbf7', accent: '#7c2d12', accent2: '#b45309', ink: '#1c1917', font: 'Georgia, "Times New Roman", serif',
      kicker: 'VOLUME 12 · ISSUE 4 · WINTER EDITION', title: 'The Craft Chronicle', subtitle: 'Notes, recipes, projects & neighborhood news',
      body: 'Welcome to our seasonal dispatch. Inside this issue: workshop schedules, new community templates, winter favorites from the kitchen, and upcoming open-studio dates for makers of all ages.',
      meta: 'Published Monthly · Local Maker Guild', footer: 'Submit stories to editor@craftchronicle.local',
    },
    {
      id: 'announcement', name: 'Milestone Announcement', border: 'scallop',
      bg: '#fdf4f5', accent: '#be185d', accent2: '#d97706', ink: '#292524', font: 'Georgia, serif',
      kicker: 'BIG NEWS TO SHARE', title: 'We Have Moved!', subtitle: 'A brand new studio & home address',
      body: 'Our boxes are unpacked and the kettle is on. Please update your address book and stop by next time you are in town!',
      meta: '742 Evergreen Terrace, Suite 2B · Springfield', footer: 'With love from all of us',
    },
    {
      id: 'artdeco', name: 'Art Deco Gala / Event', border: 'artdeco',
      bg: '#14171f', accent: '#d4af37', accent2: '#94a3b8', ink: '#f8fafc', font: 'Georgia, serif',
      kicker: 'AN EVENING OF MUSIC & DESIGN', title: 'Autumn Gala', subtitle: 'Black tie optional · Cocktails at seven',
      body: 'Step into an evening of live jazz, gallery previews, and seasonal tasting plates in the Grand Rotunda.',
      meta: 'Saturday, November 14 · 7:00 PM · Civic Hall', footer: 'Admit Two · Present Card at Door',
    },
    {
      id: 'postcard', name: 'Vintage Air-Mail Postcard', border: 'airmail',
      bg: '#faf6eb', accent: '#dc2626', accent2: '#1d4ed8', ink: '#1e293b', font: '"Segoe UI", system-ui, sans-serif',
      kicker: 'PAR AVION · GREETINGS FROM', title: 'Wish You Were Here', subtitle: 'Postcard from the Pacific Northwest',
      body: 'Having an unforgettable week exploring coastal trails, local bookstores, and cozy coffee shops. Sending warm wishes your way!',
      meta: 'Postmarked · Scenic Route 101', footer: 'PLACE STAMP HERE',
    },
  ];

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* --- Parametric Spirograph / Hypotrochoid SVG Path Generator --- */
  function spiroPath(cx, cy, R, r, d, steps) {
    const n = steps || 180;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2 * (r / gcd(Math.round(R), Math.round(r)));
      const x = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const y = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ') + ' Z';
  }
  function gcd(a, b) { a = Math.abs(a) || 1; b = Math.abs(b) || 1; while (b) { const t = b; b = a % b; a = t; } return a; }

  /* --- Expanded Vector Border & Ornament Engine (works on full page OR per-panel rect!) --- */
  function renderBorderRect(x, y, w, h, styleId, accent, accent2, inset) {
    const pad = inset != null ? inset : 16;
    const bx = x + pad, by = y + pad, bw = Math.max(20, w - pad * 2), bh = Math.max(20, h - pad * 2);
    if (styleId === 'none') return '';

    if (styleId === 'double') {
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${accent}" stroke-width="2.5"/>
        <rect x="${bx + 6}" y="${by + 6}" width="${bw - 12}" height="${bh - 12}" fill="none" stroke="${accent2}" stroke-width="1"/>`;
    }

    if (styleId === 'modern') {
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".35"/>
        <rect x="${bx}" y="${by}" width="${bw}" height="7" fill="${accent}"/>
        <rect x="${bx}" y="${by + bh - 5}" width="${bw * 0.45}" height="5" fill="${accent2}"/>`;
    }

    if (styleId === 'artdeco') {
      const c = Math.min(34, bw * 0.14, bh * 0.14);
      const corner = (ox, oy, sx, sy) => `<g transform="translate(${ox},${oy}) scale(${sx},${sy})">
        <path d="M0,${c} L0,0 L${c},0 M6,${c} L6,6 L${c},6 M12,${c * 0.7} L12,12 L${c * 0.7},12" fill="none" stroke="${accent}" stroke-width="2"/>
        <polygon points="0,0 10,0 0,10" fill="${accent2}" opacity=".85"/>
      </g>`;
      return `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".7"/>`
        + corner(bx, by, 1, 1) + corner(bx + bw, by, -1, 1) + corner(bx, by + bh, 1, -1) + corner(bx + bw, by + bh, -1, -1);
    }

    if (styleId === 'spirograph') {
      const cr = Math.min(26, bw * 0.1, bh * 0.1);
      const corners = [[bx + cr, by + cr], [bx + bw - cr, by + cr], [bx + cr, by + bh - cr], [bx + bw - cr, by + bh - cr]];
      const rosettes = corners.map(([cx, cy]) =>
        `<path d="${spiroPath(cx, cy, cr, cr * 0.35, cr * 0.42, 120)}" fill="none" stroke="${accent}" stroke-width="1.1" opacity=".9"/>
         <circle cx="${cx}" cy="${cy}" r="${(cr * 0.2).toFixed(1)}" fill="${accent2}"/>`
      ).join('');
      // Guilloche wave along top & bottom edges
      const wave = (yPos) => {
        const pts = [];
        for (let px = bx + cr * 2; px <= bx + bw - cr * 2; px += 4) {
          const wy = yPos + Math.sin((px - bx) * 0.18) * 4;
          pts.push(`${pts.length === 0 ? 'M' : 'L'}${px.toFixed(1)},${wy.toFixed(1)}`);
        }
        return pts.length ? `<path d="${pts.join(' ')}" fill="none" stroke="${accent2}" stroke-width="1.2" opacity=".8"/>` : '';
      };
      return `<rect x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${bh - 6}" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="4 3" opacity=".6"/>`
        + rosettes + wave(by + 8) + wave(by + bh - 8);
    }

    if (styleId === 'botanical') {
      const leaf = (ox, oy, sx, sy) => `<g transform="translate(${ox},${oy}) scale(${sx},${sy})" fill="none" stroke="${accent}" stroke-width="1.6">
        <path d="M2,36 C2,14 14,2 36,2"/>
        <path d="M8,22 C14,14 22,12 28,16 C22,22 14,24 8,22 Z" fill="${accent2}" opacity=".35"/>
        <path d="M18,12 C24,6 32,6 38,10 C32,14 24,14 18,12 Z" fill="${accent}" opacity=".35"/>
        <circle cx="6" cy="6" r="3" fill="${accent}"/>
      </g>`;
      return `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" rx="8" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".6"/>`
        + leaf(bx, by, 1, 1) + leaf(bx + bw, by, -1, 1) + leaf(bx, by + bh, 1, -1) + leaf(bx + bw, by + bh, -1, -1);
    }

    if (styleId === 'scallop') {
      const step = 18;
      let d = '';
      for (let px = bx; px < bx + bw - step / 2; px += step) {
        d += `M${px},${by} A${step / 2},${step / 2} 0 0,1 ${Math.min(bx + bw, px + step)},${by} `;
        d += `M${px},${by + bh} A${step / 2},${step / 2} 0 0,0 ${Math.min(bx + bw, px + step)},${by + bh} `;
      }
      for (let py = by; py < by + bh - step / 2; py += step) {
        d += `M${bx},${py} A${step / 2},${step / 2} 0 0,0 ${bx},${Math.min(by + bh, py + step)} `;
        d += `M${bx + bw},${py} A${step / 2},${step / 2} 0 0,1 ${bx + bw},${Math.min(by + bh, py + step)} `;
      }
      return `<path d="${d}" fill="none" stroke="${accent}" stroke-width="1.6"/>
        <rect x="${bx + 6}" y="${by + 6}" width="${bw - 12}" height="${bh - 12}" fill="none" stroke="${accent2}" stroke-width="1" stroke-dasharray="3 4"/>`;
    }

    if (styleId === 'diamond') {
      const items = [];
      const step = 20;
      const dia = (cx, cy, col) => `<polygon points="${cx},${cy - 5} ${cx + 5},${cy} ${cx},${cy + 5} ${cx - 5},${cy}" fill="${col}"/>`;
      for (let px = bx + 10; px <= bx + bw - 10; px += step) {
        items.push(dia(px, by, ((px / step) | 0) % 2 ? accent : accent2));
        items.push(dia(px, by + bh, ((px / step) | 0) % 2 ? accent2 : accent));
      }
      for (let py = by + 10; py <= by + bh - 10; py += step) {
        items.push(dia(bx, py, ((py / step) | 0) % 2 ? accent : accent2));
        items.push(dia(bx + bw, py, ((py / step) | 0) % 2 ? accent2 : accent));
      }
      return items.join('');
    }

    if (styleId === 'stars') {
      const items = [];
      const step = 26;
      const star = (cx, cy, r, col) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? r : r * 0.45;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
        }
        return `<polygon points="${pts.join(' ')}" fill="${col}"/>`;
      };
      for (let px = bx + 8; px <= bx + bw - 8; px += step) {
        items.push(star(px, by, 6, accent), star(px, by + bh, 6, accent2));
      }
      for (let py = by + 26; py <= by + bh - 26; py += step) {
        items.push(star(bx, py, 6, accent2), star(bx + bw, py, 6, accent));
      }
      return `<rect x="${bx + 9}" y="${by + 9}" width="${bw - 18}" height="${bh - 18}" fill="none" stroke="${accent}" stroke-width="1" opacity=".35"/>` + items.join('');
    }

    if (styleId === 'airmail') {
      const stripes = [];
      const step = 22;
      for (let px = bx; px < bx + bw - 8; px += step) {
        const col = ((px / step) | 0) % 2 === 0 ? accent : accent2;
        stripes.push(`<polygon points="${px},${by} ${px + 12},${by} ${px + 7},${by + 9} ${px - 5},${by + 9}" fill="${col}"/>`);
        stripes.push(`<polygon points="${px},${by + bh - 9} ${px + 12},${by + bh - 9} ${px + 7},${by + bh} ${px - 5},${by + bh}" fill="${col}"/>`);
      }
      return `<g clip-path="inset(0)">${stripes.join('')}</g>
        <rect x="${bx}" y="${by + 13}" width="${bw}" height="${bh - 26}" fill="none" stroke="${accent2}" stroke-width="1" opacity=".35"/>`;
    }

    if (styleId === 'stamp') {
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>
        <rect x="${bx + 8}" y="${by + 8}" width="${bw - 16}" height="${bh - 16}" fill="none" stroke="${accent2}" stroke-width="1.2"/>`;
    }

    if (styleId === 'ribbon') {
      const s = 30;
      return `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="${accent}" stroke-width="1.5"/>
        <polygon points="${bx},${by} ${bx + s},${by} ${bx},${by + s}" fill="${accent}"/>
        <polygon points="${bx + bw},${by} ${bx + bw - s},${by} ${bx + bw},${by + s}" fill="${accent2}"/>
        <polygon points="${bx},${by + bh} ${bx + s},${by + bh} ${bx},${by + bh - s}" fill="${accent2}"/>
        <polygon points="${bx + bw},${by + bh} ${bx + bw - s},${by + bh} ${bx + bw},${by + bh - s}" fill="${accent}"/>`;
    }
    return '';
  }

  /* --- Ornament Divider SVG --- */
  function dividerSvg(cx, y, width, accent, accent2, styleId) {
    const hw = width / 2;
    if (styleId === 'spirograph') {
      return `<line x1="${cx - hw}" y1="${y}" x2="${cx - 18}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".6"/>
        <path d="${spiroPath(cx, y, 12, 4.2, 5.5, 90)}" fill="none" stroke="${accent2}" stroke-width="1.1"/>
        <line x1="${cx + 18}" y1="${y}" x2="${cx + hw}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".6"/>`;
    }
    return `<line x1="${cx - hw}" y1="${y}" x2="${cx - 12}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".65"/>
      <polygon points="${cx},${y - 5} ${cx + 7},${y} ${cx},${y + 5} ${cx - 7},${y}" fill="${accent2}"/>
      <line x1="${cx + 12}" y1="${y}" x2="${cx + hw}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".65"/>`;
  }

  /* --- Print Bleed / Trim / Fold Guides --- */
  function guidesSvg(w, h, fold) {
    const m = 10;
    let g = `<g stroke="#0ea5e9" stroke-width="0.8" stroke-dasharray="4 3" opacity=".65" fill="none">
      <rect x="${m}" y="${m}" width="${w - m * 2}" height="${h - m * 2}"/>`;
    if (fold === 'trifold') {
      const p = w / 3;
      g += `<line x1="${p.toFixed(1)}" y1="0" x2="${p.toFixed(1)}" y2="${h}" stroke="#ef4444"/>
            <line x1="${(p * 2).toFixed(1)}" y1="0" x2="${(p * 2).toFixed(1)}" y2="${h}" stroke="#ef4444"/>`;
    }
    g += '</g>';
    return g;
  }

  function wrapLines(text, maxChars) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const wd of words) {
      if ((cur + ' ' + wd).trim().length > maxChars && cur) { lines.push(cur); cur = wd; }
      else cur = (cur ? cur + ' ' : '') + wd;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* --- Main Template SVG Renderer (supports front/back, panels, element-only mode, print guides) --- */
  function renderTemplateSvg(cfg, side) {
    const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
    const w = fmt.w, h = fmt.h;
    const { bg, accent, accent2, ink, font, border, panelBorders, showGuides, elementMode } = cfg;
    const isBack = side === 'back';

    // Element-only mode: Border Frame, Title Banner, Photo Frame, or Ornament Divider
    if (elementMode === 'border-only') {
      const bSvg = panelBorders && fmt.id === 'brochure'
        ? [0, 1, 2].map((i) => renderBorderRect(i * (w / 3), 0, w / 3, h, border, accent, accent2, 12)).join('')
        : renderBorderRect(0, 0, w, h, border, accent, accent2, 16);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bSvg}${showGuides ? guidesSvg(w, h, fmt.fold) : ''}</svg>`;
    }
    if (elementMode === 'banner-only') {
      const bh = 130;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${bh}" width="${w}" height="${bh}">
        <rect x="6" y="6" width="${w - 12}" height="${bh - 12}" rx="8" fill="${bg}"/>
        ${renderBorderRect(0, 0, w, bh, border, accent, accent2, 10)}
        <text x="${w / 2}" y="42" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="11" letter-spacing="3" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="${w / 2}" y="82" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="32" font-weight="700">${esc(cfg.title)}</text>
        <text x="${w / 2}" y="106" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="13" font-style="italic">${esc(cfg.subtitle)}</text>
      </svg>`;
    }
    if (elementMode === 'divider-only') {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 44" width="${w}" height="44">${dividerSvg(w / 2, 22, w - 60, accent, accent2, border)}</svg>`;
    }

    let inner = `<rect width="${w}" height="${h}" fill="${bg}"/>`;

    // Border layer (panel-aware for tri-fold brochure!)
    if (fmt.id === 'brochure' && panelBorders) {
      const pw = w / 3;
      inner += [0, 1, 2].map((i) => renderBorderRect(i * pw, 0, pw, h, border, accent, accent2, 12)).join('');
    } else {
      inner += renderBorderRect(0, 0, w, h, border, accent, accent2, fmt.id === 'bcard' ? 12 : 18);
    }

    // Format-specific layout content
    if (fmt.id === 'postcard') {
      if (!isBack) {
        inner += `<text x="${w / 2}" y="${h * 0.27}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" letter-spacing="3.5" font-weight="700">${esc(cfg.kicker)}</text>
          <text x="${w / 2}" y="${h * 0.48}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="44" font-weight="700">${esc(cfg.title)}</text>
          ${dividerSvg(w / 2, h * 0.56, 200, accent, accent2, border)}
          <text x="${w / 2}" y="${h * 0.67}" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="18" font-style="italic">${esc(cfg.subtitle)}</text>
          <text x="${w / 2}" y="${h * 0.82}" text-anchor="middle" fill="${ink}" opacity=".72" font-family="${esc(font)}" font-size="12">${esc(cfg.meta)}</text>`;
      } else {
        const bodyLines = wrapLines(cfg.body, 32).slice(0, 6);
        inner += `<line x1="${w * 0.52}" y1="36" x2="${w * 0.52}" y2="${h - 36}" stroke="${accent}" stroke-width="1.2" opacity=".45"/>
          <rect x="${w - 102}" y="38" width="64" height="76" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="3 3"/>
          <text x="${w - 70}" y="80" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="9" font-weight="700">STAMP</text>
          <text x="44" y="64" fill="${accent}" font-family="${esc(font)}" font-size="12" font-weight="700">${esc(cfg.title)}</text>
          ${bodyLines.map((ln, i) => `<text x="44" y="${96 + i * 22}" fill="${ink}" font-family="${esc(font)}" font-size="13">${esc(ln)}</text>`).join('')}
          ${[0, 1, 2, 3].map((i) => `<line x1="${w * 0.57}" y1="${188 + i * 36}" x2="${w - 42}" y2="${188 + i * 36}" stroke="${ink}" stroke-width="1" opacity=".4"/>`).join('')}
          <text x="44" y="${h - 40}" fill="${accent2}" font-family="${esc(font)}" font-size="11">${esc(cfg.footer)}</text>`;
      }
    } else if (fmt.id === 'bcard') {
      if (!isBack) {
        inner += `<text x="42" y="72" fill="${accent}" font-family="${esc(font)}" font-size="10.5" letter-spacing="2.5" font-weight="700">${esc(cfg.kicker)}</text>
          <text x="42" y="124" fill="${ink}" font-family="${esc(font)}" font-size="30" font-weight="700">${esc(cfg.title)}</text>
          <text x="42" y="152" fill="${accent2}" font-family="${esc(font)}" font-size="14" font-style="italic">${esc(cfg.subtitle)}</text>
          <line x1="42" y1="176" x2="290" y2="176" stroke="${accent}" stroke-width="1.2" opacity=".5"/>
          <text x="42" y="210" fill="${ink}" opacity=".82" font-family="${esc(font)}" font-size="12">${esc(cfg.meta)}</text>
          <text x="42" y="236" fill="${accent}" font-family="${esc(font)}" font-size="12" font-weight="600">${esc(cfg.footer)}</text>
          <rect x="${w - 114}" y="168" width="72" height="72" rx="4" fill="none" stroke="${accent}" stroke-width="1.3" stroke-dasharray="3 3"/>
          <text x="${w - 78}" y="208" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="10" font-weight="700">QR / LOGO</text>`;
      } else {
        inner += `<path d="${spiroPath(w / 2, h / 2 - 14, 44, 15, 22, 120)}" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".5"/>
          <text x="${w / 2}" y="${h / 2 - 4}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="26" font-weight="700">${esc(cfg.title)}</text>
          <text x="${w / 2}" y="${h / 2 + 26}" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="13">${esc(cfg.footer)}</text>`;
      }
    } else if (fmt.id === 'brochure') {
      const pw = w / 3;
      const cols = [
        { k: 'PANEL 1 · INSIDE FLAP', t: 'About Us', b: cfg.body },
        { k: 'PANEL 2 · BACK', t: cfg.kicker, b: cfg.meta + ' — ' + cfg.footer },
        { k: 'PANEL 3 · FRONT COVER', t: cfg.title, b: cfg.subtitle },
      ];
      cols.forEach((col, i) => {
        const cx = i * pw + pw / 2;
        const lines = wrapLines(col.b, 26).slice(0, 9);
        inner += `<text x="${cx}" y="72" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="9.5" letter-spacing="2" font-weight="700">${esc(col.k)}</text>
          <text x="${cx}" y="${i === 2 ? 230 : 126}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="${i === 2 ? 26 : 19}" font-weight="700">${esc(col.t)}</text>
          ${dividerSvg(cx, i === 2 ? 255 : 148, 120, accent, accent2, border)}
          ${lines.map((ln, li) => `<text x="${cx}" y="${(i === 2 ? 295 : 185) + li * 22}" text-anchor="middle" fill="${ink}" opacity=".85" font-family="${esc(font)}" font-size="12.5">${esc(ln)}</text>`).join('')}`;
      });
    } else if (fmt.id === 'newsletter') {
      const colLines = wrapLines(cfg.body + ' ' + cfg.body, 36);
      const leftLines = colLines.slice(0, 10);
      const rightLines = colLines.slice(10, 20);
      inner += `<text x="${w / 2}" y="72" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="11" letter-spacing="3" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="${w / 2}" y="128" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="44" font-weight="700">${esc(cfg.title)}</text>
        <line x1="48" y1="146" x2="${w - 48}" y2="146" stroke="${accent}" stroke-width="2.5"/>
        <line x1="48" y1="151" x2="${w - 48}" y2="151" stroke="${accent2}" stroke-width="1"/>
        <text x="${w / 2}" y="176" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="15" font-style="italic">${esc(cfg.subtitle)}</text>
        <rect x="48" y="198" width="${w - 96}" height="150" rx="6" fill="${accent}" opacity=".1" stroke="${accent}" stroke-width="1"/>
        <text x="${w / 2}" y="278" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="14" font-weight="600">FEATURE PHOTO / ILLUSTRATION FRAME</text>
        <text x="48" y="388" fill="${accent}" font-family="${esc(font)}" font-size="16" font-weight="700">Lead Story Headline</text>
        ${leftLines.map((ln, i) => `<text x="48" y="${416 + i * 21}" fill="${ink}" font-family="${esc(font)}" font-size="12.5">${esc(ln)}</text>`).join('')}
        <text x="${w / 2 + 16}" y="388" fill="${accent}" font-family="${esc(font)}" font-size="16" font-weight="700">In This Issue</text>
        ${rightLines.map((ln, i) => `<text x="${w / 2 + 16}" y="${416 + i * 21}" fill="${ink}" font-family="${esc(font)}" font-size="12.5">${esc(ln)}</text>`).join('')}
        <rect x="48" y="${h - 140}" width="${w - 96}" height="58" rx="6" fill="${accent2}" opacity=".12" stroke="${accent2}" stroke-width="1"/>
        <text x="${w / 2}" y="${h - 106}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="13" font-style="italic">"${esc(cfg.meta)}"</text>
        <text x="${w / 2}" y="${h - 46}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="11">${esc(cfg.footer)}</text>`;
    } else if (fmt.id === 'stationery') {
      // Letterhead primary sheet
      const bodyLines = wrapLines(cfg.body, 58).slice(0, 8);
      inner += `<text x="64" y="84" fill="${accent}" font-family="${esc(font)}" font-size="11" letter-spacing="3" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="64" y="126" fill="${ink}" font-family="${esc(font)}" font-size="32" font-weight="700">${esc(cfg.title)}</text>
        <text x="64" y="150" fill="${accent2}" font-family="${esc(font)}" font-size="14" font-style="italic">${esc(cfg.subtitle)}</text>
        <line x1="64" y1="168" x2="${w - 64}" y2="168" stroke="${accent}" stroke-width="1.8"/>
        <text x="64" y="218" fill="${ink}" opacity=".7" font-family="${esc(font)}" font-size="12.5">December 14, 2026</text>
        <text x="64" y="256" fill="${ink}" font-family="${esc(font)}" font-size="13.5">Dear Friend,</text>
        ${bodyLines.map((ln, i) => `<text x="64" y="${292 + i * 24}" fill="${ink}" opacity=".88" font-family="${esc(font)}" font-size="13.5">${esc(ln)}</text>`).join('')}
        <text x="64" y="520" fill="${ink}" font-family="${esc(font)}" font-size="13.5">Warm regards,</text>
        <text x="64" y="556" fill="${accent}" font-family="${esc(font)}" font-size="18" font-style="italic" font-weight="700">${esc(cfg.title)}</text>
        <line x1="64" y1="${h - 86}" x2="${w - 64}" y2="${h - 86}" stroke="${accent}" stroke-width="1" opacity=".4"/>
        <text x="${w / 2}" y="${h - 62}" text-anchor="middle" fill="${ink}" opacity=".72" font-family="${esc(font)}" font-size="11">${esc(cfg.meta)} · ${esc(cfg.footer)}</text>`;
    } else {
      // Invitation / Announcement / Folded Greeting Card
      if (isBack && fmt.fold === 'card') {
        const bodyLines = wrapLines(cfg.body, 36).slice(0, 8);
        inner += `<text x="${w / 2}" y="130" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" letter-spacing="3" font-weight="700">INSIDE MESSAGE</text>
          ${dividerSvg(w / 2, 154, 180, accent, accent2, border)}
          ${bodyLines.map((ln, i) => `<text x="${w / 2}" y="${214 + i * 28}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="16">${esc(ln)}</text>`).join('')}
          <text x="${w / 2}" y="${h - 170}" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="14" font-style="italic">${esc(cfg.meta)}</text>
          <text x="${w / 2}" y="${h - 90}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12.5" font-weight="700">${esc(cfg.footer)}</text>`;
      } else {
        const bodyLines = wrapLines(cfg.body, 38).slice(0, 5);
        inner += `<text x="${w / 2}" y="132" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" letter-spacing="3.2" font-weight="700">${esc(cfg.kicker)}</text>
          <text x="${w / 2}" y="220" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="44" font-weight="700">${esc(cfg.title)}</text>
          <text x="${w / 2}" y="266" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="18" font-style="italic">${esc(cfg.subtitle)}</text>
          ${dividerSvg(w / 2, 306, 220, accent, accent2, border)}
          ${bodyLines.map((ln, i) => `<text x="${w / 2}" y="${358 + i * 26}" text-anchor="middle" fill="${ink}" opacity=".88" font-family="${esc(font)}" font-size="14.5">${esc(ln)}</text>`).join('')}
          <rect x="64" y="${h - 196}" width="${w - 128}" height="68" rx="8" fill="${accent}" opacity=".09" stroke="${accent}" stroke-width="1"/>
          <text x="${w / 2}" y="${h - 157}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="13" font-weight="600">${esc(cfg.meta)}</text>
          <text x="${w / 2}" y="${h - 74}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" font-weight="700">${esc(cfg.footer)}</text>`;
      }
    }

    if (showGuides) inner += guidesSvg(w, h, fmt.fold);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
  }

  /* --- #10 Envelope SVG for Desk Suite Visualizer --- */
  function renderEnvelopeSvg(cfg) {
    const w = 570, h = 248;
    const { bg, accent, accent2, ink, font, border } = cfg;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="${bg}"/>
      ${renderBorderRect(0, 0, w, h, border === 'none' ? 'double' : border, accent, accent2, 10)}
      <text x="36" y="48" fill="${accent}" font-family="${esc(font)}" font-size="13" font-weight="700">${esc(cfg.title)}</text>
      <text x="36" y="66" fill="${ink}" opacity=".75" font-family="${esc(font)}" font-size="10.5">${esc(cfg.meta.slice(0, 42))}</text>
      <rect x="${w - 84}" y="26" width="52" height="62" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="3 3"/>
      <text x="${w - 58}" y="61" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="8.5" font-weight="700">STAMP</text>
      <text x="200" y="142" fill="${ink}" font-family="${esc(font)}" font-size="14" font-weight="600">Recipient Name</text>
      <text x="200" y="164" fill="${ink}" opacity=".8" font-family="${esc(font)}" font-size="12.5">123 Studio Lane, Suite 4</text>
      <text x="200" y="184" fill="${ink}" opacity=".8" font-family="${esc(font)}" font-size="12.5">Anytown, USA 97205</text>
    </svg>`;
  }

  function svgToPngBlob(svgStr, scale) {
    const s = scale || 2;
    const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svgStr);
    const w = Math.round((m ? Number(m[1]) : 600) * s);
    const h = Math.round((m ? Number(m[2]) : 400) * s);
    return new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        c.toBlob((b) => (b ? ok(b) : no(new Error('PNG export failed'))), 'image/png');
      };
      img.onerror = () => no(new Error('SVG rasterize failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
  }

  function downloadBlob(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.dataset.craftPass = '1';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /* --- Interactive Studio Modal UI --- */
  function open(opts) {
    if (typeof document === 'undefined') return null;
    const options = opts && typeof opts === 'object' ? opts : {};
    const existing = document.getElementById('craft-st-overlay');
    if (existing) existing.remove();

    if (!document.getElementById('craft-st-css')) {
      const st = document.createElement('style');
      st.id = 'craft-st-css';
      st.textContent = `
#craft-st-overlay{position:fixed;inset:0;z-index:2147483050;background:rgba(15,23,42,.74);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:18px;font:13px/1.4 "Segoe UI",system-ui,sans-serif;color:#e2e8f0}
#craft-st-win{width:min(1220px,96vw);height:min(840px,92vh);background:#0f172a;border:1px solid #334155;border-radius:14px;box-shadow:0 24px 64px rgba(0,0,0,.55);display:flex;flex-direction:column;overflow:hidden}
.cst-hd{display:flex;align-items:center;gap:10px;padding:10px 16px;background:#1e293b;border-bottom:1px solid #334155}
.cst-hd h2{margin:0;font-size:15px;font-weight:700;color:#fff}
.cst-hd .cst-sub{font-size:12px;color:#94a3b8;margin-right:auto}
.cst-body{flex:1;min-height:0;display:grid;grid-template-columns:310px 1fr 270px;overflow:hidden}
.cst-col{overflow:auto;padding:12px 14px;border-right:1px solid #1e293b;display:flex;flex-direction:column;gap:10px}
.cst-col.right{border-right:0;border-left:1px solid #1e293b}
.cst-stage{position:relative;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 30%,#1e293b,#0b1120);perspective:1200px}
.cst-stage.oak{background:linear-gradient(135deg,#c9a679,#a67c52)}
.cst-stage.linen{background:linear-gradient(135deg,#e2e8f0,#cbd5e1)}
.cst-sec{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94a3b8;margin:4px 0 2px}
.cst-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.cst-tile{padding:7px 8px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;text-align:left;cursor:pointer;font:600 12px inherit;display:flex;align-items:center;gap:6px}
.cst-tile:hover{border-color:#60a5fa;background:#243249}
.cst-tile.on{border-color:#38bdf8;background:#0c4a6e;color:#fff}
.cst-lbl{display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:#cbd5e1}
.cst-inp,.cst-sel,.cst-ta{background:#1e293b;border:1px solid #334155;border-radius:6px;color:#f8fafc;padding:6px 8px;font:12.5px inherit;width:100%;box-sizing:border-box}
.cst-ta{min-height:66px;resize:vertical}
.cst-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.cst-btn{padding:6px 11px;border-radius:7px;border:1px solid #334155;background:#1e293b;color:#f8fafc;cursor:pointer;font:600 12px inherit}
.cst-btn:hover{border-color:#60a5fa;background:#273549}
.cst-btn.pri{background:#2563eb;border-color:#2563eb;color:#fff}
.cst-btn.pri:hover{background:#1d4ed8}
.cst-btn.gold{background:#b45309;border-color:#d97706;color:#fff}
.cst-card3d{transition:transform .6s cubic-bezier(.22,.68,.35,1.02);transform-style:preserve-3d;box-shadow:0 20px 50px rgba(0,0,0,.45);border-radius:4px;max-width:100%}
.cst-card3d svg{display:block;max-width:min(680px,54vw);max-height:62vh;width:auto;height:auto}
.cst-card3d.flipped{transform:rotateY(180deg) scaleX(-1)}
.cst-card3d.folded{transform:perspective(900px) rotateY(-24deg) skewY(2deg)}
.cst-desk{display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:start;max-width:min(760px,56vw)}
.cst-desk-item{box-shadow:0 14px 36px rgba(0,0,0,.38);border-radius:4px;overflow:hidden;background:#fff;transition:transform .25s}
.cst-desk-item:hover{transform:translateY(-4px) scale(1.02)}
.cst-desk-item svg{display:block;width:100%;height:auto}
.cst-bar{display:flex;gap:8px;align-items:center;margin-top:16px;padding:6px 12px;border-radius:999px;background:rgba(15,23,42,.82);border:1px solid #334155}
@media(max-width:960px){.cst-body{grid-template-columns:250px 1fr}.cst-col.right{display:none}}`;
      document.head.appendChild(st);
    }

    const pack0 = PACKS[0];
    const cfg = {
      format: options.format || 'invitation',
      pack: pack0.id,
      border: pack0.border,
      bg: pack0.bg,
      accent: pack0.accent,
      accent2: pack0.accent2,
      ink: pack0.ink,
      font: pack0.font,
      kicker: pack0.kicker,
      title: pack0.title,
      subtitle: pack0.subtitle,
      body: pack0.body,
      meta: pack0.meta,
      footer: pack0.footer,
      panelBorders: true,
      showGuides: false,
      elementMode: 'full', // 'full' | 'border-only' | 'banner-only' | 'divider-only'
      deskMat: 'slate', // 'slate' | 'oak' | 'linen'
    };
    let curSide = 'front';
    let foldActive = false;

    const ov = document.createElement('div');
    ov.id = 'craft-st-overlay';
    ov.innerHTML = `<div id="craft-st-win" role="dialog" aria-modal="true">
      <div class="cst-hd">
        <h2>🎨 Craft Stationery, Borders &amp; Template Studio</h2>
        <span class="cst-sub">Postcards · Newsletters · Business Cards · Brochures · Invitations · Cards · Stationery Sets</span>
        <button type="button" class="cst-btn" id="cst-open-blab" title="Open full 386-icon ShiftCraft/PressCraft 16-spot Border Designer">✦ 386-Icon Border Lab</button>
        <button type="button" class="cst-btn" id="cst-close">✕ Close</button>
      </div>
      <div class="cst-body">
        <aside class="cst-col" id="cst-left"></aside>
        <section class="cst-stage" id="cst-stage"></section>
        <aside class="cst-col right" id="cst-right"></aside>
      </div>
    </div>`;
    document.body.appendChild(ov);

    const $ = (id) => ov.querySelector('#' + id);
    const left = $('cst-left'), stage = $('cst-stage'), right = $('cst-right');

    function applyPack(packId) {
      const p = PACKS.find((x) => x.id === packId);
      if (!p) return;
      Object.assign(cfg, { pack: p.id, border: p.border, bg: p.bg, accent: p.accent, accent2: p.accent2, ink: p.ink, font: p.font, kicker: p.kicker, title: p.title, subtitle: p.subtitle, body: p.body, meta: p.meta, footer: p.footer });
      renderControls();
      renderStage();
    }

    function renderControls() {
      left.innerHTML = '';
      const addSec = (parent, t) => { const d = document.createElement('div'); d.className = 'cst-sec'; d.textContent = t; parent.appendChild(d); };

      addSec(left, '1. Project Format');
      const fGrid = document.createElement('div'); fGrid.className = 'cst-grid';
      FORMATS.forEach((f) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cst-tile' + (cfg.format === f.id ? ' on' : '');
        b.title = `${f.dims} — ${f.desc}`;
        b.textContent = `${f.icon} ${f.name}`;
        b.onclick = () => { cfg.format = f.id; curSide = 'front'; foldActive = false; renderControls(); renderStage(); };
        fGrid.appendChild(b);
      });
      left.appendChild(fGrid);

      addSec(left, '2. Content & Theme Pack');
      const pSel = document.createElement('select'); pSel.className = 'cst-sel';
      PACKS.forEach((p) => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.name; if (p.id === cfg.pack) o.selected = true; pSel.appendChild(o); });
      pSel.onchange = () => applyPack(pSel.value);
      left.appendChild(pSel);

      addSec(left, '3. Expanded Border & Element Mode');
      const bSel = document.createElement('select'); bSel.className = 'cst-sel';
      BORDERS.forEach((b) => { const o = document.createElement('option'); o.value = b.id; o.textContent = b.name; if (b.id === cfg.border) o.selected = true; bSel.appendChild(o); });
      bSel.onchange = () => { cfg.border = bSel.value; renderStage(); };
      left.appendChild(bSel);

      const eSel = document.createElement('select'); eSel.className = 'cst-sel';
      [
        ['full', 'Full Template (Layout + Border)'],
        ['border-only', 'Border Frame Only (Transparent Center)'],
        ['banner-only', 'Title Banner / Header Piece'],
        ['divider-only', 'Ornament Section Divider'],
      ].forEach(([v, lbl]) => { const o = document.createElement('option'); o.value = v; o.textContent = lbl; if (v === cfg.elementMode) o.selected = true; eSel.appendChild(o); });
      eSel.onchange = () => { cfg.elementMode = eSel.value; renderStage(); };
      left.appendChild(eSel);

      const cRow = document.createElement('div'); cRow.className = 'cst-row';
      [['Paper', 'bg'], ['Accent', 'accent'], ['Accent 2', 'accent2'], ['Ink', 'ink']].forEach(([lbl, k]) => {
        const w = document.createElement('label'); w.className = 'cst-lbl'; w.style.flex = '1';
        w.innerHTML = `<span>${lbl}</span>`;
        const inp = document.createElement('input'); inp.type = 'color'; inp.value = cfg[k]; inp.style.cssText = 'width:100%;height:28px;border:1px solid #334155;border-radius:6px;background:none;cursor:pointer';
        inp.oninput = () => { cfg[k] = inp.value; renderStage(); };
        w.appendChild(inp); cRow.appendChild(w);
      });
      left.appendChild(cRow);

      const tRow = document.createElement('div'); tRow.className = 'cst-row';
      const mkChk = (lbl, key) => {
        const l = document.createElement('label'); l.style.cssText = 'display:flex;align-items:center;gap:5px;font-size:12px;cursor:pointer';
        const c = document.createElement('input'); c.type = 'checkbox'; c.checked = Boolean(cfg[key]);
        c.onchange = () => { cfg[key] = c.checked; renderStage(); };
        l.append(c, lbl); return l;
      };
      tRow.append(mkChk('Panel borders', 'panelBorders'), mkChk('Bleed & fold guides', 'showGuides'));
      left.appendChild(tRow);

      // Right column: Live Copy / Content Fields + Export Actions
      right.innerHTML = '';
      addSec(right, '4. Live Wording & Content');
      [
        ['Kicker / Top Line', 'kicker', false],
        ['Headline / Name', 'title', false],
        ['Subtitle / Deck', 'subtitle', false],
        ['Body / Message', 'body', true],
        ['Date / Venue / Contact', 'meta', false],
        ['Footer / RSVP / URL', 'footer', false],
      ].forEach(([lbl, key, isTa]) => {
        const l = document.createElement('label'); l.className = 'cst-lbl';
        l.textContent = lbl;
        const el = document.createElement(isTa ? 'textarea' : 'input');
        el.className = isTa ? 'cst-ta' : 'cst-inp';
        el.value = cfg[key];
        el.oninput = () => { cfg[key] = el.value; renderStage(); };
        l.appendChild(el);
        right.appendChild(l);
      });

      addSec(right, '5. Send / Export');
      const act = document.createElement('div'); act.style.cssText = 'display:flex;flex-direction:column;gap:6px';
      const hasDrop = Boolean(root.CraftHostBar && typeof root.CraftHostBar.openBlob === 'function');
      const hasPress = typeof options.onInsert === 'function';

      if (hasDrop) {
        const bPng = document.createElement('button'); bPng.type = 'button'; bPng.className = 'cst-btn pri';
        bPng.textContent = '⬇ Drop into DesignCraft (300 DPI PNG)';
        bPng.onclick = async () => {
          const svg = renderTemplateSvg(cfg, curSide);
          const blob = await svgToPngBlob(svg, 2.5);
          await root.CraftHostBar.openBlob(`${cfg.format}-${cfg.border}-${curSide}.png`, blob);
          ov.remove();
        };
        const bSvg = document.createElement('button'); bSvg.type = 'button'; bSvg.className = 'cst-btn gold';
        bSvg.textContent = '✦ Drop Vector SVG into DesignCraft';
        bSvg.onclick = async () => {
          const svg = renderTemplateSvg(cfg, curSide);
          await root.CraftHostBar.openBlob(`${cfg.format}-${cfg.border}-${curSide}.svg`, new Blob([svg], { type: 'image/svg+xml' }));
          ov.remove();
        };
        act.append(bPng, bSvg);
      }
      if (hasPress) {
        const bIns = document.createElement('button'); bIns.type = 'button'; bIns.className = 'cst-btn pri';
        bIns.textContent = '✦ Put onto PressCraft Page';
        bIns.onclick = async () => {
          const svg = renderTemplateSvg(cfg, curSide);
          await options.onInsert({ svg, cfg: Object.assign({}, cfg), side: curSide, pngBlob: await svgToPngBlob(svg, 2) });
          ov.remove();
        };
        act.appendChild(bIns);
      }
      const dlRow = document.createElement('div'); dlRow.className = 'cst-row';
      const bDlSvg = document.createElement('button'); bDlSvg.type = 'button'; bDlSvg.className = 'cst-btn'; bDlSvg.style.flex = '1';
      bDlSvg.textContent = '⬇ Save SVG';
      bDlSvg.onclick = () => downloadBlob(`${cfg.format}-${cfg.border}.svg`, new Blob([renderTemplateSvg(cfg, curSide)], { type: 'image/svg+xml' }));
      const bDlPng = document.createElement('button'); bDlPng.type = 'button'; bDlPng.className = 'cst-btn'; bDlPng.style.flex = '1';
      bDlPng.textContent = '⬇ Save 300 DPI PNG';
      bDlPng.onclick = async () => downloadBlob(`${cfg.format}-${cfg.border}.png`, await svgToPngBlob(renderTemplateSvg(cfg, curSide), 2.5));
      dlRow.append(bDlSvg, bDlPng);
      act.appendChild(dlRow);
      right.appendChild(act);
    }

    function renderStage() {
      const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
      stage.className = 'cst-stage' + (cfg.deskMat === 'oak' ? ' oak' : cfg.deskMat === 'linen' ? ' linen' : '');
      stage.innerHTML = '';

      if (fmt.id === 'stationery' && cfg.elementMode === 'full') {
        // Coordinated Stationery Desk Suite Visualizer (Letterhead + #10 Envelope + Business Card + Postcard)
        const desk = document.createElement('div'); desk.className = 'cst-desk';
        const mkPiece = (svgStr, label) => {
          const wrap = document.createElement('div'); wrap.className = 'cst-desk-item'; wrap.title = label;
          wrap.innerHTML = svgStr;
          return wrap;
        };
        const rightStack = document.createElement('div'); rightStack.style.cssText = 'display:flex;flex-direction:column;gap:14px';
        rightStack.append(
          mkPiece(renderEnvelopeSvg(cfg), '#10 Envelope'),
          mkPiece(renderTemplateSvg(Object.assign({}, cfg, { format: 'bcard' }), 'front'), 'Matching Business Card'),
          mkPiece(renderTemplateSvg(Object.assign({}, cfg, { format: 'postcard' }), 'front'), 'Matching Postcard'),
        );
        desk.append(mkPiece(renderTemplateSvg(cfg, 'front'), 'Matching Letterhead'), rightStack);
        stage.appendChild(desk);
      } else {
        const card = document.createElement('div');
        card.className = 'cst-card3d' + (curSide === 'back' && fmt.fold === 'flip' ? ' flipped' : '') + (foldActive ? ' folded' : '');
        card.innerHTML = renderTemplateSvg(cfg, curSide);
        stage.appendChild(card);
      }

      // Bottom visualizer control bar
      const bar = document.createElement('div'); bar.className = 'cst-bar';
      const info = document.createElement('span'); info.style.cssText = 'font-size:12px;color:#cbd5e1';
      info.textContent = `${fmt.icon} ${fmt.name} (${fmt.dims})`;
      bar.appendChild(info);

      if (fmt.panels >= 2 && fmt.id !== 'stationery' && fmt.id !== 'brochure' && cfg.elementMode === 'full') {
        const flipB = document.createElement('button'); flipB.type = 'button'; flipB.className = 'cst-btn';
        flipB.textContent = fmt.fold === 'flip'
          ? (curSide === 'front' ? '🔄 Flip to Back' : '🔄 Flip to Front')
          : (curSide === 'front' ? '📖 Open Inside' : '📕 Close Cover');
        flipB.onclick = () => { curSide = curSide === 'front' ? 'back' : 'front'; renderStage(); };
        bar.appendChild(flipB);
      }
      if (fmt.fold === 'trifold' || fmt.fold === 'card') {
        const fB = document.createElement('button'); fB.type = 'button'; fB.className = 'cst-btn';
        fB.textContent = foldActive ? '📐 Flat View' : '🧊 3D Fold Preview';
        fB.onclick = () => { foldActive = !foldActive; renderStage(); };
        bar.appendChild(fB);
      }
      const matB = document.createElement('button'); matB.type = 'button'; matB.className = 'cst-btn';
      matB.textContent = cfg.deskMat === 'slate' ? '🪵 Oak Desk' : cfg.deskMat === 'oak' ? '🧵 Linen Mat' : '🌑 Dark Studio';
      matB.onclick = () => { cfg.deskMat = cfg.deskMat === 'slate' ? 'oak' : cfg.deskMat === 'oak' ? 'linen' : 'slate'; renderStage(); };
      bar.appendChild(matB);

      stage.appendChild(bar);
    }

    $('cst-close').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    $('cst-open-blab').onclick = () => {
      ov.remove();
      if (root.CraftInserts && typeof root.CraftInserts.designer === 'function') {
        root.CraftInserts.designer();
      } else if (typeof options.onOpenBorderLab === 'function') {
        options.onOpenBorderLab();
      } else {
        window.open('../shiftcraft/src/border/border_lab.html', '_blank');
      }
    };

    renderControls();
    renderStage();
    return { close: () => ov.remove() };
  }

  /* Auto-attach "🎨 Templates & Borders" button to CraftHostBar in DesignCraft (drop mode) */
  function attachToHostBar() {
    if (typeof document === 'undefined') return false;
    const bar = document.getElementById('chbar');
    if (!bar || document.getElementById('chb-stationery')) return !!document.getElementById('chb-stationery');
    const appScript = document.querySelector('script[data-app]');
    const app = appScript ? appScript.dataset.app : '';
    if (app !== 'designcraft') return false;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'chb-stationery';
    btn.textContent = '🎨 Templates & Stationery';
    btn.title = 'Open Craft Stationery, Templates, Expanded Borders & 3D Fold Visualizer';
    btn.onclick = () => open({ target: 'designcraft' });
    const msg = document.getElementById('chb-msg');
    if (msg && msg.parentNode === bar) bar.insertBefore(btn, msg);
    else bar.appendChild(btn);
    return true;
  }
  if (typeof document !== 'undefined') {
    let tries = 0;
    const iv = setInterval(() => { if (attachToHostBar() || ++tries > 40) clearInterval(iv); }, 250);
  }

  const api = { v: 1, open, FORMATS, BORDERS, PACKS, renderTemplateSvg, renderBorderRect, spiroPath, svgToPngBlob };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CraftStationeryStudio = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
