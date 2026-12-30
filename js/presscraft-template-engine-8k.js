/* ✨ PressCraft 8,000+ Parametric Template Engine (presscraft-template-engine-8k.js)
 * Generates 1,000 unique, deterministic, explorable 300-DPI editable templates for EACH
 * of the 8 major PressCraft print categories (= 8,000 templates + handcrafted flagship packs):
 *   1. Awards & Certs   (1,000)
 *   2. Business Forms   (1,000)
 *   3. Letterhead       (1,000)
 *   4. Calendars        (1,000)
 *   5. Posters & Signs  (1,000)
 *   6. Promotional      (1,000)
 *   7. Publications     (1,000)
 *   8. Pamphlets        (1,000)
 *
 * Every template combines a distinct 10-color semantic palette, Primary/Secondary font pairing,
 * procedural CraftArtFoundry artwork, parametric border, sheet background, BrushStudio swash,
 * structural layout archetype, and domain-tailored copy & tables. 100% offline, zero bloat.
 */
(function () {
  'use strict';
  if (window.PressCraftTemplateEngine8K) return;

  const CATS = [
    { cat: 'Awards & Certs',   kind: 'certificate', docKind: 'certificate', perCat: 1000, layouts: ['classic-center', 'modern-sidebar', 'gift-voucher', 'banknote-watermark'] },
    { cat: 'Business Forms',   kind: 'forms',       docKind: 'forms',       perCat: 1000, layouts: ['invoice-ledger', 'sales-receipt', 'proposal-tiers', 'work-order'] },
    { cat: 'Letterhead',       kind: 'letterhead',  docKind: 'letterhead',  perCat: 1000, layouts: ['top-bar-seal', 'centered-crest', 'left-stripe-modern', 'executive-split'] },
    { cat: 'Calendars',        kind: 'calendar',    docKind: 'calendar',    perCat: 1000, layouts: ['full-wall', 'goals-sidebar', 'astrolabe-collector', 'quarterly-exec'] },
    { cat: 'Posters & Signs',  kind: 'sign',        docKind: 'sign',        perCat: 1000, layouts: ['gala-framed', 'bauhaus-grid', 'split-duo', 'lineup-marquee'] },
    { cat: 'Promotional',      kind: 'flyer',       docKind: 'flyer',       perCat: 1000, layouts: ['vip-banner', '3up-tickets', '4up-coupons', 'split-features'] },
    { cat: 'Publications',     kind: 'newsletter',  docKind: 'newsletter',  perCat: 1000, layouts: ['skyline-gazette', 'classic-broadsheet', 'editorial-journal', 'studio-digest'] },
    { cat: 'Pamphlets',        kind: 'pamphlet',    docKind: 'pamphlet',    perCat: 1000, layouts: ['illuminated-program', 'artisan-showcase', 'corporate-trifold', 'concert-guide'] },
    { cat: 'Lookbooks',        kind: 'lookbook',    docKind: 'flyer',       perCat: 1000, layouts: ['new-editorial', 'swiss-asymmetric', 'minimal-gallery', 'season-catalog'] },
    { cat: 'Brand Guidelines', kind: 'brandbook',   docKind: 'flyer',       perCat: 1000, layouts: ['identity-manual', 'modular-spec', 'swatch-system', 'type-architecture'] },
    { cat: 'Annual Reports',   kind: 'annual',      docKind: 'flyer',       perCat: 1000, layouts: ['swiss-corporate', 'impact-metrics', 'financial-brief', 'board-review'] },
    { cat: 'Portfolios',       kind: 'portfolio',   docKind: 'flyer',       perCat: 1000, layouts: ['case-study', 'architecture-book', 'studio-monograph', 'editorial-showcase'] },
    { cat: 'Business Cards',   kind: 'bizcard',     docKind: 'flyer',       perCat: 1000, layouts: ['10up-classic', '10up-dark-luxe', '10up-split-bar', '10up-monogram'] },
    { cat: 'Greeting Cards',   kind: 'greeting',    docKind: 'certificate', perCat: 1000, layouts: ['half-fold-classic', 'botanical-fold', 'art-deco-celebration', 'minimal-note'] },
    { cat: 'Invitations',      kind: 'invitation',  docKind: 'flyer',       perCat: 1000, layouts: ['formal-gala', 'botanical-wedding', 'atelier-rsvp', 'milestone-soiree'] },
    { cat: 'Resumes & CVs',    kind: 'resume',      docKind: 'letterhead',  perCat: 1000, layouts: ['sidebar-executive', 'swiss-modern', 'creative-studio', 'academic-cv'] },
    { cat: 'Menus',            kind: 'menu',        docKind: 'flyer',       perCat: 1000, layouts: ['bistro-tasting', 'cafe-roastery', 'banquet-card', 'cocktail-list'] },
    { cat: 'Labels & Tags',    kind: 'labels',      docKind: 'flyer',       perCat: 1000, layouts: ['12up-artisan', '12up-mailing', '12up-pantry', '12up-event-badge'] },
    { cat: 'Banners',          kind: 'banner',      docKind: 'certificate', perCat: 1000, layouts: ['grand-opening', 'festival-ribbon', 'exhibition-wide', 'celebration-strip'] },
    { cat: 'Newspapers',       kind: 'newspaper',   docKind: 'newsletter',  perCat: 1000, layouts: ['classic-broadsheet', 'metro-tribune', 'sunday-chronicle', 'editorial-tabloid'] },
    { cat: 'ID Cards & Passes',kind: 'idcard',      docKind: 'flyer',       perCat: 1000, layouts: ['4up-staff-badge', '4up-vip-lanyard', '4up-student-id', '4up-press-pass'] },
    { cat: 'Real Estate',      kind: 'realestate',  docKind: 'flyer',       perCat: 1000, layouts: ['luxury-listing', 'open-house-grid', 'modern-estate', 'broker-feature'] },
    { cat: 'Price Lists',      kind: 'pricelist',   docKind: 'flyer',       perCat: 1000, layouts: ['studio-rates', 'spa-wellness-menu', 'service-tiers', 'atelier-pricing'] },
    { cat: 'Book Covers',      kind: 'bookcover',   docKind: 'certificate', perCat: 1000, layouts: ['full-wrap-jacket', 'classic-hardcover', 'monograph-spine', 'literary-edition'] },
    { cat: 'Magazine Covers',  kind: 'magcover',    docKind: 'sign',        perCat: 1000, layouts: ['editorial-glossy', 'architecture-issue', 'culture-quarterly', 'design-annual'] },
    { cat: 'Roll-Up Banners',  kind: 'rollup',      docKind: 'sign',        perCat: 1000, layouts: ['tradeshow-standee', 'corporate-vertical', 'retail-promo-pullup', 'summit-keynote'] },
    { cat: 'Legal & Law',      kind: 'legal',       docKind: 'letterhead',  perCat: 1000, layouts: ['pleading-28line', 'contract-clauses', 'legal-brief-2hole', 'affidavit-notary'] },
    { cat: 'Business Packs',   kind: 'bizpack',     docKind: 'newsletter',  perCat: 1000, layouts: ['brand-consistency-kit', 'sop-3hole-safe', 'meeting-minutes', 'capability-statement'] },
    { cat: 'School Projects',  kind: 'school',      docKind: 'letterhead',  perCat: 1000, layouts: ['science-fair-report', 'lab-report-3hole', 'mla-research-essay', 'study-rubric-3hole'] },
  ];

  const DOMAINS = [
    { tag: 'Conservatory',   org: 'Willow Creek Conservatory',   sub: 'Fine Arts, Chamber Music & Exhibitions',      item: 'Autumn Exhibition & Gallery Pass',      code: 'ARTS26' },
    { tag: 'Atelier',        org: 'Northstar Print Atelier',     sub: 'Letterpress, Typography & Book Arts',         item: 'Archival 600 DPI Collector Edition',    code: 'PRINT25' },
    { tag: 'Botanical',      org: 'Meadowlark Botanical House',  sub: 'Heirloom Gardens, Teas & Workshops',          item: 'Seasonal Botanical Workshop Suite',     code: 'FLORA20' },
    { tag: 'Architecture',   org: 'Meridian Design & CAD',       sub: 'Architectural Drafting & Civic Planning',     item: 'Precision Parametric Blueprint Pack',   code: 'ARCH15' },
    { tag: 'Culinary',       org: 'Copper Kettle Bistro',        sub: 'Artisan Roastery, Bakery & Tasting Room',     item: 'Five-Course Chef’s Harvest Table',      code: 'TASTE20' },
    { tag: 'Symphony',       org: 'Cathedral Chamber Players',   sub: 'Classical Strings, Choral & Evensong',        item: 'Season Opening Gala Performance',       code: 'MUSIC26' },
    { tag: 'Engineering',    org: 'Apex Systems Foundry',        sub: 'Precision Manufacturing & Robotics',          item: 'Annual Technical Citation & Review',    code: 'TECH10' },
    { tag: 'Wellness',       org: 'Willow Sage Wellness Spa',    sub: 'Holistic Rituals, Aromatherapy & Retreat',    item: 'Signature Botanical Renewal Package',   code: 'CALM25' },
    { tag: 'Publishing',     org: 'Riverfront Press Guild',      sub: 'Independent Books, Journals & Broadsheets',   item: 'Winter Literary & Print Annual',        code: 'BOOK15' },
    { tag: 'Heritage',       org: 'Celtic Craft Fellowship',     sub: 'Traditional Weaving, Binding & Engraving',    item: 'Master Heritage Guild Recognition',     code: 'GUILD26' },
    { tag: 'Summit',         org: 'Pacific Creative Summit',     sub: 'Design Leadership, Type & Craft Forum',       item: 'All-Access Keynote & Studio Pass',      code: 'SUMMIT26' },
    { tag: 'Gallery',        org: 'Metropolis Modern Gallery',   sub: 'Constructivist, Deco & Print Collections',    item: 'Private Collector Preview Evening',     code: 'MODERN20' },
    { tag: 'Academy',        org: 'Sterling Honors Academy',     sub: 'Scholarship, Mentorship & Distinction',       item: 'Dean’s Honor Roll & Mastery Diploma',   code: 'HONOR26' },
    { tag: 'Roastery',       org: 'Ember & Bean Roasters',       sub: 'Single-Origin Coffee & Stone-Hearth Bake',    item: 'Tasting Flight & Roaster’s Reserve',    code: 'BREW15' },
    { tag: 'Civic',          org: 'Elm Street Arts District',    sub: 'Neighborhood Markets, Festivals & Parks',     item: 'Weekend Makers Market & Open Studio',   code: 'LOCAL26' },
    { tag: 'Maritime',       org: 'Harbor Astrolabe Society',    sub: 'Navigation, Cartography & Coastal History',   item: 'Celestial Chart & Collector Print',     code: 'STAR26' },
  ];

  const BORDERS = ['double-rule', 'art-deco', 'chamfer-box', 'notched', 'scallop', 'stencil-cut', 'medallion', 'guilloche', 'vintage-corner', 'ticket-stub', 'editorial-bar', 'ribbon-frame'];
  const BACKGROUNDS = ['parchment-cream', 'linen-paper', 'dot-grid', 'graph-sheet', 'ledger-zebra', 'isometric-grid', 'ruled-ledger', 'radial-aura', 'diag-stripe', 'corner-burst', 'blueprint', 'header-grad'];
  const FINE_ARTS = ['guilloche-rosette', 'foil-seal-3d', 'nouveau-vine', 'heraldic-crest', 'woodblock-horizon', 'deco-archway', 'illuminated-frame', 'celestial-astro', 'seigaiha-panel', 'botanical-medal', 'bauhaus-poster', 'stained-glass', 'ukiyoe-fuji', 'botanical-etching', 'celtic-knot', 'deco-skyline'];
  const SEALS = ['foil-seal-3d', 'guilloche-rosette', 'heraldic-crest', 'celestial-astro', 'celtic-knot', 'botanical-medal'];
  const BRUSHES = ['sumie', 'copperplate', 'chisel', 'sable', 'callig'];

  const KIND_NOUNS = {
    certificate: ['Certificate of Excellence', 'Mastery Diploma', 'Honor Citation', 'Distinction Award', 'Gift Voucher', 'Fellowship Charter'],
    forms:       ['Studio Invoice', 'Work Order', 'Sales Receipt', 'Product Datasheet', 'Service Proposal', 'Annual KPI Brief'],
    letterhead:  ['Executive Letterhead', 'Atelier Stationery', 'Official Correspondence', 'Creative Resume / CV', 'Studio Masthead', 'Heraldic Bond'],
    calendar:    ['Collector Wall Calendar', 'Monthly Planner', 'Quarterly Milestone Cal', 'Studio Schedule Grid', 'Astrolabe Almanac', 'Seasonal Calendar'],
    sign:        ['Exhibition Poster', 'Gala Showcase Sign', 'Collector Magazine Cover', 'Hardcover Book Jacket', 'Workflow Infographic', 'Market Promo Sign'],
    flyer:       ['VIP Promo Flyer', 'Tasting Menu', '3-Up Event Tickets', '4-Up Coupon Sheet', 'Boutique Rack Card', 'Brand Media Kit'],
    newsletter:  ['Arts & Culture Gazette', 'Studio Chronicle', 'Quarterly Print Digest', 'Community Broadsheet', 'Design Dispatch', 'Press Journal'],
    pamphlet:    ['Gala Concert Program', 'Artisan Showcase Guide', 'Corporate Tri-Fold', 'Exhibition Pamphlet', 'Workshop Directory', 'Gallery Companion'],
    lookbook:    ['Seasonal Lookbook', 'Editorial Style Catalog', 'Atelier Collection Book', 'Curated Product Folio', 'Minimalist Issue', 'Studio Edition Catalog'],
    brandbook:   ['Brand Identity Manual', 'Visual System Guidelines', 'Typography & Color Spec', 'Studio Brandbook', 'Logo & Grid Standards', 'Corporate Identity Guide'],
    annual:      ['Annual Impact Report', 'Executive Financial Brief', 'Corporate Year in Review', 'Board Metrics Report', 'Sustainability & Craft Annual', 'Quarterly Growth Review'],
    portfolio:   ['Creative Studio Portfolio', 'Case Study Monograph', 'Architecture Print Folio', 'Editorial Work Showcase', 'Design Process Book', 'Exhibition Portfolio'],
    bizcard:     ['10-Up Studio Business Cards', 'Executive Monogram Cards', 'Atelier Contact Sheet', 'Boutique Brand Cards', 'Architect Identity Cards', 'Press Guild Cards'],
    greeting:    ['Folded Greeting Card', 'Botanical Thank-You Card', 'Milestone Celebration Card', 'Seasonal Wishes Card', 'Artisan Note Card', 'Anniversary Keepsake Card'],
    invitation:  ['Formal Gala Invitation', 'Garden Ceremony Invite', 'VIP Preview Invitation', 'Private Dinner Invite', 'Anniversary Soiree Card', 'Open Studio Invitation'],
    resume:      ['Executive Studio Resume', 'Creative Director CV', 'Modern Two-Column Resume', 'Architect & Design CV', 'Editorial Specialist Resume', 'Leadership Profile CV'],
    menu:        ['Seasonal Tasting Menu', 'Artisan Cafe & Roastery Menu', 'Chef’s Harvest Table Menu', 'Evening Wine & Small Plates', 'Weekend Brunch Menu', 'Banquet Celebration Menu'],
    labels:      ['12-Up Artisan Product Labels', 'Studio Mailing Address Labels', 'Heirloom Pantry & Jar Labels', 'Event Name Badges (12-Up)', 'Archival Box & Spine Labels', 'Gift & Favor Tags (12-Up)'],
    banner:      ['Grand Opening Wide Banner', 'Seasonal Festival Banner', 'Exhibition Welcome Banner', 'Celebration Ribbon Banner', 'Market & Open House Banner', 'Milestone Announcement Banner'],
    newspaper:   ['Daily Broadsheet Chronicle', 'Metro Morning Tribune', 'Sunday Arts & Print Times', 'Evening Press Dispatch', 'Community Heritage Gazette', 'Independent Studio Herald'],
    idcard:      ['4-Up Staff ID & Lanyard Passes', 'VIP All-Access Event Badges', 'Studio Membership ID Cards', 'Press & Media Credentials', 'Conference Speaker Passes', 'Campus & Faculty ID Sheet'],
    realestate:  ['Luxury Estate Listing Sheet', 'Weekend Open House Flyer', 'Architectural Home Showcase', 'Premier Property Feature', 'Modern Residence Brochure', 'Exclusive Broker Listing'],
    pricelist:   ['Studio Service Rate Sheet', 'Wellness & Spa Price List', 'Print & Finishing Rate Card', 'Artisan Workshop Price Guide', 'Boutique Package Pricing', 'Client Consultation Rates'],
    bookcover:   ['Full-Wrap Hardcover Book Jacket', 'Collector Monograph Cover', 'Literary Edition Wrap Cover', 'Art & Architecture Book Jacket', 'Chronicle Volume Cover', 'Studio Press Paperback Wrap'],
    magcover:    ['Newsstand Editorial Magazine', 'Quarterly Design & Arts Issue', 'Collector Style Magazine Cover', 'Architecture & Print Monthly', 'Annual Showcase Magazine', 'Culture & Craft Review Cover'],
    rollup:      ['Trade-Show Roll-Up Standee', 'Vertical Conference Banner', 'Grand Opening Pull-Up Display', 'Exhibition Hall Standee', 'Retail Showcase Roll-Up', 'Studio Keynote Vertical Banner'],
    legal:       ['28-Line Court Pleading Paper', 'Legal Contract & NDA Agreement', 'Appellate Brief (2-Hole Top Safe)', 'Sworn Affidavit & Notary Form'],
    bizpack:     ['Business Brand Consistency Suite', 'SOP & Operations Manual (3-Hole)', 'Meeting Minutes & Action Register', 'Company Capability Statement'],
    school:      ['Science Fair Project Report', 'Lab Experiment Log (3-Hole Safe)', 'MLA / APA Research Essay Outline', 'Study Guide & Grading Rubric'],
  };

  // Deterministic LCG hash so every template #1..#1000 is 100% reproducible & evenly distributed
  function hashIdx(catIdx, num, salt) {
    let x = ((catIdx + 1) * 73856093) ^ ((num + 1) * 19349663) ^ ((salt + 1) * 83492791);
    x = ((x >>> 16) ^ x) * 0x45d9f3b;
    x = ((x >>> 16) ^ x) * 0x45d9f3b;
    return Math.abs((x >>> 16) ^ x);
  }

  function getPalettes() {
    if (window.CraftPalette10 && Array.isArray(window.CraftPalette10.PRESETS) && window.CraftPalette10.PRESETS.length) {
      return window.CraftPalette10.PRESETS;
    }
    return [{ id: 'default', name: 'Classic Navy & Gold', primaryFont: 'Playfair Display', secondaryFont: 'Georgia', colors: { paper: '#fffdf7', surface: '#f1f5f9', heading: '#1e3a8a', body: '#1e293b', muted: '#64748b', primary: '#1e3a8a', secondary: '#d97706', highlight: '#f59e0b', border: '#1e3a8a', badgeInk: '#ffffff' } }];
  }

  function getTemplateByCatAndNum(catDef, catIdx, num) {
    const pals = getPalettes();
    const pal = pals[hashIdx(catIdx, num, 1) % pals.length];
    const dom = DOMAINS[hashIdx(catIdx, num, 2) % DOMAINS.length];
    const layout = catDef.layouts[hashIdx(catIdx, num, 3) % catDef.layouts.length];
    const borderId = BORDERS[hashIdx(catIdx, num, 4) % BORDERS.length];
    const bgId = BACKGROUNDS[hashIdx(catIdx, num, 5) % BACKGROUNDS.length];
    const artId = FINE_ARTS[hashIdx(catIdx, num, 6) % FINE_ARTS.length];
    const sealId = SEALS[hashIdx(catIdx, num, 7) % SEALS.length];
    const brushId = BRUSHES[hashIdx(catIdx, num, 8) % BRUSHES.length];
    const nouns = KIND_NOUNS[catDef.kind] || ['Template'];
    const noun = nouns[hashIdx(catIdx, num, 9) % nouns.length];
    const numTag = '#' + String(num + 1).padStart(4, '0');
    const id = `abdg8k_${catDef.kind}_${num + 1}`;
    const name = `${dom.tag} ${noun} ${numTag}`;
    const artLabel = artId.replace(/-/g, ' ');
    const borderLabel = borderId.replace(/-/g, ' ');
    const layoutLabel = layout.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
    return {
      id,
      num: num + 1,
      cat: catDef.cat,
      kind: catDef.kind,
      docKind: catDef.docKind || catDef.kind,
      name,
      layoutLabel,
      desc: `Layout: ${layoutLabel} · ${artLabel} · ${borderLabel} · ${pal.primaryFont} / ${pal.secondaryFont}`,
      accent: pal.colors.primary,
      bg: pal.colors.paper,
      palette: pal,
      domain: dom,
      layout,
      borderId,
      bgId,
      artId,
      sealId,
      brushId,
      searchBlob: `${name} ${catDef.cat} ${catDef.kind} ${pal.name} ${artLabel} ${borderLabel} ${dom.tag} ${dom.org} ${pal.primaryFont} ${pal.secondaryFont} ${layout}`.toLowerCase(),
      isGenerated8k: true,
    };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const to2 = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
    return '#' + to2(r) + to2(g) + to2(b);
  }

  const PAL_FAMILIES = [
    { fam: 'Editorial Print',    hBase: 215, spread: 45,  dark: false, secOff: 35,  hiOff: 42 },
    { fam: 'Botanical & Earth',  hBase: 135, spread: 50,  dark: false, secOff: 28,  hiOff: 40 },
    { fam: 'Art Deco Luxe',      hBase: 230, spread: 60,  dark: true,  secOff: 185, hiOff: 175 },
    { fam: 'Swiss Minimal',      hBase: 0,   spread: 360, dark: false, secOff: 180, hiOff: 45 },
    { fam: 'Coastal & Maritime', hBase: 195, spread: 40,  dark: false, secOff: 165, hiOff: 38 },
    { fam: 'Atelier Warm',       hBase: 18,  spread: 35,  dark: false, secOff: 200, hiOff: 32 },
    { fam: 'Heritage Jewel',     hBase: 285, spread: 65,  dark: false, secOff: 145, hiOff: 52 },
    { fam: 'Modern Studio',      hBase: 255, spread: 90,  dark: false, secOff: 150, hiOff: 195 },
  ];
  const PAL_HEAD_FONTS = ['Playfair Display', 'Oswald', 'Cinzel', 'Libre Baskerville', 'Montserrat', 'Merriweather', 'Bebas Neue', 'Lora'];
  const PAL_BODY_FONTS = ['Georgia', 'Segoe UI', 'Libre Baskerville', 'Inter', 'Lora', 'Consolas', 'Merriweather', 'Source Sans 3'];

  let _palCache = null;
  function getAllPalettes(count) {
    if (_palCache) return _palCache;
    const base = getPalettes().map((p) => Object.assign({ family: 'Curated Master' }, p));
    const total = count || 1000;
    const out = base.slice();
    for (let i = 0; i < total; i++) {
      const f = PAL_FAMILIES[i % PAL_FAMILIES.length];
      const h1 = (f.hBase + ((hashIdx(i, 7, 11) % f.spread) - f.spread / 2) + 360) % 360;
      const h2 = (h1 + f.secOff + (hashIdx(i, 3, 13) % 24) - 12 + 360) % 360;
      const h3 = (h1 + f.hiOff + (hashIdx(i, 5, 17) % 20) - 10 + 360) % 360;
      const s1 = 44 + (hashIdx(i, 2, 19) % 36);
      const isDark = f.dark;
      const primary = hslToHex(h1, s1, isDark ? 24 : (26 + (hashIdx(i, 4, 23) % 16)));
      const secondary = hslToHex(h2, 52 + (hashIdx(i, 6, 29) % 30), 42);
      const highlight = hslToHex(h3, 72 + (hashIdx(i, 8, 31) % 22), 54);
      const paper = isDark ? hslToHex(h1, 24, 11) : hslToHex(h1, 22, 97 + (i % 3));
      const surface = isDark ? hslToHex(h1, 22, 17) : hslToHex(h1, 24, 93);
      const heading = isDark ? '#f8fafc' : hslToHex(h1, Math.min(70, s1 + 8), 20);
      const body = isDark ? '#e2e8f0' : '#1e293b';
      const muted = isDark ? '#94a3b8' : '#64748b';
      const border = isDark ? highlight : primary;
      const badgeInk = '#ffffff';
      const pFont = PAL_HEAD_FONTS[hashIdx(i, 1, 37) % PAL_HEAD_FONTS.length];
      const sFont = PAL_BODY_FONTS[hashIdx(i, 9, 41) % PAL_BODY_FONTS.length];
      out.push({
        id: `pal1k_${i + 1}`,
        name: `${f.fam} #${String(i + 1).padStart(4, '0')}`,
        family: f.fam,
        primaryFont: pFont,
        secondaryFont: sFont,
        colors: { paper, surface, heading, body, muted, primary, secondary, highlight, border, badgeInk },
      });
    }
    _palCache = out;
    return out;
  }

  let _distinctCache = null;
  function getDistinctTemplates() {
    if (_distinctCache) return _distinctCache;
    const out = [];
    CATS.forEach((catDef, catIdx) => {
      catDef.layouts.forEach((layout, lIdx) => {
        const pals = getPalettes();
        const pal = pals[(catIdx + lIdx) % pals.length];
        const dom = DOMAINS[(catIdx * 3 + lIdx) % DOMAINS.length];
        const borderId = BORDERS[(catIdx + lIdx * 2) % BORDERS.length];
        const bgId = BACKGROUNDS[(catIdx + lIdx) % BACKGROUNDS.length];
        const artId = FINE_ARTS[(catIdx * 2 + lIdx) % FINE_ARTS.length];
        const sealId = SEALS[(catIdx + lIdx) % SEALS.length];
        const brushId = BRUSHES[(catIdx + lIdx) % BRUSHES.length];
        const nouns = KIND_NOUNS[catDef.kind] || ['Template'];
        const noun = nouns[lIdx % nouns.length];
        const layoutLabel = layout.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
        const id = `abdg8k_${catDef.kind}_L${lIdx + 1}`;
        const name = `${noun} — ${layoutLabel}`;
        out.push({
          id,
          num: lIdx + 1,
          cat: catDef.cat,
          kind: catDef.kind,
          docKind: catDef.docKind || catDef.kind,
          name,
          layoutLabel,
          desc: `Structural Design: ${layoutLabel} · ${dom.tag} · ${pal.primaryFont} / ${pal.secondaryFont}`,
          accent: pal.colors.primary,
          bg: pal.colors.paper,
          palette: pal,
          domain: dom,
          layout,
          borderId,
          bgId,
          artId,
          sealId,
          brushId,
          searchBlob: `${name} ${catDef.cat} ${catDef.kind} ${layout} ${layoutLabel} ${dom.tag} ${dom.org} ${pal.primaryFont} ${pal.secondaryFont}`.toLowerCase(),
          isGenerated8k: true,
        });
      });
    });
    _distinctCache = out;
    return out;
  }

  let _cache = null;
  function getAllGenerated() {
    if (_cache) return _cache;
    const out = [];
    CATS.forEach((catDef, catIdx) => {
      for (let i = 0; i < catDef.perCat; i++) {
        out.push(getTemplateByCatAndNum(catDef, catIdx, i));
      }
    });
    _cache = out;
    return out;
  }

  function findById(id) {
    const ml = /^abdg8k_([a-z]+)_L(\d+)$/.exec(String(id || ''));
    if (ml) {
      const dist = getDistinctTemplates();
      return dist.find((x) => x.id === id) || null;
    }
    const m = /^abdg8k_([a-z]+)_(\d+)$/.exec(String(id || ''));
    if (!m) return null;
    const kind = m[1], num = Number(m[2]) - 1;
    const catIdx = CATS.findIndex((c) => c.kind === kind);
    if (catIdx < 0 || num < 0 || num >= CATS[catIdx].perCat) return null;
    return getTemplateByCatAndNum(CATS[catIdx], catIdx, num);
  }

  const EDITORIAL_SCENES = [
    { id: 'harbor-skyline',         name: 'Harbor Skyline' },
    { id: 'luxury-villa',           name: 'Luxury Villa' },
    { id: 'press-gallery',          name: 'Press Gallery' },
    { id: 'botanical-conservatory', name: 'Conservatory' },
    { id: 'coastal-lighthouse',     name: 'Lighthouse' },
    { id: 'culinary-bistro',        name: 'Culinary Bistro' },
    { id: 'swiss-exhibition',       name: 'Swiss Poster' },
    { id: 'autumn-alpine',          name: 'Autumn Alpine' },
    { id: 'portrait-medallion',     name: 'Portrait Circle' },
  ];

  // ── Rich 100%-Offline Illustrated Editorial Photo & Art Plate Generator (300 DPI SVG → fabric.Image) ──
  function buildEditorialPlateSvg(scene, wPx, hPx, pal) {
    const p = pal || {};
    const W0 = Math.max(240, Math.round(wPx || 600)), H0 = Math.max(160, Math.round(hPx || 360));
    const p1 = p.primary || '#1e3a5f', p2 = p.secondary || '#0f766e', hi = p.highlight || '#d97706';
    const ink = p.heading || '#0f172a', surf = p.surface || '#f8fafc', pap = p.paper || '#ffffff';
    let body = '';
    if (scene === 'harbor-skyline') {
      body = `
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ink}"/><stop offset="52%" stop-color="${p1}"/><stop offset="86%" stop-color="${hi}" stop-opacity=".85"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>
          <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p1}"/><stop offset="100%" stop-color="${ink}"/></linearGradient>
        </defs>
        <rect width="600" height="360" fill="url(#sky)"/>
        <circle cx="430" cy="148" r="42" fill="#fef3c7" opacity=".92"/>
        <circle cx="430" cy="148" r="64" fill="#fde68a" opacity=".24"/>
        <path d="M0 218 Q95 162 190 198 T390 185 T600 206 L600 250 L0 250 Z" fill="${p2}" opacity=".55"/>
        <g fill="${ink}">
          <rect x="28" y="168" width="38" height="82"/><rect x="72" y="132" width="44" height="118"/>
          <polygon points="94,104 108,132 80,132"/><rect x="122" y="152" width="36" height="98"/>
          <rect x="166" y="114" width="52" height="136"/><rect x="226" y="144" width="42" height="106"/>
          <rect x="276" y="164" width="34" height="86"/><rect x="498" y="150" width="42" height="100"/>
          <rect x="546" y="172" width="36" height="78"/>
        </g>
        <g fill="#fef3c7" opacity=".78">
          <rect x="82" y="144" width="6" height="8"/><rect x="96" y="144" width="6" height="8"/><rect x="82" y="162" width="6" height="8"/><rect x="96" y="162" width="6" height="8"/>
          <rect x="176" y="128" width="7" height="9"/><rect x="190" y="128" width="7" height="9"/><rect x="204" y="128" width="7" height="9"/>
          <rect x="176" y="146" width="7" height="9"/><rect x="190" y="146" width="7" height="9"/><rect x="204" y="146" width="7" height="9"/>
          <rect x="176" y="166" width="7" height="9"/><rect x="204" y="166" width="7" height="9"/>
          <rect x="236" y="158" width="6" height="8"/><rect x="250" y="158" width="6" height="8"/>
        </g>
        <path d="M295 232 Q395 162 505 232" fill="none" stroke="${ink}" stroke-width="4"/>
        <line x1="348" y1="186" x2="348" y2="250" stroke="${ink}" stroke-width="5"/>
        <line x1="452" y1="186" x2="452" y2="250" stroke="${ink}" stroke-width="5"/>
        <line x1="280" y1="232" x2="540" y2="232" stroke="${ink}" stroke-width="4"/>
        <rect x="0" y="250" width="600" height="110" fill="url(#sea)"/>
        <g stroke="#fef3c7" stroke-width="2" opacity=".45">
          <line x1="392" y1="264" x2="468" y2="264"/><line x1="404" y1="278" x2="458" y2="278"/>
          <line x1="412" y1="294" x2="448" y2="294"/><line x1="168" y1="272" x2="216" y2="272"/>
          <line x1="78" y1="284" x2="118" y2="284"/><line x1="418" y1="312" x2="442" y2="312"/>
        </g>
        <path d="M128 292 L158 292 L152 302 L134 302 Z" fill="${hi}"/><polygon points="142,290 142,262 156,288" fill="${pap}"/>
        <rect x="8" y="8" width="584" height="344" fill="none" stroke="${pap}" stroke-width="2.5" opacity=".75"/>`;
    } else if (scene === 'luxury-villa') {
      body = `
        <defs>
          <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p1}"/><stop offset="62%" stop-color="${p2}" stop-opacity=".72"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>
          <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="${p1}"/></linearGradient>
        </defs>
        <rect width="600" height="360" fill="url(#vsky)"/>
        <circle cx="492" cy="84" r="32" fill="#fef3c7" opacity=".88"/>
        <path d="M0 228 Q160 158 340 202 T600 186 L600 258 L0 258 Z" fill="${p2}" opacity=".55"/>
        <rect x="0" y="246" width="600" height="114" fill="${surf}"/>
        <rect x="92" y="138" width="388" height="112" fill="${pap}" stroke="${ink}" stroke-width="2"/>
        <rect x="74" y="126" width="424" height="16" fill="${ink}"/>
        <rect x="196" y="88" width="218" height="44" fill="${pap}" stroke="${ink}" stroke-width="2"/>
        <rect x="182" y="78" width="246" height="12" fill="${ink}"/>
        <rect x="114" y="156" width="112" height="90" fill="#fef3c7" stroke="${ink}" stroke-width="2.5"/>
        <line x1="170" y1="156" x2="170" y2="246" stroke="${ink}" stroke-width="2"/>
        <rect x="246" y="156" width="142" height="90" fill="#fde68a" stroke="${ink}" stroke-width="2.5"/>
        <line x1="294" y1="156" x2="294" y2="246" stroke="${ink}" stroke-width="2"/>
        <line x1="342" y1="156" x2="342" y2="246" stroke="${ink}" stroke-width="2"/>
        <rect x="216" y="96" width="178" height="30" fill="#fef3c7" stroke="${ink}" stroke-width="2"/>
        <rect x="406" y="156" width="54" height="90" fill="${hi}" opacity=".85" stroke="${ink}" stroke-width="2"/>
        <polygon points="108,266 492,266 534,344 66,344" fill="url(#pool)" stroke="${pap}" stroke-width="3"/>
        <g stroke="${pap}" stroke-width="1.8" opacity=".5"><line x1="164" y1="288" x2="288" y2="288"/><line x1="224" y1="312" x2="412" y2="312"/><line x1="138" y1="328" x2="246" y2="328"/></g>
        <ellipse cx="52" cy="196" rx="18" ry="62" fill="${p2}"/><ellipse cx="548" cy="186" rx="20" ry="68" fill="${p2}"/>
        <rect x="8" y="8" width="584" height="344" fill="none" stroke="${pap}" stroke-width="2.5" opacity=".8"/>`;
    } else if (scene === 'press-gallery') {
      body = `
        <defs><linearGradient id="gwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${surf}"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient></defs>
        <rect width="600" height="360" fill="url(#gwall)"/>
        <polygon points="0,276 600,276 600,360 0,360" fill="${ink}" opacity=".9"/>
        <g stroke="${pap}" stroke-width="1" opacity=".2"><line x1="120" y1="276" x2="40" y2="360"/><line x1="240" y1="276" x2="200" y2="360"/><line x1="360" y1="276" x2="400" y2="360"/><line x1="480" y1="276" x2="560" y2="360"/><line x1="0" y1="308" x2="600" y2="308"/><line x1="0" y1="336" x2="600" y2="336"/></g>
        <polygon points="140,0 240,0 270,276 110,276" fill="#fef3c7" opacity=".26"/>
        <polygon points="360,0 460,0 490,276 330,276" fill="#fef3c7" opacity=".26"/>
        <g>
          <rect x="58" y="54" width="132" height="178" fill="${pap}" stroke="${ink}" stroke-width="4"/>
          <rect x="70" y="66" width="108" height="154" fill="${p1}"/><circle cx="124" cy="132" r="36" fill="${hi}"/><rect x="86" y="166" width="76" height="36" fill="${p2}"/>
          <rect x="224" y="38" width="152" height="206" fill="${pap}" stroke="${ink}" stroke-width="5"/>
          <rect x="238" y="52" width="124" height="178" fill="${ink}"/><path d="M238 190 Q300 96 362 190 Z" fill="${hi}"/><circle cx="300" cy="108" r="28" fill="${pap}"/><line x1="252" y1="208" x2="348" y2="208" stroke="${p2}" stroke-width="6"/>
          <rect x="410" y="54" width="132" height="178" fill="${pap}" stroke="${ink}" stroke-width="4"/>
          <rect x="422" y="66" width="108" height="154" fill="${p2}"/><polygon points="476,84 516,196 436,196" fill="${hi}"/><circle cx="476" cy="126" r="18" fill="${pap}"/>
        </g>
        <rect x="220" y="294" width="160" height="18" rx="4" fill="${hi}"/><rect x="236" y="312" width="12" height="26" fill="${pap}"/><rect x="352" y="312" width="12" height="26" fill="${pap}"/>
        <rect x="8" y="8" width="584" height="344" fill="none" stroke="${ink}" stroke-width="2" opacity=".35"/>`;
    } else if (scene === 'botanical-conservatory') {
      body = `
        <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="${surf}"/></linearGradient></defs>
        <rect width="600" height="360" fill="url(#bsky)"/>
        <path d="M80 280 A220 200 0 0 1 520 280" fill="none" stroke="${p1}" stroke-width="5"/>
        <path d="M130 280 A170 175 0 0 1 470 280" fill="none" stroke="${p1}" stroke-width="2.5" opacity=".6"/>
        <line x1="300" y1="80" x2="300" y2="280" stroke="${p1}" stroke-width="2.5" opacity=".6"/>
        <line x1="100" y1="185" x2="500" y2="185" stroke="${p1}" stroke-width="2" opacity=".45"/>
        <circle cx="300" cy="120" r="46" fill="#fef3c7" opacity=".7"/>
        <rect x="0" y="274" width="600" height="86" fill="${p2}" opacity=".22"/>
        <polygon points="254,274 346,274 398,360 202,360" fill="${surf}" stroke="${p1}" stroke-width="1.5"/>
        <g fill="${p2}">
          <ellipse cx="112" cy="248" rx="74" ry="52"/><ellipse cx="488" cy="248" rx="74" ry="52"/>
          <ellipse cx="186" cy="264" rx="58" ry="38" fill="${p1}"/><ellipse cx="414" cy="264" rx="58" ry="38" fill="${p1}"/>
        </g>
        <g fill="${hi}">
          <circle cx="136" cy="236" r="10"/><circle cx="164" cy="252" r="8"/><circle cx="462" cy="234" r="10"/><circle cx="436" cy="254" r="8"/>
        </g>
        <rect x="8" y="8" width="584" height="344" fill="none" stroke="${p1}" stroke-width="2.5" opacity=".4"/>`;
    } else if (scene === 'coastal-lighthouse') {
      body = `
        <defs>
          <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p1}"/><stop offset="65%" stop-color="${hi}" stop-opacity=".68"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient>
          <linearGradient id="csea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p2}"/><stop offset="100%" stop-color="${ink}"/></linearGradient>
        </defs>
        <rect width="600" height="360" fill="url(#csky)"/>
        <circle cx="155" cy="122" r="38" fill="#fef3c7" opacity=".9"/>
        <path d="M0 245 Q120 218 260 232 T600 220 L600 360 L0 360 Z" fill="url(#csea)"/>
        <polygon points="360,248 445,164 600,192 600,290 320,290" fill="${ink}"/>
        <polygon points="442,166 472,166 466,76 448,76" fill="${pap}" stroke="${ink}" stroke-width="2"/>
        <rect x="446" y="102" width="22" height="16" fill="${hi}"/><rect x="444" y="136" width="26" height="16" fill="${hi}"/>
        <rect x="444" y="62" width="26" height="16" fill="#fef3c7" stroke="${ink}" stroke-width="2"/>
        <polygon points="438,62 476,62 457,44" fill="${ink}"/>
        <polygon points="444,68 444,74 120,18 120,110" fill="#fef3c7" opacity=".22"/>
        <path d="M168 278 L210 278 L202 290 L176 290 Z" fill="${pap}"/><polygon points="188,274 188,226 212,272" fill="${pap}"/><polygon points="185,274 185,238 166,272" fill="${hi}" opacity=".85"/>
        <g stroke="${pap}" stroke-width="1.8" opacity=".45"><line x1="88" y1="304" x2="178" y2="304"/><line x1="234" y1="318" x2="342" y2="318"/><line x1="126" y1="334" x2="210" y2="334"/></g>
        <rect x="8" y="8" width="584" height="344" fill="none" stroke="${pap}" stroke-width="2.5" opacity=".78"/>`;
    } else if (scene === 'culinary-bistro') {
      body = `
        <rect width="600" height="360" fill="${surf}"/>
        <rect x="0" y="0" width="600" height="360" fill="${p1}" opacity=".1"/>
        <rect x="34" y="28" width="532" height="304" rx="12" fill="${pap}" stroke="${p1}" stroke-width="2" opacity=".95"/>
        <rect x="52" y="48" width="110" height="264" rx="6" fill="${p2}" opacity=".18"/>
        <circle cx="300" cy="180" r="118" fill="${surf}" stroke="${p1}" stroke-width="3"/>
        <circle cx="300" cy="180" r="92" fill="${pap}" stroke="${hi}" stroke-width="1.8"/>
        <ellipse cx="300" cy="184" rx="58" ry="38" fill="${hi}" opacity=".85"/>
        <ellipse cx="288" cy="176" rx="28" ry="18" fill="${p2}" opacity=".9"/>
        <circle cx="326" cy="164" r="12" fill="${p1}"/><circle cx="342" cy="182" r="9" fill="${p2}"/>
        <path d="M262 212 Q300 228 342 204" fill="none" stroke="${ink}" stroke-width="2.5" opacity=".4"/>
        <circle cx="486" cy="112" r="42" fill="#fee2e2" stroke="${p1}" stroke-width="2.5"/>
        <circle cx="486" cy="112" r="31" fill="${p1}" opacity=".82"/>
        <circle cx="476" cy="100" r="8" fill="${pap}" opacity=".35"/>
        <g stroke="${ink}" stroke-width="4" stroke-linecap="round" opacity=".65">
          <line x1="126" y1="92" x2="126" y2="268"/><line x1="116" y1="92" x2="116" y2="146"/><line x1="136" y1="92" x2="136" y2="146"/>
          <line x1="484" y1="186" x2="484" y2="278"/>
        </g>
        <path d="M84 268 Q112 224 152 248" fill="none" stroke="${p2}" stroke-width="3"/>
        <ellipse cx="102" cy="246" rx="12" ry="6" transform="rotate(-28 102 246)" fill="${p2}"/>
        <ellipse cx="132" cy="242" rx="12" ry="6" transform="rotate(18 132 242)" fill="${p2}"/>`;
    } else if (scene === 'swiss-exhibition') {
      body = `
        <rect width="600" height="360" fill="${ink}"/>
        <g stroke="${pap}" stroke-width="1" opacity=".12"><line x1="150" y1="0" x2="150" y2="360"/><line x1="300" y1="0" x2="300" y2="360"/><line x1="450" y1="0" x2="450" y2="360"/><line x1="0" y1="120" x2="600" y2="120"/><line x1="0" y1="240" x2="600" y2="240"/></g>
        <circle cx="215" cy="180" r="132" fill="${p1}"/>
        <path d="M215 48 A132 132 0 0 1 347 180 L215 180 Z" fill="${hi}"/>
        <circle cx="385" cy="180" r="108" fill="${p2}" opacity=".88"/>
        <rect x="300" y="72" width="170" height="216" fill="none" stroke="${pap}" stroke-width="3.5"/>
        <line x1="60" y1="294" x2="540" y2="294" stroke="${hi}" stroke-width="5"/>
        <circle cx="470" cy="72" r="22" fill="${pap}"/>
        <rect x="14" y="14" width="572" height="332" fill="none" stroke="${pap}" stroke-width="2" opacity=".45"/>`;
    } else if (scene === 'autumn-alpine') {
      body = `
        <defs><linearGradient id="asky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p1}"/><stop offset="70%" stop-color="${hi}" stop-opacity=".7"/><stop offset="100%" stop-color="#fef3c7"/></linearGradient></defs>
        <rect width="600" height="360" fill="url(#asky)"/>
        <circle cx="300" cy="134" r="44" fill="#fef3c7" opacity=".9"/>
        <polygon points="0,250 148,108 296,250" fill="${p1}"/><polygon points="148,108 186,154 146,144 118,158" fill="${pap}"/>
        <polygon points="210,260 398,86 586,260" fill="${ink}"/><polygon points="398,86 446,138 396,128 356,144" fill="${pap}"/>
        <path d="M0 242 Q150 202 300 236 T600 224 L600 360 L0 360 Z" fill="${p2}"/>
        <path d="M276 238 C240 278 360 302 288 360 L344 360 C406 300 290 276 314 238 Z" fill="#93c5fd" opacity=".75"/>
        <rect x="8" y="8" width="584" height="344" fill="none" stroke="${pap}" stroke-width="2.5" opacity=".75"/>`;
    } else {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="${W0}" height="${H0}">
        <defs><clipPath id="mc"><circle cx="120" cy="120" r="108"/></clipPath>
        <linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${p1}"/><stop offset="100%" stop-color="${p2}"/></linearGradient></defs>
        <circle cx="120" cy="120" r="114" fill="${pap}" stroke="${hi}" stroke-width="4"/>
        <g clip-path="url(#mc)">
          <rect width="240" height="240" fill="url(#mbg)"/>
          <circle cx="170" cy="68" r="34" fill="#fef3c7" opacity=".25"/>
          <circle cx="120" cy="96" r="38" fill="#f8fafc"/>
          <path d="M52 224 C56 164 88 144 120 144 C152 144 184 164 188 224 Z" fill="${hi}"/>
          <path d="M96 148 L120 182 L144 148 Z" fill="${pap}"/>
        </g>
        <circle cx="120" cy="120" r="108" fill="none" stroke="${ink}" stroke-width="2" opacity=".35"/>
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 360" width="${W0}" height="${H0}">${body}</svg>`;
  }

  // ── Full 300-DPI Multi-Layer Editable PressCraft Builder for ALL 8,000 Templates ──
  async function buildGenerated(tpl, ctx, helpers) {
    const { on, PC, px, canvas } = ctx;
    const { addRect, addBox, addLine, addKitSvg, addBrushSwash } = helpers;
    const activePal = (ctx && ctx.paletteOverride) ? ctx.paletteOverride : tpl.palette;
    const c = activePal.colors;
    const fHead = activePal.primaryFont || 'Playfair Display';
    const fBody = activePal.secondaryFont || 'Georgia';
    const dom = tpl.domain;
    const kind = tpl.kind;

    const addEditorialPhotoPlate = (ctxObj, scene, xMm, yMm, wMm, hMm, opts) => new Promise((resolve) => {
      const o = opts || {};
      const wPx = Math.max(240, Math.round(px(wMm))), hPx = Math.max(160, Math.round(px(hMm)));
      const svg = buildEditorialPlateSvg(scene, wPx, hPx, c);
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      fabric.Image.fromURL(url, (img) => {
        if (!img) return resolve(null);
        img.set({
          left: px(xMm),
          top: px(yMm),
          scaleX: px(wMm) / Math.max(1, img.width || wPx),
          scaleY: px(hMm) / Math.max(1, img.height || hPx),
          name: o.name || `Editorial Photo (${scene})`,
          wrap: !!o.wrap,
          wrapShape: o.wrapShape || 'square',
          wrapMode: o.wrapMode || 'both',
          wrapMargin: o.wrapMargin || { t: 2.5, r: 3, b: 2.5, l: 3 },
          wrapJustify: o.wrapJustify !== false,
        });
        ctxObj.canvas.add(img);
        resolve(img);
      });
    });

    if (kind === 'certificate') {
      await on(0, async (p) => {
        if (tpl.layout === 'modern-sidebar') {
          // Distinct Design #2: Left Vertical Ribbon Sidebar + Right-Aligned Executive Citation
          const sw = p.w * 0.30, rx = sw + 14, rw = p.w - rx - 16;
          addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
          addRect(ctx, 0, 0, sw, p.h, { fill: c.primary });
          addRect(ctx, sw, 0, 2.5, p.h, { fill: c.highlight });
          await addKitSvg(ctx, 'fineart', tpl.sealId, sw / 2 - 22, 24, 44, 44, { primary: c.highlight, accent: c.badgeInk });
          addBox(ctx, dom.org.toUpperCase(), 8, 78, sw - 16, { font: fHead, size: 13, bold: true, fill: c.badgeInk, align: 'center', lead: 1.2 });
          addLine(ctx, 16, 104, sw - 32, c.highlight, 0.7);
          addBox(ctx, `OFFICIAL REGISTRY\n#${dom.code}-${tpl.num}\n\nARCHIVAL 300 DPI\nHONOR EDITION`, 8, 114, sw - 16, { font: fBody, size: 8, fill: c.badgeInk, align: 'center', lead: 1.55 });

          addBox(ctx, `AWARD OF DISTINCTION  ·  2026`, rx, 24, rw, { font: fBody, size: 9, bold: true, fill: c.primary, track: 140 });
          addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), rx, 36, rw, { font: fHead, size: 28, bold: true, fill: c.heading, lead: 1.1, craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead } });
          addLine(ctx, rx, 72, rw * 0.45, c.highlight, 1.4);
          addBox(ctx, 'PRESENTED TO', rx, 82, rw, { font: fBody, size: 8.5, bold: true, fill: c.muted, track: 120 });
          addBox(ctx, 'Alexandra Vance-Sterling', rx, 92, rw, { font: fHead, size: 25, italic: true, fill: c.heading });
          addBox(ctx, `For outstanding leadership and mastery in ${dom.item.toLowerCase()} (${dom.sub}).`, rx, 112, rw, { font: fBody, size: 10.5, fill: c.body, lead: 1.52 });
          const sigY = p.h - 30;
          addLine(ctx, rx, sigY, 62, c.border, 0.6);
          addBox(ctx, 'Executive Director', rx, sigY + 2, 62, { font: fBody, size: 8.5, italic: true, fill: c.muted });
          addLine(ctx, rx + 76, sigY, 62, c.border, 0.6);
          addBox(ctx, 'December 29, 2026', rx + 76, sigY + 2, 62, { font: fBody, size: 8.5, italic: true, fill: c.muted });
          return;
        }
        if (tpl.layout === 'gift-voucher') {
          // Distinct Design #3: Perforated Gift Certificate + Detachable Tear-Off Stub on Right
          const splitX = p.w * 0.72, m = 14, lw = splitX - 2 * m, rw = p.w - splitX - 18;
          addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
          await addKitSvg(ctx, 'border', tpl.borderId, 6, 6, splitX - 12, p.h - 12, { primary: c.border, accent: c.secondary, strokeW: 2.6, stretch: true });
          addRect(ctx, splitX - 0.3, 8, 0.6, p.h - 16, { fill: c.muted });
          addBox(ctx, '✂ TEAR STUB', splitX - 12, 8, 24, { font: fBody, size: 6.5, bold: true, fill: c.muted, align: 'center' });

          addBox(ctx, `${dom.org.toUpperCase()}  ·  OFFICIAL GIFT VOUCHER`, m, 22, lw, { font: fBody, size: 8.8, bold: true, fill: c.primary, align: 'center', track: 130 });
          addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), m, 34, lw, { font: fHead, size: 28, bold: true, fill: c.heading, align: 'center', craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead } });
          await addBrushSwash(ctx, tpl.brushId, m + 26, 62, lw - 52, 9, c.secondary);
          addRect(ctx, m + 28, 78, lw - 56, 30, { fill: c.surface, stroke: c.highlight, sw: 0.9, round: 5 });
          addBox(ctx, `REDEEMABLE FOR: ${dom.item.toUpperCase()}\nVALUE: $150.00 STUDIO CREDIT`, m + 32, 84, lw - 64, { font: fHead, size: 12, bold: true, fill: c.heading, align: 'center', lead: 1.45 });
          addBox(ctx, `Presented to: ____________________________________\nFrom: ___________________________________________`, m + 16, 122, lw - 32, { font: fBody, size: 10.5, fill: c.body, align: 'center', lead: 1.85 });
          addBox(ctx, `Valid at 420 Artisan Way  ·  (555) 014-8920  ·  Code ${dom.code}`, m, p.h - 24, lw, { font: fBody, size: 8.5, fill: c.muted, align: 'center' });

          // Right Detachable Stub
          addRect(ctx, splitX + 8, 12, rw, p.h - 24, { fill: c.primary, round: 4 });
          await addKitSvg(ctx, 'fineart', tpl.sealId, splitX + 8 + rw / 2 - 16, 22, 32, 32, { primary: c.highlight, accent: c.badgeInk });
          addBox(ctx, `MERCHANT STUB\n\nVOUCHER\n#${dom.code}-${tpl.num}\n\nVALUE\n$150.00\n\nISSUED\n12/29/2026`, splitX + 12, 64, rw - 8, { font: fBody, size: 9, bold: true, fill: c.badgeInk, align: 'center', lead: 1.45 });
          return;
        }
        const m = 22, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.30, sendToBack: true });
        if (tpl.layout === 'banknote-watermark') {
          await addKitSvg(ctx, 'fineart', 'guilloche-rosette', p.w / 2 - 46, p.h / 2 - 42, 92, 84, { primary: c.primary, accent: c.secondary, opacity: 0.20 });
        }
        await addKitSvg(ctx, 'border', tpl.borderId, 7, 7, p.w - 14, p.h - 14, { primary: c.border, accent: c.secondary, strokeW: 3, stretch: true });
        addBox(ctx, `${dom.org.toUpperCase()}  ·  EDITION ${String(tpl.num).padStart(4, '0')}`, m, 20, W, { font: fBody, size: 9, bold: true, fill: c.primary, align: 'center', track: 130 });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), m, 32, W, {
          font: fHead, size: Math.min(34, p.w * 0.12), bold: true, fill: c.heading, align: 'center',
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead },
        });
        await addBrushSwash(ctx, tpl.brushId, p.w * 0.25, 58, p.w * 0.5, 10, c.secondary);
        addBox(ctx, 'PROUDLY PRESENTED IN RECOGNITION OF DISTINGUISHED CRAFT TO', m, 71, W, { font: fBody, size: 8.5, fill: c.muted, align: 'center', track: 120 });
        addBox(ctx, 'Alexandra Vance-Sterling', m, 80, W, { font: fHead, size: 26, italic: true, fill: c.heading, align: 'center' });
        addLine(ctx, p.w * 0.24, 96, p.w * 0.52, c.secondary, 0.7);
        addBox(ctx, `${dom.item} — ${dom.sub}. Authenticated with archival 300 DPI precision and official studio registry.`, p.w * 0.16, 102, p.w * 0.68, { font: fBody, size: 10.5, fill: c.body, align: 'center', lead: 1.48 });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w / 2 - 20, p.h - 54, 40, 36, { primary: c.primary, accent: c.highlight });
        const sigY = p.h - 28;
        addLine(ctx, m + 6, sigY, 62, c.border, 0.55);
        addBox(ctx, 'Executive Director', m + 6, sigY + 2, 62, { font: fBody, size: 8.5, italic: true, fill: c.muted, align: 'center' });
        addLine(ctx, p.w - m - 68, sigY, 62, c.border, 0.55);
        addBox(ctx, `Registry #${dom.code}-${tpl.num}`, p.w - m - 68, sigY + 2, 62, { font: fBody, size: 8.5, italic: true, fill: c.muted, align: 'center' });
      });
      return true;
    }

    if (kind === 'forms') {
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        if (tpl.layout === 'sales-receipt') {
          // Distinct Design #2: 2-Up Perforated Sales Receipt Sheet (Customer Copy + Merchant Copy)
          const half = p.h / 2;
          addLine(ctx, 8, half, p.w - 16, c.muted, 0.5);
          addBox(ctx, '✂ CUT OR FOLD HERE — CUSTOMER COPY ABOVE / MERCHANT COPY BELOW', m, half - 3.5, W, { font: fBody, size: 6.8, bold: true, fill: c.muted, align: 'center', track: 80 });
          ['CUSTOMER COPY', 'MERCHANT COPY'].forEach((copyLbl, idx) => {
            const oy = idx === 0 ? 10 : half + 10;
            addRect(ctx, m, oy, W, 22, { fill: c.primary, round: 3 });
            addBox(ctx, `${dom.org.toUpperCase()}  —  OFFICIAL RECEIPT`, m + 5, oy + 4, W - 52, { font: fHead, size: 13, bold: true, fill: c.badgeInk });
            addBox(ctx, `Receipt #${dom.code}-${tpl.num}  ·  December 29, 2026`, m + 5, oy + 13.5, W - 52, { font: fBody, size: 7.5, fill: c.badgeInk });
            addRect(ctx, p.w - m - 42, oy + 4.5, 38, 12, { fill: c.highlight, round: 2 });
            addBox(ctx, copyLbl, p.w - m - 42, oy + 7.5, 38, { font: fBody, size: 6.5, bold: true, fill: c.heading, align: 'center' });
            const tbl = PC.buildTable(PC.defaultTable({
              w: W, rowH: 9, font: fBody, size: 8.5, header: true,
              headFill: c.surface, headInk: c.heading, stripe: '#ffffff', cols: [56, 14, 15, 15], right: [1, 2, 3],
              text: `Description | Qty | Unit | Amount\n${dom.item} | 1 | $185.00 | $185.00\nArchival Finishing & Proof | 1 | $45.00 | $45.00\nPAID IN FULL (CARD / STUDIO ACCOUNT) | | | $230.00`,
            }));
            tbl.set({ left: px(m), top: px(oy + 27) });
            canvas.add(tbl);
            addBox(ctx, `Thank you for supporting ${dom.org}  ·  (555) 014-8920  ·  420 Artisan Way`, m, oy + 96, W, { font: fBody, size: 7.8, italic: true, fill: c.muted, align: 'center' });
          });
          return;
        }
        if (tpl.layout === 'proposal-tiers') {
          // Distinct Design #3: 3-Column Good / Better / Best Pricing Proposal Cards
          addRect(ctx, 0, 0, p.w, 42, { fill: c.primary });
          addRect(ctx, 0, 42, p.w, 2.2, { fill: c.highlight });
          addBox(ctx, `SERVICE PROPOSAL & PACKAGE COMPARISON`, m, 8, W, { font: fBody, size: 8.5, bold: true, fill: c.highlight, track: 130 });
          addBox(ctx, `${dom.org} — ${dom.item}`, m, 18, W, { font: fHead, size: 19, bold: true, fill: c.badgeInk });
          const cw = (W - 10) / 3, cy = 54, ch = 136;
          const tiers = [
            { name: 'ESSENTIAL', price: '$295', tag: 'Starter Spec', feat: '• Standard 300 DPI Layout\n• 10-Color Palette Setup\n• 1 Round of Revisions\n• Print-Ready PDF Export', hi: false },
            { name: 'STUDIO PRO', price: '$545', tag: '★ RECOMMENDED', feat: '• Full Custom Design Suite\n• Custom Foil Seal & Border\n• 3 Rounds of Revisions\n• Press Proof + Source Files\n• Priority 48-Hr Delivery', hi: true },
            { name: 'ENTERPRISE', price: '$980', tag: 'Full Campaign', feat: '• Multi-Piece Collateral Pack\n• Custom Brand Guidelines\n• Unlimited Revisions\n• Dedicated Press Director\n• Archival Hardcopy Proofs', hi: false },
          ];
          tiers.forEach((t, i) => {
            const tx = m + i * (cw + 5);
            addRect(ctx, tx, cy, cw, ch, { fill: t.hi ? c.primary : c.surface, stroke: t.hi ? c.highlight : c.border, sw: t.hi ? 1.1 : 0.45, round: 5 });
            addRect(ctx, tx + 6, cy + 6, cw - 12, 11, { fill: t.hi ? c.highlight : c.primary, round: 3 });
            addBox(ctx, t.tag, tx + 6, cy + 8.8, cw - 12, { font: fBody, size: 7, bold: true, fill: t.hi ? c.heading : c.badgeInk, align: 'center', track: 80 });
            addBox(ctx, t.name, tx + 5, cy + 23, cw - 10, { font: fHead, size: 13, bold: true, fill: t.hi ? c.badgeInk : c.heading, align: 'center' });
            addBox(ctx, t.price, tx + 5, cy + 36, cw - 10, { font: fHead, size: 24, bold: true, fill: t.hi ? c.highlight : c.primary, align: 'center' });
            addLine(ctx, tx + 8, cy + 56, cw - 16, t.hi ? c.highlight : c.border, 0.45);
            addBox(ctx, t.feat, tx + 7, cy + 62, cw - 14, { font: fBody, size: 8.2, fill: t.hi ? c.badgeInk : c.body, lead: 1.65 });
          });
          addRect(ctx, m, p.h - 62, W, 44, { fill: c.surface, stroke: c.border, sw: 0.45, round: 4 });
          addBox(ctx, `CLIENT ACCEPTANCE & AUTHORIZATION  (REF #${dom.code}-${tpl.num})\nSelected Tier:  ☐ Essential ($295)   ☐ Studio Pro ($545)   ☐ Enterprise ($980)\n\nSignature: _____________________________   Date: ______________`, m + 8, p.h - 56, W - 16, { font: fBody, size: 8.8, fill: c.body, lead: 1.6 });
          return;
        }
        await addKitSvg(ctx, 'background', tpl.bgId, m, 80, W, p.h - 130, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.18, sendToBack: true });
        addRect(ctx, 0, 0, p.w, 38, { fill: c.primary });
        addRect(ctx, 0, 38, p.w, 2.2, { fill: c.highlight });
        addBox(ctx, dom.org.toUpperCase(), m, 7, W - 44, { font: fHead, size: 19, bold: true, fill: c.badgeInk });
        addBox(ctx, `${tpl.name}  ·  ${dom.sub}`, m, 23, W - 44, { font: fBody, size: 8.5, fill: c.badgeInk });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w - m - 28, 5, 28, 28, { primary: c.highlight, accent: c.badgeInk });

        addRect(ctx, m, 46, W * 0.48, 26, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
        addBox(ctx, `CLIENT / ACCOUNT:\n${dom.org} Partner Group\nReference: ${dom.code}-${tpl.num}`, m + 4, 49, W * 0.44, { font: fBody, size: 8.6, fill: c.body, lead: 1.45 });
        addRect(ctx, m + W * 0.52, 46, W * 0.48, 26, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
        addBox(ctx, `DOCUMENT DETAILS:\nDate: December 29, 2026\nEdition: 300 DPI Press Spec`, m + W * 0.52 + 4, 49, W * 0.44, { font: fBody, size: 8.6, fill: c.body, lead: 1.45 });

        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 10, font: fBody, size: 9, header: true,
          headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [48, 14, 18, 20], right: [1, 2, 3],
          text: `Item / Description | Qty | Rate | Total\n${dom.item} | 1 | $420.00 | $420.00\nCustom 10-Color Layout & Proofing | 1 | $195.00 | $195.00\n300 DPI Print Finishing & Pack | 250 | $1.80 | $450.00\nTOTAL DUE | | | $1,065.00`,
        }));
        tbl.set({ left: px(m), top: px(80) });
        canvas.add(tbl);

        addRect(ctx, m, p.h - 46, W, 24, { fill: c.surface, stroke: c.border, sw: 0.45, dash: true, round: 4 });
        addBox(ctx, `NOTES & AUTHORIZATION  ·  Use code ${dom.code} for studio inquiries  ·  (555) 014-8920`, m + 5, p.h - 38, W - 10, { font: fBody, size: 8.8, fill: c.body, align: 'center' });
      });
      return true;
    }

    if (kind === 'letterhead') {
      // Dedicated Stationery & Correspondence Letterhead Builder (distinct from Posters!)
      await on(0, async (p) => {
        const m = 18, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        if (tpl.layout === 'left-stripe-modern') {
          addRect(ctx, 0, 0, 12, p.h, { fill: c.primary });
          addRect(ctx, 12, 0, 2, p.h, { fill: c.highlight });
        } else {
          addRect(ctx, 0, 0, p.w, 30, { fill: c.primary });
          addRect(ctx, 0, 30, p.w, 2, { fill: c.highlight });
        }
        const inkTop = tpl.layout === 'left-stripe-modern' ? c.heading : c.badgeInk;
        const subTop = tpl.layout === 'left-stripe-modern' ? c.primary : c.highlight;
        addBox(ctx, dom.org.toUpperCase(), m + 4, 8, W - 36, { font: fHead, size: 17, bold: true, fill: inkTop, craftMeta: { app: 'wordfx', text: dom.org.toUpperCase(), font: fHead } });
        addBox(ctx, `${dom.sub}  ·  420 Artisan Way  ·  (555) 014-8920`, m + 4, 20, W - 36, { font: fBody, size: 7.8, fill: subTop });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w - m - 24, 5, 22, 22, { primary: c.highlight, accent: inkTop });

        addBox(ctx, `December 29, 2026\n\nRecipient Name\nPartner Organization\n100 Studio Boulevard\n\nDear Colleague,\n\nThank you for your continued partnership with ${dom.org}. We are pleased to present our upcoming ${dom.item.toLowerCase()} and look forward to collaborating with your team on this season’s archival 300 DPI print deliverables.\n\nEvery element of this letterhead—including the masthead, 10-color palette, and crest emblem—is fully editable inside PressCraft.\n\nWarm regards,\n\n\nAlexandra Vance-Sterling\nCreative Director  ·  ${dom.org}`, m + 4, 46, W - 8, { font: fBody, size: 10.2, fill: c.body, lead: 1.62 });

        addLine(ctx, m + 4, p.h - 22, W - 8, c.border, 0.5);
        addBox(ctx, `${dom.org.toUpperCase()}  ·  hello@${dom.tag.toLowerCase()}.studio  ·  REF #${dom.code}-${tpl.num}`, m + 4, p.h - 17, W - 8, { font: fBody, size: 7.8, fill: c.muted, align: 'center', track: 80 });
      });
      return true;
    }

    if (kind === 'calendar') {
      const now = new Date();
      await on(0, async (p) => {
        const m = 13;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.30, sendToBack: true });
        await addKitSvg(ctx, 'border', tpl.borderId, 5, 5, p.w - 10, p.h - 10, { primary: c.border, accent: c.secondary, strokeW: 2.5, stretch: true });
        const hasSide = tpl.layout !== 'full-wall';
        const calW = hasSide ? (p.w - 2 * m - 52) : (p.w - 2 * m);
        const calObj = PC.buildCalendar({
          year: ctx.year || now.getFullYear(), month: ctx.month != null ? ctx.month : now.getMonth(),
          start: 0, w: calW, h: p.h - 34, font: fBody, titleFont: fHead, accent: c.primary,
          notes: { 1: dom.tag + ' Open', 12: 'Print Proof', 20: 'Showcase', 28: 'Review' },
        });
        calObj.set({ left: px(m), top: px(20) });
        canvas.add(calObj);
        if (hasSide) {
          const sx = m + calW + 4, sw = 48;
          const calScenes = ['autumn-alpine', 'coastal-lighthouse', 'botanical-conservatory', 'harbor-skyline'];
          addRect(ctx, sx, 20, sw, p.h - 34, { fill: c.surface, stroke: c.border, sw: 0.45, round: 3 });
          await addEditorialPhotoPlate(ctx, calScenes[tpl.num % calScenes.length], sx + 2.5, 22.5, sw - 5, 36, { name: 'Calendar Feature Plate' });
          addBox(ctx, dom.org.toUpperCase(), sx + 3, 62, sw - 6, { font: fHead, size: 8.5, bold: true, fill: c.heading, align: 'center' });
          addBox(ctx, `☐ ${dom.item}\n\n☐ 300 DPI Proof Check\n\n☐ Studio Notes\n\nRef: ${dom.code}`, sx + 3, 78, sw - 6, { font: fBody, size: 7.8, fill: c.body, lead: 1.45 });
        }
      });
      return true;
    }

    if (kind === 'newsletter' || kind === 'pamphlet') {
      const d = PC.doc;
      const storyText = `${dom.org} presents its seasonal edition covering ${dom.sub.toLowerCase()}. Every headline, fine-print emblem, border frame, and data table is 100% editable right on your PressCraft page.\n\n` +
        `This issue explores ${dom.item.toLowerCase()} with curated 10-color palette harmony (${tpl.palette.name}) and paired ${fHead} + ${fBody} typography.\n\n` +
        `Double-click any border, seal, or illustration to customize its colors and style in Craft Design Kit, or open 10-Color Palettes to re-theme the entire publication live.`;
      const storyId = PC.newStory(storyText, { font: fBody, size: 9.2, lead: 1.4, align: 'justify', indent: 2.5, gap: 1.5 });
      for (let i = 0; i < d.panels.length; i++) {
        await on(i, async (p) => {
          const m = Math.max(8, Math.min(14, p.w * 0.08)), W = p.w - 2 * m;
          addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
          if (i === 0) {
            if (kind === 'pamphlet') {
              const pamScenes = ['coastal-lighthouse', 'botanical-conservatory', 'swiss-exhibition', 'autumn-alpine'];
              addRect(ctx, 0, 0, p.w, p.h, { fill: c.primary, sendToBack: true });
              await addKitSvg(ctx, 'border', tpl.borderId, 4, 4, p.w - 8, p.h - 8, { primary: c.highlight, accent: c.badgeInk, strokeW: 2.2, stretch: true });
              await addEditorialPhotoPlate(ctx, pamScenes[tpl.num % pamScenes.length], m, 18, W, 42, { name: 'Pamphlet Cover Photo' });
              addBox(ctx, tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), m, 66, W, { font: fHead, size: Math.min(19, p.w * 0.18), bold: true, fill: c.badgeInk, align: 'center', lead: 1.15 });
              addBox(ctx, dom.sub, m, 108, W, { font: fBody, size: 9, italic: true, fill: c.badgeInk, align: 'center' });
            } else {
              const nlScenes = ['autumn-alpine', 'harbor-skyline', 'press-gallery', 'botanical-conservatory'];
              addRect(ctx, m, 10, W, 30, { fill: c.primary });
              addBox(ctx, dom.org.toUpperCase(), m + 6, 13, W - 40, { font: fHead, size: 19, bold: true, fill: c.badgeInk });
              await addEditorialPhotoPlate(ctx, nlScenes[tpl.num % nlScenes.length], p.w - m - 36, 12.5, 33, 25, { name: 'Newsletter Masthead Photo' });
              addBox(ctx, `${tpl.name}  ·  ${dom.sub}`, m + 6, 29, W - 40, { font: fBody, size: 8, fill: c.badgeInk });
              await addKitSvg(ctx, 'fineart', tpl.artId, p.w - m - 28, 12, 26, 26, { primary: c.highlight, accent: c.badgeInk });
              const f1 = PC.newFrame(storyId, W, p.h - 92, 2);
              f1.set({ left: px(m), top: px(48) });
              canvas.add(f1);
              PC.flow(canvas, i);
            }
          } else {
            addBox(ctx, `${dom.org.toUpperCase()}  ·  PANEL ${i + 1}`, m, 10, W, { font: fHead, size: 10, bold: true, fill: c.primary });
            addLine(ctx, m, 18, W, c.secondary, 0.55);
            const fN = PC.newFrame(storyId, W, p.h - 32, kind === 'newsletter' ? 2 : 1);
            fN.set({ left: px(m), top: px(24) });
            canvas.add(fN);
            PC.flow(canvas, i);
          }
        });
      }
      return true;
    }

    if (kind === 'lookbook') {
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.16, sendToBack: true });
        // Asymmetric Swiss / New Editorial top bar
        addBox(ctx, `${dom.org.toUpperCase()}  ·  EDITORIAL LOOKBOOK`, m, 12, W * 0.65, { font: fBody, size: 8.2, bold: true, fill: c.muted, track: 130 });
        addBox(ctx, `EDITION ${String(tpl.num).padStart(4, '0')}  /  2026`, m + W * 0.65, 12, W * 0.35, { font: fBody, size: 8.2, bold: true, fill: c.primary, align: 'right', track: 100 });
        addLine(ctx, m, 20, W, c.border, 0.55);

        // Large editorial visual hero (left 58%) + typography column (right 38%)
        const heroW = W * 0.56, heroH = p.h * 0.50;
        const lbScenes = ['coastal-lighthouse', 'press-gallery', 'swiss-exhibition', 'botanical-conservatory', 'luxury-villa'];
        const lbScene = lbScenes[tpl.num % lbScenes.length];
        addRect(ctx, m, 28, heroW, heroH, { fill: c.surface, stroke: c.border, sw: 0.45 });
        await addEditorialPhotoPlate(ctx, lbScene, m + 3, 31, heroW - 6, heroH - 16, { name: `Lookbook Hero (${lbScene})` });
        addBox(ctx, `FIG. 01 — ${lbScene.replace(/-/g, ' ').toUpperCase()} · ARCHIVAL EDITION`, m + 5, 28 + heroH - 11, heroW - 10, { font: fBody, size: 7.5, fill: c.muted, track: 90 });

        const rx = m + heroW + 8, rw = W - heroW - 8;
        addBox(ctx, '01 /', rx, 28, rw, { font: fHead, size: 32, bold: true, fill: c.highlight });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), rx, 54, rw, {
          font: fHead, size: 22, bold: true, fill: c.heading, lead: 1.12,
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead },
        });
        addLine(ctx, rx, 98, rw * 0.45, c.secondary, 1.1);
        addBox(ctx, `${dom.item}\n\n${dom.sub}. Designed with high-contrast editorial pacing, generous negative space, and archival 300 DPI color fidelity.`, rx, 105, rw, { font: fBody, size: 9.2, fill: c.body, lead: 1.5 });
        addBox(ctx, `PALETTE: ${tpl.palette.name.toUpperCase()}\nTYPE: ${fHead} / ${fBody}`, rx, 28 + heroH - 22, rw, { font: fBody, size: 7.6, bold: true, fill: c.primary, lead: 1.45 });

        // Bottom 3-column numbered look cards + 5-swatch material strip
        const rowY = 28 + heroH + 10, cw = (W - 12) / 3, ch = p.h - rowY - 30;
        const looks = [
          { n: 'LOOK 01', t: 'Primary Edition', d: `${dom.tag} signature silhouette with fine-print framing.` },
          { n: 'LOOK 02', t: 'Studio Detail',   d: `Paired ${fHead} headlines with ${tpl.borderId.replace(/-/g, ' ')} accents.` },
          { n: 'LOOK 03', t: 'Collector Spec',  d: `Archival press finish · Reference #${dom.code}-${tpl.num}.` },
        ];
        looks.forEach((lk, i) => {
          const lx = m + i * (cw + 6);
          addRect(ctx, lx, rowY, cw, ch, { fill: c.surface, stroke: c.border, sw: 0.35, round: 2 });
          addRect(ctx, lx, rowY, cw, 2.2, { fill: i === 1 ? c.highlight : c.primary });
          addBox(ctx, lk.n, lx + 4, rowY + 5, cw - 8, { font: fBody, size: 7.8, bold: true, fill: c.primary, track: 110 });
          addBox(ctx, lk.t, lx + 4, rowY + 13, cw - 8, { font: fHead, size: 11, bold: true, fill: c.heading });
          addBox(ctx, lk.d, lx + 4, rowY + 24, cw - 8, { font: fBody, size: 8.2, fill: c.body, lead: 1.4 });
        });
        const swKeys = [c.primary, c.secondary, c.highlight, c.heading, c.surface];
        swKeys.forEach((hex, i) => addRect(ctx, m + i * 16, p.h - 20, 14, 7, { fill: hex, stroke: c.border, sw: 0.25 }));
        addBox(ctx, `${dom.org}  ·  300 DPI LOOKBOOK SPREAD`, m + 86, p.h - 19, W - 86, { font: fBody, size: 8, fill: c.muted, align: 'right' });
      });
      return true;
    }

    if (kind === 'brandbook') {
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        addRect(ctx, 0, 0, p.w, 40, { fill: c.primary });
        addRect(ctx, 0, 40, p.w, 2.5, { fill: c.highlight });
        addBox(ctx, '01 / VISUAL IDENTITY GUIDELINES', m, 8, W - 36, { font: fBody, size: 8.5, bold: true, fill: c.highlight, track: 140 });
        addBox(ctx, `${dom.org.toUpperCase()}  ·  BRANDBOOK`, m, 18, W - 36, {
          font: fHead, size: 20, bold: true, fill: c.badgeInk,
          craftMeta: { app: 'wordfx', text: dom.org.toUpperCase(), font: fHead },
        });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w - m - 28, 6, 28, 28, { primary: c.highlight, accent: c.badgeInk });

        // Section 1: Logo Clear-Space & Construction Grid (left) + Typography Hierarchy (right)
        const secY = 48, halfW = (W - 8) / 2;
        addBox(ctx, '01. MARK CONSTRUCTION & CLEAR SPACE', m, secY, halfW, { font: fBody, size: 8.2, bold: true, fill: c.primary, track: 90 });
        addRect(ctx, m, secY + 8, halfW, 66, { fill: c.surface, stroke: c.border, sw: 0.45, round: 3 });
        addRect(ctx, m + 12, secY + 18, halfW - 24, 46, { fill: c.paper, stroke: c.secondary, sw: 0.5, dash: true });
        await addKitSvg(ctx, 'fineart', tpl.artId, m + halfW * 0.28, secY + 23, halfW * 0.44, 36, { primary: c.primary, accent: c.highlight });
        addBox(ctx, 'MIN CLEAR SPACE: 2× UNIT MARGIN  ·  DO NOT STRETCH', m + 4, secY + 66, halfW - 8, { font: fBody, size: 7, fill: c.muted, align: 'center' });

        const tx = m + halfW + 8;
        addBox(ctx, '02. TYPOGRAPHY HIERARCHY', tx, secY, halfW, { font: fBody, size: 8.2, bold: true, fill: c.primary, track: 90 });
        addRect(ctx, tx, secY + 8, halfW, 66, { fill: c.surface, stroke: c.border, sw: 0.45, round: 3 });
        addBox(ctx, 'Aa Bb Cc', tx + 6, secY + 13, halfW - 12, { font: fHead, size: 28, bold: true, fill: c.heading });
        addBox(ctx, `PRIMARY DISPLAY: ${fHead.toUpperCase()}`, tx + 6, secY + 36, halfW - 12, { font: fBody, size: 7.5, bold: true, fill: c.primary, track: 80 });
        addLine(ctx, tx + 6, secY + 44, halfW - 12, c.border, 0.35);
        addBox(ctx, 'The quick brown fox jumps over the lazy dog. 0123456789', tx + 6, secY + 48, halfW - 12, { font: fBody, size: 9.2, fill: c.body, lead: 1.38 });
        addBox(ctx, `SECONDARY BODY: ${fBody.toUpperCase()}`, tx + 6, secY + 65, halfW - 12, { font: fBody, size: 7.5, bold: true, fill: c.muted, track: 80 });

        // Section 2: Live 10-Color Semantic Palette Grid (2 rows × 5 swatch cards with real HEX values)
        const palY = 128;
        addBox(ctx, `03. 10-COLOR SEMANTIC PALETTE  ·  ${tpl.palette.name.toUpperCase()}`, m, palY, W, { font: fBody, size: 8.5, bold: true, fill: c.primary, track: 100 });
        const roleEntries = [
          ['01 Paper', c.paper], ['02 Surface', c.surface], ['03 Heading', c.heading], ['04 Body', c.body], ['05 Muted', c.muted],
          ['06 Primary', c.primary], ['07 Accent', c.secondary], ['08 Highlight', c.highlight], ['09 Border', c.border], ['10 Badge Ink', c.badgeInk],
        ];
        const swW = (W - 20) / 5, swH = 38;
        roleEntries.forEach(([label, hex], idx) => {
          const col = idx % 5, row = Math.floor(idx / 5);
          const sx = m + col * (swW + 5), sy = palY + 9 + row * (swH + 5);
          addRect(ctx, sx, sy, swW, swH, { fill: '#ffffff', stroke: c.border, sw: 0.35, round: 3 });
          addRect(ctx, sx + 2, sy + 2, swW - 4, 20, { fill: hex, stroke: '#cbd5e1', sw: 0.2, round: 2 });
          addBox(ctx, label, sx + 3, sy + 24, swW - 6, { font: fBody, size: 7.2, bold: true, fill: '#0f172a' });
          addBox(ctx, String(hex).toUpperCase(), sx + 3, sy + 31, swW - 6, { font: fBody, size: 7, fill: '#64748b' });
        });

        // Section 3: Studio Application Standards Footer
        const footY = palY + 98;
        addRect(ctx, m, footY, W, p.h - footY - 14, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
        addBox(ctx, `04. PRODUCTION & PRINT STANDARDS  ·  EDITION ${String(tpl.num).padStart(4, '0')}`, m + 6, footY + 5, W - 12, { font: fBody, size: 8.2, bold: true, fill: c.primary, track: 90 });
        addBox(ctx, `All collateral for ${dom.org} (${dom.sub}) must maintain 300 DPI print resolution, embed ${fHead} and ${fBody}, and apply the 10-Color Semantic Palette consistently across stationery, editorial spreads, and signage. Registry Ref: ${dom.code}-${tpl.num}.`, m + 6, footY + 14, W - 12, { font: fBody, size: 8.8, fill: c.body, lead: 1.45 });
      });
      return true;
    }

    if (kind === 'annual') {
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.14, sendToBack: true });
        // Authoritative Swiss Corporate Header
        addRect(ctx, 0, 0, p.w, 50, { fill: c.primary });
        addRect(ctx, 0, 50, p.w, 2.5, { fill: c.highlight });
        addBox(ctx, `ANNUAL REPORT & IMPACT REVIEW  ·  FY 2026`, m, 9, W - 40, { font: fBody, size: 8.5, bold: true, fill: c.highlight, track: 140 });
        addBox(ctx, dom.org, m, 20, W - 40, {
          font: fHead, size: 24, bold: true, fill: c.badgeInk,
          craftMeta: { app: 'wordfx', text: dom.org, font: fHead },
        });
        addBox(ctx, `${tpl.name}  ·  ${dom.sub}`, m, 39, W - 40, { font: fBody, size: 8.5, fill: c.badgeInk });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w - m - 32, 9, 32, 32, { primary: c.highlight, accent: c.badgeInk });

        // 3 KPI Highlight Metric Cards
        const kpiY = 58, kw = (W - 10) / 3;
        const kpis = [
          { val: '+42.8%', lbl: 'ANNUAL GROWTH', sub: 'Year-over-year print & studio output' },
          { val: '$18.4M', lbl: 'TOTAL VOLUME',  sub: 'Audited FY 2026 operating revenue' },
          { val: '99.4%',  lbl: 'QUALITY INDEX', sub: '300 DPI prepress & delivery accuracy' },
        ];
        kpis.forEach((k, i) => {
          const kx = m + i * (kw + 5);
          addRect(ctx, kx, kpiY, kw, 36, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
          addRect(ctx, kx, kpiY, kw, 2.4, { fill: i === 1 ? c.highlight : c.secondary });
          addBox(ctx, k.val, kx + 5, kpiY + 6, kw - 10, { font: fHead, size: 22, bold: true, fill: c.heading });
          addBox(ctx, k.lbl, kx + 5, kpiY + 21, kw - 10, { font: fBody, size: 7.4, bold: true, fill: c.primary, track: 90 });
          addBox(ctx, k.sub, kx + 5, kpiY + 28, kw - 10, { font: fBody, size: 7.2, fill: c.muted });
        });

        // Procedural 5-Bar Performance Chart (editable Fabric bars)
        const chY = 102, chH = 66;
        addRect(ctx, m, chY, W, chH, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
        addBox(ctx, 'FIVE-YEAR PERFORMANCE TRAJECTORY (INDEXED)', m + 6, chY + 5, W - 12, { font: fBody, size: 8.2, bold: true, fill: c.primary, track: 90 });
        const bars = [
          { yr: '2022', pct: 0.42, v: '6.2M' },
          { yr: '2023', pct: 0.56, v: '8.9M' },
          { yr: '2024', pct: 0.71, v: '11.8M' },
          { yr: '2025', pct: 0.85, v: '14.6M' },
          { yr: '2026', pct: 1.00, v: '18.4M' },
        ];
        const barAreaW = W - 24, barSlot = barAreaW / bars.length, maxBarH = 38;
        bars.forEach((b, i) => {
          const bx = m + 12 + i * barSlot + barSlot * 0.18;
          const bw = barSlot * 0.64;
          const bh = maxBarH * b.pct;
          const by = chY + chH - 12 - bh;
          addRect(ctx, bx, by, bw, bh, { fill: i === 4 ? c.highlight : c.primary, round: 2 });
          addBox(ctx, b.v, bx, by - 7, bw, { font: fBody, size: 7.5, bold: true, fill: c.heading, align: 'center' });
          addBox(ctx, b.yr, bx, chY + chH - 10, bw, { font: fBody, size: 7.8, bold: true, fill: c.muted, align: 'center' });
        });

        // Executive Summary Table + Commentary
        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 9.5, font: fBody, size: 8.8, header: true,
          headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [44, 20, 18, 18], right: [1, 2, 3],
          text: `Division / Initiative | FY 2025 | FY 2026 | Change\n${dom.item} | $5.4M | $7.9M | +46.3%\nEditorial & Print Systems | $4.8M | $6.3M | +31.2%\nPartner & Guild Programs | $4.4M | $4.2M | -4.5%\nCONSOLIDATED TOTAL | $14.6M | $18.4M | +26.0%`,
        }));
        tbl.set({ left: px(m), top: px(176) });
        canvas.add(tbl);

        addLine(ctx, m, p.h - 22, W, c.border, 0.45);
        addBox(ctx, `${dom.org.toUpperCase()}  ·  BOARD EDITION #${String(tpl.num).padStart(4, '0')}  ·  CODE ${dom.code}`, m, p.h - 18, W, { font: fBody, size: 8, fill: c.muted, align: 'center' });
      });
      return true;
    }

    if (kind === 'portfolio') {
      await on(0, async (p) => {
        const m = 15, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'border', tpl.borderId, 6, 6, p.w - 12, p.h - 12, { primary: c.border, accent: c.secondary, strokeW: 2.2, stretch: true });
        // Oversized Chapter Header + Case Study Title
        addBox(ctx, `0${(tpl.num % 9) + 1} /`, m, 14, 42, { font: fHead, size: 34, bold: true, fill: c.highlight });
        addBox(ctx, `${dom.org.toUpperCase()}  ·  PORTFOLIO & CASE STUDY`, m + 42, 16, W - 42, { font: fBody, size: 8.2, bold: true, fill: c.primary, track: 120 });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), m + 42, 24, W - 42, {
          font: fHead, size: 22, bold: true, fill: c.heading,
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead },
        });
        addLine(ctx, m, 46, W, c.border, 0.5);

        // Dual Gallery Showcase Frames (62% main plate + 35% detail plate)
        const galY = 53, galH = 92, mainW = W * 0.62, sideW = W - mainW - 6;
        addRect(ctx, m, galY, mainW, galH, { fill: c.surface, stroke: c.border, sw: 0.45, round: 2 });
        await addKitSvg(ctx, 'fineart', tpl.artId, m + 6, galY + 6, mainW - 12, galH - 18, { primary: c.primary, accent: c.highlight });
        addBox(ctx, `PLATE A — ${dom.item.toUpperCase()}`, m + 5, galY + galH - 9, mainW - 10, { font: fBody, size: 7.4, fill: c.muted, track: 80 });

        addRect(ctx, m + mainW + 6, galY, sideW, galH, { fill: c.primary, round: 2 });
        await addKitSvg(ctx, 'fineart', tpl.sealId, m + mainW + 12, galY + 10, sideW - 12, 46, { primary: c.highlight, accent: c.badgeInk });
        addBox(ctx, `CLIENT\n${dom.org}\n\nDISCIPLINE\n${dom.tag} Print\n\nSPEC\n300 DPI · 10-Color`, m + mainW + 10, galY + 60, sideW - 8, { font: fBody, size: 7.5, fill: c.badgeInk, lead: 1.32 });

        // 3-Step Process Strip
        const prY = galY + galH + 10, pw3 = (W - 10) / 3;
        const steps = [
          ['01 · CONCEPT', `Editorial direction and grid architecture for ${dom.sub.toLowerCase()}.`],
          ['02 · CRAFT',   `Custom ${fHead} + ${fBody} type pairing with ${tpl.palette.name} tones.`],
          ['03 · PRESS',   `Archival 300 DPI vector proof with ${tpl.borderId.replace(/-/g, ' ')} framing.`],
        ];
        steps.forEach(([st, desc], i) => {
          const sx = m + i * (pw3 + 5);
          addRect(ctx, sx, prY, pw3, 38, { fill: c.surface, stroke: c.border, sw: 0.35, round: 2 });
          addBox(ctx, st, sx + 4, prY + 5, pw3 - 8, { font: fBody, size: 8, bold: true, fill: c.primary, track: 90 });
          addBox(ctx, desc, sx + 4, prY + 14, pw3 - 8, { font: fBody, size: 8, fill: c.body, lead: 1.42 });
        });

        await addBrushSwash(ctx, tpl.brushId, p.w * 0.28, p.h - 42, p.w * 0.44, 10, c.secondary);
        addBox(ctx, `COLOPHON  ·  ${dom.org.toUpperCase()}  ·  CASE #${String(tpl.num).padStart(4, '0')}  ·  ${dom.code}`, m, p.h - 24, W, { font: fBody, size: 8.2, fill: c.muted, align: 'center', track: 90 });
      });
      return true;
    }

    if (kind === 'bizcard') {
      // 10-Up Print-Ready 3.5×2" Business Card Sheet (2 columns × 5 rows) on Letter Portrait
      await on(0, async (p) => {
        const cw = 88.9, ch = 50.8, gx = 6, gy = 2.0;
        const startX = (p.w - (2 * cw + gx)) / 2;
        const startY = 10.5;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f8fafc', sendToBack: true });
        addBox(ctx, `✂ 10-UP STANDARD 3.5×2" BUSINESS CARD SHEET  ·  ${dom.org.toUpperCase()}  ·  300 DPI`, 10, 3.2, p.w - 20, { font: fBody, size: 7.2, bold: true, fill: '#64748b', align: 'center', track: 90 });
        const darkMode = tpl.layout === '10up-dark-luxe';
        const cardBg = darkMode ? c.primary : c.paper;
        const titleInk = darkMode ? c.badgeInk : c.heading;
        const subInk = darkMode ? c.highlight : c.primary;
        const bodyInk = darkMode ? c.badgeInk : c.body;
        for (let r = 0; r < 5; r++) {
          for (let col = 0; col < 2; col++) {
            const x = startX + col * (cw + gx), y = startY + r * (ch + gy);
            addRect(ctx, x, y, cw, ch, { fill: cardBg, stroke: c.border, sw: 0.4, dash: true });
            addRect(ctx, x, y, 4.2, ch, { fill: darkMode ? c.highlight : c.primary });
            addRect(ctx, x + 4.2, y, 1.2, ch, { fill: c.secondary });
            addBox(ctx, dom.org.toUpperCase(), x + 9, y + 6, cw - 28, { font: fBody, size: 6.8, bold: true, fill: subInk, track: 100 });
            addBox(ctx, 'Alexandra Vance', x + 9, y + 13, cw - 28, { font: fHead, size: 12.5, bold: true, fill: titleInk });
            addBox(ctx, `Creative Director · ${dom.tag}`, x + 9, y + 21.5, cw - 28, { font: fBody, size: 7.4, italic: true, fill: subInk });
            addLine(ctx, x + 9, y + 28, cw - 30, c.secondary, 0.35);
            addBox(ctx, `(555) 014-8920  ·  hello@${dom.tag.toLowerCase()}.studio\n420 Artisan Way  ·  Ref #${dom.code}`, x + 9, y + 31, cw - 14, { font: fBody, size: 6.9, fill: bodyInk, lead: 1.45 });
            addRect(ctx, x + cw - 17, y + 7, 12, 12, { fill: darkMode ? c.highlight : c.surface, stroke: c.secondary, sw: 0.45, round: 3 });
            addBox(ctx, dom.tag.slice(0, 2).toUpperCase(), x + cw - 17, y + 10.2, 12, { font: fHead, size: 7.8, bold: true, fill: darkMode ? c.primary : c.heading, align: 'center' });
          }
        }
      });
      return true;
    }

    if (kind === 'greeting') {
      // Half-Fold Greeting Card (Landscape: Left = Back/Colophon, Right = Front Cover)
      await on(0, async (p) => {
        const half = p.w / 2, m = 14, pw = half - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, half, 0, half, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.25, sendToBack: true });
        addLine(ctx, half, 4, 0.1, c.muted, 0.5);
        addRect(ctx, half - 0.15, 6, 0.3, p.h - 12, { fill: c.muted });
        addBox(ctx, '↕ CENTER FOLD LINE', half - 22, 6, 44, { font: fBody, size: 6.8, fill: c.muted, align: 'center' });

        // Left Panel (Back Cover / Inside Note)
        addRect(ctx, m, m, pw, p.h - 2 * m, { fill: c.surface, stroke: c.border, sw: 0.35, round: 3 });
        addBox(ctx, 'WITH WARMEST WISHES', m + 8, p.h * 0.30, pw - 16, { font: fBody, size: 8.5, bold: true, fill: c.primary, align: 'center', track: 130 });
        addBox(ctx, `“May every season bring inspiration, craftsmanship, and joy to your studio and home.”`, m + 12, p.h * 0.39, pw - 24, { font: fHead, size: 13, italic: true, fill: c.heading, align: 'center', lead: 1.55 });
        await addKitSvg(ctx, 'fineart', tpl.sealId, half / 2 - 11, p.h - 54, 22, 22, { primary: c.primary, accent: c.highlight });
        addBox(ctx, `${dom.org.toUpperCase()}  ·  EDITION #${String(tpl.num).padStart(4, '0')}`, m + 6, p.h - 26, pw - 12, { font: fBody, size: 7.2, fill: c.muted, align: 'center', track: 90 });

        // Right Panel (Front Cover)
        await addKitSvg(ctx, 'border', tpl.borderId, half + 7, 7, half - 14, p.h - 14, { primary: c.border, accent: c.secondary, strokeW: 2.6, stretch: true });
        await addKitSvg(ctx, 'fineart', tpl.artId, half + pw * 0.16 + m, 22, pw * 0.68, 72, { primary: c.primary, accent: c.highlight });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), half + m, 102, pw, {
          font: fHead, size: 22, bold: true, fill: c.heading, align: 'center', lead: 1.15,
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead },
        });
        await addBrushSwash(ctx, tpl.brushId, half + m + 16, 134, pw - 32, 9, c.secondary);
        addBox(ctx, `${dom.item}\n${dom.sub}`, half + m + 6, 150, pw - 12, { font: fBody, size: 9.5, italic: true, fill: c.body, align: 'center', lead: 1.5 });
      });
      return true;
    }

    if (kind === 'invitation') {
      await on(0, async (p) => {
        const m = 18, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.25, sendToBack: true });
        await addKitSvg(ctx, 'border', tpl.borderId, 8, 8, p.w - 16, p.h - 16, { primary: c.border, accent: c.secondary, strokeW: 3, stretch: true });
        await addKitSvg(ctx, 'fineart', tpl.artId, p.w / 2 - 26, 22, 52, 42, { primary: c.primary, accent: c.highlight });
        addBox(ctx, 'TOGETHER WITH OUR FRIENDS & PATRONS', m, 70, W, { font: fBody, size: 8.8, bold: true, fill: c.primary, align: 'center', track: 150 });
        addBox(ctx, dom.org, m, 82, W, {
          font: fHead, size: 28, bold: true, fill: c.heading, align: 'center',
          craftMeta: { app: 'wordfx', text: dom.org, font: fHead },
        });
        addBox(ctx, 'Cordially invites you to an evening of celebration', m, 104, W, { font: fHead, size: 13.5, italic: true, fill: c.secondary, align: 'center' });
        await addBrushSwash(ctx, tpl.brushId, p.w * 0.25, 118, p.w * 0.5, 10, c.secondary);
        addBox(ctx, `${dom.item}\n${dom.sub}`, m + 10, 134, W - 20, { font: fBody, size: 11, fill: c.body, align: 'center', lead: 1.55 });

        addRect(ctx, m + 14, 168, W - 28, 38, { fill: c.surface, stroke: c.border, sw: 0.55, round: 5 });
        addBox(ctx, `SATURDAY, OCTOBER 24, 2026  ·  6:30 PM\n420 Artisan Way  ·  Grand Conservatory Hall\nBlack Tie Optional  ·  Live Chamber Music & Reception`, m + 18, 174, W - 36, { font: fBody, size: 9.8, bold: true, fill: c.heading, align: 'center', lead: 1.55 });

        addRect(ctx, m + 22, p.h - 54, W - 44, 28, { fill: c.paper, stroke: c.secondary, sw: 0.5, dash: true, round: 4 });
        addBox(ctx, `RSVP BY OCTOBER 10  ·  (555) 014-8920  ·  CODE: ${dom.code}\nEdition #${String(tpl.num).padStart(4, '0')} · 300 DPI Archival Invitation`, m + 26, p.h - 48, W - 52, { font: fBody, size: 8.6, fill: c.muted, align: 'center', lead: 1.48 });
      });
      return true;
    }

    if (kind === 'resume') {
      // Modern 2-Column Executive / Creative Resume & CV
      await on(0, async (p) => {
        const sideW = 64, m = 12, mainX = sideW + 10, mainW = p.w - mainX - m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        addRect(ctx, 0, 0, sideW, p.h, { fill: c.primary });
        addRect(ctx, sideW, 0, 1.8, p.h, { fill: c.highlight });

        // Left Sidebar: Monogram, Contact, Skills Bars, Honors
        await addKitSvg(ctx, 'fineart', tpl.sealId, 16, 14, 32, 32, { primary: c.highlight, accent: c.badgeInk });
        addBox(ctx, 'ALEXANDRA\nVANCE-STERLING', 8, 52, sideW - 16, { font: fHead, size: 13.5, bold: true, fill: c.badgeInk, align: 'center', lead: 1.18 });
        addBox(ctx, `${dom.tag.toUpperCase()} DIRECTOR`, 8, 72, sideW - 16, { font: fBody, size: 7.5, bold: true, fill: c.highlight, align: 'center', track: 110 });
        addLine(ctx, 10, 82, sideW - 20, c.highlight, 0.5);

        addBox(ctx, 'CONTACT\n(555) 014-8920\nalexandra@studio.local\n420 Artisan Way\nPortfolio #' + tpl.num, 8, 88, sideW - 16, { font: fBody, size: 7.8, fill: c.badgeInk, lead: 1.55 });
        addBox(ctx, 'CORE SKILLS', 8, 134, sideW - 16, { font: fBody, size: 8, bold: true, fill: c.highlight, track: 110 });
        const skills = [['Editorial Systems', 0.95], ['Typography & Type', 0.90], ['300 DPI Prepress', 0.92], ['Brand Strategy', 0.85], ['Print Production', 0.88]];
        skills.forEach(([sk, pct], i) => {
          const sy = 144 + i * 15;
          addBox(ctx, sk, 8, sy, sideW - 16, { font: fBody, size: 7.6, fill: c.badgeInk });
          addRect(ctx, 8, sy + 6, sideW - 16, 3.2, { fill: 'rgba(255,255,255,0.22)', round: 1.5 });
          addRect(ctx, 8, sy + 6, (sideW - 16) * pct, 3.2, { fill: c.highlight, round: 1.5 });
        });
        addBox(ctx, `CERTIFICATIONS\n• Master Print Guild\n• ${dom.org} Fellow\n• CMYK Color Spec`, 8, 224, sideW - 16, { font: fBody, size: 7.6, fill: c.badgeInk, lead: 1.55 });

        // Right Main Column: Profile, Experience, Education
        addBox(ctx, 'EXECUTIVE PROFILE', mainX, 16, mainW, { font: fBody, size: 8.5, bold: true, fill: c.primary, track: 120 });
        addLine(ctx, mainX, 23, mainW, c.secondary, 0.7);
        addBox(ctx, `Multidisciplinary leader specializing in ${dom.sub.toLowerCase()} and ${dom.item.toLowerCase()}. Track record of shipping cohesive multi-page print publications, modular brand systems, and archival 300 DPI press workflows.`, mainX, 27, mainW, { font: fBody, size: 9.2, fill: c.body, lead: 1.48 });

        addBox(ctx, 'PROFESSIONAL EXPERIENCE', mainX, 62, mainW, { font: fBody, size: 8.5, bold: true, fill: c.primary, track: 120 });
        addLine(ctx, mainX, 69, mainW, c.secondary, 0.7);
        const roles = [
          [`Principal Creative Director — ${dom.org}`, '2022 – PRESENT', `Led studio publication systems, 10-color brand architectures, and seasonal flagship print runs across 40+ client deliverables.`],
          ['Senior Editorial & Print Designer — Northstar Press', '2019 – 2022', `Directed Swiss-grid annual reports, collector lookbooks, and multi-column broadsheets with 99.4% prepress QA accuracy.`],
          ['Typography & Production Lead — Foundry Collective', '2016 – 2019', `Built custom display/body font pairings, guilloché certificate templates, and automated packaging label templates.`],
        ];
        roles.forEach(([title, dates, desc], i) => {
          const ry = 74 + i * 38;
          addBox(ctx, title, mainX, ry, mainW * 0.72, { font: fHead, size: 11, bold: true, fill: c.heading });
          addBox(ctx, dates, mainX + mainW * 0.72, ry + 0.5, mainW * 0.28, { font: fBody, size: 7.8, bold: true, fill: c.primary, align: 'right' });
          addBox(ctx, desc, mainX, ry + 9, mainW, { font: fBody, size: 8.8, fill: c.body, lead: 1.45 });
        });

        addBox(ctx, 'EDUCATION & HONORS', mainX, 194, mainW, { font: fBody, size: 8.5, bold: true, fill: c.primary, track: 120 });
        addLine(ctx, mainX, 201, mainW, c.secondary, 0.7);
        addBox(ctx, `M.F.A. Graphic Design & Typography — Sterling Honors Academy\nB.A. Editorial Communication — Summa Cum Laude · Code ${dom.code}`, mainX, 206, mainW, { font: fBody, size: 9, fill: c.body, lead: 1.55 });
      });
      return true;
    }

    if (kind === 'menu') {
      await on(0, async (p) => {
        const m = 15, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.22, sendToBack: true });
        await addKitSvg(ctx, 'border', tpl.borderId, 6, 6, p.w - 12, p.h - 12, { primary: c.border, accent: c.secondary, strokeW: 2.8, stretch: true });
        await addEditorialPhotoPlate(ctx, 'culinary-bistro', p.w / 2 - 34, 15, 68, 36, { name: 'Culinary Bistro Hero Plate' });
        addBox(ctx, dom.org.toUpperCase(), m, 55, W, { font: fHead, size: 22, bold: true, fill: c.heading, align: 'center', craftMeta: { app: 'wordfx', text: dom.org.toUpperCase(), font: fHead } });
        addBox(ctx, `${tpl.name.replace(/\s*#\d+$/, '')}  ·  ${dom.sub}`, m, 68, W, { font: fBody, size: 9, italic: true, fill: c.muted, align: 'center' });
        await addBrushSwash(ctx, tpl.brushId, p.w * 0.26, 78, p.w * 0.48, 8, c.secondary);

        const tbl = PC.buildTable(PC.defaultTable({
          w: W - 8, rowH: 10.5, font: fBody, size: 9, header: true,
          headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [22, 62, 16], right: [2],
          text: `Course | House Preparation & Ingredients | Price\nStarters | Roasted Heirloom Beet, Whipped Chevre & Candied Walnut | $14\nStarters | Wild Chanterelle Veloute with Thyme Brioche Crouton | $16\nMains | Cedar-Planked Steelhead, Charred Fennel & Meyer Lemon | $32\nMains | Herb-Crusted Duck Breast, Fig Reduction & Parsnip Puree | $36\nMains | Hand-Rolled Ricotta Gnudi, Brown Butter & Sage (V) | $26\nDesserts | Honeyed Pear Galette with Chamomile Crème Fraîche | $13\nPairings | Sommelier’s Three-Glass Seasonal Flight | $28`,
        }));
        tbl.set({ left: px(m + 4), top: px(92) });
        canvas.add(tbl);

        addRect(ctx, m + 8, p.h - 50, W - 16, 26, { fill: c.surface, stroke: c.border, sw: 0.45, round: 4 });
        addBox(ctx, `CHEF’S SIGNATURE: ${dom.item.toUpperCase()}  ·  ASK YOUR SERVER ABOUT SEASONAL PAIRINGS\n(V) Vegetarian · Gluten-Free Options Available · Reservations (555) 014-8920 · Ref #${dom.code}`, m + 12, p.h - 44, W - 24, { font: fBody, size: 8.2, fill: c.body, align: 'center', lead: 1.5 });
      });
      return true;
    }

    if (kind === 'labels') {
      // 12-Up Avery-Style Product / Mailing / Event Badge Sheet (3 columns × 4 rows)
      await on(0, async (p) => {
        const cols = 3, rows = 4, mX = 11, mY = 16, gx = 5, gy = 5;
        const lw = (p.w - 2 * mX - (cols - 1) * gx) / cols;
        const lh = (p.h - mY - 12 - (rows - 1) * gy) / rows;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f8fafc', sendToBack: true });
        addBox(ctx, `✂ 12-UP PRINT & CUT LABEL SHEET  ·  ${dom.org.toUpperCase()}  ·  300 DPI`, 10, 5, p.w - 20, { font: fBody, size: 7.8, bold: true, fill: '#64748b', align: 'center', track: 90 });
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const x = mX + col * (lw + gx), y = mY + r * (lh + gy);
            const idx = r * cols + col + 1;
            addRect(ctx, x, y, lw, lh, { fill: c.paper, stroke: c.border, sw: 0.45, dash: true, round: 4 });
            addRect(ctx, x + 2, y + 2, lw - 4, 12, { fill: c.primary, round: 3 });
            addBox(ctx, dom.org.toUpperCase(), x + 4, y + 4.8, lw - 8, { font: fBody, size: 6.5, bold: true, fill: c.badgeInk, align: 'center', track: 70 });
            addBox(ctx, `${dom.tag} Reserve`, x + 4, y + 18, lw - 8, { font: fHead, size: 11.5, bold: true, fill: c.heading, align: 'center' });
            addLine(ctx, x + 10, y + 28, lw - 20, c.secondary, 0.45);
            addBox(ctx, `${dom.item}\nBatch #${dom.code}-${String(idx).padStart(2, '0')}`, x + 4, y + 32, lw - 8, { font: fBody, size: 7.2, fill: c.body, align: 'center', lead: 1.45 });
            addRect(ctx, x + 8, y + lh - 11, lw - 16, 7.5, { fill: c.surface, stroke: c.secondary, sw: 0.3, round: 2 });
            addBox(ctx, `EDITION ${String(tpl.num).padStart(4, '0')} · 300 DPI`, x + 8, y + lh - 9.2, lw - 16, { font: fBody, size: 6.2, bold: true, fill: c.primary, align: 'center' });
          }
        }
      });
      return true;
    }

    if (kind === 'banner') {
      // Wide-Format Landscape Celebration / Grand Opening Banner
      await on(0, async (p) => {
        const m = 14, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.primary, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.highlight, accent: c.badgeInk, stretch: true, opacity: 0.14, sendToBack: true });
        await addKitSvg(ctx, 'border', tpl.borderId, 7, 7, p.w - 14, p.h - 14, { primary: c.highlight, accent: c.badgeInk, strokeW: 3.2, stretch: true });
        addRect(ctx, m, 20, W, p.h - 40, { fill: c.paper, stroke: c.highlight, sw: 1.0, round: 6 });

        await addKitSvg(ctx, 'fineart', tpl.sealId, m + 10, p.h / 2 - 22, 42, 44, { primary: c.primary, accent: c.highlight });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w - m - 52, p.h / 2 - 22, 42, 44, { primary: c.primary, accent: c.highlight });

        addBox(ctx, `${dom.org.toUpperCase()}  ·  PRESENTS`, m + 54, 34, W - 108, { font: fBody, size: 10, bold: true, fill: c.primary, align: 'center', track: 160 });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), m + 54, 52, W - 108, {
          font: fHead, size: 32, bold: true, fill: c.heading, align: 'center', lead: 1.1,
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), font: fHead },
        });
        await addBrushSwash(ctx, tpl.brushId, p.w * 0.28, 108, p.w * 0.44, 11, c.secondary);
        addBox(ctx, `${dom.item}  ·  ${dom.sub}`, m + 54, 126, W - 108, { font: fBody, size: 11.5, italic: true, fill: c.body, align: 'center' });

        addRect(ctx, m + 42, p.h - 52, W - 84, 22, { fill: c.primary, round: 4 });
        addBox(ctx, `OPEN ALL WEEKEND  ·  CODE: ${dom.code}  ·  (555) 014-8920  ·  420 ARTISAN WAY`, m + 46, p.h - 45.5, W - 92, { font: fBody, size: 9.5, bold: true, fill: c.badgeInk, align: 'center', track: 90 });
      });
      return true;
    }

    if (kind === 'newspaper') {
      // Classic Multi-Column Broadsheet Newspaper with Live Oval/Contour Image Text-Wrap & 3-Line Drop Cap
      const d = PC.doc;
      const paperTitle = `THE ${dom.tag.toUpperCase()} CHRONICLE`;
      const leadStory =
        `Independent print rooms and editorial studios across the region are ushering in a remarkable renaissance in broadsheet typography—combining heritage masthead proportions, optical drop caps, and real-time contour image text-wrapping inside a single 300 DPI workspace.\n\n` +
        `This week’s cover feature from ${dom.org} highlights ${dom.item.toLowerCase()} and explores how modern designers go far beyond legacy desktop-publishing limits. Drag the center medallion anywhere across these three columns and watch the justified copy automatically curve, hyphenate, and reflow around the graphic in real time.\n\n` +
        `Editors and art directors note that pairing ${fHead} display headlines with crisp ${fBody} body columns and a unified 10-color semantic palette (${tpl.palette.name}) brings unmistakable authority to community newspapers, museum broadsheets, campus editions, and collector commemorative issues.\n\n` +
        `“When a picture, pull-quote, and multi-column story breathe together on archival newsprint, every single fold feels like a keepsake,” remarked lead curator Elena Vasquez during Tuesday’s press check at the downtown press guild.\n\n` +
        `Weekend open-press demonstrations begin Saturday morning at 420 Artisan Way, featuring live foil-seal embossing, guilloché border engraving, and custom foundry font preflighting. Readers may also double-click any placed emblem, masthead, or feature plate to re-style it live without disturbing column balance.\n\n` +
        `Across the historic arts corridor, independent bookbinders, illustrators, and neighborhood newsletters have adopted unified print palettes so mastheads, section rules, and callout boxes share exact CMYK harmony from front-page fold to back-page classifieds.\n\n` +
        `“Historically, wrapping justified three-column newspaper copy around curved artwork required tedious manual line breaks,” explained production director Marcus Chen. “Now our live wrap geometry recalculates hyphenation and optical margins instantaneously as you move or resize any illustration.”\n\n` +
        `Local typography workshops will also showcase over 130 bundled display and editorial typefaces alongside custom hand-tuned foundry originals—giving community editors, schools, and studio publishers complete creative control without subscription lock-in.\n\n` +
        `Inside Page 2, our regional dispatch continues with studio schedules, neighborhood market announcements, exhibition previews, and technical notes on preparing crisp 300 DPI CMYK press proofs for local print shops and home duplex printers alike.`;
      const storyId = PC.newStory(leadStory, {
        font: fBody, size: 8.8, lead: 1.36, typeset: 'newspaper', align: 'justify',
        indent: 2.8, gap: 1.6, hyphenate: true, dropCapLines: 3, dropCapColor: c.primary,
      });

      for (let i = 0; i < d.panels.length; i++) {
        await on(i, async (p) => {
          const m = 11, W = p.w - 2 * m;
          addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true, wrap: false });
          if (i === 0) {
            // Classic Broadsheet Double-Rule Top Border + Left/Right Ear Boxes + Single-Line Auto-Fit Nameplate
            addRect(ctx, m, 9, W, 1.4, { fill: c.heading, wrap: false });
            addRect(ctx, m, 11.2, W, 0.35, { fill: c.border, wrap: false });

            addRect(ctx, m, 13.5, 30, 18, { fill: c.surface, stroke: c.border, sw: 0.4, wrap: false });
            addBox(ctx, `WEATHER & PRESS\nClear · 68°F\n300 DPI Archival`, m + 1.5, 15.5, 27, { font: fBody, size: 6.4, fill: c.body, align: 'center', lead: 1.35 });

            const mastSize = paperTitle.length > 24 ? 14.5 : paperTitle.length > 20 ? 16.5 : 20;
            addBox(ctx, paperTitle, m + 32, 14.5, W - 64, {
              font: fHead, size: mastSize, bold: true, fill: c.heading, align: 'center', track: 25,
              craftMeta: { app: 'wordfx', text: paperTitle, font: fHead },
            });
            addBox(ctx, dom.sub.toUpperCase(), m + 32, 26.5, W - 64, { font: fBody, size: 6.6, bold: true, fill: c.muted, align: 'center', track: 90 });

            addRect(ctx, p.w - m - 30, 13.5, 30, 18, { fill: c.primary, wrap: false });
            addBox(ctx, `SPECIAL EDITION\n${dom.code}\nIssue #${String(tpl.num).padStart(4, '0')}`, p.w - m - 28.5, 15.5, 27, { font: fBody, size: 6.4, bold: true, fill: c.badgeInk, align: 'center', lead: 1.35 });

            // Dateline Folio Bar
            addRect(ctx, m, 33.5, W, 0.6, { fill: c.heading, wrap: false });
            addBox(ctx, `VOL. XCII · NO. ${String(tpl.num).padStart(3, '0')}   |   TUESDAY, DECEMBER 29, 2026   |   ${dom.org.toUpperCase()}   |   PRICE $2.50`, m, 35.2, W, { font: fBody, size: 7.2, bold: true, fill: c.body, align: 'center', track: 75 });
            addRect(ctx, m, 40.5, W, 0.9, { fill: c.heading, wrap: false });
            addRect(ctx, m, 42.1, W, 0.3, { fill: c.secondary, wrap: false });

            // Banner Headline + Editorial Deck + Byline
            addBox(ctx, `${dom.item.toUpperCase()} LEADS NEW PRINT ERA`, m, 45, W, {
              font: fHead, size: 19, bold: true, fill: c.heading, align: 'center', lead: 1.08,
            });
            addBox(ctx, `Multi-column threaded stories with real-time circular image text-wrapping, optical drop caps & 10-color palette harmony`, m + 6, 61.5, W - 12, { font: fBody, size: 8.8, italic: true, fill: c.muted, align: 'center' });
            addLine(ctx, m, 70, W, c.border, 0.35);
            addBox(ctx, `BY ELENA VASQUEZ  ·  SENIOR EDITORIAL CORRESPONDENT   |   LIVE WRAP DEMO: DRAG THE CENTER MEDALLION TO REFLOW TEXT`, m, 71.5, W, { font: fBody, size: 6.8, bold: true, fill: c.primary, align: 'center', track: 60 });
            addLine(ctx, m, 77, W, c.border, 0.35);

            // Live 3-Column Threaded Newspaper Frame
            const f1 = PC.newFrame(storyId, W, p.h - 102, 3);
            f1.set({ left: px(m), top: px(80) });
            canvas.add(f1);

            // Full-Color Illustrated Front-Page Hero Photograph Plate spanning Columns 2–3 (leaving Column 1 clean for the 3-line Drop Cap!)
            const newsScenes = ['harbor-skyline', 'press-gallery', 'coastal-lighthouse', 'swiss-exhibition', 'autumn-alpine'];
            const newsCaps = {
              'harbor-skyline': 'Harbor district at twilight ahead of Saturday’s open-press exhibition.  — PHOTO: ARCHIVAL PRESS BUREAU',
              'press-gallery': 'Main exhibition hall previewing triptych letterpress & modern print editions.  — PHOTO: ARTS DESK',
              'coastal-lighthouse': 'Coastal headland beacon illuminating the regional maritime heritage route.  — PHOTO: TRAVEL DISPATCH',
              'swiss-exhibition': 'Geometric print monograph exhibition opens Friday at the Civic Design Hall.  — PHOTO: DESIGN BUREAU',
              'autumn-alpine': 'Highland valley vistas frame the annual regional craft & bookbinders summit.  — PHOTO: FIELD DESK',
            };
            const newsScene = newsScenes[(tpl.num - 1) % newsScenes.length] || 'harbor-skyline';
            const heroW = W * 0.655, heroH = 62, heroX = p.w - m - heroW;
            await addEditorialPhotoPlate(ctx, newsScene, heroX, 81, heroW, heroH, {
              name: 'Front-Page Hero Photo',
              wrap: true, wrapShape: 'square', wrapMode: 'both',
              wrapMargin: { t: 1, r: 0, b: 10.5, l: 3.5 }, wrapJustify: true,
            });
            addRect(ctx, heroX, 81 + heroH, heroW, 8.5, { fill: c.surface, stroke: c.border, sw: 0.3, wrap: true, wrapShape: 'square', wrapMode: 'both', wrapMargin: { t: 0, r: 0, b: 2.5, l: 3.5 } });
            addBox(ctx, newsCaps[newsScene], heroX + 2.5, 81 + heroH + 1.8, heroW - 5, { font: fBody, size: 6.5, italic: true, fill: c.muted });

            // Live Circular-Wrapped Editorial Columnist Portrait Medallion (justified copy curves around circle!)
            await addEditorialPhotoPlate(ctx, 'portrait-medallion', p.w / 2 - 20, 162, 40, 40, {
              name: 'Editorial Columnist Portrait',
              wrap: true, wrapShape: 'round', wrapMode: 'both',
              wrapMargin: { t: 2.5, r: 3.5, b: 2.5, l: 3.5 }, wrapJustify: true,
            });

            // Live Square-Wrapped Editorial Pull-Quote Box in Lower-Right Column
            const pqW = 58, pqH = 38, pqX = p.w - m - pqW, pqY = p.h - 62;
            addRect(ctx, pqX, pqY, pqW, pqH, {
              fill: c.surface, stroke: c.border, sw: 0.35,
              wrap: true, wrapShape: 'square', wrapMode: 'both',
              wrapMargin: { t: 2.5, r: 3, b: 2, l: 3.5 }, wrapJustify: true,
            });
            addRect(ctx, pqX, pqY, pqW, 1.5, { fill: c.highlight, wrap: false });
            addRect(ctx, pqX, pqY + pqH - 1.2, pqW, 1.2, { fill: c.primary, wrap: false });
            addBox(ctx, `“True craftsmanship lives in the margins—when typography, image wrap, and paper tone harmonize.”`, pqX + 3.5, pqY + 4.5, pqW - 7, { font: fHead, size: 9.2, italic: true, bold: true, fill: c.heading, align: 'center', lead: 1.32 });
            addBox(ctx, `— ELENA VASQUEZ, CURATOR`, pqX + 3.5, pqY + pqH - 8.5, pqW - 7, { font: fBody, size: 6.8, bold: true, fill: c.primary, align: 'center', track: 70 });

            // Bottom Market & Edition Index Ticker Strip
            addRect(ctx, m, p.h - 19, W, 9.5, { fill: c.heading, wrap: false });
            addBox(ctx, `INSIDE TODAY:   ARTS & DESIGN P.2   ·   OPEN PRESS SCHEDULE P.2   ·   REGIONAL MARKETS +1.4%   ·   WEATHER: CLEAR 68°F`, m + 3, p.h - 16.4, W - 6, { font: fBody, size: 6.8, bold: true, fill: c.badgeInk, align: 'center', track: 75 });

            PC.flow(canvas, 0);
          } else {
            // Page 2: Inside Broadsheet Spread with Running Folio + Illustrated Conservatory Feature Photo + Briefs Box
            addBox(ctx, `${paperTitle}  ·  PAGE ${i + 1}  ·  ARTS, DESIGN & STUDIO DISPATCH`, m, 10, W, { font: fHead, size: 9.5, bold: true, fill: c.heading });
            addRect(ctx, m, 17, W, 0.9, { fill: c.heading, wrap: false });
            addRect(ctx, m, 18.5, W, 0.3, { fill: c.secondary, wrap: false });

            const fN = PC.newFrame(storyId, W, p.h - 32, 3);
            fN.set({ left: px(m), top: px(23) });
            canvas.add(fN);

            await addEditorialPhotoPlate(ctx, 'botanical-conservatory', m, 26, W * 0.62, 54, {
              name: 'Inside Feature Photo',
              wrap: true, wrapShape: 'square', wrapMode: 'both',
              wrapMargin: { t: 1, r: 3.5, b: 3.5, l: 0 }, wrapJustify: true,
            });

            const sbW = 60, sbH = 66, sbX = p.w - m - sbW, sbY = 26;
            addRect(ctx, sbX, sbY, sbW, sbH, {
              fill: c.surface, stroke: c.border, sw: 0.45,
              wrap: true, wrapShape: 'square', wrapMode: 'both',
              wrapMargin: { t: 2, r: 2, b: 3, l: 3.5 }, wrapJustify: true,
            });
            addRect(ctx, sbX, sbY, sbW, 9, { fill: c.primary, wrap: false });
            addBox(ctx, 'IN THIS EDITION', sbX + 3, sbY + 2, sbW - 6, { font: fBody, size: 7.8, bold: true, fill: c.badgeInk, align: 'center', track: 90 });
            addBox(ctx, `• Front Page: ${dom.item}\n\n• Open Studio: Sat 10 AM\n\n• 10-Color Palette: ${tpl.palette.name}\n\n• Classifieds & Notices\n\nRef: ${dom.code}-${tpl.num}`, sbX + 4, sbY + 13, sbW - 8, { font: fBody, size: 7.8, fill: c.body, lead: 1.4 });

            PC.flow(canvas, i);
          }
        });
      }
      return true;
    }

    if (kind === 'idcard') {
      // 4-Up Print-Ready Vertical Lanyard / Staff ID Card Sheet (Front + Back pairs)
      await on(0, async (p) => {
        const cw = 82, ch = 120, gx = 12, gy = 10;
        const sx = (p.w - (2 * cw + gx)) / 2, sy = 15;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#f8fafc', sendToBack: true });
        addBox(ctx, `✂ 4-UP PRINT & CUT ID BADGE / LANYARD PASS SHEET  ·  ${dom.org.toUpperCase()}  ·  300 DPI`, 10, 5, p.w - 20, { font: fBody, size: 7.5, bold: true, fill: '#64748b', align: 'center', track: 90 });
        const staff = [
          { name: 'ALEXANDRA VANCE', role: 'CREATIVE DIRECTOR', id: `${dom.code}-01`, dept: 'EXECUTIVE ACCESS' },
          { name: 'MARCUS CHEN',     role: 'LEAD ARCHITECT',    id: `${dom.code}-02`, dept: 'STUDIO PRESS' },
          { name: 'ELENA VASQUEZ',   role: 'SENIOR CURATOR',    id: `${dom.code}-03`, dept: 'EXHIBITION VIP' },
          { name: 'BACK OF PASS',    role: 'CREDENTIAL POLICY', id: `${dom.code}-BK`, dept: 'RETURN IF FOUND', isBack: true },
        ];
        for (let i = 0; i < 4; i++) {
          const col = i % 2, row = Math.floor(i / 2);
          const x = sx + col * (cw + gx), y = sy + row * (ch + gy);
          const st = staff[i];
          addRect(ctx, x, y, cw, ch, { fill: c.paper, stroke: c.border, sw: 0.5, dash: true, round: 5 });
          // Lanyard slot hole indicator
          addRect(ctx, x + cw / 2 - 7, y + 4.5, 14, 3, { fill: '#e2e8f0', stroke: c.muted, sw: 0.35, round: 1.5 });
          addRect(ctx, x + 2, y + 10, cw - 4, 22, { fill: c.primary, round: 3 });
          addRect(ctx, x + 2, y + 32, cw - 4, 1.8, { fill: c.highlight });
          addBox(ctx, dom.org.toUpperCase(), x + 5, y + 14, cw - 10, { font: fHead, size: 9.5, bold: true, fill: c.badgeInk, align: 'center' });
          addBox(ctx, st.dept, x + 5, y + 23.5, cw - 10, { font: fBody, size: 6.8, bold: true, fill: c.highlight, align: 'center', track: 100 });
          if (!st.isBack) {
            addRect(ctx, x + cw / 2 - 16, y + 38, 32, 34, { fill: c.surface, stroke: c.secondary, sw: 0.6, round: 4 });
            if (i === 0) {
              await addKitSvg(ctx, 'fineart', tpl.sealId, x + cw / 2 - 13, y + 41, 26, 28, { primary: c.primary, accent: c.highlight });
            } else {
              addBox(ctx, st.name.split(' ').map((w) => w[0]).join(''), x + cw / 2 - 16, y + 48, 32, { font: fHead, size: 18, bold: true, fill: c.primary, align: 'center' });
            }
            addBox(ctx, st.name, x + 5, y + 76, cw - 10, { font: fHead, size: 11.5, bold: true, fill: c.heading, align: 'center' });
            addBox(ctx, st.role, x + 5, y + 84.5, cw - 10, { font: fBody, size: 7.5, bold: true, fill: c.primary, align: 'center', track: 85 });
            addLine(ctx, x + 12, y + 92, cw - 24, c.secondary, 0.4);
            addBox(ctx, `ID: ${st.id}  ·  VALID 2026`, x + 5, y + 94.5, cw - 10, { font: fBody, size: 7.2, fill: c.muted, align: 'center' });
            // Procedural crisp barcode strip
            for (let b = 0; b < 22; b++) {
              const bw = (b % 3 === 0) ? 1.4 : 0.7;
              addRect(ctx, x + 14 + b * 2.45, y + 103, bw, 11, { fill: c.heading });
            }
          } else {
            addBox(ctx, `OFFICIAL STUDIO CREDENTIAL\n\nThis identification pass remains the property of ${dom.org}. Must be worn visibly inside studio and exhibition halls.\n\nIf found, please return to:\n420 Artisan Way\n(555) 014-8920\nRef #${dom.code}-${tpl.num}`, x + 7, y + 42, cw - 14, { font: fBody, size: 7.8, fill: c.body, align: 'center', lead: 1.5 });
            addRect(ctx, x + 10, y + ch - 18, cw - 20, 11, { fill: c.surface, stroke: c.border, sw: 0.35, round: 2 });
            addBox(ctx, `AUTHORIZED SIGNATURE`, x + 10, y + ch - 14.5, cw - 20, { font: fBody, size: 6.5, fill: c.muted, align: 'center' });
          }
        }
      });
      return true;
    }

    if (kind === 'realestate') {
      // Luxury Real Estate Property Listing & Open House Sheet
      await on(0, async (p) => {
        const m = 13, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        addRect(ctx, 0, 0, p.w, 38, { fill: c.primary });
        addRect(ctx, 0, 38, p.w, 2.2, { fill: c.highlight });
        addBox(ctx, `EXCLUSIVE LISTING  ·  OPEN HOUSE SUNDAY 1–4 PM`, m, 7, W - 54, { font: fBody, size: 8.2, bold: true, fill: c.highlight, track: 120 });
        addBox(ctx, `420 Artisan Estate Way`, m, 16, W - 54, { font: fHead, size: 22, bold: true, fill: c.badgeInk, craftMeta: { app: 'wordfx', text: '420 Artisan Estate Way', font: fHead } });
        addRect(ctx, p.w - m - 48, 8, 48, 22, { fill: c.highlight, round: 4 });
        addBox(ctx, `$1,245,000\nOFFERED AT`, p.w - m - 46, 11, 44, { font: fHead, size: 12, bold: true, fill: c.heading, align: 'center', lead: 1.25 });

        // Hero Property Photograph Plate + Side Botanical Courtyard Plate
        const mainW = W * 0.65, sideW = W - mainW - 5, heroH = 92;
        addRect(ctx, m, 46, mainW, heroH, { fill: c.surface, stroke: c.border, sw: 0.45, round: 3 });
        await addEditorialPhotoPlate(ctx, 'luxury-villa', m + 3, 49, mainW - 6, heroH - 14, { name: 'Hero Residence Photo' });
        addBox(ctx, `ARCHITECTURAL RESIDENCE · ${dom.tag.toUpperCase()} DISTRICT`, m + 5, 46 + heroH - 9, mainW - 10, { font: fBody, size: 7.2, bold: true, fill: c.muted, track: 80 });

        addRect(ctx, m + mainW + 5, 46, sideW, 43.5, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
        await addEditorialPhotoPlate(ctx, 'botanical-conservatory', m + mainW + 7, 48, sideW - 4, 39.5, { name: 'Garden Courtyard Photo' });
        addRect(ctx, m + mainW + 5, 94.5, sideW, 43.5, { fill: c.primary, round: 3 });
        addBox(ctx, `HIGHLIGHTS\n• Chef’s Stone Kitchen\n• Sunlit Atrium\n• Private Garden\n• 3-Car Studio Garage`, m + mainW + 9, 99, sideW - 8, { font: fBody, size: 7.8, fill: c.badgeInk, lead: 1.48 });

        // 4-Column Property Spec Bar
        const spY = 144, spW = (W - 9) / 4;
        const specs = [['4 BEDS', 'Primary Suite'], ['3.5 BATHS', 'Heated Stone'], ['3,420 SF', 'Living Area'], ['0.42 AC', 'Landscaped']];
        specs.forEach(([v, l], i) => {
          const sx = m + i * (spW + 3);
          addRect(ctx, sx, spY, spW, 24, { fill: c.surface, stroke: c.border, sw: 0.4, round: 3 });
          addBox(ctx, v, sx + 2, spY + 4, spW - 4, { font: fHead, size: 12.5, bold: true, fill: c.heading, align: 'center' });
          addBox(ctx, l, sx + 2, spY + 14.5, spW - 4, { font: fBody, size: 7.4, fill: c.muted, align: 'center' });
        });

        // Property Description
        addBox(ctx, `TIMELESS ARCHITECTURAL LIVING`, m, 175, W, { font: fHead, size: 13.5, bold: true, fill: c.primary });
        addLine(ctx, m, 183, W, c.secondary, 0.55);
        addBox(ctx, `Presented by ${dom.org}, this custom-crafted residence blends soaring timber ceilings, gallery-grade natural light, and serene indoor-outdoor entertaining terraces. Recently updated with bespoke millwork, radiant stone floors, and a detached garden studio ideal for creative work or guests.`, m, 187, W, { font: fBody, size: 9.4, fill: c.body, lead: 1.52 });

        // Agent Contact Bar
        addRect(ctx, m, p.h - 46, W, 32, { fill: c.surface, stroke: c.primary, sw: 0.65, round: 4 });
        addRect(ctx, m + 4, p.h - 42, 24, 24, { fill: c.primary, round: 12 });
        addBox(ctx, 'AV', m + 4, p.h - 35.5, 24, { font: fHead, size: 13, bold: true, fill: c.badgeInk, align: 'center' });
        addBox(ctx, `ALEXANDRA VANCE-STERLING  ·  MANAGING BROKER\n${dom.org} Real Estate  ·  Direct (555) 014-8920  ·  MLS #${dom.code}-${tpl.num}\nSchedule a Private Showing Today  ·  300 DPI Listing Sheet`, m + 33, p.h - 41, W - 38, { font: fBody, size: 8.6, fill: c.body, lead: 1.48 });
      });
      return true;
    }

    if (kind === 'pricelist') {
      // Salon, Spa, Studio & Service Rate Sheet
      await on(0, async (p) => {
        const m = 15, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.20, sendToBack: true });
        await addKitSvg(ctx, 'border', tpl.borderId, 6, 6, p.w - 12, p.h - 12, { primary: c.border, accent: c.secondary, strokeW: 2.6, stretch: true });
        await addKitSvg(ctx, 'fineart', tpl.sealId, p.w / 2 - 17, 14, 34, 28, { primary: c.primary, accent: c.highlight });
        addBox(ctx, dom.org.toUpperCase(), m, 44, W, { font: fHead, size: 21, bold: true, fill: c.heading, align: 'center', craftMeta: { app: 'wordfx', text: dom.org.toUpperCase(), font: fHead } });
        addBox(ctx, `OFFICIAL SERVICE MENU & PRICE LIST  ·  ${dom.sub}`, m, 58, W, { font: fBody, size: 8.6, italic: true, fill: c.muted, align: 'center' });
        await addBrushSwash(ctx, tpl.brushId, p.w * 0.26, 67, p.w * 0.48, 8, c.secondary);

        const tbl = PC.buildTable(PC.defaultTable({
          w: W - 6, rowH: 10, font: fBody, size: 9, header: true,
          headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [24, 56, 20], right: [2],
          text: `Category | Service / Studio Package | Rate\nSignature | ${dom.item} (Full Session) | $145\nSignature | Custom Consultation & Proofing Suite | $95\nSpecialty | Archival 300 DPI Press Package (250 Qty) | $240\nSpecialty | Full 10-Color Brand & Stationery Refresh | $380\nAdd-Ons | Express 24-Hour Studio Turnaround | $55\nAdd-Ons | Embossed Gold Foil Seal Finishing | $45`,
        }));
        tbl.set({ left: px(m + 3), top: px(80) });
        canvas.add(tbl);

        // Highlighted Best-Value VIP Bundle Box
        const vy = p.h - 76;
        addRect(ctx, m + 6, vy, W - 12, 34, { fill: c.primary, round: 5 });
        addRect(ctx, m + 6, vy, W - 12, 2.2, { fill: c.highlight });
        addBox(ctx, `★ SEASONAL VIP ALL-INCLUSIVE PACKAGE — $495 (SAVE 20%)`, m + 10, vy + 5, W - 20, { font: fHead, size: 12.5, bold: true, fill: c.highlight, align: 'center' });
        addBox(ctx, `Includes Signature Session, Full 10-Color Suite, and Foil Seal Finishing · Mention Code ${dom.code}`, m + 10, vy + 18, W - 20, { font: fBody, size: 8.6, fill: c.badgeInk, align: 'center' });

        addBox(ctx, `HOURS: TUE–SAT 9 AM – 6 PM  ·  BOOKING (555) 014-8920  ·  420 ARTISAN WAY  ·  EDITION #${tpl.num}`, m, p.h - 26, W, { font: fBody, size: 8, fill: c.muted, align: 'center' });
      });
      return true;
    }

    if (kind === 'bookcover') {
      // Full Print-Ready Wrap-Around Book Jacket (Landscape: Back Cover | Spine | Front Cover)
      await on(0, async (p) => {
        const spineW = 20, covW = (p.w - spineW) / 2, m = 12;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.primary, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.highlight, accent: c.badgeInk, stretch: true, opacity: 0.14, sendToBack: true });
        // Spine panel + dashed fold lines
        addRect(ctx, covW, 0, spineW, p.h, { fill: c.heading });
        addRect(ctx, covW - 0.2, 0, 0.4, p.h, { fill: c.highlight });
        addRect(ctx, covW + spineW - 0.2, 0, 0.4, p.h, { fill: c.highlight });
        addBox(ctx, dom.tag.toUpperCase(), covW + 1, 22, spineW - 2, { font: fHead, size: 9, bold: true, fill: c.highlight, align: 'center' });
        addBox(ctx, `VOL.\n${String(tpl.num).padStart(2, '0')}`, covW + 1, p.h / 2 - 12, spineW - 2, { font: fHead, size: 11, bold: true, fill: c.badgeInk, align: 'center', lead: 1.25 });
        addBox(ctx, `PRESS\n2026`, covW + 1, p.h - 28, spineW - 2, { font: fBody, size: 7, bold: true, fill: c.highlight, align: 'center', lead: 1.3 });

        // Back Cover (Left)
        addRect(ctx, m, m, covW - 2 * m, p.h - 2 * m, { fill: c.paper, stroke: c.highlight, sw: 0.65, round: 3 });
        addBox(ctx, `“A MASTERWORK OF MODERN CRAFT & EDITORIAL VISION.”`, m + 8, 26, covW - 2 * m - 16, { font: fHead, size: 11.5, italic: true, bold: true, fill: c.heading, align: 'center', lead: 1.35 });
        addLine(ctx, m + 22, 52, covW - 2 * m - 44, c.secondary, 0.6);
        addBox(ctx, `From ${dom.org} comes an authoritative archival volume exploring ${dom.item.toLowerCase()} and ${dom.sub.toLowerCase()}.\n\nFeaturing richly illustrated plates, 10-color palette studies, and timeless typographic craftsmanship prepared at 300 DPI press resolution.`, m + 10, 60, covW - 2 * m - 20, { font: fBody, size: 9, fill: c.body, align: 'left', lead: 1.55 });
        // ISBN Barcode Box on Back Cover
        addRect(ctx, m + 10, p.h - 44, 42, 24, { fill: '#ffffff', stroke: '#cbd5e1', sw: 0.4, round: 2 });
        addBox(ctx, `ISBN 978-1-${String(10000 + tpl.num)}-0`, m + 11, p.h - 42, 40, { font: fBody, size: 6.2, bold: true, fill: '#0f172a', align: 'center' });
        for (let b = 0; b < 18; b++) addRect(ctx, m + 13 + b * 2.0, p.h - 35, (b % 3 === 0 ? 1.2 : 0.6), 12, { fill: '#0f172a' });

        // Front Cover (Right)
        const fx = covW + spineW;
        const bcScenes = ['coastal-lighthouse', 'autumn-alpine', 'press-gallery', 'swiss-exhibition', 'harbor-skyline'];
        await addKitSvg(ctx, 'border', tpl.borderId, fx + 7, 7, covW - 14, p.h - 14, { primary: c.highlight, accent: c.badgeInk, strokeW: 2.6, stretch: true });
        addBox(ctx, `${dom.org.toUpperCase()}  ·  COLLECTOR EDITION`, fx + m, 18, covW - 2 * m, { font: fBody, size: 7.8, bold: true, fill: c.highlight, align: 'center', track: 130 });
        await addEditorialPhotoPlate(ctx, bcScenes[tpl.num % bcScenes.length], fx + 15, 30, covW - 30, 78, { name: 'Book Front Cover Illustration' });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), fx + m, 114, covW - 2 * m, {
          font: fHead, size: 20, bold: true, fill: c.badgeInk, align: 'center', lead: 1.12,
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), font: fHead },
        });
        await addBrushSwash(ctx, tpl.brushId, fx + 24, 150, covW - 48, 9, c.highlight);
        addBox(ctx, `BY ALEXANDRA VANCE-STERLING`, fx + m, p.h - 30, covW - 2 * m, { font: fBody, size: 9.5, bold: true, fill: c.highlight, align: 'center', track: 120 });
      });
      return true;
    }

    if (kind === 'magcover') {
      // Newsstand Glossy Magazine Cover
      await on(0, async (p) => {
        const m = 13, W = p.w - 2 * m;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.24, sendToBack: true });
        // Massive Newsstand Masthead
        addRect(ctx, 0, 0, p.w, 12, { fill: c.primary });
        addBox(ctx, `ISSUE ${String(tpl.num).padStart(4, '0')}  ·  WINTER 2026  ·  THE COLLECTOR’S PRINT EDITION`, m, 3.2, W, { font: fBody, size: 7.5, bold: true, fill: c.badgeInk, align: 'center', track: 130 });
        addBox(ctx, dom.tag.toUpperCase(), m, 14, W, {
          font: fHead, size: 46, bold: true, fill: c.heading, align: 'center', track: 60,
          craftMeta: { app: 'wordfx', text: dom.tag.toUpperCase(), font: fHead },
        });
        addLine(ctx, m, 45, W, c.primary, 1.0);

        // Hero Centerpiece Editorial Gallery Art Plate + Left/Right Newsstand Cover Teasers
        await addEditorialPhotoPlate(ctx, 'press-gallery', p.w * 0.16, 54, p.w * 0.68, 128, { name: 'Magazine Cover Feature Photo' });

        // Left Cover Teasers
        addRect(ctx, m, 56, 56, 10, { fill: c.highlight, round: 2 });
        addBox(ctx, 'EXCLUSIVE FEATURE', m + 2, 58.2, 52, { font: fBody, size: 7.2, bold: true, fill: c.heading, align: 'center', track: 80 });
        addBox(ctx, `${dom.item}\n\nInside the studio redefining 300 DPI print craft.`, m, 70, 58, { font: fHead, size: 11.5, bold: true, fill: c.heading, lead: 1.25 });

        addBox(ctx, `SPECIAL REPORT\n10-Color Palettes & Type Pairing Secrets`, m, 134, 56, { font: fBody, size: 8.8, bold: true, fill: c.primary, lead: 1.38 });

        // Right Cover Teasers
        addBox(ctx, `PLUS INSIDE:\n\n• 40+ New Studio Layouts\n• Master Brush & Seal Guide\n• ${dom.org} Profile`, p.w - m - 56, 62, 56, { font: fBody, size: 8.8, bold: true, fill: c.body, align: 'right', lead: 1.45 });

        // Bottom Feature Headline Banner + Newsstand Barcode
        addRect(ctx, m, p.h - 56, W - 46, 36, { fill: c.primary, round: 4 });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), m + 6, p.h - 51, W - 58, { font: fHead, size: 16, bold: true, fill: c.badgeInk, lead: 1.15 });
        addBox(ctx, dom.sub, m + 6, p.h - 30, W - 58, { font: fBody, size: 8.5, italic: true, fill: c.highlight });

        addRect(ctx, p.w - m - 41, p.h - 56, 41, 36, { fill: '#ffffff', stroke: c.border, sw: 0.4, round: 3 });
        addBox(ctx, `$9.95 US`, p.w - m - 40, p.h - 53, 39, { font: fBody, size: 7.2, bold: true, fill: '#0f172a', align: 'center' });
        for (let b = 0; b < 16; b++) addRect(ctx, p.w - m - 37 + b * 2.1, p.h - 44, (b % 3 === 0 ? 1.2 : 0.6), 19, { fill: '#0f172a' });
      });
      return true;
    }

    if (kind === 'rollup') {
      // Vertical Trade-Show / Retractable Standee Banner
      await on(0, async (p) => {
        const bw = p.w * 0.56, bx = (p.w - bw) / 2, m = 9;
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#e2e8f0', sendToBack: true });
        addBox(ctx, `RETRACTABLE ROLL-UP STANDEE PREVIEW (PROPORTIONAL 300 DPI)`, 10, 4, p.w - 20, { font: fBody, size: 7.4, bold: true, fill: '#475569', align: 'center', track: 90 });
        // Standee Body
        addRect(ctx, bx, 12, bw, p.h - 24, { fill: c.paper, stroke: c.border, sw: 0.7 });
        addRect(ctx, bx, 12, bw, 66, { fill: c.primary });
        addRect(ctx, bx, 78, bw, 3, { fill: c.highlight });
        addBox(ctx, dom.org.toUpperCase(), bx + m, 20, bw - 2 * m, { font: fBody, size: 8.5, bold: true, fill: c.highlight, align: 'center', track: 130 });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), bx + m, 32, bw - 2 * m, {
          font: fHead, size: 19, bold: true, fill: c.badgeInk, align: 'center', lead: 1.12,
          craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), font: fHead },
        });
        await addKitSvg(ctx, 'fineart', tpl.artId, bx + 14, 88, bw - 28, 72, { primary: c.primary, accent: c.highlight });
        addBox(ctx, `✓  ${dom.item}\n✓  Archival 300 DPI CMYK Press Quality\n✓  10-Color Custom Brand Palette\n✓  Visit Booth #${String(tpl.num).padStart(3, '0')} Today`, bx + m + 4, 168, bw - 2 * m - 8, { font: fBody, size: 9.2, bold: true, fill: c.body, lead: 1.65 });
        addRect(ctx, bx, p.h - 46, bw, 34, { fill: c.heading });
        addBox(ctx, `CODE: ${dom.code}  ·  (555) 014-8920\n${dom.sub}`, bx + m, p.h - 39, bw - 2 * m, { font: fBody, size: 8.5, bold: true, fill: c.badgeInk, align: 'center', lead: 1.5 });
      });
      return true;
    }

    if (kind === 'legal') {
      // Legal & Law Pack: 28-Line Numbered Pleading Paper (Double Vertical Left Rule + Right Rule + Hole-Punch Safe)
      await on(0, async (p) => {
        addRect(ctx, 0, 0, p.w, p.h, { fill: '#ffffff', sendToBack: true });
        const lx = 25.4, rx = p.w - 12.7; // Standard 1.0" Left Double Rule & 0.5" Right Single Rule
        const contentX = lx + 4.5, contentW = rx - contentX - 3;

        // Standard Double Vertical Left Margin Rule + Single Right Margin Rule (tagged for 1-click toggle!)
        addRect(ctx, lx, 10, 0.4, p.h - 20, { fill: '#0f172a' }).set({ isLegalMarginObj: true });
        addRect(ctx, lx + 1.4, 10, 0.4, p.h - 20, { fill: '#0f172a' }).set({ isLegalMarginObj: true });
        addRect(ctx, rx, 10, 0.3, p.h - 20, { fill: '#64748b' }).set({ isLegalMarginObj: true });

        if (tpl.layout === 'legal-brief-2hole') {
          // Top 2-Hole Legal Acco Fastener Safe Clearance Guide (0.90" top margin)
          addLine(ctx, 8, 22.8, p.w - 16, '#dc2626', 0.35).set({ isPunchLegalGuide: true, excludeFromExport: true });
          addBox(ctx, '◯  2-HOLE LEGAL TOP FASTENER SAFE CLEARANCE (2.75" SPACING · 0.90" MARGIN)  ◯', 14, 10.5, p.w - 28, { font: 'Segoe UI', size: 6.8, bold: true, fill: '#dc2626', align: 'center', track: 60 }).set({ isPunchLegalGuide: true, excludeFromExport: true });
        }

        // Exact 1–28 Court Pleading Line Numbers on Left Margin (tagged for 1-click toggle!)
        const topY = 25.4, stepMm = (p.h - 50.8) / 28;
        for (let ln = 1; ln <= 28; ln++) {
          const y = topY + (ln - 1) * stepMm;
          addBox(ctx, String(ln), 11, y, 12, { font: 'Times New Roman', size: 10, fill: '#334155', align: 'right' }).set({ isLegalLineNumObj: true });
        }

        if (tpl.layout === 'contract-clauses') {
          addBox(ctx, `MASTER SERVICES & NON-DISCLOSURE AGREEMENT`, contentX, topY, contentW, { font: 'Times New Roman', size: 13.5, bold: true, fill: '#0f172a', align: 'center', track: 40 });
          addLine(ctx, contentX, topY + 7, contentW, '#0f172a', 0.65);
          addLine(ctx, contentX, topY + 8.3, contentW, '#0f172a', 0.3);
          addBox(ctx, `THIS AGREEMENT (“Agreement”) is entered into as of December 29, 2026, by and between ${dom.org} (“Provider”) and the undersigned Client (“Client”).\n\n1. SCOPE OF SERVICES. Provider shall deliver ${dom.item.toLowerCase()} in accordance with archival 300 DPI specifications and agreed milestone schedules.\n\n2. CONFIDENTIALITY & INTELLECTUAL PROPERTY. All proprietary drafts, typography, source layouts, and trade secrets disclosed hereunder shall remain strictly confidential for a term of five (5) years.\n\n3. COMPENSATION & PAYMENT TERMS. Invoices are due net thirty (30) days from receipt. Reference Code: ${dom.code}-${tpl.num}.\n\n4. GOVERNING LAW & ENTIRE AGREEMENT. This Agreement constitutes the complete understanding between the parties and supersedes all prior discussions.`, contentX, topY + 14, contentW, { font: 'Times New Roman', size: 11, fill: '#0f172a', lead: 1.72, align: 'justify' });
          const sy = p.h - 52;
          addLine(ctx, contentX, sy, 68, '#0f172a', 0.5);
          addBox(ctx, `Authorized Signature — ${dom.org}\nDate: ___________________`, contentX, sy + 2, 68, { font: 'Times New Roman', size: 9.5, fill: '#334155', lead: 1.5 });
          addLine(ctx, contentX + contentW - 68, sy, 68, '#0f172a', 0.5);
          addBox(ctx, `Client Signature & Title\nInitials: _____  Date: __________`, contentX + contentW - 68, sy + 2, 68, { font: 'Times New Roman', size: 9.5, fill: '#334155', lead: 1.5 });
        } else {
          // Classic Court Pleading Caption Block (Lines 1–14) + Double-Spaced Pleading Body (Lines 15–28)
          addBox(ctx, `ALEXANDRA VANCE-STERLING, ESQ. (SBN 294810)\n${dom.org.toUpperCase()} LEGAL COUNSEL\n420 Artisan Way, Suite 400\nTelephone: (555) 014-8920\nAttorney for Plaintiff`, contentX, topY, contentW * 0.65, { font: 'Times New Roman', size: 10.5, fill: '#0f172a', lead: 1.55 });
          addBox(ctx, `SUPERIOR COURT OF THE STATE\nCOUNTY OF METROPOLITAN DISTRICT`, contentX, topY + stepMm * 6.8, contentW, { font: 'Times New Roman', size: 11.5, bold: true, fill: '#0f172a', align: 'center', lead: 1.45 });

          const capY = topY + stepMm * 10;
          const capW = contentW * 0.56;
          addBox(ctx, `${dom.org.toUpperCase()},\n        Plaintiff,\n    v.\nRESPONDENT PARTY, INC.,\n        Defendant.`, contentX, capY, capW - 4, { font: 'Times New Roman', size: 10.5, fill: '#0f172a', lead: 1.55 });
          addLine(ctx, contentX, capY + stepMm * 4.7, capW, '#0f172a', 0.5);
          addBox(ctx, `)\n)\n)\n)\n)`, contentX + capW - 2, capY, 6, { font: 'Times New Roman', size: 10.5, fill: '#0f172a', lead: 1.55 });
          addBox(ctx, `Case No. ${dom.code}-2026-${String(tpl.num).padStart(4, '0')}\n\nNOTICE OF MOTION & MEMORANDUM OF POINTS AND AUTHORITIES\n\nDate: January 15, 2027\nTime: 9:00 a.m. · Dept. 12`, contentX + capW + 6, capY, contentW - capW - 6, { font: 'Times New Roman', size: 9.8, bold: true, fill: '#0f172a', lead: 1.45 });

          addBox(ctx, `TO ALL PARTIES AND THEIR ATTORNEYS OF RECORD:\n\nPLEASE TAKE NOTICE that on the date and time set forth above, Plaintiff will move the Court for an order granting the relief requested herein. This pleading is formatted to standard 28-line numbered double-rule legal margin specifications (1.0" left double line, 0.5" right margin, 12pt double-spaced).\n\nDated: December 29, 2026                    By: __________________________________\n                                                            Alexandra Vance-Sterling, Esq.`, contentX, topY + stepMm * 16.5, contentW, { font: 'Times New Roman', size: 11, fill: '#0f172a', lead: 1.98 });
        }

        addLine(ctx, contentX, p.h - 17, contentW, '#64748b', 0.4);
        addBox(ctx, `${tpl.name.toUpperCase()}  —  PAGE 1 OF 1`, contentX, p.h - 14.5, contentW, { font: 'Times New Roman', size: 8.8, fill: '#475569', align: 'center' });
      });
      return true;
    }

    if (kind === 'bizpack') {
      // Coordinated Business Consistency Packs (2-Page Brand Kit OR 3-Hole Binder-Safe SOP / Minutes)
      const d = PC.doc;
      const safeL = 23; // 0.90" Left 3-Hole Binder Safe Margin!
      for (let i = 0; i < d.panels.length; i++) {
        await on(i, async (p) => {
          const mR = 14, W = p.w - safeL - mR;
          addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
          // Subtle 3-hole binder clearance guide on left margin
          addLine(ctx, 21.6, 8, 0.1, '#cbd5e1', 0.35);
          [p.h / 2 - 108, p.h / 2, p.h / 2 + 108].forEach((hy) => {
            addRect(ctx, 9.7, hy - 3, 6, 6, { fill: '#f1f5f9', stroke: '#cbd5e1', sw: 0.35, round: 3 });
          });

          addRect(ctx, 0, 0, p.w, 34, { fill: c.primary });
          addRect(ctx, 0, 34, p.w, 2.2, { fill: c.highlight });
          addBox(ctx, dom.org.toUpperCase(), safeL, 7, W - 36, { font: fHead, size: 17, bold: true, fill: c.badgeInk });
          addBox(ctx, i === 0 ? `${tpl.name}  ·  3-HOLE BINDER SAFE (0.90" LEFT)` : `${dom.org.toUpperCase()}  ·  COORDINATED INVOICE & LEDGER (PAGE 2)`, safeL, 21, W - 36, { font: fBody, size: 7.8, fill: c.highlight, track: 60 });
          await addKitSvg(ctx, 'fineart', tpl.sealId, p.w - mR - 24, 5, 24, 24, { primary: c.highlight, accent: c.badgeInk });

          if (i === 0) {
            const tbl = PC.buildTable(PC.defaultTable({
              w: W, rowH: 9.5, font: fBody, size: 8.8, header: true,
              headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [22, 34, 22, 22], right: [],
              text: `Doc ID | Document Title / Policy | Owner | Status\n${dom.code}-01 | ${dom.item} Standard Procedure | Operations | Active v2.0\n${dom.code}-02 | Brand Palette & Typography Spec | Creative Dir. | Approved\n${dom.code}-03 | 300 DPI Print QA & Prepress Checklist | Production | Verified`,
            }));
            tbl.set({ left: px(safeL), top: px(44) });
            canvas.add(tbl);

            addBox(ctx, `1. PURPOSE & CONSISTENCY STANDARD`, safeL, 96, W, { font: fHead, size: 12, bold: true, fill: c.heading });
            addLine(ctx, safeL, 103, W, c.secondary, 0.55);
            addBox(ctx, `This coordinated business pack ensures every document issued by ${dom.org} shares identical 10-color palette roles (${activePal.name}), paired ${fHead} + ${fBody} typography, and 0.90" left-margin clearance so 3-hole binder punching never obscures text or tables.\n\n2. ACTION ITEMS & APPROVALS\n• Verify brand header, crest emblem, and contact footer match Page 2 Invoice.\n• Archive signed copy in central operations binder (3-hole punch aligned on left).`, safeL, 108, W, { font: fBody, size: 9.5, fill: c.body, lead: 1.58 });

            addRect(ctx, safeL, p.h - 46, W, 28, { fill: c.surface, stroke: c.border, sw: 0.45, round: 4 });
            addBox(ctx, `APPROVED BY: ________________________   TITLE: ___________________   DATE: 12/29/2026\n${dom.org}  ·  420 Artisan Way  ·  (555) 014-8920  ·  Ref #${dom.code}-${tpl.num}`, safeL + 6, p.h - 40, W - 12, { font: fBody, size: 8.2, fill: c.body, lead: 1.65 });
          } else {
            // Page 2: Matching Coordinated Invoice using exact same Palette, Fonts & Crest!
            const invTbl = PC.buildTable(PC.defaultTable({
              w: W, rowH: 10, font: fBody, size: 9, header: true,
              headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [48, 14, 18, 20], right: [1, 2, 3],
              text: `Coordinated Business Pack Line Item | Qty | Rate | Total\n${dom.item} | 1 | $480.00 | $480.00\nMatched Stationery & SOP Print Run | 100 | $2.20 | $220.00\n3-Hole Punched Archival Binder Set | 10 | $14.00 | $140.00\nTOTAL DUE (NET 30) | | | $840.00`,
            }));
            invTbl.set({ left: px(safeL), top: px(46) });
            canvas.add(invTbl);
            addBox(ctx, `CONSISTENCY CHECK: Page 1 (SOP / Letterhead) and Page 2 (Invoice) automatically share the exact same 10-Color Palette, Display/Body Fonts, Crest Emblem, and 3-Hole Binder Safe Margins.`, safeL, 108, W, { font: fBody, size: 9.2, italic: true, fill: c.muted, lead: 1.5 });
          }
        });
      }
      return true;
    }

    if (kind === 'school') {
      // School Projects Pack (3-Hole Binder Safe: Science Fair / Lab Report / MLA Essay / Study Rubric)
      await on(0, async (p) => {
        const safeL = 23, mR = 14, W = p.w - safeL - mR;
        addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
        // 3-hole binder punch indicators on left margin so students never write into punch holes
        [p.h / 2 - 108, p.h / 2, p.h / 2 + 108].forEach((hy) => {
          addRect(ctx, 9.7, hy - 3, 6, 6, { fill: '#f1f5f9', stroke: '#cbd5e1', sw: 0.35, round: 3 });
        });

        addRect(ctx, safeL, 12, W, 28, { fill: c.primary, round: 4 });
        addBox(ctx, tpl.name.toUpperCase(), safeL + 6, 16, W - 12, { font: fHead, size: 16, bold: true, fill: c.badgeInk });
        addBox(ctx, `STUDENT PROJECT PACK  ·  3-HOLE BINDER SAFE (0.90" LEFT MARGIN)  ·  300 DPI`, safeL + 6, 29, W - 12, { font: fBody, size: 7.4, bold: true, fill: c.highlight, track: 80 });

        // Student Metadata Grid
        addRect(ctx, safeL, 45, W, 22, { fill: c.surface, stroke: c.border, sw: 0.45, round: 3 });
        addBox(ctx, `Student Name: _________________________    Course / Subject: _______________________\nTeacher: ______________________________    Period: _______    Date: Dec 29, 2026`, safeL + 5, 49, W - 10, { font: fBody, size: 8.6, fill: c.body, lead: 1.65 });

        if (tpl.layout === 'mla-research-essay') {
          addBox(ctx, `THESIS STATEMENT & RESEARCH QUESTION`, safeL, 74, W, { font: fHead, size: 11.5, bold: true, fill: c.primary });
          addRect(ctx, safeL, 82, W, 24, { fill: '#ffffff', stroke: c.secondary, sw: 0.55, round: 3 });
          addBox(ctx, `Write your central claim or research question here (1–2 clear, arguable sentences).`, safeL + 5, 87, W - 10, { font: fBody, size: 9.2, italic: true, fill: c.muted });
          addBox(ctx, `I. INTRODUCTION & HISTORICAL CONTEXT\n    A. Opening Hook & Background\n    B. Key Definitions & Scope\n\nII. PRIMARY EVIDENCE & ANALYSIS\n    A. Source #1 Supporting Argument & Citation\n    B. Source #2 Data Comparison & Counterargument\n\nIII. CONCLUSION & WORKS CITED (MLA / APA FORMAT)\n    • Author Last, First. Title of Source. Publisher, 2026.`, safeL, 114, W, { font: fBody, size: 9.8, fill: c.body, lead: 1.62 });
        } else {
          // Science Fair / Lab Report / Grading Rubric Table
          addBox(ctx, `1. HYPOTHESIS & OBJECTIVE`, safeL, 74, W, { font: fHead, size: 11.5, bold: true, fill: c.primary });
          addBox(ctx, `State what you expect to observe and why. Keep all charts and notes to the right of the 0.90" binder margin so 3-hole punching preserves your work cleanly.`, safeL, 82, W, { font: fBody, size: 9.2, fill: c.body, lead: 1.48 });

          const tbl = PC.buildTable(PC.defaultTable({
            w: W, rowH: 10, font: fBody, size: 8.8, header: true,
            headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [18, 28, 28, 26], right: [],
            text: `Trial / Step | Variable / Input | Measured Result | Observation Notes\nTrial 1 | Control Baseline | 24.5 units | Steady initial response\nTrial 2 | +10% Adjustment | 31.2 units | Clear upward trend\nTrial 3 | +20% Adjustment | 38.9 units | Repeatable peak output\nSummary | Average Delta | +7.2 / step | Hypothesis supported`,
          }));
          tbl.set({ left: px(safeL), top: px(102) });
          canvas.add(tbl);

          addBox(ctx, `2. CONCLUSION & GRADING RUBRIC`, safeL, 168, W, { font: fHead, size: 11.5, bold: true, fill: c.primary });
          addRect(ctx, safeL, 176, W, 54, { fill: c.surface, stroke: c.border, sw: 0.45, round: 4 });
          addBox(ctx, `Summarize your findings, potential sources of error, and next experiment ideas:\n\n_____________________________________________________________________________\n_____________________________________________________________________________`, safeL + 5, 181, W - 10, { font: fBody, size: 9, fill: c.body, lead: 1.65 });
          addBox(ctx, `SCORE:  ____ / 100     ☐ Exemplary (90–100)   ☐ Proficient (80–89)   ☐ Developing (70–79)`, safeL, p.h - 24, W, { font: fBody, size: 8.6, bold: true, fill: c.primary, align: 'center' });
        }
      });
      return true;
    }

    // Posters, Signs & Promotional Flyers — distinct structural layout archetypes!
    await on(0, async (p) => {
      const m = 15, W = p.w - 2 * m;
      addRect(ctx, 0, 0, p.w, p.h, { fill: c.paper, sendToBack: true });
      if (tpl.layout === '3up-tickets') {
        // Distinct Design: 3-Up Perforated Event Tickets Sheet with Tear-Off Stub & Barcode
        const th = 76, gy = 9, sy = 16, stubW = 54;
        addBox(ctx, `✂ 3-UP PERFORATED EVENT TICKETS  ·  ${dom.org.toUpperCase()}  ·  300 DPI`, m, 5, W, { font: fBody, size: 7.8, bold: true, fill: c.muted, align: 'center', track: 90 });
        for (let i = 0; i < 3; i++) {
          const y = sy + i * (th + gy), mainW = W - stubW;
          addRect(ctx, m, y, W, th, { fill: c.paper, stroke: c.border, sw: 0.55, dash: true, round: 4 });
          addRect(ctx, m, y, mainW, 18, { fill: c.primary, round: 3 });
          addBox(ctx, `${dom.org.toUpperCase()}  ·  ADMIT ONE`, m + 6, y + 5, mainW - 12, { font: fBody, size: 8.5, bold: true, fill: c.badgeInk, track: 110 });
          addBox(ctx, dom.item, m + 6, y + 23, mainW - 12, { font: fHead, size: 16, bold: true, fill: c.heading });
          addBox(ctx, `${dom.sub}\nSaturday, Oct 24, 2026  ·  Doors 6:30 PM  ·  420 Artisan Way`, m + 6, y + 40, mainW - 12, { font: fBody, size: 8.6, fill: c.body, lead: 1.48 });
          addLine(ctx, m + mainW, y + 3, 0.1, c.muted, 0.5);
          addRect(ctx, m + mainW, y, stubW, th, { fill: c.surface, stroke: c.secondary, sw: 0.5, dash: true });
          addBox(ctx, `VIP PASS\nSEC A · ROW 2\nSEAT ${10 + i}\n#${dom.code}-${i + 1}`, m + mainW + 3, y + 8, stubW - 6, { font: fHead, size: 9.5, bold: true, fill: c.primary, align: 'center', lead: 1.45 });
          for (let b = 0; b < 16; b++) addRect(ctx, m + mainW + 7 + b * 2.5, y + th - 18, (b % 3 === 0 ? 1.3 : 0.65), 12, { fill: c.heading });
        }
        return;
      }
      if (tpl.layout === '4up-coupons') {
        // Distinct Design: 4-Up Print & Cut VIP Coupon Sheet
        const cw = (W - 8) / 2, ch = (p.h - 46) / 2;
        addBox(ctx, `✂ 4-UP PRINT & CUT PROMO VOUCHERS  ·  ${dom.org.toUpperCase()}`, m, 6, W, { font: fBody, size: 8.2, bold: true, fill: c.primary, align: 'center', track: 100 });
        const offers = [['25% OFF', 'First Studio Order'], ['$30 OFF', 'Full Print Package'], ['FREE', '300 DPI Press Proof'], ['2 FOR 1', 'Workshop Pass']];
        for (let i = 0; i < 4; i++) {
          const col = i % 2, row = Math.floor(i / 2);
          const x = m + col * (cw + 8), y = 18 + row * (ch + 8);
          addRect(ctx, x, y, cw, ch, { fill: c.paper, stroke: c.primary, sw: 0.7, dash: true, round: 5 });
          addRect(ctx, x + 3, y + 3, cw - 6, 15, { fill: c.primary, round: 3 });
          addBox(ctx, offers[i][1].toUpperCase(), x + 5, y + 6.5, cw - 10, { font: fBody, size: 8.5, bold: true, fill: c.badgeInk, align: 'center' });
          addBox(ctx, offers[i][0], x + 6, y + 28, cw - 12, { font: fHead, size: 28, bold: true, fill: c.heading, align: 'center' });
          addBox(ctx, `${dom.org}\n${dom.item}`, x + 8, y + 58, cw - 16, { font: fBody, size: 8.8, italic: true, fill: c.body, align: 'center', lead: 1.48 });
          addRect(ctx, x + 16, y + ch - 22, cw - 32, 13, { fill: c.surface, stroke: c.highlight, sw: 0.6, round: 3 });
          addBox(ctx, `CODE: ${dom.code}`, x + 16, y + ch - 19, cw - 32, { font: fBody, size: 8.8, bold: true, fill: c.primary, align: 'center' });
        }
        return;
      }
      if (tpl.layout === 'bauhaus-grid' || tpl.layout === 'split-duo') {
        // Distinct Design: Swiss / Asymmetric Split Poster
        const lw = p.w * 0.44;
        addRect(ctx, 0, 0, lw, p.h, { fill: c.primary });
        addRect(ctx, lw, 0, 2.5, p.h, { fill: c.highlight });
        addBox(ctx, String(tpl.num).padStart(2, '0'), 10, 14, lw - 20, { font: fHead, size: 44, bold: true, fill: c.highlight });
        addBox(ctx, tpl.name.replace(/\s*#\d+$/, '').toUpperCase(), 10, 62, lw - 20, { font: fHead, size: 22, bold: true, fill: c.badgeInk, lead: 1.12, craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead } });
        addLine(ctx, 10, 118, lw - 26, c.highlight, 1.2);
        addBox(ctx, `${dom.org}\n${dom.sub}\n\nSATURDAY, OCT 24\n6:30 PM · 420 ARTISAN WAY\nCODE: ${dom.code}`, 10, 128, lw - 20, { font: fBody, size: 9.2, fill: c.badgeInk, lead: 1.58 });
        const rx = lw + 12, rw = p.w - rx - 12;
        addRect(ctx, rx, 16, rw, 130, { fill: c.surface, stroke: c.border, sw: 0.45, round: 3 });
        await addKitSvg(ctx, 'fineart', tpl.artId, rx + 6, 22, rw - 12, 118, { primary: c.primary, accent: c.highlight });
        addBox(ctx, dom.item.toUpperCase(), rx, 156, rw, { font: fHead, size: 14, bold: true, fill: c.heading });
        addBox(ctx, `Asymmetric Swiss-grid edition engineered at 300 DPI. Every color block, graphic frame, and headline is 100% editable.`, rx, 174, rw, { font: fBody, size: 9.4, fill: c.body, lead: 1.52 });
        return;
      }
      await addKitSvg(ctx, 'background', tpl.bgId, 0, 0, p.w, p.h, { primary: c.primary, accent: c.secondary, stretch: true, opacity: 0.28, sendToBack: true });
      await addKitSvg(ctx, 'border', tpl.borderId, 7, 7, p.w - 14, p.h - 14, { primary: c.border, accent: c.secondary, strokeW: 3, stretch: true });
      addBox(ctx, `${dom.org.toUpperCase()}  ·  ${activePal.name.toUpperCase()}`, m, 18, W, { font: fBody, size: 9, bold: true, fill: c.primary, align: 'center', track: 120 });
      await addKitSvg(ctx, 'fineart', tpl.artId, p.w * 0.18, 30, p.w * 0.64, 76, { primary: c.primary, accent: c.highlight });
      addBox(ctx, tpl.name.replace(/\s*#\d+$/, ''), m, 114, W, {
        font: fHead, size: Math.min(30, p.w * 0.13), bold: true, fill: c.heading, align: 'center', lead: 1.12,
        craftMeta: { app: 'wordfx', text: tpl.name.replace(/\s*#\d+$/, ''), font: fHead },
      });
      await addBrushSwash(ctx, tpl.brushId, p.w * 0.22, 148, p.w * 0.56, 11, c.secondary);
      addBox(ctx, `${dom.item}\n${dom.sub}`, m + 6, 165, W - 12, { font: fBody, size: 11, italic: true, fill: c.body, align: 'center', lead: 1.5 });
      addRect(ctx, m + 10, p.h - 56, W - 20, 30, { fill: c.surface, stroke: c.border, sw: 0.55, round: 5 });
      addBox(ctx, `${dom.org}  ·  CODE: ${dom.code}  ·  (555) 014-8920\n420 Artisan Way  ·  300 DPI Editable PressCraft Template`, m + 14, p.h - 49, W - 28, { font: fBody, size: 9.2, fill: c.body, align: 'center', lead: 1.5 });
    });
    return true;
  }

  window.PressCraftTemplateEngine8K = { CATS, DOMAINS, EDITORIAL_SCENES, buildEditorialPlateSvg, getDistinctTemplates, getAllPalettes, getAllGenerated, findById, buildGenerated };
})();
