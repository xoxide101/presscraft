/* presscraft-abdg-starter-packs.js — 14 High-Craft ABDFG Starter Pack Templates for PressCraft
 * Covers: Certificates & Awards, Business Forms (Invoices & Work Orders), Letterheads,
 * Calendars, Posters & Signs, Promotional Flyers, Newsletters, and Folded Pamphlets.
 *
 * Uses live CraftDesignKit parametric borders/seals/emblems/backgrounds (300 DPI SVG with
 * double-click smart-object re-editing), FontCraftBrushStudio calligraphic swashes, and
 * native PressCraft tables, calendars, and multi-column threaded stories. 100% offline. */
(function () {
  'use strict';
  if (window.PressCraftABDGStarterPacks) return;

  const PACKS = [
    // Flagship Fine-Print & Guilloché Collector Editions (CraftArtFoundry)
    { kind: 'certificate', id: 'abdg_banknote_diploma', name: '🏛 Banknote Guilloché & Gold Foil Diploma', desc: 'Security hypotrochoid rosette, Art Nouveau vines & 3D embossed foil seal', cat: 'Awards & Certs',   accent: '#78350f', bg: '#fffdf5' },
    { kind: 'sign',        id: 'abdg_nouveau_poster',   name: '🏛 Conservatory Woodblock & Deco Poster',   desc: 'Art Deco Grand Archway, engraved woodblock sunrise & Copperplate swash',  cat: 'Posters & Signs',  accent: '#b45309', bg: '#0f172a' },
    { kind: 'pamphlet',    id: 'abdg_illuminated_prog', name: '🏛 Illuminated Manuscript Gala Program',    desc: 'Illuminated border, Baroque Heraldic Crest, Seigaiha waves & schedule',   cat: 'Pamphlets',        accent: '#7f1d1d', bg: '#fffbeb' },
    { kind: 'calendar',    id: 'abdg_celestial_cal',    name: '🏛 Celestial Astrolabe Collector Cal',      desc: 'Engraved 48-degree Astrolabe compass, parchment vellum & live calendar',  cat: 'Calendars',        accent: '#1e3a8a', bg: '#fefdf7' },
    { kind: 'sign',        id: 'abdg_bauhaus_poster',   name: '🏛 Bauhaus Constructivist Poster',        desc: '1920s Swiss/Bauhaus geometric composition & bold exhibition typography',  cat: 'Posters & Signs',  accent: '#b91c1c', bg: '#f5f0e6' },
    { kind: 'flyer',       id: 'abdg_ukiyoe_flyer',     name: '🏛 Ukiyo-e Fine Print Studio Flyer',      desc: 'Woodblock Wave & Peak illustration, Seigaiha header & pricing table',     cat: 'Promotional',      accent: '#1e3a8a', bg: '#fffdf7' },
    { kind: 'newsletter',  id: 'abdg_deco_chronicle',   name: '🏛 Metropolis Arts & Culture Gazette',    desc: 'Multi-page publication with Art Deco Metropolis Skyline masthead',        cat: 'Publications',     accent: '#0f172a', bg: '#ffffff' },
    { kind: 'certificate', id: 'abdg_celtic_award',     name: '🏛 Celtic Interlace Heritage Award',      desc: 'Illuminated border, Celtic Interlace Medallion & 3D embossed foil seal',  cat: 'Awards & Certs',   accent: '#166534', bg: '#fffdf5' },
    { kind: 'certificate', id: 'abdg_stained_cert',     name: '🏛 Cathedral Guild Lifetime Award',       desc: 'Victorian Filigree frame, Gothic Rose Window crest & 3D gold foil seal',  cat: 'Awards & Certs',   accent: '#4c1d95', bg: '#faf5ff' },
    { kind: 'flyer',       id: 'abdg_botanical_menu',   name: '🏛 Copperplate Botanical Tasting Menu',   desc: 'Copperplate fern etching, Art Nouveau vines & fine dining course table',  cat: 'Promotional',      accent: '#166534', bg: '#fefef8' },
    { kind: 'letterhead',  id: 'abdg_heraldic_letter',  name: '🏛 Royal Heraldic Atelier Letterhead',    desc: 'Baroque Heraldic Shield Crest, Parchment Vellum & classic double rules',  cat: 'Letterhead',       accent: '#7f1d1d', bg: '#fffdf8' },
    { kind: 'pamphlet',    id: 'abdg_rose_window_prog', name: '🏛 Cathedral Chamber Concert Program',    desc: 'Gothic Rose Window Mandala cover, Illuminated frame & symphony lineup',   cat: 'Pamphlets',        accent: '#312e81', bg: '#f8fafc' },
    // Commercial Print Suite (Datasheets, Brochures, Rack Cards & Direct-Mail Postcards)
    { kind: 'flyer',       id: 'abdg_tech_datasheet',   name: '📄 Commercial Product Datasheet',         desc: 'Asymmetric corporate header, Key Specs sidebar, comparison table & footer',cat: 'Business Forms',   accent: '#0f766e', bg: '#ffffff' },
    { kind: 'brochure',    id: 'abdg_corp_brochure',    name: '📖 Corporate Agency Tri-Fold Brochure',   desc: 'Multi-panel color-blocked commercial brochure, services table & mailer',  cat: 'Pamphlets',        accent: '#1e3a8a', bg: '#f8fafc' },
    { kind: 'flyer',       id: 'abdg_spa_rackcard',     name: '✨ Boutique Spa & Wellness Rack Card',    desc: 'Botanical sage & gold promo card, fern etching, service menu & CTA bar',  cat: 'Promotional',      accent: '#2f6f4e', bg: '#f7f9f6' },
    { kind: 'postcard',    id: 'abdg_promo_postcard',   name: '✉️ Direct-Mail Promo Postcard (2-Side)',  desc: 'Front: woodblock promo hero & foil seal; Back: offer copy & postal grid', cat: 'Promotional',      accent: '#b45309', bg: '#fffdf7' },
    // Editorial & Business Powerhouse Layouts (Reports, Infographics, Resumes, Magazine Covers)
    { kind: 'flyer',       id: 'abdg_annual_report',    name: '📊 Executive Annual Report & KPI Brief',  desc: 'Corporate cover/brief with 3 KPI metric cards, summary & financial table', cat: 'Business Forms',   accent: '#1e3a8a', bg: '#ffffff' },
    { kind: 'sign',        id: 'abdg_infographic_steps',name: '📈 Visual Process Infographic & Roadmap', desc: '4-stage numbered medallion workflow, connecting tracks & summary KPIs',    cat: 'Posters & Signs',  accent: '#0f766e', bg: '#f8fafc' },
    { kind: 'letterhead',  id: 'abdg_creative_resume',  name: '👤 Executive Creative Resume / CV',       desc: '2-column dark sidebar with monogram, skills & full experience timeline',   cat: 'Letterhead',       accent: '#1e293b', bg: '#ffffff' },
    { kind: 'sign',        id: 'abdg_magazine_cover',   name: '📰 Editorial Magazine Cover (Collector)', desc: 'Bold ATELIER masthead, feature art window, cover-lines & issue badge',     cat: 'Publications',     accent: '#991b1b', bg: '#0f172a' },
    // Publisher Print Formats (Gift Certificates, 3-Up Tickets, Media Kits, Book Covers, Menus & Invitations)
    { kind: 'certificate', id: 'abdg_gift_voucher',     name: '🎁 Luxury Foil Gift Certificate',         desc: 'Landscape gift voucher with Guilloché backdrop, $100 badge & fill lines', cat: 'Promotional',      accent: '#9c7a3c', bg: '#fbf8f2' },
    { kind: 'flyer',       id: 'abdg_event_tickets',    name: '🎟 3-Up VIP Gala & Concert Tickets',      desc: '3 print-and-cut perforated admission tickets with tear-off seat stubs',   cat: 'Promotional',      accent: '#1e3a8a', bg: '#f8fafc' },
    { kind: 'flyer',       id: 'abdg_media_kit',        name: '📣 Brand & Studio Media Kit (1-Sheet)',   desc: 'Audience reach stat cards, brand bio & sponsorship rate card table',      cat: 'Business Forms',   accent: '#5b21b6', bg: '#ffffff' },
    { kind: 'sign',        id: 'abdg_book_cover',       name: '📚 Collector Hardcover Book Cover',       desc: 'Illuminated border, Celestial Astrolabe centerpiece & literary type',     cat: 'Publications',     accent: '#1e3a8a', bg: '#0f172a' },
    { kind: 'flyer',       id: 'abdg_cafe_menu',        name: '☕ Artisan Roastery & Bistro Menu',       desc: 'Warm espresso & gold café menu with woodblock header & dual rate tables', cat: 'Promotional',      accent: '#78350f', bg: '#fffbeb' },
    { kind: 'sign',        id: 'abdg_wedding_invite',   name: '💌 Botanical & Gold Wedding Invitation',  desc: 'Art Nouveau vine frame, Botanical Wreath crest & Copperplate swash',      cat: 'Awards & Certs',   accent: '#2f6f4e', bg: '#fbf8f2' },
    // Certificates & Awards
    { kind: 'certificate', id: 'abdg_gold_award',       name: '★ Grand Seal Award of Excellence',       desc: 'Scalloped border, gold Wax Seal, Sumi-e brush swash & signature lines', cat: 'Awards & Certs',   accent: '#b45309', bg: '#fffbeb' },
    { kind: 'certificate', id: 'abdg_guild_cert',       name: '★ Artisan Guild Mastery Diploma',        desc: 'Art Deco frame, GeoCraft Spiro Rosette seal & Copperplate flourish',    cat: 'Awards & Certs',   accent: '#1e3a8a', bg: '#f8fafc' },
    { kind: 'certificate', id: 'abdg_tech_honor',       name: '★ Engineering & Innovation Citation',    desc: 'Chamfered tech border, Drafting Compass emblem & citation table',       cat: 'Awards & Certs',   accent: '#0f766e', bg: '#f0fdfa' },
    { kind: 'certificate', id: 'abdg_award_laurel',     name: '★ Laurel Wreath Honor Award',            desc: 'Scalloped frame, Laurel Wreath crest, Award Ribbon Seal & signatures',  cat: 'Awards & Certs',   accent: '#991b1b', bg: '#fffdf7' },
    // Business Forms
    { kind: 'forms',       id: 'abdg_invoice',          name: '★ Executive Studio Invoice & Ledger',    desc: 'Double-rule header, zebra ledger backdrop, itemized table & stub',      cat: 'Business Forms',   accent: '#1e3a8a', bg: '#ffffff' },
    { kind: 'forms',       id: 'abdg_workorder',        name: '★ Service Proposal & Work Order',        desc: 'Chamfered header, GeoCraft Compass badge, scope table & sign-off',      cat: 'Business Forms',   accent: '#0f766e', bg: '#f8fafc' },
    { kind: 'forms',       id: 'abdg_receipt_form',     name: '★ Studio Sales Receipt & Official Seal', desc: 'Clean payment receipt with itemized table, Official Stamp & stub',      cat: 'Business Forms',   accent: '#166534', bg: '#ffffff' },
    // Letterheads
    { kind: 'letterhead',  id: 'abdg_exec_letter',      name: '★ Executive Monogram Letterhead',        desc: 'Art Deco accent bar, Wax Seal emblem, warm linen rule & footer',        cat: 'Letterhead',       accent: '#1e3a8a', bg: '#fffdf9' },
    { kind: 'letterhead',  id: 'abdg_atelier_letter',   name: '★ Botanical Atelier Stationery',         desc: 'Ornate Corner Scroll, Botanical Leaf accent & Copperplate divider',     cat: 'Letterhead',       accent: '#166534', bg: '#f7fee7' },
    // Calendars
    { kind: 'calendar',    id: 'abdg_botanical_cal',    name: '★ Botanical Studio Wall Calendar',       desc: 'Warm linen backdrop, Ornate Scroll header & live editable month grid',  cat: 'Calendars',        accent: '#166534', bg: '#fefce8' },
    { kind: 'calendar',    id: 'abdg_deco_cal',         name: '★ Art Deco Monthly Planner',             desc: 'Art Deco frame, Star divider, live calendar & Monthly Goals table',     cat: 'Calendars',        accent: '#1e3a8a', bg: '#f8fafc' },
    { kind: 'calendar',    id: 'abdg_annual_cal',       name: '★ Executive Quarterly Milestone Cal',    desc: 'Teal & gold double rule, live month grid & quarterly milestones',       cat: 'Calendars',        accent: '#0f766e', bg: '#f0fdfa' },
    // Posters & Signs
    { kind: 'sign',        id: 'abdg_gala_poster',      name: '★ Grand Gala & Exhibition Poster',       desc: 'Midnight gold Art Deco frame, Spiro Rosette & Copperplate flourish',    cat: 'Posters & Signs',  accent: '#d97706', bg: '#0f172a' },
    { kind: 'sign',        id: 'abdg_artisan_sign',     name: '★ Craft Market & Promo Sign',            desc: 'Notched Vintage Ticket border, Heraldic Ribbon & Chisel Slash accent',  cat: 'Posters & Signs',  accent: '#9f1239', bg: '#fff1f2' },
    // Promotional Flyers
    { kind: 'flyer',       id: 'abdg_launch_flyer',     name: '★ Studio Grand Opening & VIP Promo',     desc: 'Wave Guilloché border, VIP Wax Seal, pricing table & clip-out coupon',  cat: 'Promotional',      accent: '#6d28d9', bg: '#faf5ff' },
    { kind: 'flyer',       id: 'abdg_promo_coupon',     name: '★ 4-Up Promotional Coupon Sheet',        desc: '4 print-and-cut dashed VIP promo vouchers with seals & discount codes', cat: 'Promotional',      accent: '#b45309', bg: '#fffbeb' },
    // Publications & Newsletters
    { kind: 'newsletter',  id: 'abdg_classic_broadsheet', name: '★ Classic Broadsheet Newspaper (Live Wrap)', desc: '3-col broadsheet with ear boxes, 3-line drop cap, live oval image text-wrap & pull quote', cat: 'Newspapers', accent: '#0f172a', bg: '#fffdf7' },
    { kind: 'newsletter',  id: 'abdg_craft_chronicle',  name: '★ The Craft Studio Gazette (ABDFG)',     desc: 'Multi-page publication: Double-rule masthead, threaded columns & table',cat: 'Publications',     accent: '#1e3a8a', bg: '#ffffff' },
    // Pamphlets
    { kind: 'pamphlet',    id: 'abdg_gallery_pamphlet', name: '★ Artisan Showcase Folded Pamphlet',     desc: 'Multi-panel folded guide: Art Deco cover, Wax Seal, schedule & contact',cat: 'Pamphlets',        accent: '#7c2d12', bg: '#fffbeb' },
  ];

  // Register all 14 starter packs into PressCraftTemplates.CATALOG so they show up in New Project Wizard
  function registerIntoCatalog() {
    const PT = window.PressCraftTemplates;
    if (!PT || !PT.CATALOG) return;
    for (const pk of PACKS) {
      if (!Array.isArray(PT.CATALOG[pk.kind])) PT.CATALOG[pk.kind] = [];
      if (!PT.CATALOG[pk.kind].some((row) => row[0] === pk.id)) {
        PT.CATALOG[pk.kind].unshift([pk.id, pk.name, pk.desc]);
      }
    }
  }

  function scaleSvgForPrint(svgText, mult) {
    const m = mult || 3.2;
    const mW = /\bwidth="([\d.]+)(?:px)?"/i.exec(svgText);
    const mH = /\bheight="([\d.]+)(?:px)?"/i.exec(svgText);
    if (!mW || !mH) return svgText;
    const w0 = parseFloat(mW[1]) || 320;
    const h0 = parseFloat(mH[1]) || 180;
    let out = svgText;
    if (!/\bviewBox=/i.test(out)) out = out.replace(/<svg\b/i, `<svg viewBox="0 0 ${w0} ${h0}"`);
    out = out.replace(/\bwidth="[\d.]+(?:px)?"/i, `width="${Math.round(w0 * m)}"`);
    out = out.replace(/\bheight="[\d.]+(?:px)?"/i, `height="${Math.round(h0 * m)}"`);
    return out;
  }

  function placeSvgAtMm(ctx, svgText, xMm, yMm, wMm, hMm, opts) {
    const { PC, px, canvas } = ctx;
    const o = opts || {};
    const activeDpi = (window.PC && typeof window.PC.getDocDpi === 'function' ? window.PC.getDocDpi() : 300) || 300;
    const dpiMult = Math.max(1.6, Math.min(12, activeDpi / 96));
    const hiSvg = scaleSvgForPrint(svgText, dpiMult);
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(hiSvg);
    return new Promise((resolve) => {
      window.fabric.Image.fromURL(url, (img) => {
        if (!img) { resolve(null); return; }
        const tw = px(wMm), th = px(hMm);
        const iw = img.width || 960, ih = img.height || 540;
        const stretch = !!o.stretch;
        const sx = stretch ? (tw / iw) : Math.min(tw / iw, th / ih);
        const sy = stretch ? (th / ih) : sx;
        const left = stretch ? px(xMm) : px(xMm) + (tw - iw * sx) / 2;
        const top = stretch ? px(yMm) : px(yMm) + (th - ih * sy) / 2;
        const imgProps = {
          left, top, scaleX: sx, scaleY: sy,
          kind: 'image',
          name: o.title || 'ABDFG Graphic',
          wrap: !!o.wrap,
          opacity: o.opacity != null ? o.opacity : 1,
          craftMeta: o.craftMeta || null,
        };
        if (o.wrapShape) imgProps.wrapShape = o.wrapShape;
        if (o.wrapMode) imgProps.wrapMode = o.wrapMode;
        if (o.wrapMargin) imgProps.wrapMargin = o.wrapMargin;
        if (o.wrapJustify != null) imgProps.wrapJustify = o.wrapJustify;
        img.set(imgProps);
        canvas.add(img);
        if (o.sendToBack && typeof canvas.sendToBack === 'function') canvas.sendToBack(img);
        resolve(img);
      });
    });
  }

  async function addKitSvg(ctx, kind, id, xMm, yMm, wMm, hMm, opts) {
    const DK = window.CraftDesignKit;
    if (!DK || typeof DK.renderItem !== 'function') return null;
    const o = opts || {};
    const out = DK.renderItem(kind, id, {
      primary: o.primary || '#1e3a8a',
      accent: o.accent || '#f59e0b',
      strokeW: o.strokeW || 3,
      width: o.svgW || Math.round(wMm * 3),
      height: o.svgH || Math.round(hMm * 3),
    });
    const smartId = 'so_' + id + '_' + Math.random().toString(36).slice(2, 6);
    return await placeSvgAtMm(ctx, out.svg, xMm, yMm, wMm, hMm, {
      title: out.title,
      stretch: !!o.stretch,
      sendToBack: !!o.sendToBack,
      opacity: o.opacity,
      wrap: !!o.wrap,
      wrapShape: o.wrapShape,
      wrapMode: o.wrapMode,
      wrapMargin: o.wrapMargin,
      wrapJustify: o.wrapJustify,
      craftMeta: {
        app: 'designkit',
        tab: kind,
        id: id,
        primary: o.primary || '#1e3a8a',
        accent: o.accent || '#f59e0b',
        strokeW: o.strokeW || 3,
        smartId: smartId,
      },
    });
  }

  async function addBrushSwash(ctx, presetKey, xMm, yMm, wMm, hMm, color) {
    const BS = window.FontCraftBrushStudio;
    if (!BS || typeof BS.strokeToContours !== 'function') return null;
    const W = 400, H = 72;
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      pts.push({
        x: 18 + t * (W - 36),
        y: -(H / 2 + Math.sin(t * Math.PI * 2) * 14 * Math.sin(t * Math.PI)),
        p: 0.16 + 0.84 * Math.sin(t * Math.PI),
      });
    }
    const base = BS.PRESETS[presetKey] ? BS.presetOptions(presetKey) : BS.presetOptions('sumie');
    const opt = BS.cleanOptions(Object.assign({}, base, { size: 18, seed: 42 }));
    const contours = BS.strokeToContours(pts, false, opt);
    const ds = contours.filter((c) => c && c.length >= 3)
      .map((c) => 'M' + c.map((q) => q.x.toFixed(1) + ',' + (-q.y).toFixed(1)).join('L') + 'Z').join(' ');
    if (!ds) return null;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path d="${ds}" fill="${color || '#b45309'}" fill-rule="nonzero"/></svg>`;
    return await placeSvgAtMm(ctx, svg, xMm, yMm, wMm, hMm, { title: 'BrushStudio Swash (' + presetKey + ')' });
  }

  function addBox(ctx, text, xMm, yMm, wMm, opts) {
    const { px, ptPx, fam, canvas } = ctx;
    const o = opts || {};
    const tb = new fabric.Textbox(text, {
      fontFamily: fam(o.font || 'Georgia'),
      fontSize: ptPx(o.size || 11),
      fontWeight: o.bold ? 'bold' : 'normal',
      fontStyle: o.italic ? 'italic' : 'normal',
      fill: o.fill || '#0f172a',
      textAlign: o.align || 'left',
      lineHeight: o.lead || 1.32,
      charSpacing: o.track || 0,
      width: px(wMm),
      left: px(xMm),
      top: px(yMm),
      kind: 'text',
      wrap: false,
      craftMeta: o.craftMeta || null,
    });
    canvas.add(tb);
    return tb;
  }

  function addRect(ctx, xMm, yMm, wMm, hMm, opts) {
    const { PC, px, canvas } = ctx;
    const o = opts || {};
    const r = PC.buildShape({
      type: 'rect', w: wMm, h: hMm,
      fill: o.fill != null ? o.fill : null,
      stroke: o.stroke != null ? o.stroke : null,
      sw: o.sw || 0,
      dash: !!o.dash,
      round: o.round || 0,
      wrap: !!o.wrap,
    });
    const rProps = { left: px(xMm), top: px(yMm), opacity: o.opacity != null ? o.opacity : 1, wrap: !!o.wrap };
    if (o.wrapShape) rProps.wrapShape = o.wrapShape;
    if (o.wrapMode) rProps.wrapMode = o.wrapMode;
    if (o.wrapMargin) rProps.wrapMargin = o.wrapMargin;
    if (o.wrapJustify != null) rProps.wrapJustify = o.wrapJustify;
    r.set(rProps);
    canvas.add(r);
    if (o.sendToBack && typeof canvas.sendToBack === 'function') canvas.sendToBack(r);
    return r;
  }

  function addLine(ctx, xMm, yMm, wMm, color, sw) {
    const { PC, px, canvas } = ctx;
    const ln = PC.buildShape({ type: 'line', w: wMm, h: 0, stroke: color || '#cbd5e1', sw: sw || 0.45 });
    ln.set({ left: px(xMm), top: px(yMm) });
    canvas.add(ln);
    return ln;
  }

  function getBiz() {
    return (window.PressCraftPublisher && window.PressCraftPublisher.getProfile)
      ? window.PressCraftPublisher.getProfile()
      : { org: 'ABDFG Craft Studio', tagline: 'Precision Design & Print Atelier', phone: '(555) 014-8920', web: 'craftstudio.local', email: 'studio@craftstudio.local', addr: '420 Artisan Way, Suite 300' };
  }

  // ── 1. CERTIFICATES & AWARDS ────────────────────────────────────────────────
  async function buildCertPack(ctx, tpl) {
    const { on, PC, px, canvas } = ctx;
    const biz = getBiz();
    const cfg = {
      abdg_gold_award: {
        bg: '#fffdf7', c1: '#78350f', c2: '#d97706', border: 'scallop', seal: 'wax-seal', brush: 'sumie',
        kicker: (biz.org || 'ABDFG CRAFT STUDIO').toUpperCase() + '  ·  HONORS COUNCIL',
        title: 'Certificate of Excellence',
        subtitle: 'PROUDLY PRESENTED TO',
        recipient: 'Alexandra Vance-Sterling',
        body: 'In grateful recognition of extraordinary creative leadership, precision craftsmanship, and lasting contributions to the annual Craft Studio Showcase.',
        sig1: 'Eleanor Vance · Executive Director', sig2: 'Marcus Chen · Lead Curator',
      },
      abdg_guild_cert: {
        bg: '#f8fafc', c1: '#1e3a8a', c2: '#d97706', border: 'art-deco', seal: 'geo-rosette', brush: 'copperplate',
        kicker: 'ARTISAN TYPOGRAPHY & DESIGN GUILD  ·  CHARTERED EDITION',
        title: 'Mastery Diploma',
        subtitle: 'THIS CERTIFIES THAT',
        recipient: 'Julian Mercer',
        body: 'Has completed the Master Press & Vector Typography curriculum with highest honors, demonstrating mastery of letterpress geometry, brush illumination, and print prepress.',
        sig1: 'Dean of Typography', sig2: 'Guild Master · Registry #2026-884',
      },
      abdg_tech_honor: {
        bg: '#f0fdfa', c1: '#0f766e', c2: '#0284c7', border: 'chamfer-box', seal: 'geo-compass', brush: 'chisel',
        kicker: 'PRECISION ENGINEERING & SYSTEMS CITATION',
        title: 'Innovation Award',
        subtitle: 'AWARDED IN RECOGNITION OF',
        recipient: 'Dr. Elena Rostova',
        body: 'For pioneering high-accuracy parametric CAD, optical vector tracing, and resilient offline studio tooling that elevated production quality across the entire team.',
        sig1: 'Chief Architect', sig2: 'Technical Review Board',
      },
      abdg_award_laurel: {
        bg: '#fffdf7', c1: '#991b1b', c2: '#d97706', border: 'scallop', seal: 'ribbon-seal', crest: 'laurel-wreath', brush: 'sumie',
        kicker: 'DISTINGUISHED HONORS & LEADERSHIP SOCIETY',
        title: 'Laurel Wreath Award',
        subtitle: 'CONFERRED WITH HIGHEST DISTINCTION UPON',
        recipient: 'Catherine Sterling',
        body: 'In celebration of outstanding vision, community stewardship, and enduring creative excellence throughout the 2026 season.',
        sig1: 'Chair of the Honors Board', sig2: 'President · Seal #2026-LR9',
      },
      abdg_banknote_diploma: {
        bg: '#fffdf5', c1: '#1e3a8a', c2: '#b45309', border: 'nouveau-vine', borderKind: 'fineart',
        watermark: 'guilloche-rosette', seal: 'foil-seal-3d', sealKind: 'fineart', brush: 'copperplate',
        kicker: 'ROYAL ATELIER OF TYPOGRAPHY & PRINT ARTS  ·  BANKNOTE EDITION',
        title: 'Diploma of Master Craft',
        subtitle: 'AUTHENTICATED WITH SECURITY GUILLOCHÉ & GOLD FOIL SEAL',
        recipient: 'Victoria Sinclair-Hayes',
        body: 'Having demonstrated supreme mastery of engraved vector ornament, letterpress proportion, and archival 600 DPI prepress production, this diploma is conferred with all honors and privileges.',
        sig1: 'Master Engraver · Seal Registry #8812', sig2: 'Chancellor of Fine Print',
      },
      abdg_celtic_award: {
        bg: '#fffdf5', c1: '#166534', c2: '#ca8a04', border: 'illuminated-frame', borderKind: 'fineart',
        watermark: 'celtic-knot', seal: 'foil-seal-3d', sealKind: 'fineart', brush: 'sumie',
        kicker: 'HERITAGE ARTISAN FELLOWSHIP  ·  ILLUMINATED EDITION',
        title: 'Certificate of Heritage',
        subtitle: 'PROUDLY CONFERRED UPON',
        recipient: 'Rowan MacAllister',
        body: 'In recognition of timeless dedication to knotwork geometry, fine bookbinding, and traditional craft arts preserved for future generations.',
        sig1: 'Keeper of the Guild', sig2: 'Archival Director · 2026',
      },
      abdg_stained_cert: {
        bg: '#faf5ff', c1: '#4c1d95', c2: '#d97706', border: 'vintage-corner',
        crest: 'stained-glass', crestKind: 'fineart', seal: 'foil-seal-3d', sealKind: 'fineart', brush: 'copperplate',
        kicker: 'CATHEDRAL GUILD OF FINE ARTS  ·  LIFETIME HONORS',
        title: 'Lifetime Achievement',
        subtitle: 'IN CELEBRATION OF AN EXTRAORDINARY CAREER',
        recipient: 'Maestro Henri Laurent',
        body: 'For four decades of luminous architectural glasswork, musical patronage, and mentorship of emerging artisans across the conservatory.',
        sig1: 'Guild Chancellor', sig2: 'Master of the Rose Window',
      },
      abdg_gift_voucher: {
        bg: '#fbf8f2', c1: '#78350f', c2: '#d97706', border: 'art-deco',
        watermark: 'guilloche-rosette', seal: 'foil-seal-3d', sealKind: 'fineart', brush: 'copperplate',
        kicker: (biz.org || 'ABDFG CRAFT STUDIO').toUpperCase() + '  ·  OFFICIAL GIFT VOUCHER',
        title: 'Gift Certificate',
        subtitle: 'REDEEMABLE FOR $100.00 IN STUDIO SERVICES OR FINE PRINTS',
        recipient: 'To: ____________________________',
        body: 'From: ________________________   ·   Valid Through: December 31, 2027\nPresent this certificate in studio or enter voucher code GIFT-2026-100 at checkout.',
        sig1: 'Authorized Signature', sig2: 'Voucher #GC-2026-0100',
      },
    }[tpl] || null;
    if (!cfg) return false;

    await on(0, async (p) => {
      addRect(ctx, 0, 0, p.w, p.h, { fill: cfg.bg, sendToBack: true });
      await addKitSvg(ctx, 'background', tpl === 'abdg_tech_honor' ? 'dot-grid' : 'parchment-cream', 0, 0, p.w, p.h, { primary: cfg.c1, accent: cfg.c2, stretch: true, opacity: 0.42, sendToBack: true });
      if (cfg.watermark) {
        await addKitSvg(ctx, 'fineart', cfg.watermark, p.w / 2 - 48, p.h / 2 - 44, 96, 88, { primary: cfg.c1, accent: cfg.c2, opacity: 0.22 });
      }
      await addKitSvg(ctx, cfg.borderKind || 'border', cfg.border, 7, 7, p.w - 14, p.h - 14, { primary: cfg.c1, accent: cfg.c2, strokeW: 3.2, stretch: true });

      const m = 24, W = p.w - 2 * m;
      if (cfg.crest) {
        await addKitSvg(ctx, cfg.crestKind || 'clipart', cfg.crest, p.w / 2 - 20, 12, 40, 22, { primary: cfg.c1, accent: cfg.c2 });
      }
      addBox(ctx, cfg.kicker, m, cfg.crest ? 34 : 20, W, { font: 'Oswald', size: 9, fill: cfg.c2, align: 'center', track: 140, bold: true });
      addBox(ctx, cfg.title, m, 31, W, {
        font: 'Playfair Display', size: Math.min(36, p.w * 0.13), bold: true, fill: cfg.c1, align: 'center',
        craftMeta: { app: 'wordfx', text: cfg.title, font: 'Playfair Display' },
      });
      await addBrushSwash(ctx, cfg.brush, p.w * 0.25, 53, p.w * 0.5, 11, cfg.c2);
      addBox(ctx, cfg.subtitle, m, 67, W, { font: 'Oswald', size: 8.5, fill: '#64748b', align: 'center', track: 160 });
      addBox(ctx, cfg.recipient, m, 76, W, { font: 'Playfair Display', size: 28, italic: true, fill: '#0f172a', align: 'center' });
      addLine(ctx, p.w * 0.24, 93, p.w * 0.52, cfg.c2, 0.7);
      addBox(ctx, cfg.body, p.w * 0.16, 98, p.w * 0.68, { font: 'Georgia', size: 11, fill: '#334155', align: 'center', lead: 1.45 });

      if (tpl === 'abdg_tech_honor') {
        const tbl = PC.buildTable(PC.defaultTable({
          w: p.w * 0.62, rowH: 7.5, font: 'Oswald', size: 8.5, header: true,
          headFill: cfg.c1, headInk: '#ffffff', stripe: '#ffffff', cols: [45, 55],
          text: 'Citation Area | Distinction\nParametric CAD & Vector Engine | First Honors (300/600 DPI)\nOffline Studio Architecture | Platinum Reliability',
        }));
        tbl.set({ left: px(p.w * 0.19), top: px(p.h - 62) });
        canvas.add(tbl);
      }

      // Official Seal + Dual Signature Lines
      await addKitSvg(ctx, cfg.sealKind || 'clipart', cfg.seal, p.w / 2 - 22, p.h - 54, 44, 38, { primary: cfg.c1, accent: cfg.c2 });
      const sigY = p.h - 29;
      addLine(ctx, m + 6, sigY, 64, cfg.c1, 0.55);
      addBox(ctx, cfg.sig1, m + 6, sigY + 2, 64, { font: 'Georgia', size: 8.5, italic: true, fill: '#475569', align: 'center' });
      addLine(ctx, p.w - m - 70, sigY, 64, cfg.c1, 0.55);
      addBox(ctx, cfg.sig2, p.w - m - 70, sigY + 2, 64, { font: 'Georgia', size: 8.5, italic: true, fill: '#475569', align: 'center' });
    });
    return true;
  }

  // ── 2. BUSINESS FORMS (INVOICE & WORK ORDER) ────────────────────────────────
  async function buildFormsPack(ctx, tpl) {
    const { on, PC, px, canvas } = ctx;
    const biz = getBiz();
    const isInv = tpl === 'abdg_invoice';
    const isRec = tpl === 'abdg_receipt_form';
    const c1 = isRec ? '#166534' : (isInv ? '#1e3a8a' : '#0f766e');
    const c2 = isRec ? '#ca8a04' : (isInv ? '#d97706' : '#0284c7');

    await on(0, async (p) => {
      const m = 15, W = p.w - 2 * m;
      addRect(ctx, 0, 0, p.w, p.h, { fill: '#ffffff', sendToBack: true });
      await addKitSvg(ctx, 'background', isInv || isRec ? 'ledger-zebra' : 'graph-sheet', m, 88, W, p.h - 140, { primary: c1, accent: c2, stretch: true, opacity: 0.22, sendToBack: true });
      addRect(ctx, 0, 0, p.w, 34, { fill: c1, sendToBack: false });
      addBox(ctx, (biz.org || 'ABDFG CRAFT STUDIO').toUpperCase(), m, 7, W * 0.62, { font: 'Oswald', size: 17, bold: true, fill: '#ffffff', track: 60 });
      addBox(ctx, `${biz.tagline || 'Design & Print Studio'}  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'craftstudio.local'}`, m, 20, W * 0.68, { font: 'Segoe UI', size: 8.5, fill: '#cbd5e1' });
      addBox(ctx, isRec ? 'RECEIPT' : (isInv ? 'INVOICE' : 'WORK ORDER'), p.w - m - 64, 7, 64, { font: 'Oswald', size: 20, bold: true, fill: c2, align: 'right' });
      addBox(ctx, isRec ? 'RCPT #2026-9042\nSTATUS: PAID IN FULL' : (isInv ? 'NO. INV-2026-0418\nDATE: DEC 29, 2026' : 'WO #2026-1192\nPRIORITY: STANDARD'), p.w - m - 64, 19, 64, { font: 'Segoe UI', size: 8, fill: '#e2e8f0', align: 'right' });

      await addKitSvg(ctx, 'clipart', isRec ? 'paid-stamp' : (isInv ? 'wax-seal' : 'geo-compass'), p.w - m - 84, 3, 24, 24, { primary: c2, accent: '#ffffff' });

      // Client & Project Meta Grid
      addRect(ctx, m, 40, W * 0.48, 30, { fill: '#f8fafc', stroke: '#cbd5e1', sw: 0.35, round: 3 });
      addBox(ctx, isInv ? 'BILL TO:\nNorthstar Publishing Group\n742 Evergreen Terrace, Suite 4B\nAttn: Accounts Payable' : 'CLIENT & SITE:\nRiverfront Arts Conservatory\n88 Botanical Way, Main Wing\nContact: Elena Vasquez', m + 4, 43, W * 0.44, { font: 'Segoe UI', size: 8.8, fill: '#1e293b', lead: 1.4 });
      addRect(ctx, m + W * 0.52, 40, W * 0.48, 30, { fill: '#f8fafc', stroke: '#cbd5e1', sw: 0.35, round: 3 });
      addBox(ctx, isInv ? 'PAYMENT DETAILS:\nTerms: Net 15 Days\nPO Ref: PO-8821-PRINT\nDue Date: Jan 13, 2027' : 'PROJECT SUMMARY:\nDeliverable: Exhibition Print Suite\nPress Spec: 300 DPI CMYK + Foil\nTarget Completion: Jan 10, 2027', m + W * 0.52 + 4, 43, W * 0.44, { font: 'Segoe UI', size: 8.8, fill: '#1e293b', lead: 1.4 });

      // Itemized Native PressCraft Table
      const tbl = PC.buildTable(PC.defaultTable({
        w: W, rowH: 10.5, font: 'Segoe UI', size: 9, header: true,
        headFill: c1, headInk: '#ffffff', stripe: '#f8fafc',
        cols: isInv ? [48, 14, 18, 20] : [46, 22, 16, 16],
        right: isInv ? [1, 2, 3] : [2, 3],
        text: isInv
          ? 'Description of Services & Print Production | Qty | Unit Rate | Amount\nCustom Font Foundry & Vector Type Styling | 1 | $450.00 | $450.00\nGrand Gala Poster & Certificate Pack (300 DPI) | 250 | $2.40 | $600.00\nFoil Wax Seal Embossing & Prepress Proofing | 1 | $180.00 | $180.00\nFolded Pamphlet Imposition & Duplex Trim | 500 | $0.85 | $425.00\nSUBTOTAL | | | $1,655.00\nTOTAL DUE (NET 15) | | | $1,655.00'
          : 'Task / Deliverable | Owner | Est. Hrs | Status\n1. Parametric Border & Emblem Layout | Design | 3.0 | Approved\n2. Vault Font Preflight & Outline Check | Prepress | 1.5 | In Progress\n3. 300 DPI Print Proof & Color Separation | Press | 2.0 | Scheduled\n4. Duplex Saddle-Stitch & Trim Finishing | Bindery | 2.5 | Pending',
      }));
      tbl.set({ left: px(m), top: px(78) });
      canvas.add(tbl);

      // Bottom Remittance / Approval Box
      const footY = p.h - 56;
      addRect(ctx, m, footY, W, 34, { fill: '#f8fafc', stroke: c1, sw: 0.45, dash: isInv, round: 3 });
      if (isInv) {
        addBox(ctx, 'REMITTANCE & NOTES', m + 4, footY + 3, W - 8, { font: 'Oswald', size: 9, bold: true, fill: c1 });
        addBox(ctx, `Please include Invoice #INV-2026-0418 with payment. Thank you for creating with ${biz.org || 'ABDFG Craft Studio'}!\nQuestions? Email ${biz.email || 'studio@craftstudio.local'} or call ${biz.phone || '(555) 014-8920'}.`, m + 4, footY + 11, W - 8, { font: 'Georgia', size: 8.8, fill: '#334155', lead: 1.45 });
      } else {
        addBox(ctx, 'CLIENT AUTHORIZATION & SIGN-OFF', m + 4, footY + 3, W - 8, { font: 'Oswald', size: 9, bold: true, fill: c1 });
        addLine(ctx, m + 6, footY + 24, W * 0.42, '#475569', 0.45);
        addBox(ctx, 'Authorized Signature', m + 6, footY + 25.5, W * 0.42, { font: 'Segoe UI', size: 8, fill: '#64748b' });
        addLine(ctx, m + W * 0.54, footY + 24, W * 0.4, '#475569', 0.45);
        addBox(ctx, 'Date Approved', m + W * 0.54, footY + 25.5, W * 0.4, { font: 'Segoe UI', size: 8, fill: '#64748b' });
      }
      addLine(ctx, m, p.h - 14, W, c2, 0.7);
      addBox(ctx, `${biz.org || 'ABDFG Craft Studio'}  ·  ${biz.addr || '420 Artisan Way'}  ·  ${biz.web || 'craftstudio.local'}`, m, p.h - 11.5, W, { font: 'Segoe UI', size: 7.8, fill: '#64748b', align: 'center' });
    });
    return true;
  }

  // ── 3. LETTERHEADS ──────────────────────────────────────────────────────────
  async function buildLetterheadPack(ctx, tpl) {
    const { on } = ctx;
    const biz = getBiz();
    const isBot = tpl === 'abdg_atelier_letter';
    const isHer = tpl === 'abdg_heraldic_letter';
    if (tpl === 'abdg_creative_resume') {
      const c1 = '#1e293b', c2 = '#0d7377', c3 = '#f59e0b';
      await on(0, async (p) => {
        const sideW = p.w * 0.33, rx = sideW + 10, rw = p.w - rx - 14;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#ffffff', sendToBack: true });
        addRect(ctx, 0, 0, sideW, p.h, { fill: c1 });
        addRect(ctx, sideW, 0, 2.2, p.h, { fill: c2 });
        await addKitSvg(ctx, 'clipart', 'geo-rosette', sideW / 2 - 15, 14, 30, 30, { primary: c3, accent: '#5eead4' });
        addBox(ctx, 'ALEXANDRA\nVANCE', 6, 48, sideW - 12, { font: 'Oswald', size: 17, bold: true, fill: '#ffffff', align: 'center', lead: 1.1 });
        addBox(ctx, 'PRINCIPAL PRINT & TYPE DIRECTOR', 6, 67, sideW - 12, { font: 'Segoe UI', size: 7.8, bold: true, fill: '#5eead4', align: 'center', track: 60 });
        addLine(ctx, 10, 79, sideW - 20, c2, 0.6);
        addBox(ctx, 'CONTACT\n(555) 014-8920\nalex@craftstudio.local\ncraftstudio.local\nPortland, OR\n\nCORE SKILLS\n• Editorial & DTP Layout\n• Parametric Vector Art\n• Custom Font Foundry\n• 300/600 DPI Prepress\n• CMYK Color Management\n• Brand Identity Systems\n\nEDUCATION\nM.F.A. Graphic Design\nConservatory of Arts', 8, 86, sideW - 16, { font: 'Segoe UI', size: 8.4, fill: '#e2e8f0', lead: 1.55 });

        addBox(ctx, 'EXECUTIVE PROFILE', rx, 18, rw, { font: 'Oswald', size: 11.5, bold: true, fill: c2, track: 80 });
        addLine(ctx, rx, 26, rw, c2, 0.6);
        addBox(ctx, 'Award-winning creative director and typographer with 12+ years leading commercial print publications, packaging systems, and custom font foundries. Combines classic letterpress craftsmanship with modern offline vector automation.', rx, 30, rw, { font: 'Georgia', size: 9.4, fill: '#334155', lead: 1.48 });

        addBox(ctx, 'PROFESSIONAL EXPERIENCE', rx, 66, rw, { font: 'Oswald', size: 11.5, bold: true, fill: c2, track: 80 });
        addLine(ctx, rx, 74, rw, c2, 0.6);
        addBox(ctx, 'Principal Design Director  ·  ABDFG Craft Studio (2022–Present)\n• Architected 38+ print-ready commercial templates and 10-color semantic palettes.\n• Directed 300/600 DPI publication runs for regional museums and publishers.\n• Built universal 5-format font libraries and custom BrushStudio engraving tools.\n\nSenior Editorial Designer  ·  Northstar Publishing (2018–2022)\n• Redesigned quarterly broadsheet and magazine spreads, cutting revision time 45%.\n• Led prepress proofing, foil-seal certificates, and corporate identity guidelines.\n\nTypography & Print Specialist  ·  Riverfront Press (2014–2018)\n• Produced collector exhibition posters, programs, and archival letterpress editions.', rx, 79, rw, { font: 'Segoe UI', size: 9.0, fill: '#1e293b', lead: 1.52 });

        addRect(ctx, rx, p.h - 46, rw, 28, { fill: '#f0fdfa', stroke: c2, sw: 0.45, round: 4 });
        addBox(ctx, 'SELECTED AWARDS & HONORS\n★ 2026 Grand Seal Award of Excellence  ·  ★ Regional Typography Annual Winner\n★ Featured Speaker: Offline Print & Vector Design Summit', rx + 5, p.h - 42, rw - 10, { font: 'Georgia', size: 8.6, fill: '#0f172a', lead: 1.5 });
      });
      return true;
    }
    const c1 = isBot ? '#166534' : (isHer ? '#7f1d1d' : '#1e3a8a');
    const c2 = isBot ? '#ca8a04' : '#d97706';

    await on(0, async (p) => {
      const m = 20, W = p.w - 2 * m;
      addRect(ctx, 0, 0, p.w, p.h, { fill: isBot || isHer ? '#fefef9' : '#ffffff', sendToBack: true });
      await addKitSvg(ctx, 'background', isHer ? 'parchment-cream' : 'linen-paper', 0, 0, p.w, p.h, { primary: c1, accent: c2, stretch: true, opacity: 0.34, sendToBack: true });

      if (isHer) {
        await addKitSvg(ctx, 'fineart', 'heraldic-crest', p.w / 2 - 17, 9, 34, 28, { primary: c1, accent: c2 });
        addBox(ctx, (biz.org || 'ROYAL HERALDIC ATELIER').toUpperCase(), m, 38, W, { font: 'Playfair Display', size: 17, bold: true, fill: c1, align: 'center', track: 90 });
        addLine(ctx, m, 49, W, c1, 0.75);
        addLine(ctx, m, 50.8, W, c2, 0.35);
      } else if (isBot) {
        await addKitSvg(ctx, 'clipart', 'scroll-frame', m, 8, W, 18, { primary: c1, accent: c2 });
        addBox(ctx, (biz.org || 'BOTANICAL ATELIER STUDIO').toUpperCase(), m, 25, W, { font: 'Playfair Display', size: 18, bold: true, fill: c1, align: 'center', track: 80 });
        addBox(ctx, biz.tagline || 'Fine Stationery, Printmaking & Typography', m, 36, W, { font: 'Georgia', size: 9.5, italic: true, fill: '#475569', align: 'center' });
        await addKitSvg(ctx, 'clipart', 'leaf-branch', p.w * 0.28, 43, p.w * 0.44, 10, { primary: c1, accent: c2 });
      } else {
        addRect(ctx, 0, 0, p.w, 6, { fill: c1 });
        addRect(ctx, 0, 6, p.w, 1.4, { fill: c2 });
        await addKitSvg(ctx, 'clipart', 'wax-seal', m, 13, 24, 24, { primary: c1, accent: c2 });
        addBox(ctx, (biz.org || 'ABDFG CRAFT STUDIO').toUpperCase(), m + 28, 15, W - 28, { font: 'Oswald', size: 17, bold: true, fill: c1, track: 80 });
        addBox(ctx, `${biz.tagline || 'Executive Correspondence'}  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'craftstudio.local'}`, m + 28, 27, W - 28, { font: 'Segoe UI', size: 8.5, fill: '#64748b' });
        addLine(ctx, m, 41, W, c1, 0.65);
        addLine(ctx, m, 42.5, W, c2, 0.3);
      }

      // Editable Correspondence Body
      addBox(ctx, 'December 29, 2026', m, 58, W, { font: 'Georgia', size: 10, fill: '#475569' });
      addBox(ctx, 'Dear Colleague,\n\nWelcome to your custom studio letterhead—built with live parametric vector emblems, 300 DPI print precision, and unified Craft Suite typography. Double-click the header seal, scroll, or rule anytime to customize colors and styles in Craft Design Kit.\n\nReplace this body text with your letter, press release, or official announcement. Every font from your 208,500+ Font Vault and AI Foundry is ready to apply from the top toolbar.\n\nWarm regards,\n\n\n' + (biz.org || 'ABDFG Craft Studio'), m, 70, W, { font: 'Georgia', size: 10.8, fill: '#1e293b', lead: 1.5 });

      addLine(ctx, m, p.h - 19, W, c2, 0.55);
      addBox(ctx, `${biz.addr || '420 Artisan Way, Suite 300'}  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.email || 'studio@craftstudio.local'}  ·  ${biz.web || 'craftstudio.local'}`, m, p.h - 15.5, W, { font: 'Segoe UI', size: 8, fill: '#64748b', align: 'center' });
    });
    return true;
  }

  // ── 4. CALENDARS ────────────────────────────────────────────────────────────
  async function buildCalendarPack(ctx, tpl) {
    const { on, ins, PC, px, canvas } = ctx;
    const now = new Date();
    const month = ctx.month != null ? ctx.month : now.getMonth();
    const year = ctx.year || now.getFullYear();
    const isBot = tpl === 'abdg_botanical_cal';
    const isExec = tpl === 'abdg_annual_cal';
    const isCel = tpl === 'abdg_celestial_cal';
    const c1 = isBot ? '#166534' : (isExec ? '#0f766e' : '#1e3a8a');
    const c2 = isBot ? '#ca8a04' : '#d97706';

    await on(0, async (p) => {
      const m = 13;
      addRect(ctx, 0, 0, p.w, p.h, { fill: isBot ? '#fefce8' : (isExec ? '#f0fdfa' : (isCel ? '#fefdf7' : '#f8fafc')), sendToBack: true });
      await addKitSvg(ctx, 'background', isCel ? 'parchment-cream' : (isBot ? 'linen-paper' : (isExec ? 'ruled-ledger' : 'dot-grid')), 0, 0, p.w, p.h, { primary: c1, accent: c2, stretch: true, opacity: 0.38, sendToBack: true });
      await addKitSvg(ctx, isCel ? 'fineart' : 'border', isCel ? 'illuminated-frame' : (isBot || isExec ? 'double-rule' : 'art-deco'), 5, 5, p.w - 10, p.h - 10, { primary: c1, accent: c2, strokeW: 2.5, stretch: true });
      if (isCel) {
        await addKitSvg(ctx, 'fineart', 'celestial-astro', p.w - 58, 22, 44, 44, { primary: c1, accent: c2 });
      } else {
        await addKitSvg(ctx, 'clipart', isBot ? 'leaf-branch' : (isExec ? 'artdeco-divider' : 'star-divider'), p.w * 0.25, 9, p.w * 0.5, 11, { primary: c1, accent: c2 });
      }

      const calW = isBot ? (p.w - 2 * m) : (p.w - 2 * m - 52);
      const calH = p.h - 34;
      const calObj = PC.buildCalendar({
        year, month, start: 0, w: calW, h: calH,
        font: isBot ? 'Georgia' : 'Oswald',
        titleFont: 'Playfair Display',
        accent: c1,
        notes: isExec
          ? { 1: 'Q1 Launch', 10: 'Board Proof', 18: 'Client Demo', 25: 'Press Close' }
          : { 1: 'Studio Kickoff', 8: 'Print Proofing', 15: 'Gallery Night', 22: 'Press Run', 28: 'Month Review' },
      });
      calObj.set({ left: px(m), top: px(21) });
      canvas.add(calObj);

      if (!isBot) {
        const sx = m + calW + 4, sw = 48;
        addRect(ctx, sx, 21, sw, calH, { fill: '#ffffff', stroke: c1, sw: 0.45, round: 3 });
        addRect(ctx, sx, 21, sw, 10, { fill: c1 });
        addBox(ctx, isExec ? 'Q-MILESTONES' : 'MONTHLY GOALS', sx + 2, 23.2, sw - 4, { font: 'Oswald', size: 8.5, bold: true, fill: '#ffffff', align: 'center' });
        addBox(ctx, isExec
          ? '▸ Q1: Brand & Foundry Rollout\n\n▸ Q2: Exhibition Print Suite\n\n▸ Q3: Annual Catalog Press\n\n▸ Q4: Holiday Editions\n\nKEY TARGET:\n300 DPI Press-Ready Sign-Off'
          : '☐ Finalize Spring Print Catalog\n\n☐ Review 300 DPI Press Proofs\n\n☐ Publish Newsletter Issue\n\n☐ Archive Custom Fonts\n\nNOTES:\nDouble-click any day or box to customize live.', sx + 3, 35, sw - 6, { font: 'Segoe UI', size: 8, fill: '#334155', lead: 1.45 });
      }
    });
    return true;
  }

  // ── 5. POSTERS & SIGNS ──────────────────────────────────────────────────────
  async function buildSignPack(ctx, tpl) {
    const { on } = ctx;
    if (tpl === 'abdg_book_cover') {
      const c1 = '#d97706', c2 = '#38bdf8';
      await on(0, async (p) => {
        const m = 18, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#0f172a', sendToBack: true });
        await addKitSvg(ctx, 'fineart', 'illuminated-frame', 8, 8, p.w - 16, p.h - 16, { primary: c1, accent: '#fde68a', stretch: true });
        addBox(ctx, 'COLLECTOR’S ILLUSTRATED EDITION', m, 24, W, { font: 'Oswald', size: 9.5, bold: true, fill: '#fde68a', align: 'center', track: 150 });
        addBox(ctx, 'THE ATLAS OF\nENGRAVED FORMS', m, 38, W, {
          font: 'Playfair Display', size: 32, bold: true, fill: '#ffffff', align: 'center', lead: 1.12,
          craftMeta: { app: 'wordfx', text: 'THE ATLAS OF ENGRAVED FORMS', font: 'Playfair Display' },
        });
        await addKitSvg(ctx, 'fineart', 'celestial-astro', p.w / 2 - 42, 92, 84, 84, { primary: c1, accent: c2 });
        addBox(ctx, 'A Field Guide to Guilloché Geometry, Fine Printmaking & Type Design', m + 6, 184, W - 12, { font: 'Georgia', size: 11, italic: true, fill: '#e2e8f0', align: 'center', lead: 1.45 });
        addLine(ctx, p.w * 0.34, 212, p.w * 0.32, c1, 0.8);
        addBox(ctx, 'ELENA VASQUEZ', m, 220, W, { font: 'Oswald', size: 15, bold: true, fill: '#ffffff', align: 'center', track: 160 });
        addBox(ctx, 'NORTHSTAR PRESS  ·  ARCHIVAL SERIES', m, p.h - 28, W, { font: 'Oswald', size: 8.5, fill: '#94a3b8', align: 'center', track: 110 });
      });
      return true;
    }
    if (tpl === 'abdg_wedding_invite') {
      const c1 = '#2f6f4e', c2 = '#c9a24b';
      await on(0, async (p) => {
        const m = 20, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#fbf8f2', sendToBack: true });
        await addKitSvg(ctx, 'background', 'parchment-cream', 0, 0, p.w, p.h, { primary: c1, accent: c2, stretch: true, opacity: 0.32, sendToBack: true });
        await addKitSvg(ctx, 'fineart', 'nouveau-vine', 8, 8, p.w - 16, p.h - 16, { primary: c1, accent: c2, stretch: true });
        await addKitSvg(ctx, 'fineart', 'botanical-medal', p.w / 2 - 26, 20, 52, 46, { primary: c1, accent: c2 });
        addBox(ctx, 'TOGETHER WITH THEIR FAMILIES', m, 74, W, { font: 'Oswald', size: 9.5, fill: c2, align: 'center', track: 180, bold: true });
        addBox(ctx, 'Clara & Julian', m, 90, W, {
          font: 'Playfair Display', size: 40, italic: true, fill: '#26211c', align: 'center',
          craftMeta: { app: 'wordfx', text: 'Clara & Julian', font: 'Playfair Display' },
        });
        await addBrushSwash(ctx, 'copperplate', p.w * 0.24, 118, p.w * 0.52, 11, c2);
        addBox(ctx, 'joyfully request the honor of your presence\nat the celebration of their marriage', m, 134, W, { font: 'Georgia', size: 11.5, italic: true, fill: '#475569', align: 'center', lead: 1.55 });
        addRect(ctx, m + 12, 166, W - 24, 34, { fill: '#f4ecd8', stroke: c2, sw: 0.55, round: 5 });
        addBox(ctx, 'SATURDAY, JUNE 20, 2026  ·  FOUR O’CLOCK\nWILLOW CREEK CONSERVATORY  ·  88 BOTANICAL WAY', m + 16, 174, W - 32, { font: 'Oswald', size: 10.5, fill: '#26211c', align: 'center', lead: 1.6, track: 60 });
        addBox(ctx, 'Dinner, Music & Dancing Under the Garden Lights\nKindly RSVP by May 15  ·  claraandjulian.local', m, p.h - 46, W, { font: 'Georgia', size: 9.8, italic: true, fill: c1, align: 'center', lead: 1.55 });
      });
      return true;
    }
    if (tpl === 'abdg_infographic_steps') {
      const c1 = '#0f766e', c2 = '#f59e0b', c3 = '#1e3a8a';
      const steps = [
        { num: '01', title: 'CONCEPT & PALETTE', desc: 'Choose a 10-color semantic palette and pair primary & secondary fonts across your brand.', col: c1 },
        { num: '02', title: 'VECTOR ART & TYPE', desc: 'Compose borders, guilloché seals, BrushStudio strokes, and live CraftFX display titles.', col: c3 },
        { num: '03', title: 'LAYOUT & TABLES', desc: 'Snap multi-column stories, KPI tables, and calendars onto exact millimeter print grids.', col: c2 },
        { num: '04', title: '300–600 DPI PRESS', desc: 'Run preflight checks, verify crop marks & bleed, and export print-ready PDF or PNG.', col: '#9f1239' },
      ];
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f8fafc', sendToBack: true });
        await addKitSvg(ctx, 'background', 'dot-grid', 0, 0, p.w, p.h, { primary: c1, accent: c2, stretch: true, opacity: 0.25, sendToBack: true });
        addRect(ctx, m, 12, W, 32, { fill: '#0f172a', round: 5 });
        addBox(ctx, 'STUDIO WORKFLOW INFOGRAPHIC  ·  4-STAGE ROADMAP', m + 6, 16, W - 12, { font: 'Oswald', size: 9, bold: true, fill: '#5eead4', align: 'center', track: 130 });
        addBox(ctx, 'FROM CONCEPT TO 600 DPI PRESS', m + 6, 25, W - 12, { font: 'Oswald', size: 22, bold: true, fill: '#ffffff', align: 'center', craftMeta: { app: 'wordfx', text: 'CONCEPT TO PRESS', font: 'Oswald' } });

        // Vertical spine + 4 rich step cards
        addRect(ctx, m + 16, 54, 2.2, 162, { fill: '#cbd5e1' });
        for (let idx = 0; idx < 4; idx++) {
          const st = steps[idx], y = 54 + idx * 42;
          addRect(ctx, m + 6, y + 6, 22, 22, { fill: st.col, round: 11 });
          addBox(ctx, st.num, m + 6, y + 11.5, 22, { font: 'Oswald', size: 12, bold: true, fill: '#ffffff', align: 'center' });
          addRect(ctx, m + 34, y, W - 34, 34, { fill: '#ffffff', stroke: st.col, sw: 0.65, round: 5 });
          addRect(ctx, m + 34, y, 4, 34, { fill: st.col });
          addBox(ctx, st.title, m + 42, y + 4.5, W - 48, { font: 'Oswald', size: 11.5, bold: true, fill: st.col, track: 60 });
          addBox(ctx, st.desc, m + 42, y + 15, W - 48, { font: 'Segoe UI', size: 9.2, fill: '#334155', lead: 1.4 });
        }

        // Bottom 3 KPI Summary Pills
        const kw = (W - 10) / 3, ky = p.h - 46;
        [['38+', 'Print Templates', c1], ['56', 'Parametric Art Assets', c3], ['100%', 'Offline & Editable', '#9f1239']].forEach(([val, lbl, col], i) => {
          const kx = m + i * (kw + 5);
          addRect(ctx, kx, ky, kw, 28, { fill: col, round: 5 });
          addBox(ctx, val, kx + 2, ky + 4, kw - 4, { font: 'Oswald', size: 18, bold: true, fill: '#ffffff', align: 'center' });
          addBox(ctx, lbl, kx + 2, ky + 19, kw - 4, { font: 'Segoe UI', size: 8, fill: '#f1f5f9', align: 'center' });
        });
      });
      return true;
    }
    if (tpl === 'abdg_magazine_cover') {
      const c1 = '#991b1b', c2 = '#f59e0b';
      await on(0, async (p) => {
        const m = 12, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#0f172a', sendToBack: true });
        addRect(ctx, 0, 0, p.w, 46, { fill: c1 });
        addBox(ctx, 'ATELIER', m, 4, W, { font: 'Playfair Display', size: 46, bold: true, fill: '#ffffff', align: 'center', track: 120, craftMeta: { app: 'wordfx', text: 'ATELIER', font: 'Playfair Display' } });
        addBox(ctx, 'THE COLLECTOR’S JOURNAL OF PRINT, TYPE & FINE DESIGN   ·   ISSUE 48', m, 38, W, { font: 'Oswald', size: 8.5, bold: true, fill: '#fde68a', align: 'center', track: 110 });
        await addKitSvg(ctx, 'fineart', 'stained-glass', p.w / 2 - 48, 56, 96, 96, { primary: c1, accent: c2 });
        addBox(ctx, 'INSIDE THIS ISSUE\n• 10-Color Palettes\n• Banknote Guilloché\n• Custom AI Foundries', m + 2, 62, 54, { font: 'Oswald', size: 9, bold: true, fill: '#fde68a', lead: 1.55 });
        addBox(ctx, 'EXCLUSIVE\nFEATURE:\nThe Revival of\nEngraved Print', p.w - m - 54, 62, 52, { font: 'Georgia', size: 9.2, italic: true, fill: '#e2e8f0', align: 'right', lead: 1.45 });
        addBox(ctx, 'THE ART OF\nMODERN PRINT', m, 162, W, { font: 'Playfair Display', size: 32, bold: true, fill: '#ffffff', align: 'center', lead: 1.08 });
        await addBrushSwash(ctx, 'copperplate', p.w * 0.22, 206, p.w * 0.56, 11, c2);
        addBox(ctx, 'MASTERING TYPOGRAPHY, METALLIC SEALS & ARCHIVAL 600 DPI PRODUCTION', m, 222, W, { font: 'Oswald', size: 9.5, fill: '#cbd5e1', align: 'center', track: 70 });
        addRect(ctx, p.w - m - 38, p.h - 32, 36, 18, { fill: '#ffffff', round: 2 });
        addBox(ctx, 'WINTER 2026\n$12.50 US', p.w - m - 36, p.h - 29, 32, { font: 'Oswald', size: 7.8, bold: true, fill: '#0f172a', align: 'center', lead: 1.3 });
      });
      return true;
    }
    if (tpl === 'abdg_bauhaus_poster') {
      const c1 = '#b91c1c', c2 = '#d97706';
      await on(0, async (p) => {
        const m = 16, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f5f0e6', sendToBack: true });
        await addKitSvg(ctx, 'fineart', 'bauhaus-poster', m, 14, W, 118, { primary: c1, accent: c2 });
        addBox(ctx, 'SWISS & BAUHAUS CONSTRUCTIVIST RETROSPECTIVE', m, 140, W, { font: 'Oswald', size: 10, bold: true, fill: c1, track: 120 });
        addBox(ctx, 'FORM, GRID &\nTYPOGRAPHY', m, 152, W, {
          font: 'Oswald', size: 36, bold: true, fill: '#0f172a', lead: 1.05,
          craftMeta: { app: 'wordfx', text: 'FORM, GRID & TYPOGRAPHY', font: 'Oswald' },
        });
        addLine(ctx, m, 204, W, '#0f172a', 1.4);
        addBox(ctx, 'NOVEMBER 12 – JANUARY 30   ·   MUSEUM OF MODERN PRINT\n420 ARTISAN WAY   ·   ADMISSION FREE FOR STUDIO MEMBERS', m, 212, W, { font: 'Segoe UI', size: 10, bold: true, fill: '#334155', lead: 1.55 });
      });
      return true;
    }
    if (tpl === 'abdg_nouveau_poster') {
      const c1 = '#f59e0b', c2 = '#38bdf8';
      await on(0, async (p) => {
        const m = 18, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#0f172a', sendToBack: true });
        await addKitSvg(ctx, 'fineart', 'deco-archway', 7, 7, p.w - 14, p.h - 14, { primary: c1, accent: c2, stretch: true });
        addBox(ctx, 'RIVERFRONT CONSERVATORY  ·  AUTUMN FINE PRINT EXHIBITION', m, 22, W, { font: 'Oswald', size: 9.5, fill: c1, align: 'center', track: 130, bold: true });
        await addKitSvg(ctx, 'fineart', 'woodblock-horizon', p.w * 0.16, 36, p.w * 0.68, 78, { primary: '#1e3a8a', accent: c1 });
        addBox(ctx, 'WOODBLOCK &\nGUILLOCHÉ ARTS', m, 122, W, {
          font: 'Playfair Display', size: Math.min(34, p.w * 0.14), bold: true, fill: '#ffffff', align: 'center', lead: 1.12,
          craftMeta: { app: 'wordfx', text: 'WOODBLOCK & GUILLOCHÉ ARTS', font: 'Playfair Display' },
        });
        await addBrushSwash(ctx, 'copperplate', p.w * 0.2, 166, p.w * 0.6, 12, c1);
        addBox(ctx, 'ORIGINAL ENGRAVINGS  ·  LETTERPRESS BROADSIDES  ·  FOIL SEALS', m, 184, W, { font: 'Oswald', size: 9.8, fill: '#cbd5e1', align: 'center', track: 75 });
        addRect(ctx, p.w * 0.16, p.h - 62, p.w * 0.68, 34, { fill: '#1e293b', stroke: c1, sw: 0.6, round: 4 });
        addBox(ctx, 'OCTOBER 10 – NOVEMBER 28  ·  OPEN DAILY 10 AM – 6 PM\n88 BOTANICAL WAY  ·  FREE SATURDAY PRINTMAKING DEMOS', p.w * 0.18, p.h - 56, p.w * 0.64, { font: 'Georgia', size: 10, fill: '#f8fafc', align: 'center', lead: 1.55 });
      });
      return true;
    }
    const isGala = tpl === 'abdg_gala_poster';
    const bg = isGala ? '#0f172a' : '#fffbeb';
    const c1 = isGala ? '#f59e0b' : '#9f1239';
    const c2 = isGala ? '#38bdf8' : '#d97706';
    const ink = isGala ? '#ffffff' : '#1e293b';

    await on(0, async (p) => {
      const m = 18, W = p.w - 2 * m;
      addRect(ctx, 0, 0, p.w, p.h, { fill: bg, sendToBack: true });
      await addKitSvg(ctx, 'border', isGala ? 'art-deco' : 'notched', 8, 8, p.w - 16, p.h - 16, { primary: c1, accent: c2, strokeW: 3.5, stretch: true });

      if (isGala) {
        addBox(ctx, 'ANNUAL EVENING OF TYPOGRAPHY & DESIGN', m, 20, W, { font: 'Oswald', size: 10, fill: c1, align: 'center', track: 160, bold: true });
        await addKitSvg(ctx, 'clipart', 'geo-rosette', p.w / 2 - 22, 32, 44, 34, { primary: c1, accent: c2 });
        addBox(ctx, 'GRAND ARTISAN\nGALA & SHOWCASE', m, 70, W, {
          font: 'Playfair Display', size: Math.min(34, p.w * 0.14), bold: true, fill: '#ffffff', align: 'center', lead: 1.12,
          craftMeta: { app: 'wordfx', text: 'GRAND ARTISAN GALA', font: 'Playfair Display' },
        });
        await addBrushSwash(ctx, 'copperplate', p.w * 0.2, 114, p.w * 0.6, 13, c1);
        addBox(ctx, 'LIVE LETTERPRESS DEMOS  ·  CHAMBER QUARTET  ·  GALLERY AWARDS', m, 131, W, { font: 'Oswald', size: 10, fill: '#e2e8f0', align: 'center', track: 70 });
        addRect(ctx, p.w * 0.16, p.h - 68, p.w * 0.68, 38, { fill: '#1e293b', stroke: c1, sw: 0.6, round: 4 });
        addBox(ctx, 'SATURDAY, MAY 16  ·  7:00 PM\nRIVERFRONT ARTS CONSERVATORY  ·  88 BOTANICAL WAY\nRSVP: CONSERVATORY.LOCAL  ·  BLACK TIE OR STUDIO CREATIVE', p.w * 0.18, p.h - 63, p.w * 0.64, { font: 'Georgia', size: 10, fill: '#f8fafc', align: 'center', lead: 1.55 });
      } else {
        await addKitSvg(ctx, 'clipart', 'ribbon-badge', p.w * 0.18, 18, p.w * 0.64, 24, { primary: c1, accent: c2 });
        addBox(ctx, 'WEEKEND CRAFT MARKET', p.w * 0.22, 24.5, p.w * 0.56, { font: 'Oswald', size: 13, bold: true, fill: '#ffffff', align: 'center', track: 100 });
        addBox(ctx, 'HANDMADE PRINTS,\nFONTS & GOODS', m, 52, W, {
          font: 'Playfair Display', size: Math.min(34, p.w * 0.14), bold: true, fill: c1, align: 'center', lead: 1.15,
          craftMeta: { app: 'wordfx', text: 'HANDMADE PRINTS', font: 'Playfair Display' },
        });
        await addBrushSwash(ctx, 'chisel', p.w * 0.18, 96, p.w * 0.64, 12, c2);
        addBox(ctx, '40+ LOCAL MAKERS  ·  FREE ADMISSION  ·  LIVE WORKSHOPS', m, 114, W, { font: 'Oswald', size: 11, bold: true, fill: ink, align: 'center', track: 60 });
        addBox(ctx, 'EVERY SATURDAY & SUNDAY  ·  9:00 AM – 4:00 PM\nELM STREET PAVILION  ·  DOWNTOWN ARTS DISTRICT', m, p.h - 52, W, { font: 'Georgia', size: 11.5, fill: '#475569', align: 'center', lead: 1.55 });
      }
    });
    return true;
  }

  // ── 6. PROMOTIONAL FLYER & 4-UP COUPON SHEET ────────────────────────────────
  async function buildFlyerPack(ctx, tpl) {
    const { on, PC, px, canvas } = ctx;
    const biz = getBiz();
    if (tpl === 'abdg_event_tickets') {
      const c1 = '#1e3a8a', c2 = '#d97706';
      const seats = ['ROW A · SEAT 11', 'ROW A · SEAT 12', 'ROW A · SEAT 13'];
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m, th = 72, gap = 12;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f8fafc', sendToBack: true });
        addBox(ctx, '✂ 3-UP VIP ADMISSION TICKETS (PRINT & CUT ON DASHED LINES)', m, 10, W, { font: 'Oswald', size: 9.5, bold: true, fill: '#64748b', align: 'center', track: 90 });
        for (let i = 0; i < 3; i++) {
          const y = 22 + i * (th + gap);
          const stubX = m + W * 0.72;
          addRect(ctx, m, y, W, th, { fill: '#0f172a', stroke: c2, sw: 0.9, dash: true, round: 5 });
          addRect(ctx, stubX, y + 2, W * 0.28 - 2, th - 4, { fill: '#1e293b', round: 3 });
          addLine(ctx, stubX, y + 4, 0.4, c2, 0.6);
          addBox(ctx, 'VIP ADMIT ONE  ·  GRAND ARTISAN GALA', m + 8, y + 8, W * 0.62, { font: 'Oswald', size: 9, bold: true, fill: c2, track: 120 });
          addBox(ctx, 'EVENING OF FINE PRINT & JAZZ', m + 8, y + 19, W * 0.62, { font: 'Playfair Display', size: 17, bold: true, fill: '#ffffff' });
          addBox(ctx, 'SATURDAY, MAY 16 · 7:00 PM · RIVERFRONT CONSERVATORY\nIncludes Champagne Reception, Gallery Preview & Specimen Keepsake', m + 8, y + 40, W * 0.62, { font: 'Georgia', size: 8.6, fill: '#cbd5e1', lead: 1.45 });
          addBox(ctx, 'VIP PASS\n' + seats[i] + '\nNO. 00' + (i + 1), stubX + 4, y + 18, W * 0.28 - 10, { font: 'Oswald', size: 9.5, bold: true, fill: '#fde68a', align: 'center', lead: 1.65 });
        }
      });
      return true;
    }
    if (tpl === 'abdg_media_kit') {
      const c1 = '#5b21b6', c2 = '#f59e0b';
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#ffffff', sendToBack: true });
        addRect(ctx, 0, 0, p.w, 46, { fill: c1 });
        addBox(ctx, 'OFFICIAL BRAND & CREATOR MEDIA KIT  ·  2026', m, 9, W - 36, { font: 'Oswald', size: 9, bold: true, fill: '#fde68a', track: 130 });
        addBox(ctx, (biz.org || 'ABDFG CRAFT STUDIO').toUpperCase(), m, 19, W - 36, { font: 'Playfair Display', size: 24, bold: true, fill: '#ffffff' });
        addBox(ctx, 'Design, Typography & Print Culture — Audience & Partnership Guide', m, 35, W - 36, { font: 'Georgia', size: 9.5, italic: true, fill: '#e9d5ff' });
        await addKitSvg(ctx, 'clipart', 'geo-rosette', p.w - m - 30, 8, 30, 30, { primary: c2, accent: '#ffffff' });

        // 4 Audience Reach Stat Cards
        const sw = (W - 12) / 4;
        [['145K', 'Monthly Readers'], ['6.8%', 'Avg Engagement'], ['420K', 'Template Runs'], ['94%', 'Print Pros']].forEach(([val, lbl], i) => {
          const sx = m + i * (sw + 4);
          addRect(ctx, sx, 54, sw, 26, { fill: '#faf5ff', stroke: c1, sw: 0.5, round: 4 });
          addBox(ctx, val, sx + 2, 58, sw - 4, { font: 'Oswald', size: 16, bold: true, fill: c1, align: 'center' });
          addBox(ctx, lbl, sx + 2, 71, sw - 4, { font: 'Segoe UI', size: 7.5, fill: '#475569', align: 'center' });
        });

        addBox(ctx, 'ABOUT OUR AUDIENCE', m, 88, W, { font: 'Oswald', size: 11, bold: true, fill: c1 });
        addBox(ctx, 'Our readers are independent studio founders, print shop directors, bookbinders, and creative professionals seeking high-craft typography, archival papers, and precision desktop tools.', m, 98, W, { font: 'Georgia', size: 9.5, fill: '#1e293b', lead: 1.5 });

        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 10, font: 'Segoe UI', size: 9, header: true,
          headFill: c1, headInk: '#ffffff', stripe: '#faf5ff', cols: [44, 34, 22], right: [2],
          text: 'Sponsorship Package | Deliverables | Rate\nFull-Page Print Feature | 300 DPI Spread + Digital Issue | $1,400\nNewsletter Spotlight | Dedicated Feature + 2 Issues | $850\nWorkshop Co-Host | Live Studio Demo + Specimen Pack | $1,950',
        }));
        tbl.set({ left: px(m), top: px(124) });
        canvas.add(tbl);
        addBox(ctx, `PARTNERSHIPS: ${biz.email || 'studio@craftstudio.local'}  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'craftstudio.local'}`, m, p.h - 22, W, { font: 'Oswald', size: 9, bold: true, fill: c1, align: 'center' });
      });
      return true;
    }
    if (tpl === 'abdg_cafe_menu') {
      const c1 = '#78350f', c2 = '#d97706';
      await on(0, async (p) => {
        const m = 15, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#fffbeb', sendToBack: true });
        await addKitSvg(ctx, 'border', 'double-rule', 6, 6, p.w - 12, p.h - 12, { primary: c1, accent: c2, strokeW: 2.8, stretch: true });
        await addKitSvg(ctx, 'fineart', 'woodblock-horizon', m, 14, W, 56, { primary: c1, accent: c2 });
        addBox(ctx, 'COPPER KETTLE ROASTERY & BAKERY', m, 76, W, { font: 'Playfair Display', size: 21, bold: true, fill: c1, align: 'center', craftMeta: { app: 'wordfx', text: 'COPPER KETTLE CAFE', font: 'Playfair Display' } });
        addBox(ctx, 'Small-Batch Single Origin Coffee  ·  Stone-Hearth Pastries', m, 91, W, { font: 'Georgia', size: 9.8, italic: true, fill: '#78716c', align: 'center' });

        const tbl = PC.buildTable(PC.defaultTable({
          w: W - 8, rowH: 10, font: 'Georgia', size: 9.2, header: true,
          headFill: c1, headInk: '#ffffff', stripe: '#fef3c7', cols: [48, 34, 18], right: [2],
          text: 'Espresso & Pour-Over | Tasting Notes | Price\nHouse Cortado | Dark Cocoa & Toasted Hazelnut | $4.75\nHoney Cardamom Latte | Wildflower Honey & Spice | $5.50\nEthiopian V60 Pour-Over | Bergamot, Peach & Jasmine | $5.25\nBrown Butter Croissant | Laminated French Butter | $4.50\nFig & Mascarpone Brioche | Roasted Fig & Thyme | $5.75',
        }));
        tbl.set({ left: px(m + 4), top: px(106) });
        canvas.add(tbl);
        addBox(ctx, 'OPEN DAILY 7:00 AM – 5:00 PM  ·  420 ARTISAN WAY  ·  FREE WI-FI', m, p.h - 28, W, { font: 'Oswald', size: 9, bold: true, fill: c1, align: 'center', track: 90 });
      });
      return true;
    }
    if (tpl === 'abdg_annual_report') {
      const c1 = '#1e3a8a', c2 = '#d97706';
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#ffffff', sendToBack: true });
        addRect(ctx, 0, 0, p.w, 52, { fill: c1 });
        addRect(ctx, 0, 52, p.w, 3, { fill: c2 });
        addBox(ctx, 'ANNUAL IMPACT & FINANCIAL REPORT  ·  FISCAL YEAR 2026', m, 10, W - 40, { font: 'Oswald', size: 9.5, bold: true, fill: '#fde68a', track: 130 });
        addBox(ctx, (biz.org || 'ABDFG CRAFT STUDIO').toUpperCase(), m, 21, W - 40, { font: 'Playfair Display', size: 24, bold: true, fill: '#ffffff', craftMeta: { app: 'wordfx', text: 'ANNUAL REPORT 2026', font: 'Playfair Display' } });
        addBox(ctx, 'Precision Publishing, Studio Growth & Community Highlights', m, 39, W - 40, { font: 'Georgia', size: 9.5, italic: true, fill: '#cbd5e1' });
        await addKitSvg(ctx, 'fineart', 'guilloche-rosette', p.w - m - 34, 8, 34, 34, { primary: '#ffffff', accent: c2 });

        // 3 Executive KPI Metric Cards
        const kw = (W - 10) / 3;
        [['+38%', 'Print Volume Growth', c1], ['99.4%', 'On-Time Press Delivery', '#0f766e'], ['208K+', 'Indexed Studio Fonts', c2]].forEach(([val, lbl, col], i) => {
          const kx = m + i * (kw + 5);
          addRect(ctx, kx, 62, kw, 30, { fill: '#f8fafc', stroke: col, sw: 0.65, round: 4 });
          addRect(ctx, kx, 62, kw, 4, { fill: col });
          addBox(ctx, val, kx + 2, 69, kw - 4, { font: 'Oswald', size: 19, bold: true, fill: col, align: 'center' });
          addBox(ctx, lbl, kx + 2, 83, kw - 4, { font: 'Segoe UI', size: 8, fill: '#475569', align: 'center' });
        });

        addBox(ctx, 'LETTER FROM LEADERSHIP', m, 100, W, { font: 'Oswald', size: 11, bold: true, fill: c1 });
        addBox(ctx, '2026 marked a milestone year for offline creative independence. By unifying vector font creation, fine-print guilloché art, and 300/600 DPI desktop publishing into a single cohesive workflow, our team delivered record turnaround speed while elevating print quality across every client category.', m, 110, W, { font: 'Georgia', size: 9.5, fill: '#1e293b', lead: 1.5 });

        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 10, font: 'Segoe UI', size: 9, header: true,
          headFill: c1, headInk: '#ffffff', stripe: '#f8fafc', cols: [40, 20, 20, 20], right: [1, 2, 3],
          text: 'Division | FY 2025 | FY 2026 | YoY Change\nCommercial Print & Brochures | $410,000 | $565,800 | +38.0%\nCustom Typography & Licensing | $185,000 | $249,750 | +35.0%\nCollector & Exhibition Editions | $122,000 | $174,460 | +43.0%\nTOTAL STUDIO REVENUE | $717,000 | $990,010 | +38.1%',
        }));
        tbl.set({ left: px(m), top: px(142) });
        canvas.add(tbl);

        addLine(ctx, m, p.h - 20, W, c2, 0.7);
        addBox(ctx, `${biz.org || 'ABDFG Craft Studio'}  ·  Audited 2026 Summary  ·  ${biz.web || 'craftstudio.local'}`, m, p.h - 15, W, { font: 'Segoe UI', size: 8, fill: '#64748b', align: 'center' });
      });
      return true;
    }
    if (tpl === 'abdg_tech_datasheet') {
      const c1 = '#0f766e', c2 = '#0284c7';
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#ffffff', sendToBack: true });
        await addKitSvg(ctx, 'background', 'isometric-grid', 0, 0, p.w, 56, { primary: c1, accent: c2, stretch: true, opacity: 0.25, sendToBack: true });
        addRect(ctx, 0, 0, p.w, 46, { fill: '#0f172a' });
        addRect(ctx, 0, 46, p.w, 2.5, { fill: c1 });
        addBox(ctx, 'PRODUCT DATASHEET  ·  COMMERCIAL PRINT EDITION', m, 8, W - 40, { font: 'Oswald', size: 9, bold: true, fill: '#5eead4', track: 130 });
        addBox(ctx, 'CRAFT SUITE PRO 2026', m, 18, W - 40, { font: 'Oswald', size: 24, bold: true, fill: '#ffffff', craftMeta: { app: 'wordfx', text: 'CRAFT SUITE PRO 2026', font: 'Oswald' } });
        addBox(ctx, 'Offline Vector Typography, 300/600 DPI Prepress & Unified Asset Bus', m, 35, W - 40, { font: 'Segoe UI', size: 9.5, fill: '#cbd5e1' });
        await addKitSvg(ctx, 'clipart', 'geo-compass', p.w - m - 30, 8, 30, 30, { primary: '#5eead4', accent: '#f59e0b' });

        // 2-Column Executive Overview + Key Specs Sidebar (Datasheet Grid)
        const leftW = W * 0.62, rightX = m + leftW + 6, rightW = W - leftW - 6;
        addBox(ctx, 'EXECUTIVE OVERVIEW', m, 56, leftW, { font: 'Oswald', size: 11, bold: true, fill: c1 });
        addBox(ctx, 'Built for independent design studios, commercial print shops, and technical publishers, Craft Suite Pro unifies high-precision vector layout, parametric fine-print engraving, and instant multi-format font management.\n\nEvery placed border, emblem, headline, and data table remains 100% editable on the page—with double-click smart-object re-editing and 10-color semantic re-theming across your entire document.', m, 66, leftW, { font: 'Segoe UI', size: 9.5, fill: '#1e293b', lead: 1.5 });
        addRect(ctx, rightX, 55, rightW, 66, { fill: '#f0fdfa', stroke: c1, sw: 0.55, round: 4 });
        addRect(ctx, rightX, 55, rightW, 11, { fill: c1 });
        addBox(ctx, 'KEY HIGHLIGHTS', rightX + 3, 57.5, rightW - 6, { font: 'Oswald', size: 9, bold: true, fill: '#ffffff', align: 'center' });
        addBox(ctx, '✓ 300 / 600 / 1200 DPI Print\n✓ 100% Offline Architecture\n✓ 5-Format Universal Fonts\n✓ 56 Parametric Art Assets\n✓ 10-Color Live Re-Theming', rightX + 4, 70, rightW - 8, { font: 'Segoe UI', size: 8.6, fill: '#0f172a', lead: 1.65 });

        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 10, font: 'Segoe UI', size: 9, header: true,
          headFill: '#0f172a', headInk: '#ffffff', stripe: '#f8fafc', cols: [30, 38, 32],
          text: 'Specification | Standard Capability | Press Pro Tier\nOutput Resolution | 300 DPI PDF & PNG | 600–1200 DPI Vector\nFont Vault Engine | 133 Bundled Offline | 208,500+ NAS 5-Format\nArt & Borders | 16-Spot Border Lab | 56 Fine-Print & Guilloché\nColor Management | 10-Color Palettes | CMYK Proof & Preflight',
        }));
        tbl.set({ left: px(m), top: px(132) });
        canvas.add(tbl);

        addRect(ctx, m, p.h - 32, W, 18, { fill: '#f1f5f9', stroke: c1, sw: 0.4, round: 3 });
        addBox(ctx, `CONTACT SALES & STUDIO SUPPORT   ·   ${biz.org || 'ABDFG Craft Studio'}   ·   ${biz.phone || '(555) 014-8920'}   ·   ${biz.web || 'craftstudio.local'}`, m + 4, p.h - 26, W - 8, { font: 'Oswald', size: 9, bold: true, fill: '#0f172a', align: 'center' });
      });
      return true;
    }
    if (tpl === 'abdg_spa_rackcard') {
      const c1 = '#2f6f4e', c2 = '#c26d4a';
      await on(0, async (p) => {
        const m = 16, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f7f9f6', sendToBack: true });
        await addKitSvg(ctx, 'fineart', 'nouveau-vine', 7, 7, p.w - 14, p.h - 14, { primary: c1, accent: c2, stretch: true });
        await addKitSvg(ctx, 'fineart', 'botanical-medal', p.w / 2 - 26, 18, 52, 46, { primary: c1, accent: c2 });
        addBox(ctx, 'WILLOW SAGE BOTANICAL SPA', m, 68, W, { font: 'Playfair Display', size: 22, bold: true, fill: c1, align: 'center', craftMeta: { app: 'wordfx', text: 'WILLOW SAGE SPA', font: 'Playfair Display' } });
        addBox(ctx, 'Holistic Facial Rituals  ·  Aromatherapy  ·  Thermal Soaks', m, 84, W, { font: 'Georgia', size: 10, italic: true, fill: c2, align: 'center' });
        const tbl = PC.buildTable(PC.defaultTable({
          w: W - 12, rowH: 10.5, font: 'Georgia', size: 9.2, header: true,
          headFill: c1, headInk: '#ffffff', stripe: '#e8f0e6', cols: [58, 22, 20], right: [2],
          text: 'Signature Treatment | Duration | Rate\nBotanical Clay & Rosehip Facial | 60 min | $115\nDeep Cedarwood Aromatherapy Massage | 75 min | $135\nWarm Basalt Stone & Herbal Wrap | 90 min | $165\nHalf-Day Conservatory Retreat | 3 hrs | $295',
        }));
        tbl.set({ left: px(m + 6), top: px(100) });
        canvas.add(tbl);
        addRect(ctx, m + 12, p.h - 46, W - 24, 24, { fill: c1, round: 4 });
        addBox(ctx, 'BOOK YOUR VISIT TODAY  ·  (555) 014-8920\nOPEN DAILY 9 AM – 8 PM  ·  88 BOTANICAL WAY', m + 16, p.h - 41, W - 32, { font: 'Oswald', size: 10, bold: true, fill: '#ffffff', align: 'center', lead: 1.45 });
      });
      return true;
    }
    if (tpl === 'abdg_botanical_menu') {
      const c1 = '#166534', c2 = '#ca8a04';
      await on(0, async (p) => {
        const m = 16, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#fefef8', sendToBack: true });
        await addKitSvg(ctx, 'background', 'parchment-cream', 0, 0, p.w, p.h, { primary: c1, accent: c2, stretch: true, opacity: 0.35, sendToBack: true });
        await addKitSvg(ctx, 'fineart', 'nouveau-vine', 7, 7, p.w - 14, p.h - 14, { primary: c1, accent: c2, stretch: true });
        await addKitSvg(ctx, 'fineart', 'botanical-etching', p.w / 2 - 22, 18, 44, 54, { primary: c1, accent: c2 });
        addBox(ctx, 'AUTUMN CONSERVATORY TASTING MENU', m, 76, W, { font: 'Playfair Display', size: 20, bold: true, fill: c1, align: 'center', craftMeta: { app: 'wordfx', text: 'TASTING MENU', font: 'Playfair Display' } });
        addBox(ctx, 'Heirloom Harvest  ·  Botanical Pairings  ·  Chef’s Five-Course Table', m, 91, W, { font: 'Georgia', size: 9.8, italic: true, fill: '#475569', align: 'center' });
        const tbl = PC.buildTable(PC.defaultTable({
          w: W - 12, rowH: 11, font: 'Georgia', size: 9.2, header: true,
          headFill: c1, headInk: '#ffffff', stripe: '#f7fee7', cols: [24, 58, 18], right: [2],
          text: 'Course | Seasonal Preparation | Pairing\nFirst | Roasted Heirloom Beet & Goat Curd Tart | Riesling\nSecond | Wild Chanterelle Consommé & Thyme Oil | Pinot Gris\nThird | Cedar-Smoked Trout, Fennel & Meyer Lemon | Chardonnay\nFourth | Herb-Crusted Duck Breast & Fig Jus | Pinot Noir\nFinale | Honeyed Pear Galette & Chamomile Cream | Sauternes',
        }));
        tbl.set({ left: px(m + 6), top: px(106) });
        canvas.add(tbl);
        addBox(ctx, 'WILLOW CREEK CONSERVATORY DINING ROOM  ·  RESERVATIONS (555) 014-8920', m, p.h - 28, W, { font: 'Oswald', size: 8.8, fill: c2, align: 'center', track: 90 });
      });
      return true;
    }
    if (tpl === 'abdg_ukiyoe_flyer') {
      const c1 = '#1e3a8a', c2 = '#d97706';
      await on(0, async (p) => {
        const m = 15, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#fffdf7', sendToBack: true });
        await addKitSvg(ctx, 'border', 'editorial-bar', 6, 6, p.w - 12, p.h - 12, { primary: c1, accent: c2, strokeW: 3, stretch: true });
        await addKitSvg(ctx, 'fineart', 'ukiyoe-fuji', m, 16, W, 86, { primary: c1, accent: c2 });
        addBox(ctx, 'UKIYO-E & WOODBLOCK PRINT STUDIO', m, 108, W, { font: 'Playfair Display', size: 22, bold: true, fill: c1, align: 'center', craftMeta: { app: 'wordfx', text: 'UKIYO-E PRINT STUDIO', font: 'Playfair Display' } });
        addBox(ctx, 'Hand-Carved Editions · Archival Washi Paper · Weekend Workshops', m, 124, W, { font: 'Georgia', size: 10, italic: true, fill: '#475569', align: 'center' });
        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 9.5, font: 'Segoe UI', size: 9, header: true,
          headFill: c1, headInk: '#ffffff', stripe: '#f8fafc', cols: [52, 26, 22], right: [2],
          text: 'Workshop / Print Edition | Schedule | Fee\nIntro to Woodblock Carving | Saturdays 10 AM | $65\nSeigaiha Pattern & Ink Blending | Sundays 1 PM | $75\nSigned Archival Collector Print | Limited 50 Run | $120',
        }));
        tbl.set({ left: px(m), top: px(138) });
        canvas.add(tbl);
        addRect(ctx, m, p.h - 50, W, 28, { fill: '#fef3c7', stroke: c2, sw: 0.65, dash: true, round: 4 });
        addBox(ctx, `✂ PRESENT THIS FLYER FOR 15% OFF ANY WEEKEND PRINT WORKSHOP\n${biz.org || 'ABDFG Craft Studio'}  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'craftstudio.local'}`, m + 4, p.h - 45, W - 8, { font: 'Oswald', size: 9.5, bold: true, fill: c1, align: 'center', lead: 1.5 });
      });
      return true;
    }
    if (tpl === 'abdg_promo_coupon') {
      const c1 = '#9a3412', c2 = '#f59e0b';
      const coupons = [
        { offer: '25% OFF', title: 'Custom Print Run', code: 'CRAFT25', note: 'Valid on posters, flyers & brochures' },
        { offer: '$30 OFF', title: 'Certificate & Foil Pack', code: 'SEAL30', note: 'Includes 50 foil-seal certificates' },
        { offer: 'FREE', title: 'Font Preflight & Proof', code: 'PROOF0', note: '300 DPI CMYK press check included' },
        { offer: '2 FOR 1', title: 'Business Card Set', code: 'CARDS2X', note: 'Double-sided 10-up studio cardstock' },
      ];
      await on(0, async (p) => {
        const m = 14, gap = 8, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#fffbeb', sendToBack: true });
        addRect(ctx, m, 12, W, 24, { fill: c1, round: 4 });
        addBox(ctx, '✂ PRINT & CUT VIP PROMOTIONAL VOUCHERS', m + 4, 16, W - 8, { font: 'Oswald', size: 15, bold: true, fill: '#ffffff', align: 'center', track: 80 });
        addBox(ctx, `${biz.org || 'ABDFG Craft Studio'}  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'craftstudio.local'}`, m + 4, 28, W - 8, { font: 'Segoe UI', size: 8.5, fill: '#fde68a', align: 'center' });
        const cw = (W - gap) / 2, ch = (p.h - 56 - gap) / 2;
        for (let idx = 0; idx < 4; idx++) {
          const col = idx % 2, row = Math.floor(idx / 2);
          const x = m + col * (cw + gap), y = 44 + row * (ch + gap);
          const cp = coupons[idx];
          addRect(ctx, x, y, cw, ch, { fill: '#ffffff', stroke: c1, sw: 0.75, dash: true, round: 5 });
          addRect(ctx, x + 3, y + 3, cw - 6, 16, { fill: c1, round: 3 });
          addBox(ctx, cp.title.toUpperCase(), x + 5, y + 6.5, cw - 10, { font: 'Oswald', size: 10.5, bold: true, fill: '#ffffff', align: 'center' });
          addBox(ctx, cp.offer, x + 6, y + 26, cw - 12, { font: 'Playfair Display', size: 28, bold: true, fill: c1, align: 'center' });
          await addKitSvg(ctx, 'clipart', 'artdeco-divider', x + 10, y + 48, cw - 20, 12, { primary: c1, accent: c2 });
          addBox(ctx, cp.note, x + 8, y + 63, cw - 16, { font: 'Georgia', size: 9.5, italic: true, fill: '#475569', align: 'center' });
          addRect(ctx, x + cw * 0.22, y + ch - 22, cw * 0.56, 13, { fill: '#fef3c7', stroke: c2, sw: 0.5, round: 3 });
          addBox(ctx, 'CODE: ' + cp.code, x + cw * 0.22, y + ch - 19.5, cw * 0.56, { font: 'Oswald', size: 9.5, bold: true, fill: c1, align: 'center' });
        }
      });
      return true;
    }
    const c1 = '#5b21b6', c2 = '#f59e0b';

    await on(0, async (p) => {
      const m = 16, W = p.w - 2 * m;
      addRect(ctx, 0, 0, p.w, p.h, { fill: '#faf5ff', sendToBack: true });
      await addKitSvg(ctx, 'border', 'guilloche', 7, 7, p.w - 14, p.h - 14, { primary: c1, accent: c2, strokeW: 3, stretch: true });
      addRect(ctx, m, 15, W, 38, { fill: c1, round: 4 });
      addBox(ctx, 'GRAND OPENING CELEBRATION', m + 6, 19, W - 44, {
        font: 'Oswald', size: 22, bold: true, fill: '#ffffff', track: 60,
        craftMeta: { app: 'wordfx', text: 'GRAND OPENING', font: 'Oswald' },
      });
      addBox(ctx, 'Custom Typography, Print Packages & Live Studio Demos All Week Long', m + 6, 36, W - 44, { font: 'Georgia', size: 10, italic: true, fill: '#e9d5ff' });
      await addKitSvg(ctx, 'clipart', 'wax-seal', p.w - m - 36, 17, 32, 32, { primary: c2, accent: '#ffffff' });
      addBox(ctx, '25%\nOFF', p.w - m - 32, 26, 24, { font: 'Oswald', size: 9, bold: true, fill: '#1e1b4b', align: 'center', lead: 1.05 });

      await addBrushSwash(ctx, 'sumie', p.w * 0.2, 57, p.w * 0.6, 10, c2);

      const tbl = PC.buildTable(PC.defaultTable({
        w: W, rowH: 10, font: 'Segoe UI', size: 9.5, header: true,
        headFill: c1, headInk: '#ffffff', stripe: '#ffffff', cols: [52, 26, 22], right: [2],
        text: 'Launch Studio Package | Includes | Opening Rate\nBusiness Identity Starter | Letterhead + 250 Cards | $149\nEvent Poster & Flyer Bundle | 100 Posters + 500 Flyers | $229\nAwards & Certificate Set | 50 Foil-Seal Certificates | $119\nFull Newsletter Layout | 4-Page 300 DPI Press PDF | $189',
      }));
      tbl.set({ left: px(m), top: px(74) });
      canvas.add(tbl);

      // Clip-Out VIP Voucher
      const vy = p.h - 56;
      addRect(ctx, m, vy, W, 36, { fill: '#ffffff', stroke: c1, sw: 0.7, dash: true, round: 4 });
      addBox(ctx, '✂ CLIP-OUT VIP STUDIO VOUCHER  ·  SAVE 25% ON YOUR FIRST PRINT ORDER', m + 6, vy + 5, W - 12, { font: 'Oswald', size: 10.5, bold: true, fill: c1, align: 'center' });
      addBox(ctx, `Bring this flyer to ${biz.org || 'ABDFG Craft Studio'} (${biz.addr || '420 Artisan Way'}) or use code CRAFT25.\nValid through the end of the month  ·  ${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'craftstudio.local'}`, m + 6, vy + 16, W - 12, { font: 'Georgia', size: 9.2, fill: '#475569', align: 'center', lead: 1.45 });
    });
    return true;
  }

  // ── 7. NEWSLETTER (PUBLICATION) ─────────────────────────────────────────────
  async function buildNewsletterPack(ctx, tpl) {
    if (tpl === 'abdg_classic_broadsheet' && window.PressCraftTemplateEngine8K) {
      const firstPaper = window.PressCraftTemplateEngine8K.findById('abdg8k_newspaper_1');
      if (firstPaper) {
        return await window.PressCraftTemplateEngine8K.buildGenerated(firstPaper, ctx, { addRect, addBox, addLine, addKitSvg, addBrushSwash });
      }
    }
    const { on, PC, px, canvas } = ctx;
    const d = PC.doc;
    const isMetro = tpl === 'abdg_deco_chronicle';
    const c1 = isMetro ? '#0f172a' : '#1e3a8a', c2 = '#d97706';
    const storyText =
      'Independent print studios and community publishers are embracing a new generation of precision desktop tools—blending classic letterpress borders, custom foundry fonts, and 300 DPI prepress proofing inside a single offline workspace.\n\n' +
      'This season’s showcase highlights how local makers pair parametric Art Deco corner frames, banknote guilloché rosettes, and 3D embossed gold foil seals with multi-column threaded editorial stories. Designers can now double-click any placed emblem, headline, or border to adjust stroke weight, colors, and brush flair live without losing page alignment.\n\n' +
      'Across the downtown arts district, architectural ornament has returned to invitations, gallery posters, and quarterly journals. Print directors note that combining authentic natural-media brush strokes with mathematical vector engraving creates tactile depth that holds razor-sharp edges from pocket cards to 11×17 broadsides.\n\n' +
      'Community workshops begin next Tuesday evening at the Riverfront Press Cooperative. Attendees will leave with a finished four-page publication, a matching letterhead suite, and a print-ready CMYK proof sheet.\n\n' +
      '“True craftsmanship lives in the margins—when typography, border geometry, and paper tone harmonize, every page feels like a keepsake,” said exhibition curator Elena Vasquez during Friday’s preview.\n\n' +
      'Submissions for the Winter Typography Annual remain open through Friday. Both digital-to-press originals and hand-traced bitmap-to-vector font families are welcome. Drop off printed proofs at the west gallery desk or export a 300 DPI PDF directly from PressCraft.';
    const storyId = PC.newStory(storyText, { font: 'Georgia', size: 9.5, lead: 1.38, typeset: 'newspaper', align: 'justify', indent: 3, gap: 1.5, hyphenate: true });

    for (let i = 0; i < d.panels.length; i++) {
      await on(i, async (p) => {
        const m = 14, W = p.w - 2 * m;
        if (i === 0) {
          if (isMetro) {
            await addKitSvg(ctx, 'fineart', 'deco-skyline', m, 10, W, 38, { primary: '#1e3a8a', accent: c2 });
            addBox(ctx, 'METROPOLIS ARTS & CULTURE', m + 6, 15, W - 12, { font: 'Playfair Display', size: 22, bold: true, fill: '#ffffff', align: 'center', craftMeta: { app: 'wordfx', text: 'METROPOLIS ARTS & CULTURE', font: 'Playfair Display' } });
            addBox(ctx, 'ART DECO COLLECTOR EDITION  ·  ARCHITECTURE, PRINT & TYPOGRAPHY', m + 6, 33, W - 12, { font: 'Oswald', size: 8, fill: '#fde68a', align: 'center', track: 100 });
            addLine(ctx, m, 51, W, c2, 0.9);
          } else {
            addRect(ctx, m, 10, W, 28, { fill: c1 });
            await addKitSvg(ctx, 'clipart', 'geo-compass', m + 3, 13, 22, 22, { primary: c2, accent: '#ffffff' });
            addBox(ctx, 'THE CRAFT STUDIO GAZETTE', m + 28, 13, W - 32, { font: 'Playfair Display', size: 20, bold: true, fill: '#ffffff', craftMeta: { app: 'wordfx', text: 'THE CRAFT STUDIO GAZETTE', font: 'Playfair Display' } });
            addBox(ctx, 'VOL. 12 · ISSUE 4   |   ABDFG EDITION   |   TYPOGRAPHY, PRINT & DESIGN', m + 28, 29, W - 32, { font: 'Oswald', size: 8, fill: '#fde68a', track: 80 });
            addLine(ctx, m, 40, W, c2, 0.8);
          }

          addBox(ctx, isMetro ? 'Architectural Ornament Returns to Modern Print' : 'Precision Vector Craft Meets Classic Print Publishing', m, isMetro ? 55 : 44, W, { font: 'Playfair Display', size: 17, bold: true, fill: '#0f172a' });
          const f1 = PC.newFrame(storyId, W, p.h - (isMetro ? 128 : 118), 2);
          f1.set({ left: px(m), top: px(isMetro ? 68 : 58) });
          canvas.add(f1);
          PC.flow(canvas, i);

          const tbl = PC.buildTable(PC.defaultTable({
            w: W, rowH: 8.5, font: 'Oswald', size: 8.5, header: true,
            headFill: c1, headInk: '#ffffff', stripe: '#f8fafc', cols: [28, 44, 28],
            text: 'Date | Studio Event | Location\nJan 6 | Vector Font Foundry Lab | Main Studio\nJan 14 | Letterpress & Seal Workshop | Press Wing\nJan 22 | Annual Print Showcase | Conservatory',
          }));
          tbl.set({ left: px(m), top: px(p.h - 52) });
          canvas.add(tbl);
        } else {
          addBox(ctx, `THE CRAFT STUDIO GAZETTE  ·  PAGE ${i + 1}`, m, 10, W, { font: 'Oswald', size: 8.5, fill: c1, align: 'center', track: 100 });
          addLine(ctx, m, 16, W, c1, 0.5);
          const fN = PC.newFrame(storyId, W, p.h - 36, 2);
          fN.set({ left: px(m), top: px(22) });
          canvas.add(fN);
          PC.flow(canvas, i);
        }
      });
    }
    return true;
  }

  // ── 8. FOLDED PAMPHLET ──────────────────────────────────────────────────────
  async function buildPamphletPack(ctx, tpl) {
    const { on, PC, px, canvas } = ctx;
    const d = PC.doc;
    const biz = getBiz();
    const isIllum = tpl === 'abdg_illuminated_prog';
    const isRose = tpl === 'abdg_rose_window_prog';
    const c1 = isRose ? '#312e81' : (isIllum ? '#7f1d1d' : '#7c2d12'), c2 = '#f59e0b';
    const storyId = PC.newStory(
      'Welcome to the Artisan Showcase—an intimate celebration of original typography, natural-media vector brushcraft, and precision print design.\n\n' +
      'Explore live demonstrations of custom font creation, gold-foil certificate embossing, and parametric border drafting throughout the main gallery.\n\n' +
      'Every visitor receives a printed specimen booklet and a complimentary pass to Saturday’s open press workshop.',
      { font: 'Georgia', size: 9, lead: 1.4, align: 'justify', indent: 2.5, gap: 1.5 }
    );

    for (let i = 0; i < d.panels.length; i++) {
      await on(i, async (p) => {
        const m = Math.max(6, Math.min(10, p.w * 0.1)), W = p.w - 2 * m;
        if (i === 0) {
          addRect(ctx, 0, 0, p.w, p.h, { fill: c1, sendToBack: true });
          await addKitSvg(ctx, isIllum || isRose ? 'fineart' : 'border', isIllum || isRose ? 'illuminated-frame' : 'art-deco', 4, 4, p.w - 8, p.h - 8, { primary: c2, accent: '#fde68a', strokeW: 2.4, stretch: true });
          addBox(ctx, isRose ? 'CATHEDRAL CHAMBER CONCERT' : (isIllum ? 'ILLUMINATED GALA PROGRAM' : 'EXHIBITION & WORKSHOP GUIDE'), m, 16, W, { font: 'Oswald', size: 8, fill: '#fde68a', align: 'center', track: 120 });
          await addKitSvg(ctx, isIllum || isRose ? 'fineart' : 'clipart', isRose ? 'stained-glass' : (isIllum ? 'heraldic-crest' : 'wax-seal'), p.w / 2 - 16, 26, 32, 34, { primary: c2, accent: '#ffffff' });
          addBox(ctx, isRose ? 'EVENSONG &\nSTRING\nQUARTET' : (isIllum ? 'CHAMBER\n& FINE PRINT\nGALA 2026' : 'ARTISAN\nSHOWCASE\n2026'), m, 64, W, { font: 'Playfair Display', size: Math.min(20, p.w * 0.2), bold: true, fill: '#ffffff', align: 'center', lead: 1.15 });
          await addBrushSwash(ctx, 'copperplate', m + 4, 114, W - 8, 9, c2);
          addBox(ctx, 'Typography · Printmaking · Book Arts', m, 128, W, { font: 'Georgia', size: 9, italic: true, fill: '#fed7aa', align: 'center' });
        } else if (i === d.panels.length - 1) {
          addRect(ctx, 0, 0, p.w, p.h, { fill: '#fffbeb', sendToBack: true });
          addRect(ctx, 0, 0, p.w, 20, { fill: c1 });
          addBox(ctx, 'VISIT & CONTACT', m, 6.5, W, { font: 'Oswald', size: 10, bold: true, fill: '#ffffff', align: 'center' });
          addBox(ctx, `${biz.org || 'ABDFG Craft Studio'}\n${biz.addr || '420 Artisan Way'}\n${biz.phone || '(555) 014-8920'}\n${biz.web || 'craftstudio.local'}`, m, p.h * 0.34, W, { font: 'Georgia', size: 9.2, fill: '#1e293b', align: 'center', lead: 1.6 });
        } else if (i === 1) {
          addBox(ctx, 'WELCOME TO THE GALLERY', m, 12, W, { font: 'Oswald', size: 10.5, bold: true, fill: c1 });
          addLine(ctx, m, 20, W, c2, 0.6);
          const f1 = PC.newFrame(storyId, W, p.h - 32, 1);
          f1.set({ left: px(m), top: px(25) });
          canvas.add(f1);
          PC.flow(canvas, i);
        } else {
          addBox(ctx, 'WORKSHOP SCHEDULE', m, 12, W, { font: 'Oswald', size: 10.5, bold: true, fill: c1 });
          addLine(ctx, m, 20, W, c2, 0.6);
          const tbl = PC.buildTable(PC.defaultTable({
            w: W, rowH: 8.5, font: 'Oswald', size: 8, header: true,
            headFill: c1, headInk: '#ffffff', stripe: '#fffbeb', cols: [40, 60],
            text: 'Time | Session\n10:00 AM | BrushStudio Calligraphy\n12:00 PM | Foil Seal Certificates\n2:30 PM | 300 DPI Prepress Lab',
          }));
          tbl.set({ left: px(m), top: px(26) });
          canvas.add(tbl);
        }
      });
    }
    return true;
  }

  // ── 9. DIRECT-MAIL POSTCARD (2-SIDED) ───────────────────────────────────────
  async function buildPostcardPack(ctx) {
    const { on, PC } = ctx;
    const d = PC.doc;
    const biz = getBiz();
    const c1 = '#1e3a8a', c2 = '#d97706';
    for (let i = 0; i < d.panels.length; i++) {
      await on(i, async (p) => {
        const m = 8, W = p.w - 2 * m;
        if (i === 0) {
          addRect(ctx, 0, 0, p.w, p.h, { fill: '#0f172a', sendToBack: true });
          await addKitSvg(ctx, 'fineart', 'woodblock-horizon', m, m, W * 0.56, p.h - 2 * m, { primary: c1, accent: c2 });
          const rx = m + W * 0.59, rw = W * 0.41;
          addBox(ctx, 'LIMITED OFFER', rx, 14, rw, { font: 'Oswald', size: 9, bold: true, fill: c2, track: 120 });
          addBox(ctx, 'SPRING\nPRINT\nEVENT', rx, 24, rw, { font: 'Playfair Display', size: 22, bold: true, fill: '#ffffff', lead: 1.08 });
          await addKitSvg(ctx, 'fineart', 'foil-seal-3d', rx + rw * 0.15, p.h - 42, 32, 32, { primary: c1, accent: c2 });
        } else {
          addRect(ctx, 0, 0, p.w, p.h, { fill: '#fffdf7', sendToBack: true });
          addLine(ctx, p.w * 0.52, 10, 0.4, c1, 0.5);
          addBox(ctx, 'SAVE 20% ON YOUR NEXT PRINT RUN', m, 14, p.w * 0.46, { font: 'Oswald', size: 10.5, bold: true, fill: c1 });
          addBox(ctx, `Bring this postcard to ${biz.org || 'ABDFG Craft Studio'} for 20% off custom brochures, datasheets, posters, and foil-seal certificates.\n\nCode: POST20  ·  ${biz.phone || '(555) 014-8920'}`, m, 26, p.w * 0.46, { font: 'Georgia', size: 8.5, fill: '#334155', lead: 1.45 });
          addRect(ctx, p.w - 28, 10, 18, 22, { fill: '#ffffff', stroke: c1, sw: 0.45, dash: true });
          addBox(ctx, 'STAMP', p.w - 27, 18, 16, { font: 'Oswald', size: 7, fill: c1, align: 'center' });
          for (let ln = 0; ln < 4; ln++) addLine(ctx, p.w * 0.56, p.h * 0.48 + ln * 11, p.w * 0.36, '#94a3b8', 0.4);
        }
      });
    }
    return true;
  }

  // Wrap PressCraftTemplates.build so ABDFG starter pack IDs build through our engine
  function hookBuilder() {
    const PT = window.PressCraftTemplates;
    if (!PT || PT._abdgHooked) return;
    PT._abdgHooked = true;
    registerIntoCatalog();
    const origBuild = PT.build;
    PT.build = async function (kind, tpl, helpers) {
      if (tpl && String(tpl).startsWith('abdg8k_') && window.PressCraftTemplateEngine8K) {
        const gen = window.PressCraftTemplateEngine8K.findById(tpl);
        if (gen) {
          const PC = window.PC;
          const ctx = Object.assign({ PC, px: PC.px, ptPx: PC.ptPx, fam: PC.fam, canvas: PC.canvas, paletteOverride: window._pcExplorerPaletteOverride || null }, helpers || {});
          return await window.PressCraftTemplateEngine8K.buildGenerated(gen, ctx, { addRect, addBox, addLine, addKitSvg, addBrushSwash });
        }
      }
      if (tpl && String(tpl).startsWith('abdg_')) {
        const PC = window.PC;
        const ctx = Object.assign({ PC, px: PC.px, ptPx: PC.ptPx, fam: PC.fam, canvas: PC.canvas }, helpers || {});
        if (kind === 'certificate') return await buildCertPack(ctx, tpl);
        if (kind === 'forms') return await buildFormsPack(ctx, tpl);
        if (kind === 'letterhead') return await buildLetterheadPack(ctx, tpl);
        if (kind === 'calendar') return await buildCalendarPack(ctx, tpl);
        if (kind === 'sign') return await buildSignPack(ctx, tpl);
        if (kind === 'flyer') return await buildFlyerPack(ctx, tpl);
        if (kind === 'newsletter') return await buildNewsletterPack(ctx, tpl);
        if (kind === 'pamphlet' || kind === 'brochure') return await buildPamphletPack(ctx, tpl);
        if (kind === 'postcard') return await buildPostcardPack(ctx, tpl);
      }
      return await origBuild.call(PT, kind, tpl, helpers);
    };
  }

  // ── 1-Click Visual Structural Templates & 1,000+ Color Palettes Explorer Modal ──
  function openGallery() {
    const existing = document.getElementById('pc-starter-gallery-ov');
    if (existing) existing.remove();
    const ov = document.createElement('div');
    ov.id = 'pc-starter-gallery-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99991;background:rgba(15,23,42,.56);display:flex;align-items:center;justify-content:center;padding:16px;font:13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a';
    const E8K = window.PressCraftTemplateEngine8K;
    const genDistinct = (E8K && typeof E8K.getDistinctTemplates === 'function') ? E8K.getDistinctTemplates() : [];
    const ALL_TPLS = PACKS.concat(genDistinct);
    const ALL_PALS = (E8K && typeof E8K.getAllPalettes === 'function') ? E8K.getAllPalettes(1000)
      : ((window.CraftPalette10 && Array.isArray(window.CraftPalette10.PRESETS)) ? window.CraftPalette10.PRESETS : []);
    const cats = ['All', 'Legal & Law', 'Business Packs', 'School Projects', 'Newspapers', 'Awards & Certs', 'Business Forms', 'Letterhead', 'Calendars', 'Posters & Signs', 'Promotional', 'Publications', 'Pamphlets', 'Lookbooks', 'Brand Guidelines', 'Annual Reports', 'Portfolios', 'Business Cards', 'Greeting Cards', 'Invitations', 'Resumes & CVs', 'Menus', 'Labels & Tags', 'Banners', 'ID Cards & Passes', 'Real Estate', 'Price Lists', 'Book Covers', 'Magazine Covers', 'Roll-Up Banners'];
    const palFams = ['All', 'Curated Master', 'Editorial Print', 'Botanical & Earth', 'Art Deco Luxe', 'Swiss Minimal', 'Coastal & Maritime', 'Atelier Warm', 'Heritage Jewel', 'Modern Studio'];
    const catCount = (c) => c === 'All' ? ALL_TPLS.length : ALL_TPLS.filter((x) => x.cat === c).length;
    const famCount = (f) => f === 'All' ? ALL_PALS.length : ALL_PALS.filter((x) => (x.family || 'Curated Master') === f).length;
    const PER = 24;
    let mode = 'templates'; // 'templates' | 'palettes'
    let curCat = 'All', curFam = 'All', curQ = '', curPage = 1, curFiltered = ALL_TPLS;
    let selectedPal = window._pcExplorerPaletteOverride || null;

    const curDocDpi = (window.PC && typeof window.PC.getDocDpi === 'function' ? window.PC.getDocDpi() : 300) || 300;
    let chosenDpi = [150, 300, 600, 1200, 2400].includes(curDocDpi) ? curDocDpi : 300;
    ov.innerHTML = `
      <div style="width:min(1060px,96vw);max-height:90vh;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 24px 60px rgba(15,23,42,.35);display:flex;flex-direction:column;overflow:hidden">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0">
          <div class="sp-tabs" style="display:inline-flex;background:#e2e8f0;padding:2px;border-radius:8px;gap:2px;margin-right:auto">
            <button type="button" data-mode="templates" style="padding:5px 11px;border:0;border-radius:6px;background:#1e3a8a;color:#fff;font-weight:700;font-size:12px;cursor:pointer">📐 Templates (${ALL_TPLS.length.toLocaleString()} Designs)</button>
            <button type="button" data-mode="palettes" style="padding:5px 11px;border:0;border-radius:6px;background:transparent;color:#334155;font-weight:600;font-size:12px;cursor:pointer">🎨 Palettes (${ALL_PALS.length.toLocaleString()} Variations)</button>
          </div>
          <label style="display:inline-flex;align-items:center;gap:4px;font-size:11px;color:#334155;font-weight:600" title="Target generation &amp; print DPI">
            <span>DPI:</span>
            <select class="sp-dpi" style="padding:3px 6px;border:1px solid #cbd5e1;border-radius:6px;font:inherit;background:#fff">
              ${[150, 300, 600, 1200, 2400].map((v) => `<option value="${v}" ${v === chosenDpi ? 'selected' : ''}>${v} DPI</option>`).join('')}
            </select>
          </label>
          <span class="sp-active-pal" style="font-size:11px;padding:3px 8px;border-radius:999px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-weight:600"></span>
          <input type="search" class="sp-q" placeholder="Search templates or palettes…" style="padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;font:inherit;width:220px">
          <button type="button" class="sp-go" style="background:#2563eb;color:#fff;border:1px solid #1d4ed8;border-radius:6px;font-weight:700;padding:4px 11px;cursor:pointer">▶ Go</button>
          <button type="button" class="sp-suite" style="border:1px solid #0d9488;border-radius:6px;background:#f0fdfa;color:#0f766e;font-weight:700;padding:4px 9px;cursor:pointer" title="Generate a coordinated multi-page Business, School, or Legal Suite locked to one Palette &amp; Identity">🏢 Build Suite</button>
          <button type="button" class="sp-rand" style="border:1px solid #f59e0b;border-radius:6px;background:#fef3c7;color:#78350f;font-weight:700;padding:4px 9px;cursor:pointer" title="Pick a random template or palette">🎲 Surprise Me</button>
          <button type="button" class="sp-close" style="border:1px solid #cbd5e1;border-radius:6px;background:#fff;padding:4px 9px;cursor:pointer">✕ Close</button>
        </div>
        <div class="sp-cats" style="display:flex;flex-wrap:wrap;gap:4px;padding:7px 14px;border-bottom:1px solid #e2e8f0;background:#fff"></div>
        <div class="sp-grid" style="flex:1;min-height:0;overflow:auto;padding:12px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));grid-auto-rows:minmax(144px,auto);gap:10px;align-content:start"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11.5px;color:#475569">
          <span class="sp-st"></span>
          <span style="display:inline-flex;align-items:center;gap:6px">
            <button type="button" class="sp-prev" style="border:1px solid #cbd5e1;border-radius:5px;background:#fff;padding:3px 9px;cursor:pointer">◀ Prev</button>
            <span class="sp-pg" style="font-weight:700">Page 1 / 1</span>
            <button type="button" class="sp-next" style="border:1px solid #cbd5e1;border-radius:5px;background:#fff;padding:3px 9px;cursor:pointer">Next ▶</button>
          </span>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    const grid = ov.querySelector('.sp-grid');
    const catsEl = ov.querySelector('.sp-cats');
    const qInp = ov.querySelector('.sp-q');
    const activePalEl = ov.querySelector('.sp-active-pal');
    const stEl = ov.querySelector('.sp-st');
    const pgEl = ov.querySelector('.sp-pg');
    const prevBtn = ov.querySelector('.sp-prev');
    const nextBtn = ov.querySelector('.sp-next');

    function updatePalPill() {
      if (selectedPal) {
        activePalEl.innerHTML = `🎨 Active Palette: <b>${selectedPal.name}</b> <a href="#" class="sp-pal-clr" style="color:#dc2626;margin-left:4px;text-decoration:none" title="Reset to each template's default palette">✕</a>`;
        const clr = activePalEl.querySelector('.sp-pal-clr');
        if (clr) clr.addEventListener('click', (e) => { e.preventDefault(); selectedPal = null; window._pcExplorerPaletteOverride = null; updatePalPill(); render(); });
      } else {
        activePalEl.textContent = '🎨 Palette: Template Default';
      }
    }

    function renderFilterBar() {
      if (mode === 'templates') {
        catsEl.innerHTML = cats.map((c) => {
          const on = curCat === c;
          return `<button type="button" data-c="${c}" style="padding:3px 9px;border:1px solid ${on ? '#2563eb' : '#cbd5e1'};border-radius:999px;background:${on ? '#2563eb' : '#fff'};color:${on ? '#fff' : '#334155'};font-size:11px;cursor:pointer;font-weight:${on ? '600' : '400'}">${c} (${catCount(c).toLocaleString()})</button>`;
        }).join('');
      } else {
        catsEl.innerHTML = palFams.map((f) => {
          const on = curFam === f;
          return `<button type="button" data-f="${f}" style="padding:3px 9px;border:1px solid ${on ? '#7c3aed' : '#cbd5e1'};border-radius:999px;background:${on ? '#7c3aed' : '#fff'};color:${on ? '#fff' : '#334155'};font-size:11px;cursor:pointer;font-weight:${on ? '600' : '400'}">${f} (${famCount(f).toLocaleString()})</button>`;
        }).join('');
      }
    }

    async function launchPack(pk) {
      ov.remove();
      const PC = window.PC;
      if (!PC || !PC.newDoc || !PC.examples) return;
      window._pcExplorerPaletteOverride = selectedPal || null;
      const docKind = pk.docKind || pk.kind;
      const orient = (docKind === 'certificate' || docKind === 'calendar') ? 'landscape' : 'portrait';
      const pages = docKind === 'newsletter' ? 2 : 1;
      const d = PC.newDoc({ kind: docKind, paper: 'Letter', dpi: chosenDpi, orient, pages, pamphletFold: 'zfold' });
      const startEl = document.getElementById('start');
      if (startEl) startEl.hidden = true;
      PC.doc = d; PC.cur = 0;
      if (typeof PC.setDocDpi === 'function') PC.setDocDpi(chosenDpi);
      await PC.examples(docKind, { template: pk.id, month: new Date().getMonth(), year: new Date().getFullYear() });
      await PC.loadPanel(0);
      if (typeof PC.resetHistory === 'function') PC.resetHistory();
      if (typeof PC.renderPages === 'function') PC.renderPages();
      if (typeof window.toast === 'function') window.toast(`Loaded "${pk.name}"${selectedPal ? ' · Palette: ' + selectedPal.name : ''} (${chosenDpi} DPI)`);
    }

    const roles10 = (window.CraftPalette10 && window.CraftPalette10.ROLES) || [];
    function render() {
      const q = curQ.toLowerCase();
      if (mode === 'templates') {
        curFiltered = ALL_TPLS.filter((p) => {
          if (curCat !== 'All' && p.cat !== curCat) return false;
          if (!q) return true;
          return (p.searchBlob || (p.name + ' ' + p.desc + ' ' + p.cat + ' ' + p.kind).toLowerCase()).includes(q);
        });
      } else {
        curFiltered = ALL_PALS.filter((p) => {
          if (curFam !== 'All' && (p.family || 'Curated Master') !== curFam) return false;
          if (!q) return true;
          return `${p.name} ${p.family || ''} ${p.primaryFont || ''} ${p.secondaryFont || ''}`.toLowerCase().includes(q);
        });
      }
      const maxPg = Math.max(1, Math.ceil(curFiltered.length / PER));
      if (curPage > maxPg) curPage = maxPg;
      const slice = curFiltered.slice((curPage - 1) * PER, curPage * PER);
      stEl.textContent = mode === 'templates'
        ? `Showing ${slice.length} of ${curFiltered.length.toLocaleString()} distinct structural templates (swap any of ${ALL_PALS.length.toLocaleString()} Palettes on top)`
        : `Showing ${slice.length} of ${curFiltered.length.toLocaleString()} 10-color Palettes (click a Palette to apply to templates or live page)`;
      pgEl.textContent = `Page ${curPage.toLocaleString()} / ${maxPg.toLocaleString()}`;
      prevBtn.disabled = curPage <= 1;
      nextBtn.disabled = curPage >= maxPg;

      grid.innerHTML = '';
      if (!slice.length) {
        grid.innerHTML = '<div style="grid-column:1/-1;padding:24px;text-align:center;color:#64748b">No matching items.</div>';
        return;
      }

      if (mode === 'palettes') {
        for (const pal of slice) {
          const cols = pal.colors || {};
          const isSel = selectedPal && selectedPal.id === pal.id;
          const card = document.createElement('div');
          card.style.cssText = `border:${isSel ? '2px solid #2563eb' : '1px solid #cbd5e1'};border-radius:8px;overflow:hidden;background:#fff;cursor:pointer;display:flex;flex-direction:column;min-height:144px`;
          const swatches = (roles10.length ? roles10.map((r) => cols[r.key]) : Object.values(cols)).slice(0, 10);
          card.innerHTML = `
            <div style="display:flex;height:44px;width:100%">${swatches.map((hex) => `<i style="flex:1;background:${hex || '#94a3b8'};display:block" title="${hex || ''}"></i>`).join('')}</div>
            <div style="padding:8px 10px;display:flex;flex-direction:column;gap:4px;flex:1">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:4px">
                <b style="font-size:12px;color:#0f172a">${pal.name}</b>
                <span style="font-size:10px;padding:1px 6px;border-radius:999px;background:#f1f5f9;color:#475569">${pal.family || 'Curated'}</span>
              </div>
              <span style="font-size:11px;color:#64748b;flex:1">Fonts: ${pal.primaryFont || 'Playfair Display'} / ${pal.secondaryFont || 'Georgia'}</span>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:2px">
                <button type="button" class="sp-pal-live" style="font-size:10.5px;padding:2px 7px;border:1px solid #7c3aed;border-radius:5px;background:#f5f3ff;color:#6d28d9;font-weight:700;cursor:pointer">Apply to Page</button>
                <span style="font-size:11px;font-weight:700;color:#2563eb">${isSel ? '✓ Selected' : 'Use for Templates →'}</span>
              </div>
            </div>
          `;
          card.querySelector('.sp-pal-live').addEventListener('click', (e) => {
            e.stopPropagation();
            selectedPal = pal;
            window._pcExplorerPaletteOverride = pal;
            if (window.CraftPalette10 && typeof window.CraftPalette10.setActive === 'function') window.CraftPalette10.setActive(pal);
            if (window.PressCraftABDGPlugins && typeof window.PressCraftABDGPlugins.applyPaletteToPage === 'function') {
              window.PressCraftABDGPlugins.applyPaletteToPage(pal);
            }
            updatePalPill();
            if (typeof window.toast === 'function') window.toast(`Applied Palette "${pal.name}" live to page!`);
            render();
          });
          card.addEventListener('click', () => {
            selectedPal = pal;
            window._pcExplorerPaletteOverride = pal;
            updatePalPill();
            mode = 'templates';
            curPage = 1;
            ov.querySelectorAll('.sp-tabs button').forEach((b) => {
              const on = b.dataset.mode === mode;
              b.style.background = on ? '#1e3a8a' : 'transparent';
              b.style.color = on ? '#fff' : '#334155';
            });
            renderFilterBar();
            render();
          });
          grid.appendChild(card);
        }
        grid.scrollTop = 0;
        return;
      }

      for (const pk of slice) {
        const effPal = selectedPal || pk.palette;
        const effAccent = (effPal && effPal.colors && effPal.colors.primary) || pk.accent;
        const effBg = (effPal && effPal.colors && effPal.colors.paper) || pk.bg;
        const palBar = (effPal && effPal.colors && roles10.length)
          ? `<div style="display:flex;height:6px;width:100%">${roles10.map((r) => `<i style="flex:1;background:${effPal.colors[r.key] || '#94a3b8'};display:block"></i>`).join('')}</div>`
          : `<div style="height:4px;background:${effAccent}"></div>`;
        const card = document.createElement('div');
        card.style.cssText = 'border:1px solid #cbd5e1;border-radius:8px;overflow:hidden;background:#fff;cursor:pointer;display:flex;flex-direction:column;min-height:144px;transition:box-shadow .12s,border-color .12s';
        card.innerHTML = `
          <div style="height:48px;background:${effBg};padding:6px 9px;display:flex;align-items:center;justify-content:space-between;gap:4px">
            <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:999px;background:${effAccent};color:#fff;white-space:nowrap">${pk.cat}</span>
            <span style="font-size:10px;color:${effBg === '#0f172a' || effBg === '#14171f' || effBg === '#090d16' ? '#fde68a' : '#475569'};font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${pk.layoutLabel ? '📐 ' + pk.layoutLabel : '★ Flagship Pack'}</span>
          </div>
          ${palBar}
          <div style="padding:8px 10px;display:flex;flex-direction:column;gap:4px;flex:1">
            <b style="font-size:12px;color:#0f172a">${pk.name}</b>
            <span style="font-size:11px;color:#64748b;flex:1">${pk.desc}</span>
            <div style="display:flex;justify-content:flex-end;margin-top:2px"><span style="font-size:11px;font-weight:700;color:#2563eb">Open Design →</span></div>
          </div>
        `;
        card.addEventListener('click', () => launchPack(pk));
        grid.appendChild(card);
      }
      grid.scrollTop = 0;
    }

    const runGo = () => { curQ = (qInp.value || '').trim(); curPage = 1; render(); };
    const dpiSel = ov.querySelector('.sp-dpi');
    if (dpiSel) dpiSel.addEventListener('change', () => { chosenDpi = Number(dpiSel.value) || 300; });
    ov.querySelector('.sp-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-mode]'); if (!b) return;
      mode = b.dataset.mode; curPage = 1;
      ov.querySelectorAll('.sp-tabs button').forEach((x) => {
        const on = x === b;
        x.style.background = on ? (mode === 'palettes' ? '#7c3aed' : '#1e3a8a') : 'transparent';
        x.style.color = on ? '#fff' : '#334155';
      });
      renderFilterBar();
      render();
    });
    qInp.addEventListener('input', runGo);
    qInp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runGo(); } });
    ov.querySelector('.sp-go').addEventListener('click', runGo);
    ov.querySelector('.sp-suite').addEventListener('click', () => { ov.remove(); openSuiteBuilder(selectedPal); });
    ov.querySelector('.sp-rand').addEventListener('click', () => {
      if (!curFiltered.length) return;
      const pick = curFiltered[Math.floor(Math.random() * curFiltered.length)];
      if (mode === 'palettes') {
        selectedPal = pick;
        window._pcExplorerPaletteOverride = pick;
        updatePalPill();
        render();
      } else {
        launchPack(pick);
      }
    });
    prevBtn.addEventListener('click', () => { if (curPage > 1) { curPage--; render(); } });
    nextBtn.addEventListener('click', () => {
      const maxPg = Math.max(1, Math.ceil(curFiltered.length / PER));
      if (curPage < maxPg) { curPage++; render(); }
    });
    catsEl.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (mode === 'templates' && b.dataset.c) curCat = b.dataset.c;
      if (mode === 'palettes' && b.dataset.f) curFam = b.dataset.f;
      curPage = 1;
      renderFilterBar();
      render();
    });
    ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('.sp-close')) ov.remove(); });
    updatePalPill();
    renderFilterBar();
    render();
  }

  // ── 1-Click Coordinated Multi-Page Consistency Suite Builder (Business / School / Legal) ──
  function openSuiteBuilder(activePal) {
    const old = document.getElementById('pc-suite-builder-ov');
    if (old) old.remove();
    const pals = (window.CraftPalette10 && Array.isArray(window.CraftPalette10.PRESETS)) ? window.CraftPalette10.PRESETS : [];
    const curPal = activePal || pals[0] || { id: 'default', name: 'Classic Navy & Gold', primaryFont: 'Playfair Display', secondaryFont: 'Georgia', colors: { paper: '#fffdf7', surface: '#f1f5f9', heading: '#1e3a8a', body: '#1e293b', muted: '#64748b', primary: '#1e3a8a', secondary: '#d97706', highlight: '#f59e0b', border: '#1e3a8a', badgeInk: '#ffffff' } };
    const ov = document.createElement('div');
    ov.id = 'pc-suite-builder-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99993;background:rgba(15,23,42,.56);display:flex;align-items:center;justify-content:center;padding:16px;font:12.5px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a';
    ov.innerHTML = `
      <div style="width:min(540px,95vw);background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 24px 60px rgba(15,23,42,.35);overflow:hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0">
          <b style="font-size:14px;color:#0f766e">🏢 Coordinated Multi-Page Consistency Suite Builder</b>
          <button type="button" class="sb-x" style="border:1px solid #cbd5e1;border-radius:6px;background:#fff;padding:3px 9px;cursor:pointer">✕</button>
        </div>
        <div style="padding:14px;display:flex;flex-direction:column;gap:10px">
          <label style="display:flex;flex-direction:column;gap:3px">
            <b style="font-size:11.5px;color:#334155">1. Choose Consistency Suite Type</b>
            <select class="sb-type" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
              <option value="business">🏢 Business Identity Pack (4 Pages: Letterhead · Invoice · 10-Up Cards · 3-Hole SOP)</option>
              <option value="school">🎓 School Project Pack (4 Pages, 3-Hole Safe: Cover · Lab Report · Research Outline · Rubric)</option>
              <option value="legal">⚖️ Legal Filing Pack (3 Pages: 28-Line Pleading · Contract Clauses · 2-Hole Safe Brief)</option>
            </select>
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px"><span>Organization / School / Firm</span><input type="text" class="sb-org" value="Northstar Craft Studio" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit"></label>
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px"><span>Tagline / Course / Case #</span><input type="text" class="sb-sub" value="Archival Print & Editorial Systems" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit"></label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 0.75fr;gap:8px">
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px"><span>Contact / Student / Attorney</span><input type="text" class="sb-person" value="Alexandra Vance-Sterling" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit"></label>
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px"><span>10-Color Palette</span><select class="sb-pal" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">${pals.map((p) => `<option value="${p.id}" ${p.id === curPal.id ? 'selected' : ''}>${p.name}</option>`).join('')}</select></label>
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px"><span>Resolution (DPI)</span><select class="sb-dpi" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">${[150, 300, 600, 1200, 2400].map((v) => `<option value="${v}" ${v === 300 ? 'selected' : ''}>${v} DPI</option>`).join('')}</select></label>
          </div>
          <button type="button" class="sb-go" style="margin-top:4px;padding:9px 14px;border:0;border-radius:8px;background:#0f766e;color:#fff;font-weight:700;font-size:13px;cursor:pointer">✨ Generate Coordinated Multi-Page Suite</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('.sb-x')) ov.remove(); });
    ov.querySelector('.sb-go').addEventListener('click', async () => {
      const sType = ov.querySelector('.sb-type').value;
      const org = (ov.querySelector('.sb-org').value || 'Craft Studio').trim();
      const sub = (ov.querySelector('.sb-sub').value || 'Archival 300 DPI Edition').trim();
      const person = (ov.querySelector('.sb-person').value || 'Alexandra Vance-Sterling').trim();
      const palId = ov.querySelector('.sb-pal').value;
      const suiteDpi = Number(ov.querySelector('.sb-dpi').value) || 300;
      const pal = pals.find((p) => p.id === palId) || curPal;
      ov.remove();

      const PC = window.PC;
      const E8K = window.PressCraftTemplateEngine8K;
      if (!PC || !E8K) return;
      const specs = sType === 'business'
        ? [{ kind: 'letterhead', layout: 'top-bar-seal', name: 'Page 1 · Letterhead' }, { kind: 'forms', layout: 'invoice-ledger', name: 'Page 2 · Invoice' }, { kind: 'bizcard', layout: '10up-classic', name: 'Page 3 · 10-Up Cards' }, { kind: 'bizpack', layout: 'sop-3hole-safe', name: 'Page 4 · 3-Hole SOP' }]
        : sType === 'school'
        ? [{ kind: 'school', layout: 'science-fair-report', name: 'Page 1 · Project Cover' }, { kind: 'school', layout: 'lab-report-3hole', name: 'Page 2 · Lab Report' }, { kind: 'school', layout: 'mla-research-essay', name: 'Page 3 · Research Outline' }, { kind: 'school', layout: 'study-rubric-3hole', name: 'Page 4 · Grading Rubric' }]
        : [{ kind: 'legal', layout: 'pleading-28line', name: 'Page 1 · 28-Line Pleading' }, { kind: 'legal', layout: 'contract-clauses', name: 'Page 2 · Contract' }, { kind: 'legal', layout: 'legal-brief-2hole', name: 'Page 3 · 2-Hole Safe Brief' }];

      const d = PC.newDoc({ kind: 'newsletter', paper: 'Letter', dpi: suiteDpi, orient: 'portrait', pages: specs.length });
      const startEl = document.getElementById('start');
      if (startEl) startEl.hidden = true;
      PC.doc = d; PC.cur = 0;
      if (typeof PC.setDocDpi === 'function') PC.setDocDpi(suiteDpi);
      const dom = { tag: org.split(/\s+/)[0] || 'Studio', org, sub, item: person + ' · ' + sub, code: 'SUITE26' };

      for (let i = 0; i < specs.length; i++) {
        d.panels[i].name = specs[i].name;
        const tpl = {
          id: `suite_${sType}_${i + 1}`, num: i + 1, cat: sType, kind: specs[i].kind, docKind: 'newsletter',
          name: `${org} — ${specs[i].name.replace(/^Page \d+ · /, '')}`,
          palette: pal, domain: dom, layout: specs[i].layout,
          borderId: 'double-rule', bgId: 'parchment-cream', artId: 'guilloche-rosette', sealId: 'heraldic-crest', brushId: 'copperplate',
        };
        const singleOn = async (_idx, fn) => {
          if (_idx > 0) return;
          PC.cur = i;
          await PC.loadPanel(i);
          PC.canvas.clear();
          PC.canvas.backgroundColor = '#ffffff';
          await fn(d.panels[i]);
          PC.canvas.requestRenderAll();
          PC.saveLive();
        };
        const ctx = { on: singleOn, PC, px: PC.px, ptPx: PC.ptPx, fam: PC.fam, canvas: PC.canvas, paletteOverride: pal };
        await E8K.buildGenerated(tpl, ctx, { addRect, addBox, addLine, addKitSvg, addBrushSwash });
      }
      await PC.loadPanel(0);
      if (typeof PC.resetHistory === 'function') PC.resetHistory();
      if (typeof PC.renderPages === 'function') PC.renderPages();
      if (window.PressCraftEditorialMetrics) window.PressCraftEditorialMetrics.updateStatusChip();
      if (typeof window.toast === 'function') window.toast(`Generated ${specs.length}-page coordinated ${sType.toUpperCase()} Suite for "${org}" (${pal.name})!`);
    });
  }

  hookBuilder();
  window.PressCraftABDGStarterPacks = { PACKS, openGallery, openSuiteBuilder, registerIntoCatalog, hookBuilder };
})();
