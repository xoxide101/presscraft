/* Craft Stationery, Templates, Expanded Borders & 3D Fold Visualizer v2 (js/craft-stationery-studio.js)
 * Visio/FlowCraft-inspired pro studio layout: compact top toolbar, collapsible visual stencil rail,
 * maximum-space drafting canvas with zoom/3D fold/desk mockup, tabbed right inspector (Copy, Style,
 * live Spirograph Math, Stamps & Multi-Up Print), and 1-click Drop to DesignCraft / Put on PressCraft. */
(function (root) {
  'use strict';

  const FORMATS = [
    { id: 'postcard',     name: 'Postcard',           icon: '✉️',  w: 600, h: 400, dims: '6 × 4 in',        panels: 2, fold: 'flip',    printUp: 4 },
    { id: 'invitation',   name: 'Invitation',         icon: '💌',  w: 500, h: 700, dims: '5 × 7 in',        panels: 2, fold: 'card',    printUp: 2 },
    { id: 'announcement', name: 'Announcement',       icon: '📣',  w: 500, h: 700, dims: '5 × 7 in',        panels: 1, fold: 'flat',    printUp: 2 },
    { id: 'bcard',        name: 'Business Card',      icon: '💼',  w: 525, h: 300, dims: '3.5 × 2 in',      panels: 2, fold: 'flip',    printUp: 10 },
    { id: 'certificate',  name: 'Award Certificate',  icon: '🏅',  w: 825, h: 638, dims: '11 × 8.5 in',     panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'forms',        name: 'Business Form',      icon: '🧾',  w: 638, h: 825, dims: '8.5 × 11 in',     panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'letterhead',   name: 'Letterhead',         icon: '📄',  w: 638, h: 825, dims: '8.5 × 11 in',     panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'poster',       name: 'Poster & Sign',      icon: '🪧',  w: 638, h: 900, dims: '11 × 17 in',      panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'flyer',        name: 'Promo Flyer',        icon: '🎉',  w: 638, h: 825, dims: '8.5 × 11 in',     panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'calendar',     name: 'Monthly Calendar',   icon: '📅',  w: 825, h: 638, dims: '11 × 8.5 in',     panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'pamphlet',     name: 'Folded Pamphlet',    icon: '🗂️', w: 825, h: 638, dims: '11 × 8.5 in',     panels: 3, fold: 'trifold', printUp: 1 },
    { id: 'brochure',     name: 'Tri-Fold Brochure',  icon: '📖',  w: 825, h: 638, dims: '11 × 8.5 in',     panels: 3, fold: 'trifold', printUp: 1 },
    { id: 'newsletter',   name: 'Newsletter',         icon: '📰',  w: 638, h: 825, dims: '8.5 × 11 in',     panels: 1, fold: 'flat',    printUp: 1 },
    { id: 'card',         name: 'Folded Card',        icon: '🎂',  w: 500, h: 700, dims: '5 × 7 in',        panels: 2, fold: 'card',    printUp: 1 },
    { id: 'stationery',   name: 'Stationery Suite',   icon: '🖋️', w: 638, h: 825, dims: 'Letter + #10 + Card', panels: 4, fold: 'desk', printUp: 1 },
  ];

  const BORDERS = [
    { id: 'double', name: 'Double Rule' },
    { id: 'artdeco', name: 'Art Deco' },
    { id: 'spirograph', name: 'Spirograph' },
    { id: 'botanical', name: 'Botanical' },
    { id: 'scallop', name: 'Scallop Lace' },
    { id: 'diamond', name: 'Diamond Chain' },
    { id: 'stars', name: 'Starburst' },
    { id: 'airmail', name: 'Air-Mail' },
    { id: 'stamp', name: 'Postage Perf' },
    { id: 'modern', name: 'Modern Bar' },
    { id: 'ribbon', name: 'Corner Ribbon' },
    { id: 'none', name: 'Borderless' },
  ];

  const FONTS = [
    { id: 'serif', name: 'Classic Editorial Serif', css: 'Georgia, "Times New Roman", serif' },
    { id: 'sans', name: 'Modern Clean Sans', css: '"Segoe UI", system-ui, -apple-system, sans-serif' },
    { id: 'garamond', name: 'Formal Invitation', css: 'Garamond, Palatino, Georgia, serif' },
    { id: 'trebuchet', name: 'Contemporary Studio', css: '"Trebuchet MS", "Segoe UI", sans-serif' },
    { id: 'mono', name: 'Technical / Drafting', css: 'Consolas, "Courier New", monospace' },
    { id: 'impact', name: 'Bold Poster Display', css: '"Arial Black", Impact, sans-serif' },
  ];

  const STAMPS = [
    { id: 'watermark', name: 'Spirograph Watermark', icon: '✳️', desc: 'Subtle parametric mandala behind text' },
    { id: 'crest', name: 'Monogram Crest', icon: '🛡️', desc: 'Top-center framed initials crest' },
    { id: 'waxseal', name: 'Wax Seal Emblem', icon: '🔴', desc: 'Classic embossed corner seal' },
    { id: 'photoframe', name: 'Photo / Art Window', icon: '🖼️', desc: 'Decorative matted image placeholder' },
    { id: 'qrbox', name: 'QR / RSVP Code Box', icon: '📱', desc: 'Corner QR code badge with scan label' },
  ];

  const COLOR_ROLES = [
    { key: 'paper',     num: 1,  name: 'Paper / Base',       role: 'Page background canvas' },
    { key: 'surface',   num: 2,  name: 'Panel / Surface',    role: 'Callout boxes, meta strips & cards' },
    { key: 'primary',   num: 3,  name: 'Primary Accent',     role: 'Kicker, headline accents & key highlights' },
    { key: 'secondary', num: 4,  name: 'Secondary Accent',   role: 'Subtitles, flourishes & secondary art' },
    { key: 'highlight', num: 5,  name: 'Highlight / Badge',  role: 'Seals, ribbons, stars & callouts' },
    { key: 'heading',   num: 6,  name: 'Heading Ink',        role: 'Main display title & section headings' },
    { key: 'body',      num: 7,  name: 'Body Ink',           role: 'Primary readable copy & paragraphs' },
    { key: 'muted',     num: 8,  name: 'Muted / Caption',    role: 'Dates, captions, footers & fine print' },
    { key: 'border',    num: 9,  name: 'Frame / Rule',       role: 'Outer page border & divider strokes' },
    { key: 'badgeInk',  num: 10, name: 'Inverse / Badge Ink',role: 'Text inside solid badges & dark banners' },
  ];

  const THEME_PRESETS = [
    { id: 'publisherTeal', name: 'Publisher Teal Editorial', colors: { paper: '#f8fafc', surface: '#e6f4f1', primary: '#0d7377', secondary: '#14b8a6', highlight: '#f59e0b', heading: '#0f172a', body: '#1e293b', muted: '#64748b', border: '#0d7377', badgeInk: '#ffffff' } },
    { id: 'ivoryGold',     name: 'Ivory & Gold Wedding',     colors: { paper: '#fbf8f2', surface: '#f4ecd8', primary: '#9c7a3c', secondary: '#4d6b57', highlight: '#c9a24b', heading: '#26211c', body: '#3a332b', muted: '#7a6f61', border: '#9c7a3c', badgeInk: '#ffffff' } },
    { id: 'midnightSpiro', name: 'Midnight Spirograph',      colors: { paper: '#0f172a', surface: '#1e293b', primary: '#38bdf8', secondary: '#fbbf24', highlight: '#14b8a6', heading: '#f8fafc', body: '#e2e8f0', muted: '#94a3b8', border: '#38bdf8', badgeInk: '#0f172a' } },
    { id: 'artDecoBrass',  name: 'Art Deco Noir & Brass',    colors: { paper: '#14171f', surface: '#1f2430', primary: '#d4af37', secondary: '#94a3b8', highlight: '#f59e0b', heading: '#fef3c7', body: '#e2e8f0', muted: '#94a3b8', border: '#d4af37', badgeInk: '#14171f' } },
    { id: 'botanicalSage', name: 'Botanical Sage & Clay',    colors: { paper: '#f7f9f6', surface: '#e8f0e6', primary: '#2f6f4e', secondary: '#c26d4a', highlight: '#d97706', heading: '#1c2b22', body: '#2d3b32', muted: '#5f7165', border: '#2f6f4e', badgeInk: '#ffffff' } },
    { id: 'crimsonGazette',name: 'Crimson Gazette',          colors: { paper: '#fcfbf7', surface: '#f7ece9', primary: '#991b1b', secondary: '#b45309', highlight: '#dc2626', heading: '#1c1917', body: '#292524', muted: '#78716c', border: '#991b1b', badgeInk: '#ffffff' } },
    { id: 'coastalAir',    name: 'Coastal Air-Mail',         colors: { paper: '#faf6eb', surface: '#eef4fb', primary: '#dc2626', secondary: '#1d4ed8', highlight: '#0284c7', heading: '#0f172a', body: '#1e293b', muted: '#64748b', border: '#1d4ed8', badgeInk: '#ffffff' } },
    { id: 'swissCopper',   name: 'Swiss Slate & Copper',     colors: { paper: '#ffffff', surface: '#f1f5f9', primary: '#b45309', secondary: '#334155', highlight: '#0d7377', heading: '#0f172a', body: '#1e293b', muted: '#64748b', border: '#334155', badgeInk: '#ffffff' } },
    { id: 'techCloud',     name: 'Tech — Cloud & Digital Violet', colors: { paper: '#ffffff', surface: '#e3ddfb', primary: '#486389', secondary: '#9c88eb', highlight: '#a8d5ff', heading: '#1c2638', body: '#48505a', muted: '#6b7585', border: '#c9e0fb', badgeInk: '#ffffff' } },
  ];

  function ensureTheme(cfg) {
    const def = THEME_PRESETS[0].colors;
    const t = Object.assign({}, def, cfg.theme || {});
    if (!cfg.theme) {
      if (cfg.bg) t.paper = cfg.bg;
      if (cfg.accent) { t.primary = cfg.accent; t.border = cfg.accent; }
      if (cfg.accent2) { t.secondary = cfg.accent2; t.highlight = cfg.accent2; }
      if (cfg.ink) { t.heading = cfg.ink; t.body = cfg.ink; }
    }
    cfg.theme = t;
    cfg.bg = t.paper; cfg.accent = t.primary; cfg.accent2 = t.secondary; cfg.ink = t.body;
    return t;
  }

  function rgbHex(r, g, b) {
    return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }

  // Client-side 10-slot semantic color palette extraction from any uploaded image
  function extractThemeFromImage(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement('canvas'); c.width = 48; c.height = 48;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, 48, 48);
          const d = ctx.getImageData(0, 0, 48, 48).data;
          const samples = [];
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] < 80) continue;
            const r = d[i], g = d[i + 1], b = d[i + 2];
            const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            const sat = mx ? (mx - mn) / mx : 0;
            samples.push({ r, g, b, lum, sat });
          }
          if (!samples.length) return resolve({ ...THEME_PRESETS[0].colors });
          samples.sort((a, b) => a.lum - b.lum);
          const dark = samples[Math.floor(samples.length * 0.08)] || { r: 15, g: 23, b: 42 };
          const bodyS = samples[Math.floor(samples.length * 0.18)] || dark;
          const midS = samples[Math.floor(samples.length * 0.5)] || { r: 100, g: 116, b: 139 };
          const light = samples[Math.floor(samples.length * 0.92)] || { r: 248, g: 250, b: 252 };
          const surf = samples[Math.floor(samples.length * 0.82)] || light;
          const vivid = samples.slice().sort((a, b) => b.sat - a.sat);
          const p1 = vivid[0] || { r: 13, g: 115, b: 119 };
          const dist = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
          const p2 = vivid.find((x) => dist(x, p1) > 75) || vivid[Math.min(vivid.length - 1, 12)] || { r: 20, g: 184, b: 166 };
          const p3 = vivid.find((x) => dist(x, p1) > 65 && dist(x, p2) > 65) || { r: 245, g: 158, b: 11 };
          const paperHex = light.lum > 180 ? rgbHex(light.r, light.g, light.b) : '#fafaf8';
          const surfHex = surf.lum > 165 ? rgbHex(surf.r, surf.g, surf.b) : '#f1f5f9';
          const headHex = dark.lum < 95 ? rgbHex(dark.r, dark.g, dark.b) : '#0f172a';
          const bodyHex = bodyS.lum < 115 ? rgbHex(bodyS.r, bodyS.g, bodyS.b) : '#1e293b';
          const p1Lum = 0.299 * p1.r + 0.587 * p1.g + 0.114 * p1.b;
          resolve({
            paper: paperHex,
            surface: surfHex,
            primary: rgbHex(p1.r, p1.g, p1.b),
            secondary: rgbHex(p2.r, p2.g, p2.b),
            highlight: rgbHex(p3.r, p3.g, p3.b),
            heading: headHex,
            body: bodyHex,
            muted: rgbHex(midS.r, midS.g, midS.b),
            border: rgbHex(p1.r, p1.g, p1.b),
            badgeInk: p1Lum > 165 ? '#0f172a' : '#ffffff',
          });
        } catch {
          resolve({ ...THEME_PRESETS[0].colors });
        }
      };
      img.onerror = () => resolve({ ...THEME_PRESETS[0].colors });
      img.src = dataUrl;
    });
  }

  const PACKS = [
    {
      id: 'wedding', name: 'Wedding & Formal', border: 'botanical',
      bg: '#fbf8f2', accent: '#9c7a3c', accent2: '#4d6b57', ink: '#26211c', font: FONTS[2].css,
      kicker: 'TOGETHER WITH THEIR FAMILIES', title: 'Clara & Julian', subtitle: 'Request the pleasure of your company',
      body: 'Join us for an afternoon ceremony followed by dinner, music, and celebration under the garden lights.',
      meta: 'Saturday, June 20 · 4:00 PM · Willow Creek Conservatory', footer: 'RSVP by May 15 · willowcreek.example',
    },
    {
      id: 'spiro', name: 'Spirograph Math Art', border: 'spirograph',
      bg: '#0f172a', accent: '#38bdf8', accent2: '#fbbf24', ink: '#f8fafc', font: FONTS[1].css,
      kicker: 'GEOMETRIC ART & PRINT STUDIO', title: 'Harmonic Forms', subtitle: 'Parametric hypotrochoid curves & ornament',
      body: 'Generated with pure mathematical Spirograph equations — tweak R, r, and pen offset d in the Math tab for infinite crisp vector patterns.',
      meta: 'Craft Suite · Vector Print Edition · 300 DPI', footer: 'xoxide101.github.io/craftworks',
    },
    {
      id: 'birthday', name: 'Birthday & Party', border: 'stars',
      bg: '#fffaf0', accent: '#e11d48', accent2: '#f59e0b', ink: '#1e1b4b', font: FONTS[1].css,
      kicker: 'YOU ARE INVITED TO CELEBRATE', title: 'Happy Birthday!', subtitle: 'Cake, music & good company',
      body: 'Come raise a glass and celebrate another wonderful year. Bring your favorite stories and an appetite!',
      meta: 'Friday, October 9 · 6:30 PM · 412 Maple Avenue', footer: 'Text RSVP to (555) 014-8820',
    },
    {
      id: 'business', name: 'Modern Studio Brand', border: 'modern',
      bg: '#ffffff', accent: '#1d4ed8', accent2: '#0ea5e9', ink: '#0f172a', font: FONTS[1].css,
      kicker: 'CREATIVE STUDIO & CONSULTING', title: 'Northstar Design', subtitle: 'Alex Rivera · Principal Designer',
      body: 'Print systems, brand identity, digital publishing, and custom stationery crafted for independent teams.',
      meta: 'alex@northstar.studio · (555) 019-4400 · Portland, OR', footer: 'www.northstar.studio',
    },
    {
      id: 'newsletter', name: 'Community Newsletter', border: 'double',
      bg: '#fcfbf7', accent: '#7c2d12', accent2: '#b45309', ink: '#1c1917', font: FONTS[0].css,
      kicker: 'VOLUME 12 · ISSUE 4 · WINTER EDITION', title: 'The Craft Chronicle', subtitle: 'Notes, recipes, projects & neighborhood news',
      body: 'Welcome to our seasonal dispatch. Inside this issue: workshop schedules, new community templates, winter favorites from the kitchen, and upcoming open-studio dates for makers of all ages.',
      meta: 'Published Monthly · Local Maker Guild', footer: 'Submit stories to editor@craftchronicle.local',
    },
    {
      id: 'announcement', name: 'Milestone Announcement', border: 'scallop',
      bg: '#fdf4f5', accent: '#be185d', accent2: '#d97706', ink: '#292524', font: FONTS[0].css,
      kicker: 'BIG NEWS TO SHARE', title: 'We Have Moved!', subtitle: 'A brand new studio & home address',
      body: 'Our boxes are unpacked and the kettle is on. Please update your address book and stop by next time you are in town!',
      meta: '742 Evergreen Terrace, Suite 2B · Springfield', footer: 'With love from all of us',
    },
    {
      id: 'artdeco', name: 'Art Deco Gala', border: 'artdeco',
      bg: '#14171f', accent: '#d4af37', accent2: '#94a3b8', ink: '#f8fafc', font: FONTS[0].css,
      kicker: 'AN EVENING OF MUSIC & DESIGN', title: 'Autumn Gala', subtitle: 'Black tie optional · Cocktails at seven',
      body: 'Step into an evening of live jazz, gallery previews, and seasonal tasting plates in the Grand Rotunda.',
      meta: 'Saturday, November 14 · 7:00 PM · Civic Hall', footer: 'Admit Two · Present Card at Door',
    },
    {
      id: 'postcard', name: 'Vintage Air-Mail', border: 'airmail',
      bg: '#faf6eb', accent: '#dc2626', accent2: '#1d4ed8', ink: '#1e293b', font: FONTS[3].css,
      kicker: 'PAR AVION · GREETINGS FROM', title: 'Wish You Were Here', subtitle: 'Postcard from the Pacific Northwest',
      body: 'Having an unforgettable week exploring coastal trails, local bookstores, and cozy coffee shops. Sending warm wishes your way!',
      meta: 'Postmarked · Scenic Route 101', footer: 'PLACE STAMP HERE',
    },
    {
      id: 'techPalette', name: 'Tech — Cloud & Violet', border: 'modern',
      bg: '#ffffff', accent: '#486389', accent2: '#9c88eb', ink: '#48505a', font: FONTS[0].css,
      kicker: 'LIFE HACKS COLLECTION', title: 'Tech', subtitle: 'Cloud Blue · Soft Sky · Lavender Mist · Digital Violet',
      body: 'Clean editorial minimalism pairing Midnight Slate and Graphite typography with airy Cloud Blue, Soft Sky, and Digital Violet accents.',
      meta: 'Cloud #A8D5FF · Violet #9C88EB · Slate #486389 · Graphite #48505A', footer: 'PressCraft 10-Color Semantic Palette',
    },
    {
      id: 'award_gold', name: '🏅 Grand Seal Award Certificate', format: 'certificate', border: 'scallop',
      stamps: { waxseal: true, crest: false, watermark: false, photoframe: false, qrbox: false },
      bg: '#fffdf7', accent: '#78350f', accent2: '#d97706', ink: '#1c1917', font: FONTS[0].css,
      kicker: 'ABDFG CRAFT STUDIO  ·  HONORS COUNCIL', title: 'Certificate of Excellence', subtitle: 'Proudly Presented to Alexandra Vance-Sterling',
      body: 'In grateful recognition of extraordinary creative leadership, precision craftsmanship, and lasting contributions to the annual Craft Studio Showcase.',
      meta: 'Presented December 29, 2026  ·  Official Seal #2026-884', footer: 'Executive Director  ·  Lead Curator',
    },
    {
      id: 'guild_diploma', name: '🏅 Artisan Guild Mastery Diploma', format: 'certificate', border: 'artdeco',
      stamps: { waxseal: true, crest: true, watermark: true, photoframe: false, qrbox: false },
      bg: '#f8fafc', accent: '#1e3a8a', accent2: '#d97706', ink: '#0f172a', font: FONTS[2].css,
      kicker: 'ARTISAN TYPOGRAPHY & DESIGN GUILD', title: 'Mastery Diploma', subtitle: 'Awarded to Julian Mercer with Highest Honors',
      body: 'For completing the Master Press & Vector Typography curriculum, demonstrating excellence in letterpress geometry, brush illumination, and 300 DPI prepress.',
      meta: 'Guild Registry #884-A  ·  Chartered Print Edition', footer: 'Dean of Typography  ·  Guild Master',
    },
    {
      id: 'studio_invoice', name: '🧾 Executive Studio Invoice', format: 'forms', border: 'double',
      stamps: { waxseal: false, crest: true, watermark: false, photoframe: false, qrbox: false },
      bg: '#ffffff', accent: '#1e3a8a', accent2: '#d97706', ink: '#0f172a', font: FONTS[1].css,
      kicker: 'INVOICE NO. INV-2026-0418  ·  NET 15 DAYS', title: 'ABDFG Craft Studio', subtitle: 'Bill To: Northstar Publishing Group · PO-8821-PRINT',
      body: 'Itemized typography, 300 DPI print production, gold-foil seal embossing, and duplex pamphlet imposition.',
      meta: 'Total Due: $1,655.00  ·  Due Date: Jan 13, 2027', footer: 'studio@craftstudio.local  ·  (555) 014-8920  ·  420 Artisan Way',
    },
    {
      id: 'work_order', name: '🧾 Service Proposal & Work Order', format: 'forms', border: 'modern',
      stamps: { waxseal: false, crest: false, watermark: false, photoframe: false, qrbox: true },
      bg: '#f8fafc', accent: '#0f766e', accent2: '#0284c7', ink: '#0f172a', font: FONTS[1].css,
      kicker: 'WORK ORDER #2026-1192  ·  300 DPI CMYK SPEC', title: 'Production Work Order', subtitle: 'Client: Riverfront Arts Conservatory · Exhibition Print Suite',
      body: 'Parametric border & emblem layout, Vault font preflight check, press proof sign-off, and duplex bindery finishing.',
      meta: 'Target Completion: Jan 10, 2027  ·  Authorized Sign-Off Required', footer: 'ABDFG Print Operations  ·  craftstudio.local',
    },
    {
      id: 'exec_letterhead', name: '📄 Executive Monogram Letterhead', format: 'letterhead', border: 'modern',
      stamps: { waxseal: true, crest: false, watermark: false, photoframe: false, qrbox: false },
      bg: '#fffdf9', accent: '#1e3a8a', accent2: '#d97706', ink: '#1e293b', font: FONTS[0].css,
      kicker: 'EXECUTIVE CORRESPONDENCE  ·  EST. 2026', title: 'ABDFG Craft Studio', subtitle: 'Precision Typography, Design & Print Atelier',
      body: 'Dear Colleague, welcome to your editable studio letterhead. Every header, seal, rule, and paragraph converts into an individual editable layer on your PressCraft page.',
      meta: 'December 29, 2026  ·  Office of the Creative Director', footer: '420 Artisan Way, Suite 300  ·  (555) 014-8920  ·  craftstudio.local',
    },
    {
      id: 'gala_poster', name: '🪧 Grand Gala & Exhibition Poster', format: 'poster', border: 'artdeco',
      stamps: { waxseal: false, crest: true, watermark: true, photoframe: false, qrbox: false },
      bg: '#0f172a', accent: '#f59e0b', accent2: '#38bdf8', ink: '#f8fafc', font: FONTS[0].css,
      kicker: 'ANNUAL EVENING OF TYPOGRAPHY & DESIGN', title: 'Grand Artisan Gala', subtitle: 'Live Letterpress Demos · Chamber Quartet · Gallery Awards',
      body: 'Celebrate a century of craft printmaking, custom vector fonts, and tactile design inside the Grand Rotunda.',
      meta: 'Saturday, May 16 · 7:00 PM · Riverfront Arts Conservatory', footer: 'RSVP: conservatory.local  ·  Black Tie or Studio Creative',
    },
    {
      id: 'market_sign', name: '🪧 Craft Market & Promo Sign', format: 'poster', border: 'ribbon',
      stamps: { waxseal: false, crest: false, watermark: false, photoframe: false, qrbox: true },
      bg: '#fffbeb', accent: '#9f1239', accent2: '#d97706', ink: '#1e293b', font: FONTS[5].css,
      kicker: '40+ LOCAL MAKERS  ·  FREE ADMISSION', title: 'Weekend Craft Market', subtitle: 'Handmade Prints, Custom Fonts, Ceramics & Botanical Goods',
      body: 'Live letterpress workshops, family craft tables, espresso cart, and acoustic folk music every weekend.',
      meta: 'Saturday & Sunday · 9:00 AM – 4:00 PM · Elm Street Pavilion', footer: 'Downtown Arts District  ·  craftmarket.local',
    },
    {
      id: 'promo_flyer', name: '🎉 Grand Opening VIP Promo Flyer', format: 'flyer', border: 'diamond',
      stamps: { waxseal: true, crest: false, watermark: false, photoframe: false, qrbox: true },
      bg: '#faf5ff', accent: '#5b21b6', accent2: '#f59e0b', ink: '#1e1b4b', font: FONTS[1].css,
      kicker: 'GRAND OPENING CELEBRATION  ·  SAVE 25%', title: 'Studio Launch Week', subtitle: 'Business Identity · Posters · Certificates · Newsletters',
      body: 'Bring this flyer for 25% off your first 300 DPI print run plus a complimentary font specimen booklet and live press tour.',
      meta: 'VIP Code: CRAFT25  ·  Valid Through Month End', footer: 'ABDFG Craft Studio  ·  420 Artisan Way  ·  (555) 014-8920',
    },
    {
      id: 'monthly_cal', name: '📅 Botanical Studio Wall Calendar', format: 'calendar', border: 'botanical',
      stamps: { waxseal: false, crest: false, watermark: false, photoframe: false, qrbox: false },
      bg: '#fefce8', accent: '#166534', accent2: '#ca8a04', ink: '#1c2b22', font: FONTS[0].css,
      kicker: 'SEASONAL STUDIO PLANNER  ·  300 DPI PRINT', title: 'Monthly Calendar', subtitle: 'Editable Day Grid, Notes & Studio Milestones',
      body: 'Double-click any day box or header once placed on your PressCraft page to customize events, fonts, and colors.',
      meta: '1st: Studio Kickoff · 15th: Gallery Night · 22nd: Press Run', footer: 'ABDFG Craft Studio  ·  Botanical Print Series',
    },
    {
      id: 'gallery_pamphlet', name: '🗂️ Artisan Showcase Pamphlet', format: 'pamphlet', border: 'artdeco',
      stamps: { waxseal: true, crest: false, watermark: false, photoframe: false, qrbox: true },
      bg: '#fffbeb', accent: '#7c2d12', accent2: '#f59e0b', ink: '#1c1917', font: FONTS[0].css,
      kicker: 'EXHIBITION & WORKSHOP FOLDED GUIDE', title: 'Artisan Showcase 2026', subtitle: 'Typography · Printmaking · Book Arts · Live Demos',
      body: 'Explore custom font creation, gold-foil certificate embossing, and parametric border drafting throughout the main gallery.',
      meta: '10 AM Calligraphy · 12 PM Foil Seals · 2:30 PM Prepress Lab', footer: '420 Artisan Way  ·  (555) 014-8920  ·  craftstudio.local',
    },
  ];

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function gcd(a, b) { a = Math.abs(Math.round(a)) || 1; b = Math.abs(Math.round(b)) || 1; while (b) { const t = b; b = a % b; a = t; } return a; }

  function spiroPath(cx, cy, R, r, d, steps) {
    const rr = Math.max(2, Number(r) || 12);
    const RR = Math.max(rr + 2, Number(R) || 32);
    const dd = Number(d) || 16;
    const laps = Math.min(18, rr / gcd(RR, rr));
    const n = steps || Math.min(480, Math.max(120, Math.round(laps * 48)));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * Math.PI * 2 * laps;
      const x = cx + (RR - rr) * Math.cos(t) + dd * Math.cos(((RR - rr) / rr) * t);
      const y = cy + (RR - rr) * Math.sin(t) - dd * Math.sin(((RR - rr) / rr) * t);
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ') + ' Z';
  }

  function renderBorderRect(x, y, w, h, styleId, accent, accent2, inset, strokeW, spiro) {
    const pad = inset != null ? inset : 16;
    const sw = strokeW || 1.6;
    const bx = x + pad, by = y + pad, bw = Math.max(20, w - pad * 2), bh = Math.max(20, h - pad * 2);
    if (styleId === 'none') return '';

    if (styleId === 'double') {
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${accent}" stroke-width="${(sw * 1.5).toFixed(1)}"/>
        <rect x="${bx + 6}" y="${by + 6}" width="${bw - 12}" height="${bh - 12}" fill="none" stroke="${accent2}" stroke-width="${(sw * 0.7).toFixed(1)}"/>`;
    }
    if (styleId === 'modern') {
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".35"/>
        <rect x="${bx}" y="${by}" width="${bw}" height="${Math.round(sw * 4.5)}" fill="${accent}"/>
        <rect x="${bx}" y="${by + bh - Math.round(sw * 3)}" width="${bw * 0.45}" height="${Math.round(sw * 3)}" fill="${accent2}"/>`;
    }
    if (styleId === 'artdeco') {
      const c = Math.min(36, bw * 0.14, bh * 0.14);
      const corner = (ox, oy, sx, sy) => `<g transform="translate(${ox},${oy}) scale(${sx},${sy})">
        <path d="M0,${c} L0,0 L${c},0 M6,${c} L6,6 L${c},6 M12,${c * 0.7} L12,12 L${c * 0.7},12" fill="none" stroke="${accent}" stroke-width="${sw}"/>
        <polygon points="0,0 10,0 0,10" fill="${accent2}" opacity=".85"/>
      </g>`;
      return `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="${accent}" stroke-width="${(sw * 0.8).toFixed(1)}" opacity=".7"/>`
        + corner(bx, by, 1, 1) + corner(bx + bw, by, -1, 1) + corner(bx, by + bh, 1, -1) + corner(bx + bw, by + bh, -1, -1);
    }
    if (styleId === 'spirograph') {
      const sp = spiro || { R: 28, r: 10, d: 14 };
      const scale = Math.min(1, bw / 260, bh / 260);
      const R = Math.max(8, sp.R * scale), r = Math.max(3, sp.r * scale), d = Math.max(3, sp.d * scale);
      const cr = Math.min(34, (R - r + d) * 0.85);
      const corners = [[bx + cr, by + cr], [bx + bw - cr, by + cr], [bx + cr, by + bh - cr], [bx + bw - cr, by + bh - cr]];
      const rosettes = corners.map(([cx, cy]) =>
        `<path d="${spiroPath(cx, cy, R, r, d, 160)}" fill="none" stroke="${accent}" stroke-width="${(sw * 0.7).toFixed(1)}" opacity=".92"/>
         <circle cx="${cx}" cy="${cy}" r="${Math.max(2, cr * 0.14).toFixed(1)}" fill="${accent2}"/>`
      ).join('');
      const wave = (yPos) => {
        const pts = [];
        for (let px = bx + cr * 2; px <= bx + bw - cr * 2; px += 4) {
          pts.push(`${pts.length === 0 ? 'M' : 'L'}${px.toFixed(1)},${(yPos + Math.sin((px - bx) * 0.18) * 4).toFixed(1)}`);
        }
        return pts.length ? `<path d="${pts.join(' ')}" fill="none" stroke="${accent2}" stroke-width="${(sw * 0.75).toFixed(1)}" opacity=".8"/>` : '';
      };
      return `<rect x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${bh - 6}" fill="none" stroke="${accent}" stroke-width="1.1" stroke-dasharray="4 3" opacity=".55"/>`
        + rosettes + wave(by + 8) + wave(by + bh - 8);
    }
    if (styleId === 'botanical') {
      const leaf = (ox, oy, sx, sy) => `<g transform="translate(${ox},${oy}) scale(${sx},${sy})" fill="none" stroke="${accent}" stroke-width="${sw}">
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
      return `<path d="${d}" fill="none" stroke="${accent}" stroke-width="${sw}"/>
        <rect x="${bx + 6}" y="${by + 6}" width="${bw - 12}" height="${bh - 12}" fill="none" stroke="${accent2}" stroke-width="1" stroke-dasharray="3 4"/>`;
    }
    if (styleId === 'diamond') {
      const items = [], step = 20;
      const dia = (cx, cy, col) => `<polygon points="${cx},${cy - 5} ${cx + 5},${cy} ${cx},${cy + 5} ${cx - 5},${cy}" fill="${col}"/>`;
      for (let px = bx + 10; px <= bx + bw - 10; px += step) {
        items.push(dia(px, by, ((px / step) | 0) % 2 ? accent : accent2), dia(px, by + bh, ((px / step) | 0) % 2 ? accent2 : accent));
      }
      for (let py = by + 10; py <= by + bh - 10; py += step) {
        items.push(dia(bx, py, ((py / step) | 0) % 2 ? accent : accent2), dia(bx + bw, py, ((py / step) | 0) % 2 ? accent2 : accent));
      }
      return items.join('');
    }
    if (styleId === 'stars') {
      const items = [], step = 26;
      const star = (cx, cy, r, col) => {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? r : r * 0.45, a = (i * Math.PI) / 5 - Math.PI / 2;
          pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
        }
        return `<polygon points="${pts.join(' ')}" fill="${col}"/>`;
      };
      for (let px = bx + 8; px <= bx + bw - 8; px += step) items.push(star(px, by, 6, accent), star(px, by + bh, 6, accent2));
      for (let py = by + 26; py <= by + bh - 26; py += step) items.push(star(bx, py, 6, accent2), star(bx + bw, py, 6, accent));
      return `<rect x="${bx + 9}" y="${by + 9}" width="${bw - 18}" height="${bh - 18}" fill="none" stroke="${accent}" stroke-width="1" opacity=".35"/>` + items.join('');
    }
    if (styleId === 'airmail') {
      const stripes = [], step = 22;
      for (let px = bx; px < bx + bw - 8; px += step) {
        const col = ((px / step) | 0) % 2 === 0 ? accent : accent2;
        stripes.push(`<polygon points="${px},${by} ${px + 12},${by} ${px + 7},${by + 9} ${px - 5},${by + 9}" fill="${col}"/>`);
        stripes.push(`<polygon points="${px},${by + bh - 9} ${px + 12},${by + bh - 9} ${px + 7},${by + bh} ${px - 5},${by + bh}" fill="${col}"/>`);
      }
      return `<g>${stripes.join('')}</g><rect x="${bx}" y="${by + 13}" width="${bw}" height="${bh - 26}" fill="none" stroke="${accent2}" stroke-width="1" opacity=".35"/>`;
    }
    if (styleId === 'stamp') {
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>
        <rect x="${bx + 8}" y="${by + 8}" width="${bw - 16}" height="${bh - 16}" fill="none" stroke="${accent2}" stroke-width="1.2"/>`;
    }
    if (styleId === 'ribbon') {
      const s = 30;
      return `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="${accent}" stroke-width="${sw}"/>
        <polygon points="${bx},${by} ${bx + s},${by} ${bx},${by + s}" fill="${accent}"/>
        <polygon points="${bx + bw},${by} ${bx + bw - s},${by} ${bx + bw},${by + s}" fill="${accent2}"/>
        <polygon points="${bx},${by + bh} ${bx + s},${by + bh} ${bx},${by + bh - s}" fill="${accent2}"/>
        <polygon points="${bx + bw},${by + bh} ${bx + bw - s},${by + bh} ${bx + bw},${by + bh - s}" fill="${accent}"/>`;
    }
    return '';
  }

  function dividerSvg(cx, y, width, accent, accent2, styleId, spiro) {
    const hw = width / 2;
    if (styleId === 'spirograph') {
      const sp = spiro || { R: 28, r: 10, d: 14 };
      return `<line x1="${cx - hw}" y1="${y}" x2="${cx - 18}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".6"/>
        <path d="${spiroPath(cx, y, sp.R * 0.45, sp.r * 0.45, sp.d * 0.45, 110)}" fill="none" stroke="${accent2}" stroke-width="1.1"/>
        <line x1="${cx + 18}" y1="${y}" x2="${cx + hw}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".6"/>`;
    }
    return `<line x1="${cx - hw}" y1="${y}" x2="${cx - 12}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".65"/>
      <polygon points="${cx},${y - 5} ${cx + 7},${y} ${cx},${y + 5} ${cx - 7},${y}" fill="${accent2}"/>
      <line x1="${cx + 12}" y1="${y}" x2="${cx + hw}" y2="${y}" stroke="${accent}" stroke-width="1.2" opacity=".65"/>`;
  }

  function guidesSvg(w, h, fold) {
    const m = 10;
    let g = `<g stroke="#0ea5e9" stroke-width="0.9" stroke-dasharray="4 3" opacity=".7" fill="none"><rect x="${m}" y="${m}" width="${w - m * 2}" height="${h - m * 2}"/>`;
    if (fold === 'trifold') {
      const p = w / 3;
      g += `<line x1="${p.toFixed(1)}" y1="0" x2="${p.toFixed(1)}" y2="${h}" stroke="#ef4444"/><line x1="${(p * 2).toFixed(1)}" y1="0" x2="${(p * 2).toFixed(1)}" y2="${h}" stroke="#ef4444"/>`;
    }
    return g + '</g>';
  }

  function stampsSvg(cfg, w, h) {
    const st = cfg.stamps || {};
    const { accent, accent2, ink, font } = cfg;
    const sp = cfg.spiro || { R: 28, r: 10, d: 14 };
    let out = '';
    if (st.watermark) {
      const sc = Math.min(w, h) * 0.36 / Math.max(20, sp.R);
      out += `<path d="${spiroPath(w / 2, h / 2, sp.R * sc, sp.r * sc, sp.d * sc, 240)}" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".13"/>`;
    }
    if (st.crest) {
      const init = (cfg.title || 'CS').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
      out += `<g transform="translate(${w / 2}, 58)">
        <circle r="22" fill="${cfg.bg}" stroke="${accent}" stroke-width="1.8"/>
        <circle r="17" fill="none" stroke="${accent2}" stroke-width="0.9" stroke-dasharray="2 2"/>
        <text y="6" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="14" font-weight="700">${esc(init)}</text>
      </g>`;
    }
    if (st.waxseal) {
      const sx = w - 62, sy = h - 62;
      out += `<g transform="translate(${sx},${sy})">
        <circle r="24" fill="${accent}" opacity=".9"/>
        <circle r="18" fill="none" stroke="${cfg.bg}" stroke-width="1.4" opacity=".8"/>
        <text y="5" text-anchor="middle" fill="${cfg.bg}" font-family="${esc(font)}" font-size="11" font-weight="700">SEAL</text>
      </g>`;
    }
    if (st.photoframe) {
      const pw = Math.min(260, w * 0.56), ph = Math.min(130, h * 0.24), px = (w - pw) / 2, py = h * 0.56;
      out += `<g>
        <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="4" fill="${accent}" opacity=".1" stroke="${accent}" stroke-width="1.4"/>
        <rect x="${px + 5}" y="${py + 5}" width="${pw - 10}" height="${ph - 10}" rx="2" fill="none" stroke="${accent2}" stroke-width="0.9" stroke-dasharray="4 3"/>
        <text x="${w / 2}" y="${py + ph / 2 + 4}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="11" font-weight="600">PHOTO / ART FRAME</text>
      </g>`;
    }
    if (st.qrbox) {
      const qx = 38, qy = h - 98;
      out += `<g transform="translate(${qx},${qy})">
        <rect width="58" height="58" rx="4" fill="#fff" stroke="${accent}" stroke-width="1.3"/>
        <rect x="7" y="7" width="14" height="14" fill="none" stroke="${ink}" stroke-width="2.5"/>
        <rect x="37" y="7" width="14" height="14" fill="none" stroke="${ink}" stroke-width="2.5"/>
        <rect x="7" y="37" width="14" height="14" fill="none" stroke="${ink}" stroke-width="2.5"/>
        <rect x="26" y="26" width="8" height="8" fill="${accent}"/>
        <rect x="39" y="39" width="10" height="10" fill="${ink}"/>
        <text x="29" y="70" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="8.5" font-weight="700">SCAN QR</text>
      </g>`;
    }
    return out;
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

  function renderTemplateSvg(cfg, side) {
    const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
    const w = fmt.w, h = fmt.h;
    const th = ensureTheme(cfg);
    const bg = th.paper, accent = th.primary, accent2 = th.secondary, ink = th.body, headInk = th.heading, surf = th.surface, borderCol = th.border, muted = th.muted;
    const { font, border, panelBorders, showGuides, elementMode, borderInset, borderWeight, spiro } = cfg;
    const isBack = side === 'back';
    const ins = borderInset != null ? borderInset : (fmt.id === 'bcard' ? 12 : 18);
    const sw = borderWeight || 1.6;

    if (elementMode === 'border-only') {
      const bSvg = panelBorders && fmt.id === 'brochure'
        ? [0, 1, 2].map((i) => renderBorderRect(i * (w / 3), 0, w / 3, h, border, borderCol, accent2, 12, sw, spiro)).join('')
        : renderBorderRect(0, 0, w, h, border, borderCol, accent2, ins, sw, spiro);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bSvg}${showGuides ? guidesSvg(w, h, fmt.fold) : ''}</svg>`;
    }
    if (elementMode === 'banner-only') {
      const bh = 130;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${bh}" width="${w}" height="${bh}">
        <rect x="6" y="6" width="${w - 12}" height="${bh - 12}" rx="8" fill="${bg}"/>
        ${renderBorderRect(0, 0, w, bh, border, borderCol, accent2, 10, sw, spiro)}
        <text x="${w / 2}" y="42" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="11" letter-spacing="3" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="${w / 2}" y="82" text-anchor="middle" fill="${headInk}" font-family="${esc(font)}" font-size="32" font-weight="700">${esc(cfg.title)}</text>
        <text x="${w / 2}" y="106" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="13" font-style="italic">${esc(cfg.subtitle)}</text>
      </svg>`;
    }
    if (elementMode === 'divider-only') {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 48" width="${w}" height="48">${dividerSvg(w / 2, 24, w - 60, borderCol, accent2, border, spiro)}</svg>`;
    }
    if (elementMode === 'table-section') {
      const thTbl = ensureTheme(cfg);
      const bInk = thTbl.badgeInk || '#ffffff';
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 190" width="420" height="190">`
        + `<rect x="4" y="4" width="412" height="182" rx="8" fill="${bg}" stroke="${borderCol}" stroke-width="1.5"/>`
        + `<rect x="4" y="4" width="412" height="36" rx="8" fill="${accent}"/>`
        + `<text x="20" y="27" font-family="${esc(font)}" font-size="13" font-weight="700" fill="${bInk}">MINI SECTION · ${esc(cfg.title || 'Schedule / Details Table')}</text>`
        + `<text x="20" y="64" font-family="${esc(font)}" font-size="12" font-weight="700" fill="${ink}">Time / Item</text><text x="165" y="64" font-family="${esc(font)}" font-size="12" font-weight="700" fill="${ink}">Description</text><text x="345" y="64" font-family="${esc(font)}" font-size="12" font-weight="700" fill="${ink}">Notes</text>`
        + `<line x1="12" y1="74" x2="408" y2="74" stroke="${borderCol}" stroke-width="1"/>`
        + `<text x="20" y="98" font-family="${esc(font)}" font-size="11.5" fill="${ink}">4:00 PM</text><text x="165" y="98" font-family="${esc(font)}" font-size="11.5" fill="${ink}">Welcome &amp; Reception</text><text x="345" y="98" font-family="${esc(font)}" font-size="11.5" fill="${muted}">Main Hall</text>`
        + `<text x="20" y="128" font-family="${esc(font)}" font-size="11.5" fill="${ink}">5:30 PM</text><text x="165" y="128" font-family="${esc(font)}" font-size="11.5" fill="${ink}">Dinner &amp; Toast</text><text x="345" y="128" font-family="${esc(font)}" font-size="11.5" fill="${muted}">Pavilion</text>`
        + `<text x="20" y="158" font-family="${esc(font)}" font-size="11.5" fill="${ink}">7:30 PM</text><text x="165" y="158" font-family="${esc(font)}" font-size="11.5" fill="${ink}">Music &amp; Celebration</text><text x="345" y="158" font-family="${esc(font)}" font-size="11.5" fill="${muted}">Garden</text>`
        + `</svg>`;
    }

    let inner = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
    // Optional Image-to-Template background or framed hero window
    if (cfg.refImage && cfg.refImage.src) {
      const rm = cfg.refImage.mode || 'hero';
      const rop = cfg.refImage.opacity != null ? Number(cfg.refImage.opacity) : (rm === 'trace' ? 0.35 : rm === 'bg' ? 0.28 : 0.95);
      if (rm === 'bg' || rm === 'trace') {
        inner += `<image href="${esc(cfg.refImage.src)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" opacity="${rop.toFixed(2)}"/>`;
      } else if (rm === 'hero') {
        const hw = Math.round(w * 0.72), hh = Math.round(h * 0.32), hx = Math.round((w - hw) / 2), hy = Math.round(h * 0.09);
        inner += `<rect x="${hx - 4}" y="${hy - 4}" width="${hw + 8}" height="${hh + 8}" rx="6" fill="${surf}" stroke="${borderCol}" stroke-width="1.6"/>`
          + `<image href="${esc(cfg.refImage.src)}" x="${hx}" y="${hy}" width="${hw}" height="${hh}" preserveAspectRatio="xMidYMid slice" opacity="${rop.toFixed(2)}"/>`;
      }
    }
    if (fmt.id === 'brochure' && panelBorders) {
      const pw = w / 3;
      inner += [0, 1, 2].map((i) => renderBorderRect(i * pw, 0, pw, h, border, borderCol, accent2, 12, sw, spiro)).join('');
    } else {
      inner += renderBorderRect(0, 0, w, h, border, borderCol, accent2, ins, sw, spiro);
    }

    inner += stampsSvg(cfg, w, h);

    if (fmt.id === 'postcard') {
      if (!isBack) {
        inner += `<text x="${w / 2}" y="${h * 0.27}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" letter-spacing="3.5" font-weight="700">${esc(cfg.kicker)}</text>
          <text x="${w / 2}" y="${h * 0.48}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="44" font-weight="700">${esc(cfg.title)}</text>
          ${dividerSvg(w / 2, h * 0.56, 200, accent, accent2, border, spiro)}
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
        const sp = spiro || { R: 38, r: 13, d: 20 };
        inner += `<path d="${spiroPath(w / 2, h / 2 - 14, sp.R * 1.4, sp.r * 1.4, sp.d * 1.4, 180)}" fill="none" stroke="${accent}" stroke-width="1.2" opacity=".5"/>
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
        const tLines = wrapLines(col.t, 16).slice(0, 2);
        const lines = wrapLines(col.b, 24).slice(0, 8);
        const tBase = i === 2 ? 220 : 122;
        const divY = tBase + tLines.length * 24 + 8;
        inner += `<text x="${cx}" y="72" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="9.5" letter-spacing="1.6" font-weight="700">${esc(col.k)}</text>
          ${tLines.map((tl, ti) => `<text x="${cx}" y="${tBase + ti * 24}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="${i === 2 ? 22 : 16}" font-weight="700">${esc(tl)}</text>`).join('')}
          ${dividerSvg(cx, divY, 120, accent, accent2, border, spiro)}
          ${lines.map((ln, li) => `<text x="${cx}" y="${divY + 32 + li * 21}" text-anchor="middle" fill="${ink}" opacity=".85" font-family="${esc(font)}" font-size="12">${esc(ln)}</text>`).join('')}`;
      });
    } else if (fmt.id === 'newsletter') {
      const colLines = wrapLines(cfg.body + ' ' + cfg.body, 36);
      const leftLines = colLines.slice(0, 10), rightLines = colLines.slice(10, 20);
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
    } else if (fmt.id === 'certificate') {
      const bodyLines = wrapLines(cfg.body, 58).slice(0, 4);
      inner += `<text x="${w / 2}" y="92" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="12" letter-spacing="3.5" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="${w / 2}" y="164" text-anchor="middle" fill="${headInk}" font-family="${esc(font)}" font-size="46" font-weight="700">${esc(cfg.title)}</text>
        ${dividerSvg(w / 2, 194, 280, accent, accent2, border, spiro)}
        <text x="${w / 2}" y="246" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="24" font-style="italic">${esc(cfg.subtitle)}</text>
        <line x1="${w * 0.24}" y1="262" x2="${w * 0.76}" y2="262" stroke="${accent2}" stroke-width="1.2" opacity=".6"/>
        ${bodyLines.map((ln, i) => `<text x="${w / 2}" y="${302 + i * 24}" text-anchor="middle" fill="${ink}" opacity=".88" font-family="${esc(font)}" font-size="14">${esc(ln)}</text>`).join('')}
        <rect x="${w * 0.2}" y="${h - 210}" width="${w * 0.6}" height="40" rx="6" fill="${surf}" stroke="${accent2}" stroke-width="1"/>
        <text x="${w / 2}" y="${h - 185}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="12.5" font-weight="600">${esc(cfg.meta)}</text>
        <line x1="96" y1="${h - 102}" x2="290" y2="${h - 102}" stroke="${accent}" stroke-width="1.3"/>
        <line x1="${w - 290}" y1="${h - 102}" x2="${w - 96}" y2="${h - 102}" stroke="${accent}" stroke-width="1.3"/>
        <text x="${w / 2}" y="${h - 74}" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="11.5" font-weight="700">${esc(cfg.footer)}</text>`;
    } else if (fmt.id === 'forms') {
      const bInk = th.badgeInk || '#ffffff';
      const rows = [
        ['Custom Typography & Vector Layout', '1', '$450.00', '$450.00'],
        ['300 DPI Print Production & Proofing', '250', '$2.40', '$600.00'],
        ['Foil Seal & Bindery Finishing', '1', '$180.00', '$180.00'],
        ['TOTAL DUE', '', '', '$1,230.00'],
      ];
      inner += `<rect x="28" y="28" width="${w - 56}" height="84" rx="4" fill="${accent}"/>
        <text x="48" y="64" fill="${bInk}" font-family="${esc(font)}" font-size="24" font-weight="700">${esc(cfg.title)}</text>
        <text x="48" y="92" fill="${bInk}" opacity=".86" font-family="${esc(font)}" font-size="11" letter-spacing="1.6">${esc(cfg.kicker)}</text>
        <rect x="28" y="128" width="${w - 56}" height="58" rx="4" fill="${surf}" stroke="${borderCol}" stroke-width="1"/>
        <text x="44" y="152" fill="${ink}" font-family="${esc(font)}" font-size="12.5" font-weight="700">${esc(cfg.subtitle)}</text>
        <text x="44" y="174" fill="${muted}" font-family="${esc(font)}" font-size="11">${esc(cfg.body.slice(0, 74))}</text>
        <rect x="28" y="206" width="${w - 56}" height="34" fill="${accent}"/>
        <text x="44" y="228" fill="${bInk}" font-family="${esc(font)}" font-size="11.5" font-weight="700">DESCRIPTION</text>
        <text x="${w - 230}" y="228" fill="${bInk}" font-family="${esc(font)}" font-size="11.5" font-weight="700">QTY</text>
        <text x="${w - 170}" y="228" fill="${bInk}" font-family="${esc(font)}" font-size="11.5" font-weight="700">RATE</text>
        <text x="${w - 44}" y="228" text-anchor="end" fill="${bInk}" font-family="${esc(font)}" font-size="11.5" font-weight="700">AMOUNT</text>
        ${rows.map((r, idx) => {
          const ry = 240 + idx * 42;
          const isTot = idx === rows.length - 1;
          return `<rect x="28" y="${ry}" width="${w - 56}" height="42" fill="${isTot ? surf : (idx % 2 ? '#ffffff' : bg)}" stroke="${borderCol}" stroke-width="0.6" opacity=".95"/>
            <text x="44" y="${ry + 26}" fill="${ink}" font-family="${esc(font)}" font-size="12" font-weight="${isTot ? '700' : '400'}">${esc(r[0])}</text>
            <text x="${w - 230}" y="${ry + 26}" fill="${ink}" font-family="${esc(font)}" font-size="12">${r[1]}</text>
            <text x="${w - 170}" y="${ry + 26}" fill="${ink}" font-family="${esc(font)}" font-size="12">${r[2]}</text>
            <text x="${w - 44}" y="${ry + 26}" text-anchor="end" fill="${isTot ? accent : ink}" font-family="${esc(font)}" font-size="12" font-weight="${isTot ? '700' : '400'}">${r[3]}</text>`;
        }).join('')}
        <rect x="28" y="${h - 168}" width="${w - 56}" height="64" rx="5" fill="${surf}" stroke="${accent2}" stroke-width="1" stroke-dasharray="4 3"/>
        <text x="${w / 2}" y="${h - 131}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="13" font-weight="700">${esc(cfg.meta)}</text>
        <text x="${w / 2}" y="${h - 56}" text-anchor="middle" fill="${muted}" font-family="${esc(font)}" font-size="11">${esc(cfg.footer)}</text>`;
    } else if (fmt.id === 'calendar') {
      const bInk = th.badgeInk || '#ffffff';
      const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      const gx = 36, gy = 148, gw = w - 72, gh = h - 226;
      const cw = gw / 7, ch = (gh - 28) / 5;
      let cells = `<rect x="${gx}" y="${gy}" width="${gw}" height="28" fill="${accent}"/>`;
      days.forEach((d, i) => { cells += `<text x="${gx + i * cw + cw / 2}" y="${gy + 19}" text-anchor="middle" fill="${bInk}" font-family="${esc(font)}" font-size="11" font-weight="700">${d}</text>`; });
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 7; c++) {
          const dn = r * 7 + c + 1;
          const cx0 = gx + c * cw, cy0 = gy + 28 + r * ch;
          cells += `<rect x="${cx0}" y="${cy0}" width="${cw}" height="${ch}" fill="${dn <= 31 ? '#ffffff' : surf}" stroke="${borderCol}" stroke-width="0.7" opacity=".92"/>`;
          if (dn <= 31) {
            cells += `<text x="${cx0 + 7}" y="${cy0 + 18}" fill="${ink}" font-family="${esc(font)}" font-size="12" font-weight="700">${dn}</text>`;
            if (dn === 1 || dn === 15 || dn === 22) {
              const lbl = dn === 1 ? 'Kickoff' : dn === 15 ? 'Gallery' : 'Press Run';
              cells += `<rect x="${cx0 + 5}" y="${cy0 + 26}" width="${cw - 10}" height="16" rx="3" fill="${accent2}" opacity=".22"/><text x="${cx0 + 9}" y="${cy0 + 38}" fill="${accent}" font-family="${esc(font)}" font-size="9.5" font-weight="600">${lbl}</text>`;
            }
          }
        }
      }
      inner += `<text x="${w / 2}" y="66" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="11" letter-spacing="3" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="${w / 2}" y="114" text-anchor="middle" fill="${headInk}" font-family="${esc(font)}" font-size="36" font-weight="700">${esc(cfg.title)}</text>
        ${cells}
        <text x="${w / 2}" y="${h - 40}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="11" font-weight="700">${esc(cfg.footer)}</text>`;
    } else if (fmt.id === 'letterhead') {
      const bodyLines = wrapLines(cfg.body, 56).slice(0, 6);
      inner += `<text x="58" y="84" fill="${accent2}" font-family="${esc(font)}" font-size="10.5" letter-spacing="2.8" font-weight="700">${esc(cfg.kicker)}</text>
        <text x="58" y="124" fill="${headInk}" font-family="${esc(font)}" font-size="30" font-weight="700">${esc(cfg.title)}</text>
        <text x="58" y="148" fill="${muted}" font-family="${esc(font)}" font-size="13" font-style="italic">${esc(cfg.subtitle)}</text>
        <line x1="58" y1="166" x2="${w - 58}" y2="166" stroke="${accent}" stroke-width="2"/>
        <text x="58" y="214" fill="${muted}" font-family="${esc(font)}" font-size="12">${esc(cfg.meta)}</text>
        ${bodyLines.map((ln, i) => `<text x="58" y="${258 + i * 24}" fill="${ink}" font-family="${esc(font)}" font-size="13.5">${esc(ln)}</text>`).join('')}
        <line x1="58" y1="${h - 78}" x2="${w - 58}" y2="${h - 78}" stroke="${accent2}" stroke-width="1"/>
        <text x="${w / 2}" y="${h - 54}" text-anchor="middle" fill="${muted}" font-family="${esc(font)}" font-size="11">${esc(cfg.footer)}</text>`;
    } else {
      if (isBack && fmt.fold === 'card') {
        const bodyLines = wrapLines(cfg.body, 36).slice(0, 8);
        inner += `<text x="${w / 2}" y="130" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" letter-spacing="3" font-weight="700">INSIDE MESSAGE</text>
          ${dividerSvg(w / 2, 154, 180, accent, accent2, border, spiro)}
          ${bodyLines.map((ln, i) => `<text x="${w / 2}" y="${214 + i * 28}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="16">${esc(ln)}</text>`).join('')}
          <text x="${w / 2}" y="${h - 170}" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="14" font-style="italic">${esc(cfg.meta)}</text>
          <text x="${w / 2}" y="${h - 90}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12.5" font-weight="700">${esc(cfg.footer)}</text>`;
      } else {
        const bodyLines = wrapLines(cfg.body, 38).slice(0, 5);
        inner += `<text x="${w / 2}" y="132" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" letter-spacing="3.2" font-weight="700">${esc(cfg.kicker)}</text>
          <text x="${w / 2}" y="220" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="44" font-weight="700">${esc(cfg.title)}</text>
          <text x="${w / 2}" y="266" text-anchor="middle" fill="${accent2}" font-family="${esc(font)}" font-size="18" font-style="italic">${esc(cfg.subtitle)}</text>
          ${dividerSvg(w / 2, 306, 220, accent, accent2, border, spiro)}
          ${bodyLines.map((ln, i) => `<text x="${w / 2}" y="${358 + i * 26}" text-anchor="middle" fill="${ink}" opacity=".88" font-family="${esc(font)}" font-size="14.5">${esc(ln)}</text>`).join('')}
          <rect x="64" y="${h - 196}" width="${w - 128}" height="68" rx="8" fill="${accent}" opacity=".09" stroke="${accent}" stroke-width="1"/>
          <text x="${w / 2}" y="${h - 157}" text-anchor="middle" fill="${ink}" font-family="${esc(font)}" font-size="13" font-weight="600">${esc(cfg.meta)}</text>
          <text x="${w / 2}" y="${h - 74}" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="12" font-weight="700">${esc(cfg.footer)}</text>`;
      }
    }

    if (Array.isArray(cfg.objects) && cfg.objects.length) {
      inner += renderObjectsSvg(cfg.objects, cfg._selId || null);
    }
    if (showGuides) inner += guidesSvg(w, h, fmt.fold);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
  }

  /* --- v3 Interactive Objects, Shapes & Custom Template Builder --- */
  const STUDIO_SHAPES = [
    { type: 'rect', label: 'Rectangle', icon: '▭', w: 150, h: 90, fill: '#0d7377', stroke: '#ffffff', sw: 1.5, text: '' },
    { type: 'pill', label: 'Rounded Pill', icon: '⬭', w: 170, h: 48, fill: '#0d7377', stroke: '#14b8a6', sw: 1.5, text: 'FEATURED' },
    { type: 'circle', label: 'Circle / Oval', icon: '◯', w: 110, h: 110, fill: '#14b8a6', stroke: '#0f172a', sw: 1.5, text: '' },
    { type: 'triangle', label: 'Triangle', icon: '△', w: 110, h: 100, fill: '#f59e0b', stroke: '#1e293b', sw: 1.5, text: '' },
    { type: 'diamond', label: 'Diamond', icon: '◇', w: 100, h: 100, fill: '#0ea5e9', stroke: '#0f172a', sw: 1.5, text: '' },
    { type: 'hexagon', label: 'Hexagon', icon: '⬡', w: 110, h: 100, fill: '#6366f1', stroke: '#ffffff', sw: 1.5, text: '' },
    { type: 'star', label: '5-Pt Star', icon: '★', w: 105, h: 105, fill: '#f59e0b', stroke: '#78350f', sw: 1.4, text: '' },
    { type: 'seal', label: '10-Pt Seal', icon: '✸', w: 112, h: 112, fill: '#0d7377', stroke: '#ffffff', sw: 1.5, text: 'NEW\n2026' },
    { type: 'arrow', label: 'Arrow', icon: '➔', w: 140, h: 64, fill: '#0d7377', stroke: '#0f172a', sw: 1.2, text: '' },
    { type: 'ribbon', label: 'Ribbon Banner', icon: '🎀', w: 220, h: 46, fill: '#b45309', stroke: '#fef3c7', sw: 1.4, text: 'SPECIAL EDITION' },
    { type: 'callout', label: 'Quote Box', icon: '❝', w: 230, h: 86, fill: '#f0fdfa', stroke: '#0d7377', sw: 1.6, text: '“Add your pull quote here”', textColor: '#0f172a' },
    { type: 'textbox', label: 'Text Block', icon: 'T', w: 210, h: 52, fill: 'none', stroke: 'none', sw: 0, text: 'Custom Headline', textColor: '#0f172a', fontSize: 22 },
    { type: 'photo', label: 'Photo Frame', icon: '🖼️', w: 170, h: 120, fill: '#e2e8f0', stroke: '#0d7377', sw: 2, text: 'PHOTO' },
    { type: 'spiro', label: 'Spiro Medallion', icon: '✳', w: 110, h: 110, fill: 'none', stroke: '#0d7377', sw: 1.3, text: '' },
    { type: 'rule', label: 'Divider Line', icon: '━', w: 240, h: 12, fill: 'none', stroke: '#0d7377', sw: 2.5, text: '' },
    { type: 'qr', label: 'QR Badge', icon: '▦', w: 78, h: 78, fill: '#ffffff', stroke: '#0f172a', sw: 1.4, text: '' },
  ];

  function starPolygon(cx, cy, rOut, rIn, pts) {
    const arr = [];
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 ? rIn : rOut;
      const a = (-90 + (180 * i) / pts) * Math.PI / 180;
      arr.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return arr.join(' ');
  }

  function renderOneObjSvg(o, isSel) {
    const w = Math.max(10, Number(o.w) || 100), h = Math.max(6, Number(o.h) || 60);
    const x = Number(o.x) || 0, y = Number(o.y) || 0;
    const rot = Number(o.rot) || 0, op = o.opacity != null ? Number(o.opacity) : 1;
    const fill = o.fill || 'none', stroke = o.stroke || 'none', sw = Number(o.sw) || 0;
    const hw = w / 2, hh = h / 2;
    let body = '';
    if (o.type === 'rect') body = `<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="5" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'pill') body = `<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="${hh}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'circle') body = `<ellipse cx="0" cy="0" rx="${hw}" ry="${hh}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'triangle') body = `<polygon points="0,${-hh} ${hw},${hh} ${-hw},${hh}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'diamond') body = `<polygon points="0,${-hh} ${hw},0 0,${hh} ${-hw},0" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'hexagon') {
      const pts = Array.from({ length: 6 }, (_, i) => { const a = (60 * i - 30) * Math.PI / 180; return `${(hw * Math.cos(a)).toFixed(1)},${(hh * Math.sin(a)).toFixed(1)}`; }).join(' ');
      body = `<polygon points="${pts}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    } else if (o.type === 'star') body = `<polygon points="${starPolygon(0, 0, Math.min(hw, hh), Math.min(hw, hh) * 0.42, 5)}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'seal') body = `<polygon points="${starPolygon(0, 0, Math.min(hw, hh), Math.min(hw, hh) * 0.78, 10)}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'arrow') body = `<polygon points="${-hw},${-hh * 0.4} ${hw * 0.25},${-hh * 0.4} ${hw * 0.25},${-hh} ${hw},0 ${hw * 0.25},${hh} ${hw * 0.25},${hh * 0.4} ${-hw},${hh * 0.4}" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'ribbon') body = `<polygon points="${-hw},${-hh} ${hw},${-hh} ${hw - 14},0 ${hw},${hh} ${-hw},${hh} ${-hw + 14},0" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
    else if (o.type === 'callout') body = `<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="10" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}" stroke-dasharray="4 2"/>`;
    else if (o.type === 'photo') body = `<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="4" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/><line x1="${-hw}" y1="${-hh}" x2="${hw}" y2="${hh}" stroke="${esc(stroke)}" stroke-width="0.9" opacity=".45"/><line x1="${hw}" y1="${-hh}" x2="${-hw}" y2="${hh}" stroke="${esc(stroke)}" stroke-width="0.9" opacity=".45"/>`;
    else if (o.type === 'spiro') body = `<path d="${spiroPath(0, 0, Math.min(hw, hh) * 0.65, Math.min(hw, hh) * 0.24, Math.min(hw, hh) * 0.34, 200)}" fill="none" stroke="${esc(stroke)}" stroke-width="${Math.max(0.8, sw)}"/>`;
    else if (o.type === 'rule') body = `<line x1="${-hw}" y1="0" x2="${hw}" y2="0" stroke="${esc(stroke)}" stroke-width="${Math.max(1, sw)}" stroke-linecap="round"/>`;
    else if (o.type === 'qr') {
      let cells = `<rect x="${-hw}" y="${-hh}" width="${w}" height="${h}" rx="4" fill="${esc(fill)}" stroke="${esc(stroke)}" stroke-width="${sw}"/>`;
      const s = Math.min(w, h) / 7;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
        if ((r < 2 && c < 2) || (r < 2 && c > 2) || (r > 2 && c < 2) || ((r * 7 + c * 3) % 2 === 0)) {
          cells += `<rect x="${(-2.5 + c) * s}" y="${(-2.5 + r) * s}" width="${s * 0.85}" height="${s * 0.85}" fill="${esc(stroke)}"/>`;
        }
      }
      body = cells;
    }

    if (o.text) {
      const lines = String(o.text).split('\n');
      const fs = Number(o.fontSize) || (o.type === 'seal' ? 12 : 14);
      const tc = o.textColor || (fill === 'none' || fill === '#f0fdfa' || fill === '#ffffff' || fill === '#e2e8f0' ? '#0f172a' : '#ffffff');
      const lh = fs * 1.2;
      const startY = -((lines.length - 1) * lh) / 2 + fs * 0.35;
      body += lines.map((ln, idx) => `<text x="0" y="${(startY + idx * lh).toFixed(1)}" text-anchor="middle" fill="${esc(tc)}" font-family="Segoe UI, system-ui, sans-serif" font-size="${fs}" font-weight="700">${esc(ln)}</text>`).join('');
    }
    const selBox = isSel
      ? `<rect x="${-hw - 4}" y="${-hh - 4}" width="${w + 8}" height="${h + 8}" fill="none" stroke="#14b8a6" stroke-width="1.8" stroke-dasharray="5 3" rx="4"/>`
        + `<line x1="0" y1="${-hh - 4}" x2="0" y2="${-hh - 22}" stroke="#14b8a6" stroke-width="1.5"/>`
        + `<circle data-cst-rotate="${esc(o.id)}" cx="0" cy="${-hh - 25}" r="6" fill="#0d7377" stroke="#ffffff" stroke-width="1.6" style="cursor:grab"/>`
        + `<rect data-cst-resize="${esc(o.id)}" x="${hw - 1}" y="${hh - 1}" width="11" height="11" rx="2" fill="#14b8a6" stroke="#ffffff" stroke-width="1.5" style="cursor:nwse-resize"/>`
      : '';
    return `<g data-cst-obj="${esc(o.id)}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot})" opacity="${op}" style="cursor:move">${body}${selBox}</g>`;
  }

  function renderObjectsSvg(objects, selId) {
    return (objects || []).map((o) => renderOneObjSvg(o, selId && o.id === selId)).join('');
  }

  const CUSTOM_TPL_KEY = 'craft-studio-custom-templates-v1';
  function loadCustomTemplates() {
    try { const arr = JSON.parse(localStorage.getItem(CUSTOM_TPL_KEY) || '[]'); return Array.isArray(arr) ? arr : []; }
    catch { return []; }
  }
  function saveCustomTemplates(arr) {
    try { localStorage.setItem(CUSTOM_TPL_KEY, JSON.stringify(arr.slice(0, 40))); } catch {}
  }

  function renderEnvelopeSvg(cfg) {
    const w = 570, h = 248;
    const { bg, accent, accent2, ink, font, border, spiro } = cfg;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="${bg}"/>
      ${renderBorderRect(0, 0, w, h, border === 'none' ? 'double' : border, accent, accent2, 10, 1.4, spiro)}
      <text x="36" y="48" fill="${accent}" font-family="${esc(font)}" font-size="13" font-weight="700">${esc(cfg.title)}</text>
      <text x="36" y="66" fill="${ink}" opacity=".75" font-family="${esc(font)}" font-size="10.5">${esc((cfg.meta || '').slice(0, 42))}</text>
      <rect x="${w - 84}" y="26" width="52" height="62" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="3 3"/>
      <text x="${w - 58}" y="61" text-anchor="middle" fill="${accent}" font-family="${esc(font)}" font-size="8.5" font-weight="700">STAMP</text>
      <text x="200" y="142" fill="${ink}" font-family="${esc(font)}" font-size="14" font-weight="600">Recipient Name</text>
      <text x="200" y="164" fill="${ink}" opacity=".8" font-family="${esc(font)}" font-size="12.5">123 Studio Lane, Suite 4</text>
      <text x="200" y="184" fill="${ink}" opacity=".8" font-family="${esc(font)}" font-size="12.5">Anytown, USA 97205</text>
    </svg>`;
  }

  function svgToPngBlob(svgStr, scale) {
    const s = scale || 2.5;
    const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svgStr);
    const w = Math.round((m ? Number(m[1]) : 600) * s), h = Math.round((m ? Number(m[2]) : 400) * s);
    return new Promise((ok, no) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        c.toBlob((b) => (b ? ok(b) : no(new Error('PNG export failed'))), 'image/png');
      };
      img.onerror = () => no(new Error('SVG rasterize failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
  }

  function downloadBlob(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.dataset.craftPass = '1';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  function openPrintSheet(cfg, side) {
    const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
    const svg = renderTemplateSvg(cfg, side);
    const count = fmt.printUp || 1;
    const cols = count === 10 ? 2 : count >= 2 ? 2 : 1;
    const w = window.open('', '_blank');
    if (!w) return;
    const cells = Array.from({ length: count }, () => `<div class="cell">${svg}</div>`).join('');
    w.document.write(`<!doctype html><html><head><title>Print ${esc(fmt.name)}</title><style>
      @page{margin:0.35in}body{margin:0;background:#fff;font-family:system-ui}
      .sheet{display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;max-width:8in;margin:0 auto}
      .cell{border:0.5px dashed #ccc}.cell svg{width:100%;height:auto;display:block}
      @media print{.bar{display:none}}
      .bar{padding:10px;background:#0f172a;color:#fff;display:flex;gap:10px;align-items:center;margin-bottom:12px}
      .bar button{padding:6px 14px;border-radius:6px;border:0;background:#2563eb;color:#fff;font:600 13px inherit;cursor:pointer}
    </style></head><body><div class="bar"><strong>${esc(fmt.name)} · ${count}-up Print Sheet</strong><button onclick="window.print()">🖨 Print / Save PDF</button></div><div class="sheet">${cells}</div></body></html>`);
    w.document.close();
  }

  /* --- Visio / FlowCraft-Inspired Studio Modal UI --- */
  function open(opts) {
    if (typeof document === 'undefined') return null;
    const options = opts && typeof opts === 'object' ? opts : {};
    const existing = document.getElementById('craft-st-overlay');
    if (existing) existing.remove();

    const oldCss = document.getElementById('craft-st-css');
    if (oldCss) oldCss.remove();
    const st = document.createElement('style');
    st.id = 'craft-st-css';
    st.textContent = `
#craft-st-overlay{position:fixed;inset:0;z-index:2147483050;background:rgba(9,13,22,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:10px;font:12.5px/1.35 "Segoe UI Variable","Segoe UI",system-ui,sans-serif;color:#e2e8f0}
#craft-st-win{width:98vw;height:95vh;max-width:1680px;background:#0b1120;border:1px solid #263248;border-radius:12px;box-shadow:0 28px 80px rgba(0,0,0,.65);display:flex;flex-direction:column;overflow:hidden}
/* Compact Visio-style Top Command Ribbon */
.cst-top{min-height:44px;flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:4px 8px;background:#111827;border-bottom:1px solid #1f2937}
.cst-top::-webkit-scrollbar{display:none}
.cst-brand{display:flex;align-items:center;gap:7px;font-weight:700;font-size:13.5px;color:#fff;padding-right:8px;border-right:1px solid #263248;white-space:nowrap}
.cst-brand span.dot{width:8px;height:8px;border-radius:50%;background:#14b8a6;box-shadow:0 0 8px #14b8a6}
.cst-seg{display:inline-flex;background:#0b1120;border:1px solid #263248;border-radius:7px;padding:2px;gap:2px}
.cst-seg button{border:0;background:none;color:#94a3b8;padding:4px 9px;border-radius:5px;font:600 11.5px inherit;cursor:pointer;white-space:nowrap}
.cst-seg button:hover{color:#fff}
.cst-seg button.on{background:#0d7377;color:#fff}
.cst-sp{flex:1}
.cst-btn{height:28px;padding:0 8px;border-radius:6px;border:1px solid #2e3b52;background:#1e293b;color:#f1f5f9;cursor:pointer;font:600 11px inherit;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex:none}
.cst-btn:hover{border-color:#14b8a6;background:#26354d}
.cst-btn.pri{background:#0d7377;border-color:#14b8a6;color:#fff}
.cst-btn.pri:hover{background:#0f868b}
.cst-btn.gold{background:#b45309;border-color:#d97706;color:#fff}
.cst-btn.on{border-color:#14b8a6;background:#134e4a;color:#fff}
/* Main 3-Pane Visio Workspace (Collapsible Left Stencil Rail + Huge Center Canvas + Collapsible Right Inspector) */
.cst-main{flex:1;min-height:0;display:flex;overflow:hidden}
.cst-rail{width:238px;flex:none;background:#111827;border-right:1px solid #1f2937;display:flex;flex-direction:column;overflow:hidden}
.cst-rail.hide,.cst-insp.hide{display:none}
.cst-tabs{display:flex;border-bottom:1px solid #1f2937;background:#0d1424;flex:none}
.cst-tabs button{flex:1;border:0;background:none;color:#94a3b8;padding:7px 4px;font:600 11px inherit;cursor:pointer;border-bottom:2px solid transparent}
.cst-tabs button:hover{color:#e2e8f0}
.cst-tabs button.on{color:#38bdf8;border-bottom-color:#38bdf8;background:#111827}
.cst-pane{flex:1;overflow:auto;padding:8px;display:flex;flex-direction:column;gap:8px}
.cst-thumb-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}
.cst-thumb{border:1px solid #243044;background:#0f172a;border-radius:7px;padding:5px;cursor:pointer;display:flex;flex-direction:column;gap:4px;align-items:center;color:#cbd5e1;font:600 10.5px inherit;text-align:center}
.cst-thumb:hover{border-color:#60a5fa;background:#17253d}
.cst-thumb.on{border-color:#38bdf8;box-shadow:0 0 0 1px #38bdf8 inset;background:#0c2d48;color:#fff}
.cst-thumb .pv{width:100%;height:58px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:4px;background:#fff}
.cst-thumb .pv svg{max-width:100%;max-height:100%;width:auto;height:auto;display:block}
.cst-pack-card{border:1px solid #243044;background:#0f172a;border-radius:7px;padding:7px 8px;cursor:pointer;display:flex;align-items:center;gap:8px;text-align:left;color:#e2e8f0;font:600 11.5px inherit}
.cst-pack-card:hover{border-color:#60a5fa}
.cst-pack-card.on{border-color:#38bdf8;background:#0c2d48}
.cst-swatches{display:flex;gap:2px;flex:none}
.cst-swatches i{width:10px;height:18px;border-radius:2px;border:1px solid rgba(255,255,255,.2)}
/* Center Drafting Stage */
.cst-center{flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;position:relative}
.cst-subbar{height:34px;flex:none;display:flex;align-items:center;gap:8px;padding:0 12px;background:#0f172a;border-bottom:1px solid #1f2937}
.cst-stage{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:24px;perspective:1200px;background-color:#0d1322;background-image:radial-gradient(#24324a 1px,transparent 1px);background-size:18px 18px}
.cst-stage.oak{background:linear-gradient(135deg,#c9a679,#a67c52)}
.cst-stage.linen{background:linear-gradient(135deg,#e2e8f0,#cbd5e1)}
.cst-stage.dark{background:radial-gradient(circle at 50% 30%,#1e293b,#090d16)}
.cst-card3d{transition:transform .45s cubic-bezier(.22,.68,.35,1.02);transform-style:preserve-3d;box-shadow:0 22px 60px rgba(0,0,0,.55);border-radius:3px;transform-origin:center center}
.cst-card3d svg{display:block;max-width:100%;height:auto}
.cst-card3d.flipped{transform:rotateY(180deg) scaleX(-1)}
.cst-card3d.folded{transform:perspective(950px) rotateY(-24deg) skewY(2deg)}
.cst-desk{display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:start;max-width:780px}
.cst-desk-item{box-shadow:0 16px 40px rgba(0,0,0,.42);border-radius:4px;overflow:hidden;background:#fff;transition:transform .2s;cursor:pointer}
.cst-desk-item:hover{transform:translateY(-4px) scale(1.02)}
.cst-desk-item svg{display:block;width:100%;height:auto}
/* Right Tabbed Inspector */
.cst-insp{width:268px;flex:none;background:#111827;border-left:1px solid #1f2937;display:flex;flex-direction:column;overflow:hidden}
.cst-lbl{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#94a3b8}
.cst-lbl b{color:#e2e8f0;font-weight:600}
.cst-inp,.cst-sel,.cst-ta{background:#0b1120;border:1px solid #263248;border-radius:6px;color:#f8fafc;padding:5px 8px;font:12px inherit;width:100%;box-sizing:border-box}
.cst-inp:focus,.cst-sel:focus,.cst-ta:focus{outline:none;border-color:#38bdf8}
.cst-ta{min-height:68px;resize:vertical}
.cst-row{display:flex;gap:6px;align-items:center}
.cst-srow{display:flex;align-items:center;gap:6px;font-size:11.5px}
.cst-srow input[type=range]{flex:1;accent-color:#38bdf8}
.cst-srow span.v{min-width:30px;text-align:right;font-family:ui-monospace,Consolas,monospace;color:#38bdf8;font-size:11px}
/* Compact Status Footer */
.cst-foot{height:30px;flex:none;display:flex;align-items:center;gap:12px;padding:0 12px;background:#0d1424;border-top:1px solid #1f2937;font-size:11.5px;color:#94a3b8}
.cst-foot strong{color:#e2e8f0}
#craft-st-win input[type=range]+input[type=number],#craft-st-win .rt-num{display:none!important}`;
    document.head.appendChild(st);

    const pack0 = PACKS[0];
    const cfg = {
      format: options.format || 'invitation',
      pack: pack0.id,
      border: pack0.border,
      bg: pack0.bg, accent: pack0.accent, accent2: pack0.accent2, ink: pack0.ink, font: pack0.font,
      kicker: pack0.kicker, title: pack0.title, subtitle: pack0.subtitle, body: pack0.body, meta: pack0.meta, footer: pack0.footer,
      panelBorders: true, showGuides: false, elementMode: 'full',
      borderInset: 16, borderWeight: 1.6,
      spiro: { R: 28, r: 10, d: 14 },
      stamps: { watermark: false, crest: false, waxseal: false, photoframe: false, qrbox: false },
      objects: [],
      theme: { ...THEME_PRESETS[1].colors },
      refImage: null, // { src, mode: 'hero' | 'bg' | 'trace', opacity: 0.9 }
      dpi: (root.PC && root.PC.getDocDpi) ? root.PC.getDocDpi() : 300,
      deskMat: 'grid', // 'grid' | 'dark' | 'oak' | 'linen'
    };
    let customTemplates = loadCustomTemplates();
    let activeCustomTplId = null;
    let selectedObjId = null;
    let browseMode = !!options.browse;
    let leftTab = 'formats'; // 'formats' | 'objects' | 'borders' | 'templates'
    let rightTab = 'style';  // 'style' | 'object' | 'copy' | 'math' | 'export'
    let showLeft = true, showRight = true;
    let curSide = 'front', foldActive = false, zoom = 100;
    let panX = 0, panY = 0;

    // Optional deep-link load (from browse.html or Start Hub)
    if (options.templateId) {
      const cust = customTemplates.find((t) => t.id === options.templateId);
      if (cust && cust.cfg) {
        Object.assign(cfg, JSON.parse(JSON.stringify(cust.cfg)));
        cfg.objects = cfg.objects || [];
        activeCustomTplId = cust.id;
      } else {
        const pk = PACKS.find((p) => p.id === options.templateId);
        if (pk) {
          Object.assign(cfg, { pack: pk.id, border: pk.border, bg: pk.bg, accent: pk.accent, accent2: pk.accent2, ink: pk.ink, font: pk.font, kicker: pk.kicker, title: pk.title, subtitle: pk.subtitle, body: pk.body, meta: pk.meta, footer: pk.footer, theme: null });
          ensureTheme(cfg);
        }
      }
    }
    ensureTheme(cfg);

    const ov = document.createElement('div');
    ov.id = 'craft-st-overlay';
    const hasDrop = Boolean(root.CraftHostBar && typeof root.CraftHostBar.openBlob === 'function');
    const hasPress = typeof options.onInsert === 'function';

    ov.innerHTML = `<div id="craft-st-win" role="dialog" aria-modal="true">
      <header class="cst-top">
        <div class="cst-brand"><span class="dot"></span>Craft Studio</div>
        <button type="button" class="cst-btn on" id="cst-tog-l" title="Toggle Left Stencil Rail">◧ Stencils</button>
        <div class="cst-seg" id="cst-mode-seg">
          <button type="button" data-m="full" class="on" title="Full-Page Editable Template (individual text, boxes, border & objects at exact page DPI)">Full Page (Editable)</button>
          <button type="button" data-m="border-only" title="Full-Page Border Layer only (ABDCraft / Clipart compatible)">Border Only</button>
          <button type="button" data-m="banner-only" title="Mini Section: Editable Header Banner Strip">Mini: Banner</button>
          <button type="button" data-m="table-section" title="Mini Section: Editable Schedule / Info Table">Mini: Table</button>
          <button type="button" data-m="divider-only" title="Mini Section: Ornamental Divider Rule">Mini: Divider</button>
        </div>
        <button type="button" class="cst-btn" id="cst-open-blab" title="Open 386-Icon 16-Spot Border Lab">✦ 386-Icon Lab</button>
        <button type="button" class="cst-btn" id="cst-from-img" title="Upload an image to extract a 10-color theme & build a template from it">🖼 From Image</button>
        <button type="button" class="cst-btn" id="cst-browse-tog" title="Switch between Visual Examples Gallery and Studio Editor">☰ Examples</button>
        <button type="button" class="cst-btn pri" id="cst-pro-tpls" title="Open Full 161+ Pro Templates Gallery (Newspapers, Magazines, Books, Real Estate, Legal & 1,016 Palettes)">📰 161+ Pro Templates</button>
        <button type="button" class="cst-btn" id="cst-save-tpl" title="Save current layout, 10-color theme & objects as a reusable template">＋ Save Template</button>
        <a class="cst-btn" href="browse.html" target="_blank" rel="noopener" style="text-decoration:none" title="Open the public Template Browse Page viewable by everyone">🌐 Browse Page</a>
        <div class="cst-sp"></div>
        ${hasDrop ? '<button type="button" class="cst-btn pri" id="cst-drop-png">⬇ Drop PNG to DesignCraft</button><button type="button" class="cst-btn gold" id="cst-drop-svg">✦ Drop SVG</button>' : ''}
        ${hasPress ? `<select id="cst-place-target" title="Where to insert this template in PressCraft" style="height:26px;border-radius:5px;border:1px solid #14b8a6;background:#0f172a;color:#e2e8f0;font:600 11px/1 system-ui,sans-serif;padding:0 6px;cursor:pointer">
          <option value="page">On Current Page</option>
          <option value="object">As Object (Spot / Box)</option>
          <option value="table-cell">In Table Cell (R×C)</option>
          <option value="new-page">As New Page</option>
          <option value="new-doc">As New Document</option>
        </select>
        <span id="cst-cell-pick" hidden style="display:none;align-items:center;gap:3px;font:600 10.5px/1 system-ui,sans-serif;color:#5eead4">R<input id="cst-cell-r" type="number" min="1" max="20" value="2" style="width:36px;height:24px;border-radius:4px;border:1px solid #334155;background:#0f172a;color:#fff;padding:0 4px">C<input id="cst-cell-c" type="number" min="1" max="12" value="1" style="width:36px;height:24px;border-radius:4px;border:1px solid #334155;background:#0f172a;color:#fff;padding:0 4px"></span>
        <button type="button" class="cst-btn pri" id="cst-put-press">✦ Insert</button>` : ''}
        <button type="button" class="cst-btn" id="cst-print-top">🖨 Print Sheet</button>
        <button type="button" class="cst-btn on" id="cst-tog-r" title="Toggle Right Inspector">◨ Inspector</button>
        <button type="button" class="cst-btn" id="cst-close">✕</button>
      </header>
      <div class="cst-main">
        <aside class="cst-rail" id="cst-rail">
          <div class="cst-tabs" id="cst-ltabs">
            <button type="button" data-t="formats" class="on">Formats</button>
            <button type="button" data-t="objects">Objects</button>
            <button type="button" data-t="borders">Borders</button>
            <button type="button" data-t="templates">Templates</button>
          </div>
          <div class="cst-pane" id="cst-lpane"></div>
        </aside>
        <section class="cst-center">
          <div class="cst-subbar" id="cst-subbar"></div>
          <div class="cst-stage" id="cst-stage"></div>
        </section>
        <aside class="cst-insp" id="cst-insp">
          <div class="cst-tabs" id="cst-rtabs">
            <button type="button" data-t="style" class="on">Style</button>
            <button type="button" data-t="object">Object</button>
            <button type="button" data-t="copy">Fields</button>
            <button type="button" data-t="math">Spiro</button>
            <button type="button" data-t="export">Export</button>
          </div>
          <div class="cst-pane" id="cst-rpane"></div>
        </aside>
      </div>
      <footer class="cst-foot" id="cst-foot"></footer>
    </div>`;
    document.body.appendChild(ov);

    const $ = (id) => ov.querySelector('#' + id);
    const lpane = $('cst-lpane'), rpane = $('cst-rpane'), stage = $('cst-stage'), subbar = $('cst-subbar'), foot = $('cst-foot');

    function applyPack(packId) {
      const p = PACKS.find((x) => x.id === packId);
      if (!p) return;
      cfg.theme = null;
      Object.assign(cfg, {
        pack: p.id,
        format: p.format || cfg.format,
        border: p.border, bg: p.bg, accent: p.accent, accent2: p.accent2, ink: p.ink, font: p.font,
        kicker: p.kicker, title: p.title, subtitle: p.subtitle, body: p.body, meta: p.meta, footer: p.footer,
      });
      if (p.stamps) {
        cfg.stamps = Object.assign({ watermark: false, crest: false, waxseal: false, photoframe: false, qrbox: false }, p.stamps);
      } else if (p.id === 'spiro') {
        cfg.stamps.watermark = true;
      }
      ensureTheme(cfg);
      renderAll();
    }

    function renderLeft() {
      lpane.innerHTML = '';
      if (leftTab === 'formats') {
        const g = document.createElement('div'); g.className = 'cst-thumb-grid';
        FORMATS.forEach((f) => {
          const b = document.createElement('button'); b.type = 'button';
          b.className = 'cst-thumb' + (cfg.format === f.id ? ' on' : '');
          b.title = `${f.name} (${f.dims})`;
          const pv = document.createElement('div'); pv.className = 'pv';
          pv.innerHTML = renderTemplateSvg(Object.assign({}, cfg, { format: f.id, elementMode: 'full', showGuides: false }), 'front');
          const lbl = document.createElement('span'); lbl.textContent = `${f.icon} ${f.name}`;
          b.append(pv, lbl);
          b.onclick = () => { cfg.format = f.id; curSide = 'front'; foldActive = false; renderAll(); };
          g.appendChild(b);
        });
        lpane.appendChild(g);
      } else if (leftTab === 'borders') {
        const g = document.createElement('div'); g.className = 'cst-thumb-grid';
        BORDERS.forEach((bd) => {
          const b = document.createElement('button'); b.type = 'button';
          b.className = 'cst-thumb' + (cfg.border === bd.id ? ' on' : '');
          const pv = document.createElement('div'); pv.className = 'pv';
          pv.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120"><rect width="180" height="120" fill="${cfg.bg}"/>${renderBorderRect(0, 0, 180, 120, bd.id, cfg.accent, cfg.accent2, 10, 1.5, cfg.spiro)}</svg>`;
          const lbl = document.createElement('span'); lbl.textContent = bd.name;
          b.append(pv, lbl);
          b.onclick = () => { cfg.border = bd.id; renderAll(); };
          g.appendChild(b);
        });
        lpane.appendChild(g);
      } else if (leftTab === 'objects') {
        const hdr = document.createElement('div');
        hdr.style.cssText = 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:.05em';
        hdr.textContent = 'Add Shapes & Objects (Click to Place)';
        lpane.appendChild(hdr);
        const g = document.createElement('div'); g.className = 'cst-thumb-grid';
        const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
        STUDIO_SHAPES.forEach((sh) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'cst-thumb';
          b.style.cssText = 'padding:7px 5px;gap:3px';
          b.innerHTML = `<span style="font-size:18px;line-height:1">${sh.icon}</span><span>${esc(sh.label)}</span>`;
          b.onclick = () => {
            const id = 'cst_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
            const offset = ((cfg.objects.length % 5) - 2) * 18;
            cfg.objects.push({
              id, type: sh.type, label: sh.label,
              x: Math.round(fmt.w / 2 + offset), y: Math.round(fmt.h / 2 + offset),
              w: sh.w, h: sh.h, rot: 0, opacity: 1,
              fill: sh.fill === '#0d7377' ? cfg.accent : sh.fill,
              stroke: sh.stroke, sw: sh.sw, text: sh.text || '',
              textColor: sh.textColor || '', fontSize: sh.fontSize || 14,
            });
            selectedObjId = id;
            rightTab = 'object';
            $('cst-rtabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.t === 'object'));
            renderAll();
          };
          g.appendChild(b);
        });
        lpane.appendChild(g);

        const sHdr = document.createElement('div');
        sHdr.style.cssText = 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:.05em;margin-top:6px';
        sHdr.textContent = 'Page Stamps & Overlays';
        lpane.appendChild(sHdr);
        STAMPS.forEach((sm) => {
          const b = document.createElement('button'); b.type = 'button';
          const on = Boolean(cfg.stamps[sm.id]);
          b.className = 'cst-pack-card' + (on ? ' on' : '');
          b.innerHTML = `<span style="font-size:15px">${sm.icon}</span><span style="flex:1"><div>${esc(sm.name)}</div><div style="font-size:10px;color:#94a3b8;font-weight:400">${esc(sm.desc)}</div></span><span>${on ? '✓' : '+'}</span>`;
          b.onclick = () => { cfg.stamps[sm.id] = !cfg.stamps[sm.id]; renderLeft(); renderStage(); };
          lpane.appendChild(b);
        });
      } else if (leftTab === 'templates') {
        const mkActs = document.createElement('div');
        mkActs.style.cssText = 'display:grid;gap:5px;padding-bottom:6px;border-bottom:1px solid #1f2937';
        const nameInp = document.createElement('input');
        nameInp.className = 'cst-inp'; nameInp.placeholder = 'New template name…';
        nameInp.value = activeCustomTplId ? ((customTemplates.find((x) => x.id === activeCustomTplId) || {}).name || '') : '';
        const row1 = document.createElement('div'); row1.className = 'cst-row';
        const bSaveNew = document.createElement('button'); bSaveNew.type = 'button'; bSaveNew.className = 'cst-btn pri'; bSaveNew.style.flex = '1'; bSaveNew.textContent = '+ Save New';
        bSaveNew.onclick = () => {
          const nm = nameInp.value.trim() || `${cfg.title || 'Custom'} Template`;
          const snap = JSON.parse(JSON.stringify(cfg)); delete snap._selId;
          const entry = { id: 'tpl_' + Date.now().toString(36), name: nm, updatedAt: new Date().toISOString(), cfg: snap };
          customTemplates.unshift(entry);
          activeCustomTplId = entry.id;
          saveCustomTemplates(customTemplates);
          renderLeft();
        };
        const bBlank = document.createElement('button'); bBlank.type = 'button'; bBlank.className = 'cst-btn'; bBlank.textContent = 'Blank'; bBlank.title = 'Start a clean blank template';
        bBlank.onclick = () => {
          Object.assign(cfg, { kicker: '', title: 'New Template', subtitle: '', body: '', meta: '', footer: '', border: 'none', objects: [], stamps: { watermark: false, crest: false, waxseal: false, photoframe: false, qrbox: false } });
          selectedObjId = null; activeCustomTplId = null; renderAll();
        };
        row1.append(bSaveNew, bBlank);

        const row2 = document.createElement('div'); row2.className = 'cst-row';
        const bUpdate = document.createElement('button'); bUpdate.type = 'button'; bUpdate.className = 'cst-btn'; bUpdate.style.flex = '1'; bUpdate.textContent = 'Update Active'; bUpdate.disabled = !activeCustomTplId;
        bUpdate.onclick = () => {
          const t = customTemplates.find((x) => x.id === activeCustomTplId);
          if (!t) return;
          t.name = nameInp.value.trim() || t.name;
          t.updatedAt = new Date().toISOString();
          const snap = JSON.parse(JSON.stringify(cfg)); delete snap._selId;
          t.cfg = snap;
          saveCustomTemplates(customTemplates);
          renderLeft();
        };
        const bExpJson = document.createElement('button'); bExpJson.type = 'button'; bExpJson.className = 'cst-btn'; bExpJson.textContent = 'JSON ⬇'; bExpJson.title = 'Export custom templates JSON';
        bExpJson.onclick = () => downloadBlob('craft-studio-templates.json', new Blob([JSON.stringify(customTemplates, null, 2)], { type: 'application/json' }));
        row2.append(bUpdate, bExpJson);
        mkActs.append(nameInp, row1, row2);
        lpane.appendChild(mkActs);

        if (customTemplates.length) {
          const cHdr = document.createElement('div');
          cHdr.style.cssText = 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#5eead4;letter-spacing:.05em';
          cHdr.textContent = `My Saved Templates (${customTemplates.length})`;
          lpane.appendChild(cHdr);
          customTemplates.forEach((t) => {
            const card = document.createElement('div');
            card.className = 'cst-pack-card' + (activeCustomTplId === t.id ? ' on' : '');
            card.style.cssText = 'flex-direction:column;align-items:stretch;gap:4px';
            const top = document.createElement('div');
            top.style.cssText = 'display:flex;align-items:center;gap:6px';
            top.innerHTML = `<span class="cst-swatches"><i style="background:${t.cfg.bg}"></i><i style="background:${t.cfg.accent}"></i></span><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.name)}</span>`;
            const acts = document.createElement('div'); acts.style.cssText = 'display:flex;gap:4px';
            const mkSm = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cst-btn'; b.style.cssText = 'height:22px;padding:0 6px;font-size:10px'; b.textContent = txt; b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; };
            acts.append(
              mkSm('Load', () => { Object.assign(cfg, JSON.parse(JSON.stringify(t.cfg))); cfg.objects = cfg.objects || []; activeCustomTplId = t.id; selectedObjId = null; renderAll(); }),
              mkSm('Dup', () => { const cp = JSON.parse(JSON.stringify(t)); cp.id = 'tpl_' + Date.now().toString(36); cp.name += ' Copy'; customTemplates.unshift(cp); saveCustomTemplates(customTemplates); renderLeft(); }),
              mkSm('✕', () => { customTemplates = customTemplates.filter((x) => x.id !== t.id); if (activeCustomTplId === t.id) activeCustomTplId = null; saveCustomTemplates(customTemplates); renderLeft(); }),
            );
            card.append(top, acts);
            card.onclick = () => { Object.assign(cfg, JSON.parse(JSON.stringify(t.cfg))); cfg.objects = cfg.objects || []; activeCustomTplId = t.id; selectedObjId = null; renderAll(); };
            lpane.appendChild(card);
          });
        }

        const pHdr = document.createElement('div');
        pHdr.style.cssText = 'font-size:10.5px;font-weight:700;text-transform:uppercase;color:#94a3b8;letter-spacing:.05em;margin-top:4px';
        pHdr.textContent = `Built-In Templates (${PACKS.length})`;
        const filterRow = document.createElement('div');
        filterRow.className = 'cst-row';
        const fInp = document.createElement('input');
        fInp.className = 'cst-inp'; fInp.type = 'search'; fInp.placeholder = 'Filter templates…';
        const fGo = document.createElement('button');
        fGo.type = 'button'; fGo.className = 'cst-btn pri'; fGo.textContent = '▶ Go';
        filterRow.append(fInp, fGo);
        const pList = document.createElement('div');
        pList.style.cssText = 'display:grid;gap:5px';
        const renderPacks = () => {
          const q = (fInp.value || '').trim().toLowerCase();
          pList.innerHTML = '';
          PACKS.filter((p) => !q || (p.name + ' ' + (p.format || '') + ' ' + p.title + ' ' + p.border).toLowerCase().includes(q)).forEach((p) => {
            const pal10 = p.theme || (window.CraftPalette10 ? window.CraftPalette10.build10FromSimple(p.bg, p.accent, p.accent2, p.ink) : { paper: p.bg, surface: '#f1f5f9', heading: p.ink, body: p.ink, muted: '#64748b', primary: p.accent, secondary: p.accent2, highlight: p.accent2, border: p.accent, badgeInk: '#ffffff' });
            const sw10 = COLOR_ROLES.map((cr) => `<i style="background:${pal10[cr.key] || '#94a3b8'};flex:1;height:10px;display:block" title="${cr.num}. ${cr.name}"></i>`).join('');
            const b = document.createElement('button'); b.type = 'button';
            b.className = 'cst-pack-card' + (cfg.pack === p.id ? ' on' : '');
            b.style.cssText = 'flex-direction:column;align-items:stretch;gap:5px;padding:7px 8px';
            b.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:6px"><span style="font-weight:700;font-size:11.5px;text-align:left">${esc(p.name)}</span></div><div style="display:flex;border-radius:3px;overflow:hidden;border:1px solid rgba(255,255,255,.15)">${sw10}</div>`;
            b.onclick = () => { activeCustomTplId = null; applyPack(p.id); };
            pList.appendChild(b);
          });
        };
        fInp.oninput = renderPacks;
        fInp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); renderPacks(); } };
        fGo.onclick = renderPacks;
        lpane.append(pHdr, filterRow, pList);
        renderPacks();
      }
    }

    function renderRight() {
      rpane.innerHTML = '';
      if (rightTab === 'copy') {
        [
          ['Kicker / Top Line', 'kicker', false],
          ['Headline / Name', 'title', false],
          ['Subtitle / Deck', 'subtitle', false],
          ['Body / Message', 'body', true],
          ['Date / Venue / Contact', 'meta', false],
          ['Footer / RSVP / URL', 'footer', false],
        ].forEach(([lbl, key, isTa]) => {
          const l = document.createElement('label'); l.className = 'cst-lbl'; l.textContent = lbl;
          const el = document.createElement(isTa ? 'textarea' : 'input');
          el.className = isTa ? 'cst-ta' : 'cst-inp'; el.value = cfg[key];
          el.oninput = () => { cfg[key] = el.value; renderStage(); };
          l.appendChild(el); rpane.appendChild(l);
        });
      } else if (rightTab === 'object') {
        const obj = (cfg.objects || []).find((x) => x.id === selectedObjId);
        if (!obj) {
          const empty = document.createElement('div');
          empty.style.cssText = 'font-size:11.5px;color:#94a3b8;background:#0b1120;border:1px solid #1f2937;border-radius:7px;padding:10px;line-height:1.45';
          empty.innerHTML = '<b>No shape or object selected.</b><br>Open the <b>Objects</b> tab on the left to add shapes, banners, badges, quote boxes, or click an object on the canvas to drag &amp; edit it.';
          rpane.appendChild(empty);
        } else {
          const hdr = document.createElement('div');
          hdr.style.cssText = 'display:flex;align-items:center;justify-content:space-between;font-weight:700;color:#5eead4;font-size:12px';
          hdr.innerHTML = `<span>${esc(obj.label || obj.type)}</span><span style="font-size:10px;color:#94a3b8">${cfg.objects.length} obj${cfg.objects.length === 1 ? '' : 's'}</span>`;
          rpane.appendChild(hdr);

          const tLbl = document.createElement('label'); tLbl.className = 'cst-lbl'; tLbl.textContent = 'Label / Text Inside';
          const tTa = document.createElement('textarea'); tTa.className = 'cst-ta'; tTa.style.minHeight = '44px'; tTa.value = obj.text || '';
          tTa.oninput = () => { obj.text = tTa.value; renderStage(); };
          tLbl.appendChild(tTa); rpane.appendChild(tLbl);

          const mkNum = (lbl, key, min, max, step = 1) => {
            const l = document.createElement('label'); l.className = 'cst-lbl'; l.style.flex = '1'; l.textContent = lbl;
            const i = document.createElement('input'); i.type = 'number'; i.className = 'cst-inp'; i.min = min; i.max = max; i.step = step; i.value = Math.round(obj[key] || 0);
            i.oninput = () => { obj[key] = Number(i.value) || 0; renderStage(); };
            l.appendChild(i); return l;
          };
          const xyRow = document.createElement('div'); xyRow.className = 'cst-row'; xyRow.append(mkNum('X', 'x', 0, 1200), mkNum('Y', 'y', 0, 1200));
          const whRow = document.createElement('div'); whRow.className = 'cst-row'; whRow.append(mkNum('Width', 'w', 12, 800), mkNum('Height', 'h', 6, 800));
          const raRow = document.createElement('div'); raRow.className = 'cst-row'; raRow.append(mkNum('Angle (°)', 'rot', -180, 180), mkNum('Font px', 'fontSize', 8, 64));
          rpane.append(xyRow, whRow, raRow);

          const cRow = document.createElement('div'); cRow.className = 'cst-row';
          [['Fill', 'fill', '#0d7377'], ['Stroke', 'stroke', '#ffffff'], ['Text', 'textColor', '#ffffff']].forEach(([lbl, k, def]) => {
            const w = document.createElement('label'); w.className = 'cst-lbl'; w.style.flex = '1'; w.innerHTML = `<span>${lbl}</span>`;
            const inp = document.createElement('input'); inp.type = 'color'; inp.value = /^#[0-9a-f]{6}$/i.test(obj[k] || '') ? obj[k] : def;
            inp.style.cssText = 'width:100%;height:26px;border:1px solid #263248;border-radius:5px;background:none;cursor:pointer';
            inp.oninput = () => { obj[k] = inp.value; renderStage(); };
            w.appendChild(inp); cRow.appendChild(w);
          });
          rpane.appendChild(cRow);

          const opWrap = document.createElement('div'); opWrap.className = 'cst-lbl'; opWrap.textContent = 'Opacity';
          const opRow = document.createElement('div'); opRow.className = 'cst-srow';
          const opV = document.createElement('span'); opV.className = 'v'; opV.textContent = Math.round((obj.opacity ?? 1) * 100) + '%';
          const opIn = document.createElement('input'); opIn.type = 'range'; opIn.min = 10; opIn.max = 100; opIn.value = Math.round((obj.opacity ?? 1) * 100);
          opIn.oninput = () => { obj.opacity = Number(opIn.value) / 100; opV.textContent = opIn.value + '%'; renderStage(); };
          opRow.append(opIn, opV); opWrap.appendChild(opRow); rpane.appendChild(opWrap);

          const actRow1 = document.createElement('div'); actRow1.className = 'cst-row';
          const mkOB = (txt, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cst-btn ' + cls; b.style.flex = '1'; b.style.justifyContent = 'center'; b.textContent = txt; b.onclick = fn; return b; };
          actRow1.append(
            mkOB('Front', () => { const i = cfg.objects.indexOf(obj); if (i >= 0) { cfg.objects.splice(i, 1); cfg.objects.push(obj); renderStage(); } }),
            mkOB('Back', () => { const i = cfg.objects.indexOf(obj); if (i >= 0) { cfg.objects.splice(i, 1); cfg.objects.unshift(obj); renderStage(); } }),
            mkOB('Duplicate', () => { const cp = { ...obj, id: 'cst_' + Date.now().toString(36), x: obj.x + 20, y: obj.y + 20 }; cfg.objects.push(cp); selectedObjId = cp.id; renderAll(); }),
          );
          const bDel = mkOB('✕ Delete Object', () => { cfg.objects = cfg.objects.filter((x) => x.id !== obj.id); selectedObjId = null; renderAll(); });
          bDel.style.flex = 'none'; bDel.style.borderColor = '#dc2626'; bDel.style.color = '#fca5a5';
          rpane.append(actRow1, bDel);
        }
      } else if (rightTab === 'style') {
        ensureTheme(cfg);
        const fLbl = document.createElement('label'); fLbl.className = 'cst-lbl'; fLbl.textContent = 'Typography Pairing';
        function buildFontSelect(curCss, curName, onPick) {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;gap:4px;align-items:center';
          const sel = document.createElement('select');
          sel.className = 'cst-sel';
          sel.style.flex = '1';
          const groups = (window.CraftFonts && typeof window.CraftFonts.groups === 'function')
            ? window.CraftFonts.groups()
            : (Array.isArray(window.CRAFT_FONTS) && window.CRAFT_FONTS.length
              ? [...window.CRAFT_FONTS.reduce((m, [f, grp]) => { const k = grp || 'Fonts'; if (!m.has(k)) m.set(k, []); m.get(k).push(f); return m; }, new Map()).entries()]
              : []);
          let found = false;
          const curClean = String(curName || curCss || '').split(',')[0].replace(/["']/g, '').trim();
          const ogBase = document.createElement('optgroup'); ogBase.label = 'Quick Studio Styles';
          FONTS.forEach((fn) => {
            const o = document.createElement('option');
            o.value = fn.css; o.textContent = fn.name;
            if (curCss === fn.css) { o.selected = true; found = true; }
            ogBase.appendChild(o);
          });
          sel.appendChild(ogBase);
          groups.forEach(([grp, list]) => {
            const og = document.createElement('optgroup'); og.label = grp;
            list.forEach((famName) => {
              const o = document.createElement('option');
              o.value = `"${famName}", Georgia, serif`;
              o.textContent = famName;
              if (!found && (curClean.toLowerCase() === famName.toLowerCase() || curCss === o.value)) {
                o.selected = true; found = true;
              }
              og.appendChild(o);
            });
            sel.appendChild(og);
          });
          if (!found && curClean) {
            const ogSel = document.createElement('optgroup'); ogSel.label = 'Selected / Vault';
            const o = document.createElement('option'); o.value = curCss || `"${curClean}", serif`; o.textContent = curClean; o.selected = true;
            ogSel.appendChild(o); sel.insertBefore(ogSel, sel.firstChild);
          }
          sel.onchange = () => {
            const famName = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].textContent : '';
            if (window.CraftFonts && typeof window.CraftFonts.load === 'function') window.CraftFonts.load(famName).then(() => renderStage());
            onPick(sel.value, famName);
          };
          wrap.appendChild(sel);
          if (window.CraftFontPicker) {
            const vb = document.createElement('button');
            vb.type = 'button'; vb.className = 'cst-btn'; vb.textContent = '🔤'; vb.title = 'Pick from 208,500+ Font Vault & AI Fonts';
            vb.onclick = () => {
              window.CraftFontPicker.open({
                onPick: (f) => {
                  if (!f) return;
                  const fam = window.CraftFontPicker.injectFontFace ? window.CraftFontPicker.injectFontFace(f) : (f.cssFamily || f.name);
                  onPick(`"${fam}", Georgia, serif`, f.name || fam);
                  renderRight();
                }
              });
            };
            wrap.appendChild(vb);
          }
          return wrap;
        }

        fLbl.textContent = 'Primary Font (Headings & Titles)';
        fLbl.appendChild(buildFontSelect(cfg.font, cfg.headFont, (css, nm) => { cfg.font = css; cfg.headFont = nm; renderStage(); }));
        rpane.appendChild(fLbl);

        const f2Lbl = document.createElement('label'); f2Lbl.className = 'cst-lbl'; f2Lbl.textContent = 'Secondary Font (Body & Tables)';
        f2Lbl.appendChild(buildFontSelect(cfg.bodyFontCss || cfg.font, cfg.bodyFont, (css, nm) => { cfg.bodyFontCss = css; cfg.bodyFont = nm; renderStage(); }));
        rpane.appendChild(f2Lbl);

        // 10-Color Semantic Theme Preset Selector (unified with CraftPalette10's 16 presets + custom palettes!)
        const tLbl = document.createElement('label'); tLbl.className = 'cst-lbl'; tLbl.textContent = '10-Color Document Theme Preset';
        const tSel = document.createElement('select'); tSel.className = 'cst-sel';
        tSel.innerHTML = '<option value="">Custom 10-Color Palette</option>';
        const allPresets10 = (window.CraftPalette10 && window.CraftPalette10.PRESETS) ? window.CraftPalette10.loadCustom().concat(window.CraftPalette10.PRESETS) : THEME_PRESETS;
        allPresets10.forEach((tp) => {
          const o = document.createElement('option'); o.value = tp.id; o.textContent = tp.name;
          tSel.appendChild(o);
        });
        tSel.onchange = () => {
          const tp = allPresets10.find((x) => x.id === tSel.value);
          if (!tp) return;
          cfg.theme = { ...tp.colors };
          if (tp.primaryFont) cfg.headFont = tp.primaryFont;
          if (tp.secondaryFont) cfg.bodyFont = tp.secondaryFont;
          ensureTheme(cfg);
          renderRight(); renderStage();
        };
        const tRow = document.createElement('div');
        tRow.style.cssText = 'display:flex;gap:4px;align-items:center';
        const bPrevP = document.createElement('button'); bPrevP.type = 'button'; bPrevP.className = 'cst-btn'; bPrevP.textContent = '◀'; bPrevP.title = 'Previous 10-Color Palette';
        const bNextP = document.createElement('button'); bNextP.type = 'button'; bNextP.className = 'cst-btn'; bNextP.textContent = '▶'; bNextP.title = 'Next 10-Color Palette';
        const stepTheme = (dir) => {
          const idx = Math.max(0, tSel.selectedIndex - 1);
          const nextIdx = (idx + dir + allPresets10.length) % allPresets10.length;
          tSel.selectedIndex = nextIdx + 1;
          tSel.onchange();
        };
        bPrevP.onclick = () => stepTheme(-1);
        bNextP.onclick = () => stepTheme(1);
        tSel.style.flex = '1';
        tRow.append(bPrevP, tSel, bNextP);
        tLbl.appendChild(tRow); rpane.appendChild(tLbl);

        if (window.CraftPalette10) {
          const bPal = document.createElement('button');
          bPal.type = 'button'; bPal.className = 'cst-btn pri'; bPal.style.width = '100%'; bPal.style.justifyContent = 'center';
          bPal.textContent = '🎨 Open 10-Color Palette & Font Studio';
          bPal.onclick = () => {
            window.CraftPalette10.open({
              palette: { name: cfg.pack || 'Active Theme', primaryFont: cfg.headFont || 'Playfair Display', secondaryFont: cfg.bodyFont || 'Georgia', colors: Object.assign({}, cfg.theme) },
              onApply: (pal) => {
                if (!pal || !pal.colors) return;
                cfg.theme = Object.assign({}, pal.colors);
                if (pal.primaryFont) { cfg.headFont = pal.primaryFont; cfg.font = `"${pal.primaryFont}", Georgia, serif`; }
                if (pal.secondaryFont) { cfg.bodyFont = pal.secondaryFont; cfg.bodyFontCss = `"${pal.secondaryFont}", system-ui, sans-serif`; }
                ensureTheme(cfg);
                renderRight(); renderStage();
              }
            });
          };
          rpane.appendChild(bPal);
        }

        // 10-Color Visual Bar Preview
        const bar10 = document.createElement('div');
        bar10.style.cssText = 'display:grid;grid-template-columns:repeat(10,1fr);height:14px;border-radius:4px;overflow:hidden;border:1px solid #334155';
        COLOR_ROLES.forEach((cr) => {
          const sw = document.createElement('div');
          sw.style.background = cfg.theme[cr.key];
          sw.title = `${cr.num}. ${cr.name} — ${cr.role}`;
          bar10.appendChild(sw);
        });
        rpane.appendChild(bar10);

        // All 10 Named Semantic Color Slots
        const grid10 = document.createElement('div');
        grid10.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px;width:100%';
        COLOR_ROLES.forEach((cr) => {
          const cell = document.createElement('label');
          cell.style.cssText = 'display:flex;align-items:center;gap:4px;min-width:0;overflow:hidden;background:#0b1120;border:1px solid #263248;border-radius:5px;padding:3px 4px;cursor:pointer';
          cell.title = `${cr.num}. ${cr.name}: ${cr.role}`;
          const inp = document.createElement('input'); inp.type = 'color'; inp.value = cfg.theme[cr.key];
          inp.style.cssText = 'width:22px;height:22px;border:0;background:none;cursor:pointer;padding:0;flex:none';
          inp.oninput = () => {
            cfg.theme[cr.key] = inp.value;
            ensureTheme(cfg);
            renderStage();
          };
          const meta = document.createElement('span');
          meta.style.cssText = 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;color:#cbd5e1';
          meta.innerHTML = `<b style="color:#5eead4">${cr.num}.</b> ${esc(cr.name)}`;
          cell.append(inp, meta);
          grid10.appendChild(cell);
        });
        rpane.appendChild(grid10);

        // Reference / Hero Image Controls (when making a template from an image)
        if (cfg.refImage && cfg.refImage.src) {
          const imgBox = document.createElement('div');
          imgBox.style.cssText = 'display:grid;gap:5px;padding:7px;background:#0b1120;border:1px solid #14b8a6;border-radius:6px';
          imgBox.innerHTML = '<div style="font-size:10.5px;font-weight:700;color:#5eead4">Source Image Layer</div>';
          const mSeg = document.createElement('div'); mSeg.className = 'cst-seg';
          [['hero', 'Hero Frame'], ['bg', 'Background'], ['trace', 'Trace Guide']].forEach(([m, l]) => {
            const b = document.createElement('button'); b.type = 'button'; b.textContent = l;
            if ((cfg.refImage.mode || 'hero') === m) b.className = 'on';
            b.onclick = () => { cfg.refImage.mode = m; cfg.refImage.opacity = m === 'trace' ? 0.35 : m === 'bg' ? 0.28 : 0.95; renderRight(); renderStage(); };
            mSeg.appendChild(b);
          });
          const opIn = document.createElement('input'); opIn.type = 'range'; opIn.min = 10; opIn.max = 100; opIn.value = Math.round((cfg.refImage.opacity ?? 0.9) * 100);
          opIn.oninput = () => { cfg.refImage.opacity = Number(opIn.value) / 100; renderStage(); };
          const bClr = document.createElement('button'); bClr.type = 'button'; bClr.className = 'cst-btn'; bClr.textContent = '✕ Remove Source Image';
          bClr.onclick = () => { cfg.refImage = null; renderRight(); renderStage(); };
          imgBox.append(mSeg, opIn, bClr);
          rpane.appendChild(imgBox);
        }

        const mkSlider = (lbl, min, max, step, val, onChg) => {
          const wrap = document.createElement('div'); wrap.className = 'cst-lbl';
          const row = document.createElement('div'); row.className = 'cst-srow';
          const vEl = document.createElement('span'); vEl.className = 'v'; vEl.textContent = String(val);
          const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = val;
          inp.oninput = () => { vEl.textContent = inp.value; onChg(Number(inp.value)); };
          row.append(inp, vEl); wrap.append(lbl, row); return wrap;
        };
        rpane.append(
          mkSlider('Border Inset (px)', 6, 40, 1, cfg.borderInset, (v) => { cfg.borderInset = v; renderStage(); }),
          mkSlider('Line Weight', 0.8, 3.6, 0.2, cfg.borderWeight, (v) => { cfg.borderWeight = v; renderStage(); }),
        );

        const mkChk = (lbl, key) => {
          const l = document.createElement('label'); l.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;color:#cbd5e1';
          const c = document.createElement('input'); c.type = 'checkbox'; c.checked = Boolean(cfg[key]);
          c.onchange = () => { cfg[key] = c.checked; renderStage(); };
          l.append(c, lbl); return l;
        };
        rpane.append(mkChk('Per-panel brochure borders', 'panelBorders'), mkChk('Show print bleed & fold guides', 'showGuides'));
      } else if (rightTab === 'math') {
        const note = document.createElement('div');
        note.style.cssText = 'font-size:11.5px;color:#94a3b8;background:#0b1120;border:1px solid #1f2937;border-radius:7px;padding:8px';
        note.innerHTML = '<b>Parametric Spirograph Engine</b><br>Controls corner rosettes, dividers &amp; watermarks using hypotrochoid math.';
        rpane.appendChild(note);

        const mkSp = (lbl, key, min, max) => {
          const wrap = document.createElement('div'); wrap.className = 'cst-lbl';
          const row = document.createElement('div'); row.className = 'cst-srow';
          const vEl = document.createElement('span'); vEl.className = 'v'; vEl.textContent = String(cfg.spiro[key]);
          const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = 1; inp.value = cfg.spiro[key];
          inp.oninput = () => { cfg.spiro[key] = Number(inp.value); vEl.textContent = inp.value; cfg.border = 'spirograph'; renderStage(); };
          row.append(inp, vEl); wrap.append(lbl, row); return wrap;
        };
        rpane.append(
          mkSp('Outer Gear (R)', 'R', 16, 48),
          mkSp('Inner Gear (r)', 'r', 4, 24),
          mkSp('Pen Arm Offset (d)', 'd', 4, 34),
        );
        const btnRow = document.createElement('div'); btnRow.className = 'cst-row';
        const bUse = document.createElement('button'); bUse.type = 'button'; bUse.className = 'cst-btn pri'; bUse.style.flex = '1';
        bUse.textContent = '✳️ Apply Spirograph + Watermark';
        bUse.onclick = () => { cfg.border = 'spirograph'; cfg.stamps.watermark = true; renderAll(); };
        const bRnd = document.createElement('button'); bRnd.type = 'button'; bRnd.className = 'cst-btn';
        bRnd.textContent = '🎲'; bRnd.title = 'Random Spirograph Ratio';
        bRnd.onclick = () => { cfg.spiro = { R: 20 + Math.floor(Math.random() * 24), r: 5 + Math.floor(Math.random() * 14), d: 8 + Math.floor(Math.random() * 20) }; cfg.border = 'spirograph'; renderRight(); renderStage(); };
        btnRow.append(bUse, bRnd); rpane.appendChild(btnRow);
      } else if (rightTab === 'export') {
        const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
        const dpiLbl = document.createElement('label'); dpiLbl.className = 'cst-lbl'; dpiLbl.textContent = 'Export Resolution (DPI)';
        const dpiSel = document.createElement('select'); dpiSel.className = 'cst-sel';
        const dpiOpts = [72, 96, 150, 300, 600, 1200];
        const curStudioDpi = Number(cfg.dpi || 300);
        if (!dpiOpts.includes(curStudioDpi)) dpiOpts.push(curStudioDpi);
        dpiOpts.sort((a, b) => a - b);
        dpiOpts.forEach((v) => {
          const o = document.createElement('option'); o.value = String(v); o.textContent = `${v} DPI`;
          if (curStudioDpi === v) o.selected = true;
          dpiSel.appendChild(o);
        });
        dpiSel.onchange = () => {
          cfg.dpi = Number(dpiSel.value) || 300;
          if (root.PC && root.PC.setDocDpi && root.PC.doc) root.PC.setDocDpi(cfg.dpi);
          renderRight(); renderStage();
        };
        dpiLbl.appendChild(dpiSel); rpane.appendChild(dpiLbl);
        const pngScale = Math.max(0.75, Math.min(6, (cfg.dpi || 300) / 120));
        const mkAct = (txt, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cst-btn ' + (cls || ''); b.style.justifyContent = 'center'; b.textContent = txt; b.onclick = fn; return b; };
        if (hasDrop) {
          rpane.append(
            mkAct(`⬇ Drop ${cfg.dpi || 300} DPI PNG into DesignCraft`, 'pri', async () => { await root.CraftHostBar.openBlob(`${cfg.format}-${cfg.border}-${curSide}.png`, await svgToPngBlob(renderTemplateSvg(cfg, curSide), pngScale)); ov.remove(); }),
            mkAct('✦ Drop Vector SVG into DesignCraft', 'gold', async () => { await root.CraftHostBar.openBlob(`${cfg.format}-${cfg.border}-${curSide}.svg`, new Blob([renderTemplateSvg(cfg, curSide)], { type: 'image/svg+xml' })); ov.remove(); }),
          );
        }
        if (hasPress) {
          rpane.append(mkAct(`✦ Put onto PressCraft Page (${cfg.dpi || 300} DPI)`, 'pri', async () => { const svg = renderTemplateSvg(cfg, curSide); await options.onInsert({ svg, cfg: Object.assign({}, cfg), side: curSide, pngBlob: await svgToPngBlob(svg, pngScale) }); ov.remove(); }));
        }
        rpane.append(
          mkAct(`🖨 Open ${fmt.printUp}-Up Print Sheet / PDF`, '', () => openPrintSheet(cfg, curSide)),
          mkAct('⬇ Download Vector SVG', '', () => downloadBlob(`${cfg.format}-${cfg.border}-${curSide}.svg`, new Blob([renderTemplateSvg(cfg, curSide)], { type: 'image/svg+xml' }))),
          mkAct(`⬇ Download ${cfg.dpi || 300} DPI PNG`, '', async () => downloadBlob(`${cfg.format}-${cfg.border}-${curSide}.png`, await svgToPngBlob(renderTemplateSvg(cfg, curSide), pngScale))),
        );
      }
    }

    function renderStage() {
      const fmt = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
      stage.className = 'cst-stage' + (cfg.deskMat === 'oak' ? ' oak' : cfg.deskMat === 'linen' ? ' linen' : cfg.deskMat === 'dark' ? ' dark' : '');
      stage.innerHTML = '';

      // Full Visual Examples & Saved Templates Browse Mode inside Craft Studio
      const bTog = $('cst-browse-tog');
      if (bTog) { bTog.classList.toggle('on', browseMode); bTog.textContent = browseMode ? '✎ Back to Editor' : '☰ Examples'; }
      if (browseMode) {
        subbar.innerHTML = '<strong style="color:#5eead4;font-size:12px">Template &amp; Example Gallery</strong><span style="color:#94a3b8;font-size:11px">Click any example or saved template to open it in the Editor, or upload an image to build a new template.</span>';
        const gal = document.createElement('div');
        gal.style.cssText = 'width:100%;max-width:1100px;align-self:flex-start;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;padding:6px';
        const allItems = [
          ...customTemplates.map((t) => ({ id: t.id, name: t.name, tag: 'Saved Custom', cfg: t.cfg, isCustom: true })),
          ...PACKS.map((p, idx) => ({
            id: p.id, name: p.name, tag: (FORMATS[idx % FORMATS.length] || FORMATS[0]).name,
            cfg: Object.assign({}, cfg, { format: (FORMATS[idx % FORMATS.length] || FORMATS[0]).id, pack: p.id, border: p.border, bg: p.bg, accent: p.accent, accent2: p.accent2, ink: p.ink, font: p.font, kicker: p.kicker, title: p.title, subtitle: p.subtitle, body: p.body, meta: p.meta, footer: p.footer, objects: [], refImage: null, theme: (THEME_PRESETS[idx % THEME_PRESETS.length] || THEME_PRESETS[0]).colors }),
          })),
        ];
        allItems.forEach((item) => {
          const th = ensureTheme(item.cfg);
          const c = document.createElement('div');
          c.style.cssText = 'background:#111827;border:1px solid #263248;border-radius:8px;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;transition:border-color .15s';
          c.onmouseenter = () => { c.style.borderColor = '#14b8a6'; };
          c.onmouseleave = () => { c.style.borderColor = '#263248'; };
          const pv = document.createElement('div');
          pv.style.cssText = 'height:145px;background:#0b1120;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden';
          pv.innerHTML = renderTemplateSvg(Object.assign({}, item.cfg, { elementMode: 'full', showGuides: false }), 'front');
          const svg = pv.querySelector('svg');
          if (svg) svg.style.cssText = 'max-width:100%;max-height:100%;width:auto;height:auto;box-shadow:0 4px 14px rgba(0,0,0,.4)';
          const sw = document.createElement('div');
          sw.style.cssText = 'display:grid;grid-template-columns:repeat(10,1fr);height:6px';
          COLOR_ROLES.forEach((cr) => { const d = document.createElement('div'); d.style.background = th[cr.key]; d.title = `${cr.num}. ${cr.name}`; sw.appendChild(d); });
          const meta = document.createElement('div');
          meta.style.cssText = 'padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px';
          meta.innerHTML = `<div style="min-width:0"><div style="font-weight:700;font-size:12px;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.name)}</div><div style="font-size:10px;color:#94a3b8">${esc(item.tag)}</div></div><span style="font-size:10.5px;color:#5eead4;font-weight:700">Edit →</span>`;
          c.append(pv, sw, meta);
          c.onclick = () => {
            Object.assign(cfg, JSON.parse(JSON.stringify(item.cfg)));
            cfg.objects = cfg.objects || [];
            ensureTheme(cfg);
            activeCustomTplId = item.isCustom ? item.id : null;
            selectedObjId = null;
            browseMode = false;
            renderAll();
          };
          gal.appendChild(c);
        });
        stage.appendChild(gal);
        foot.innerHTML = `<strong>☰ Template &amp; Example Gallery</strong><span>${allItems.length} templates (10-Color Semantic Themes)</span><span style="margin-left:auto"><a href="browse.html" target="_blank" style="color:#5eead4">Open Public Browse Page ↗</a></span>`;
        return;
      }

      // Sub-bar above canvas (Side switcher, 3D Fold, Surface, Zoom)
      subbar.innerHTML = '';
      if (fmt.panels >= 2 && fmt.id !== 'stationery' && fmt.id !== 'brochure' && cfg.elementMode === 'full') {
        const seg = document.createElement('div'); seg.className = 'cst-seg';
        [['front', fmt.fold === 'card' ? 'Cover' : 'Front'], ['back', fmt.fold === 'card' ? 'Inside' : 'Back']].forEach(([s, lbl]) => {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl; if (curSide === s) b.className = 'on';
          b.onclick = () => { curSide = s; renderStage(); };
          seg.appendChild(b);
        });
        subbar.appendChild(seg);
      }
      if (fmt.fold === 'trifold' || fmt.fold === 'card') {
        const fB = document.createElement('button'); fB.type = 'button'; fB.className = 'cst-btn' + (foldActive ? ' on' : '');
        fB.textContent = foldActive ? '📐 Flat' : '🧊 3D Fold';
        fB.onclick = () => { foldActive = !foldActive; renderStage(); };
        subbar.appendChild(fB);
      }
      const matSeg = document.createElement('div'); matSeg.className = 'cst-seg';
      [['grid', 'Grid'], ['dark', 'Studio'], ['oak', 'Oak'], ['linen', 'Linen']].forEach(([m, lbl]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = lbl; if (cfg.deskMat === m) b.className = 'on';
        b.onclick = () => { cfg.deskMat = m; renderStage(); };
        matSeg.appendChild(b);
      });
      subbar.appendChild(matSeg);

      const sp = document.createElement('div'); sp.className = 'cst-sp'; subbar.appendChild(sp);
      const zOut = document.createElement('button'); zOut.type = 'button'; zOut.className = 'cst-btn'; zOut.textContent = '−'; zOut.title = 'Zoom out'; zOut.onclick = () => { zoom = Math.max(25, zoom - 15); renderStage(); };
      const zRng = document.createElement('input'); zRng.type = 'range'; zRng.min = 25; zRng.max = 300; zRng.step = 5; zRng.value = zoom;
      zRng.style.cssText = 'width:82px;accent-color:#14b8a6;cursor:pointer';
      zRng.oninput = () => { zoom = Number(zRng.value); renderStage(); };
      const zLbl = document.createElement('span'); zLbl.style.cssText = 'min-width:38px;text-align:center;font-size:11.5px;color:#cbd5e1;font-variant-numeric:tabular-nums'; zLbl.textContent = zoom + '%';
      const zIn = document.createElement('button'); zIn.type = 'button'; zIn.className = 'cst-btn'; zIn.textContent = '+'; zIn.title = 'Zoom in'; zIn.onclick = () => { zoom = Math.min(300, zoom + 15); renderStage(); };
      const zFit = document.createElement('button'); zFit.type = 'button'; zFit.className = 'cst-btn'; zFit.textContent = 'Fit'; zFit.title = 'Fit template to viewport';
      zFit.onclick = () => {
        const sw = Math.max(200, stage.clientWidth - 48), sh = Math.max(200, stage.clientHeight - 48);
        zoom = Math.max(25, Math.min(200, Math.round(Math.min(sw / fmt.w, sh / fmt.h) * 100)));
        panX = 0; panY = 0; renderStage();
      };
      const z100 = document.createElement('button'); z100.type = 'button'; z100.className = 'cst-btn'; z100.textContent = '100%'; z100.onclick = () => { zoom = 100; panX = 0; panY = 0; renderStage(); };
      subbar.append(zOut, zRng, zLbl, zIn, zFit, z100);

      // Render Canvas Content
      const renderCfg = Object.assign({}, cfg, { _selId: selectedObjId });
      if (fmt.id === 'stationery' && cfg.elementMode === 'full') {
        const desk = document.createElement('div'); desk.className = 'cst-desk';
        desk.style.transform = `translate(${panX}px,${panY}px) scale(${(zoom / 100).toFixed(2)})`;
        const mkPiece = (svgStr, label) => { const w = document.createElement('div'); w.className = 'cst-desk-item'; w.title = label; w.innerHTML = svgStr; return w; };
        const rightStack = document.createElement('div'); rightStack.style.cssText = 'display:flex;flex-direction:column;gap:14px';
        rightStack.append(
          mkPiece(renderEnvelopeSvg(cfg), '#10 Envelope'),
          mkPiece(renderTemplateSvg(Object.assign({}, cfg, { format: 'bcard' }), 'front'), 'Matching Business Card'),
          mkPiece(renderTemplateSvg(Object.assign({}, cfg, { format: 'postcard' }), 'front'), 'Matching Postcard'),
        );
        desk.append(mkPiece(renderTemplateSvg(renderCfg, 'front'), 'Matching Letterhead'), rightStack);
        stage.appendChild(desk);
      } else {
        const card = document.createElement('div');
        card.className = 'cst-card3d' + (curSide === 'back' && fmt.fold === 'flip' ? ' flipped' : '') + (foldActive ? ' folded' : '');
        card.style.transform = `translate(${panX}px,${panY}px) ${curSide === 'back' && fmt.fold === 'flip' ? 'rotateY(180deg) scaleX(-1) ' : ''}${foldActive ? 'perspective(950px) rotateY(-24deg) skewY(2deg) ' : ''}scale(${(zoom / 100).toFixed(2)})`;
        card.innerHTML = renderTemplateSvg(renderCfg, curSide);
        stage.appendChild(card);

        // Direct On-Canvas WYSIWYG Inline Text Editing (click any text on the page to edit in place!)
        const svgEl = card.querySelector('svg');
        if (svgEl) {
          const FIELD_LABELS = { kicker: 'Top Line / Kicker', title: 'Headline / Title', subtitle: 'Subtitle / Deck', body: 'Body Message', meta: 'Date / Venue / Meta', footer: 'Footer / RSVP' };
          const detectField = (txt) => {
            const s = String(txt || '').trim();
            if (!s) return null;
            const norm = (v) => String(v || '').trim();
            if (norm(cfg.title) && (s === norm(cfg.title) || norm(cfg.title).includes(s) && s.length >= 4)) return 'title';
            if (norm(cfg.kicker) && (s === norm(cfg.kicker) || norm(cfg.kicker).includes(s) && s.length >= 4)) return 'kicker';
            if (norm(cfg.subtitle) && (s === norm(cfg.subtitle) || norm(cfg.subtitle).includes(s) && s.length >= 4)) return 'subtitle';
            if (norm(cfg.meta) && (s === norm(cfg.meta) || s === '"' + norm(cfg.meta) + '"' || norm(cfg.meta).includes(s) && s.length >= 5)) return 'meta';
            if (norm(cfg.footer) && (s === norm(cfg.footer) || norm(cfg.footer).includes(s) && s.length >= 5)) return 'footer';
            if (norm(cfg.body) && norm(cfg.body).toLowerCase().includes(s.toLowerCase()) && s.length >= 4) return 'body';
            return null;
          };

          const openInlineWysiwyg = (anchorEl, fieldKey, objRef) => {
            const prevEd = ov.querySelector('.cst-wysiwyg-wrap');
            if (prevEd) prevEd.remove();
            const isMulti = fieldKey === 'body' || (objRef && String(objRef.text || '').includes('\n'));
            const initVal = objRef ? String(objRef.text || '') : String(cfg[fieldKey] || '');
            const r = anchorEl.getBoundingClientRect();
            const svgR = svgEl.getBoundingClientRect();
            const scale = svgR.width / Math.max(1, fmt.w);
            const rawFs = parseFloat(anchorEl.getAttribute('font-size')) || 14;
            const scaledFs = Math.max(11, Math.min(72, Math.round(rawFs * scale)));
            const ta = anchorEl.getAttribute('text-anchor') || 'start';
            const align = ta === 'middle' ? 'center' : ta === 'end' ? 'right' : 'left';
            const fillCol = anchorEl.getAttribute('fill') || '#0f172a';
            const ff = anchorEl.getAttribute('font-family') || cfg.font || 'Georgia, serif';
            const fw = anchorEl.getAttribute('font-weight') || '400';
            const fst = anchorEl.getAttribute('font-style') || 'normal';
            const ls = parseFloat(anchorEl.getAttribute('letter-spacing')) || 0;

            const boxW = isMulti ? Math.max(280, Math.min(svgR.width - 28, Math.max(r.width + 80, svgR.width * 0.72))) : Math.max(200, Math.min(svgR.width - 24, r.width + 72));
            const boxH = isMulti ? Math.max(84, scaledFs * 4.4) : Math.max(32, Math.round(scaledFs * 1.45));
            const leftPx = align === 'center'
              ? Math.max(svgR.left + 10, Math.min(svgR.right - boxW - 10, (r.left + r.width / 2) - boxW / 2))
              : Math.max(svgR.left + 10, Math.min(svgR.right - boxW - 10, r.left - 8));
            const topPx = Math.max(54, r.top - (isMulti ? 12 : 4));

            const wrap = document.createElement('div');
            wrap.className = 'cst-wysiwyg-wrap';
            wrap.style.cssText = `position:fixed;left:${Math.round(leftPx)}px;top:${Math.round(topPx)}px;width:${Math.round(boxW)}px;z-index:100050;display:flex;flex-direction:column;gap:4px`;

            const bar = document.createElement('div');
            bar.style.cssText = 'display:inline-flex;align-items:center;gap:6px;align-self:center;padding:3px 8px;border-radius:999px;background:#0f172a;color:#f8fafc;border:1px solid #14b8a6;box-shadow:0 6px 18px rgba(0,0,0,.35);font:600 10.5px/1 system-ui,sans-serif';
            bar.innerHTML = `<span style="color:#5eead4">WYSIWYG · ${esc(objRef ? (objRef.label || 'Text Object') : (FIELD_LABELS[fieldKey] || fieldKey))}</span><button type="button" class="cw-ok" style="border:0;border-radius:4px;background:#0d9488;color:#fff;padding:2px 7px;font:700 10.5px/1 system-ui;cursor:pointer">Done ✓</button><button type="button" class="cw-esc" style="border:1px solid rgba(255,255,255,.25);border-radius:4px;background:transparent;color:#cbd5e1;padding:2px 6px;font:600 10px/1 system-ui;cursor:pointer">Esc</button>`;

            const inp = document.createElement(isMulti ? 'textarea' : 'input');
            if (!isMulti) inp.type = 'text';
            inp.value = initVal;
            inp.style.cssText = `width:100%;min-height:${boxH}px;box-sizing:border-box;padding:4px 10px;border:2px solid #14b8a6;border-radius:6px;background:rgba(255,255,255,.94);color:${fillCol};font-family:${ff};font-size:${scaledFs}px;font-weight:${fw};font-style:${fst};text-align:${align};letter-spacing:${(ls * scale).toFixed(1)}px;line-height:1.35;outline:none;box-shadow:0 10px 28px rgba(15,23,42,.28);resize:vertical`;

            // Dim original SVG text while editing in place
            anchorEl.style.opacity = '0.12';
            let done = false;
            const commit = (cancel) => {
              if (done) return;
              done = true;
              if (!cancel) {
                if (objRef) objRef.text = inp.value;
                else cfg[fieldKey] = inp.value;
              }
              wrap.remove();
              renderStage();
              if (rightTab === 'copy' || rightTab === 'object') renderRight();
            };

            bar.querySelector('.cw-ok').onmousedown = (ev) => { ev.preventDefault(); commit(false); };
            bar.querySelector('.cw-esc').onmousedown = (ev) => { ev.preventDefault(); commit(true); };
            inp.onkeydown = (ev) => {
              ev.stopPropagation();
              if (ev.key === 'Escape') { ev.preventDefault(); commit(true); }
              else if (ev.key === 'Enter' && (!isMulti || ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); commit(false); }
            };
            inp.onblur = () => setTimeout(() => commit(false), 80);

            wrap.append(bar, inp);
            ov.appendChild(wrap);
            inp.focus();
            inp.select();
          };

          // Tag every template <text> element so hovering shows a crisp WYSIWYG text cursor & clicking edits directly on canvas
          svgEl.querySelectorAll('text').forEach((tEl) => {
            if (tEl.closest('[data-cst-obj]')) return;
            const fk = tEl.getAttribute('data-cst-field') || detectField(tEl.textContent);
            if (!fk) return;
            tEl.setAttribute('data-cst-field', fk);
            tEl.style.cursor = 'text';
            tEl.onmouseenter = () => { tEl.style.filter = 'drop-shadow(0 0 2px rgba(20,184,166,.75))'; };
            tEl.onmouseleave = () => { tEl.style.filter = ''; };
            tEl.onclick = (ev) => {
              ev.stopPropagation();
              openInlineWysiwyg(tEl, fk, null);
            };
          });

          // Double-click any custom object with text to edit it WYSIWYG directly on the page too
          svgEl.ondblclick = (ev) => {
            const g = ev.target.closest('[data-cst-obj]');
            if (!g) return;
            const id = g.getAttribute('data-cst-obj');
            const obj = (cfg.objects || []).find((x) => x.id === id);
            if (!obj || typeof obj.text !== 'string') return;
            ev.stopPropagation();
            const tEl = g.querySelector('text') || g;
            openInlineWysiwyg(tEl, null, obj);
          };

          svgEl.onpointerdown = (e) => {
            if (e.button !== 0) return;
            if (e.target.closest('text[data-cst-field]')) return;
            const resEl = e.target.closest('[data-cst-resize]');
            const rotEl = e.target.closest('[data-cst-rotate]');
            const g = e.target.closest('[data-cst-obj]');
            const rect = svgEl.getBoundingClientRect();
            const scaleX = fmt.w / Math.max(1, rect.width), scaleY = fmt.h / Math.max(1, rect.height);

            if (resEl) {
              e.stopPropagation();
              const obj = (cfg.objects || []).find((x) => x.id === resEl.getAttribute('data-cst-resize'));
              if (!obj) return;
              const sx = e.clientX, sy = e.clientY, ow = obj.w, oh = obj.h;
              const onMove = (ev) => {
                obj.w = Math.max(20, Math.round(ow + (ev.clientX - sx) * scaleX * 2));
                obj.h = Math.max(14, Math.round(oh + (ev.clientY - sy) * scaleY * 2));
                renderStage();
              };
              const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); renderRight(); };
              window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
              return;
            }
            if (rotEl) {
              e.stopPropagation();
              const obj = (cfg.objects || []).find((x) => x.id === rotEl.getAttribute('data-cst-rotate'));
              if (!obj) return;
              const cx = rect.left + (obj.x / fmt.w) * rect.width;
              const cy = rect.top + (obj.y / fmt.h) * rect.height;
              const onMove = (ev) => {
                obj.rot = Math.round(Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI + 90);
                renderStage();
              };
              const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); renderRight(); };
              window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
              return;
            }
            if (!g) {
              if (selectedObjId) { selectedObjId = null; renderStage(); if (rightTab === 'object') renderRight(); }
              return;
            }
            e.stopPropagation();
            const id = g.getAttribute('data-cst-obj');
            const obj = (cfg.objects || []).find((x) => x.id === id);
            if (!obj) return;
            selectedObjId = id;
            rightTab = 'object';
            $('cst-rtabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.t === 'object'));
            renderRight();
            const sx = e.clientX, sy = e.clientY, ox = obj.x, oy = obj.y;
            const onMove = (ev) => {
              obj.x = Math.round(ox + (ev.clientX - sx) * scaleX);
              obj.y = Math.round(oy + (ev.clientY - sy) * scaleY);
              g.setAttribute('transform', `translate(${obj.x},${obj.y}) rotate(${obj.rot || 0})`);
            };
            const onUp = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', onUp);
              renderStage(); renderRight();
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', onUp);
          };
        }
      }

      // Status Footer — clearly indicates Full-Page vs Mini-Section scope & exact PressCraft page DPI sync
      const bObj = BORDERS.find((x) => x.id === cfg.border);
      const pcPage = root.PC && root.PC.doc && root.PC.doc.panels && root.PC.doc.panels[root.PC.cur];
      const pageTxt = pcPage ? `${(pcPage.w / 25.4).toFixed(2)}×${(pcPage.h / 25.4).toFixed(2)}" @ ${cfg.dpi || 300} DPI` : `${fmt.dims} @ ${cfg.dpi || 300} DPI`;
      const scopeBadge = cfg.elementMode === 'full'
        ? `<span style="background:#0d7377;color:#fff;padding:1px 7px;border-radius:99px;font-weight:700">FULL PAGE · Editable Objects (${pageTxt})</span>`
        : cfg.elementMode === 'border-only'
          ? `<span style="background:#0f766e;color:#fff;padding:1px 7px;border-radius:99px;font-weight:700">FULL PAGE BORDER · ABDCraft/Clipart Ready</span>`
          : `<span style="background:#b45309;color:#fff;padding:1px 7px;border-radius:99px;font-weight:700">MINI SECTION · ${cfg.elementMode === 'table-section' ? 'Editable Table' : cfg.elementMode === 'banner-only' ? 'Banner Block' : 'Divider Rule'}</span>`;
      foot.innerHTML = `${scopeBadge}<strong>${fmt.icon} ${esc(fmt.name)}</strong><span>Border: <strong>${esc(bObj ? bObj.name : cfg.border)}</strong></span><span>Objects: <strong>${(cfg.objects || []).length}</strong></span><span style="margin-left:auto">Wheel: Zoom · Middle-Drag: Pan · <strong>${cfg.dpi || 300} DPI</strong></span>`;
    }

    function renderAll() { renderLeft(); renderRight(); renderStage(); }

    // Wire top ribbon controls
    $('cst-close').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    $('cst-tog-l').onclick = () => { showLeft = !showLeft; $('cst-rail').classList.toggle('hide', !showLeft); $('cst-tog-l').classList.toggle('on', showLeft); };
    $('cst-tog-r').onclick = () => { showRight = !showRight; $('cst-insp').classList.toggle('hide', !showRight); $('cst-tog-r').classList.toggle('on', showRight); };
    $('cst-print-top').onclick = () => openPrintSheet(cfg, curSide);
    $('cst-open-blab').onclick = () => {
      ov.remove();
      if (root.PC && root.PC.ui && typeof root.PC.ui.openBorderDesigner === 'function') root.PC.ui.openBorderDesigner();
      else if (root.CraftInserts && typeof root.CraftInserts.designer === 'function') root.CraftInserts.designer();
    };
    $('cst-browse-tog').onclick = () => { browseMode = !browseMode; renderStage(); };
    if ($('cst-pro-tpls')) {
      $('cst-pro-tpls').onclick = () => {
        ov.remove();
        if (window.PressCraftStarterPacks && typeof window.PressCraftStarterPacks.open === 'function') {
          window.PressCraftStarterPacks.open();
        }
      };
    }
    $('cst-from-img').onclick = () => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        const fr = new FileReader();
        fr.onload = async () => {
          const dataUrl = String(fr.result || '');
          const extracted = await extractThemeFromImage(dataUrl);
          cfg.theme = extracted;
          ensureTheme(cfg);
          cfg.refImage = { src: dataUrl, mode: 'hero', opacity: 0.96 };
          browseMode = false;
          rightTab = 'style';
          $('cst-rtabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.t === 'style'));
          renderAll();
        };
        fr.readAsDataURL(file);
      };
      inp.click();
    };
    $('cst-save-tpl').onclick = () => {
      leftTab = 'templates';
      $('cst-ltabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.t === 'templates'));
      const snap = JSON.parse(JSON.stringify(cfg)); delete snap._selId;
      const entry = { id: 'tpl_' + Date.now().toString(36), name: `${cfg.title || 'Custom'} (${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })})`, updatedAt: new Date().toISOString(), cfg: snap };
      customTemplates.unshift(entry);
      activeCustomTplId = entry.id;
      saveCustomTemplates(customTemplates);
      renderLeft();
    };
    // Wheel Zoom & Middle-Button Drag Pan on Craft Studio Stage
    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 10 : -10;
      zoom = Math.max(25, Math.min(300, zoom + delta));
      renderStage();
    }, { passive: false });
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 1) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, px0 = panX, py0 = panY;
      stage.style.cursor = 'grabbing';
      const onMove = (ev) => { panX = px0 + (ev.clientX - sx); panY = py0 + (ev.clientY - sy); renderStage(); };
      const onUp = () => { stage.style.cursor = ''; window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
    if ($('cst-drop-png')) $('cst-drop-png').onclick = async () => { await root.CraftHostBar.openBlob(`${cfg.format}-${cfg.border}-${curSide}.png`, await svgToPngBlob(renderTemplateSvg(cfg, curSide), 2.5)); ov.remove(); };
    if ($('cst-drop-svg')) $('cst-drop-svg').onclick = async () => { await root.CraftHostBar.openBlob(`${cfg.format}-${cfg.border}-${curSide}.svg`, new Blob([renderTemplateSvg(cfg, curSide)], { type: 'image/svg+xml' })); ov.remove(); };
    if ($('cst-place-target')) {
      const sel = $('cst-place-target');
      const cp = $('cst-cell-pick');
      const syncPlaceUi = () => {
        const isCell = sel.value === 'table-cell';
        if (cp) { cp.hidden = !isCell; cp.style.display = isCell ? 'inline-flex' : 'none'; }
        const labels = { page: '✦ Put on Page', object: '✦ Insert as Object', 'table-cell': '✦ Insert in Cell', 'new-page': '✦ Add as New Page', 'new-doc': '✦ Open as New Doc' };
        if ($('cst-put-press')) $('cst-put-press').textContent = labels[sel.value] || '✦ Insert';
      };
      sel.onchange = syncPlaceUi;
      syncPlaceUi();
    }
    if ($('cst-put-press')) $('cst-put-press').onclick = async () => {
      const svg = renderTemplateSvg(cfg, curSide);
      const borderCfg = Object.assign({}, cfg, { elementMode: 'border-only' });
      const borderSvg = renderTemplateSvg(borderCfg, curSide);
      const placeTarget = ($('cst-place-target') && $('cst-place-target').value) || 'page';
      const tableCell = {
        row: Math.max(1, Number(($('cst-cell-r') && $('cst-cell-r').value) || 2)),
        col: Math.max(1, Number(($('cst-cell-c') && $('cst-cell-c').value) || 1)),
      };
      const fmtNow = FORMATS.find((f) => f.id === cfg.format) || FORMATS[0];
      const sendCfg = JSON.parse(JSON.stringify(cfg));
      sendCfg._fmtW = fmtNow.w;
      sendCfg._fmtH = fmtNow.h;
      await options.onInsert({ svg, borderSvg, cfg: sendCfg, side: curSide, pngBlob: await svgToPngBlob(svg, 2.5), placeTarget, tableCell });
      ov.remove();
    };

    $('cst-mode-seg').querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        cfg.elementMode = b.dataset.m;
        $('cst-mode-seg').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
        renderStage();
      };
    });
    $('cst-ltabs').querySelectorAll('button').forEach((b) => {
      b.onclick = () => { leftTab = b.dataset.t; $('cst-ltabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); renderLeft(); };
    });
    $('cst-rtabs').querySelectorAll('button').forEach((b) => {
      b.onclick = () => { rightTab = b.dataset.t; $('cst-rtabs').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); renderRight(); };
    });

    renderAll();
    return { close: () => ov.remove() };
  }

  function attachToHostBar() {
    if (typeof document === 'undefined') return false;
    const bar = document.getElementById('chbar');
    if (!bar || document.getElementById('chb-stationery')) return !!document.getElementById('chb-stationery');
    const appScript = document.querySelector('script[data-app]');
    if (!appScript || appScript.dataset.app !== 'designcraft') return false;
    const btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'chb-stationery'; btn.textContent = '🎨 Templates & Stationery';
    btn.title = 'Open Craft Stationery, Templates, Spirograph Borders & 3D Fold Visualizer';
    btn.onclick = () => open({ target: 'designcraft' });
    const msg = document.getElementById('chb-msg');
    if (msg && msg.parentNode === bar) bar.insertBefore(btn, msg); else bar.appendChild(btn);
    return true;
  }
  if (typeof document !== 'undefined') {
    let tries = 0;
    const iv = setInterval(() => { if (attachToHostBar() || ++tries > 40) clearInterval(iv); }, 250);
  }

  const api = { v: 4, open, FORMATS, BORDERS, PACKS, FONTS, STAMPS, COLOR_ROLES, THEME_PRESETS, STUDIO_SHAPES, ensureTheme, extractThemeFromImage, loadCustomTemplates, saveCustomTemplates, renderTemplateSvg, renderBorderRect, spiroPath, svgToPngBlob };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CraftStationeryStudio = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null);
