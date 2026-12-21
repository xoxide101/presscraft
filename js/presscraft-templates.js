/* PressCraft Rich Multi-Page Templates & Full-Sheet Example Builders
   Fills every page of Newsletters, 4-Pane Folding Newspapers (Tabloid & Broadsheet),
   Magazines (4/8/12 pages), Flyers, and Brochures with all PressCraft elements:
   mastheads, ear-boxes, multi-column threaded stories, contour/oval/square text wrap,
   pull-quote callout boxes, data tables, star badges, Screen Magic accents, dashed coupons,
   and running headers/folios. 100% offline. */
(function () {
  'use strict';

  const CATALOG = {
    newsletter: [
      ['gazette', 'Classic Community Gazette', 'Blackletter masthead, contour wrap, events table & full pages'],
      ['wraplab', 'Photo Cutout & Wrap Lab', 'Trimmed Floral Bouquet, Vintage Camera & Round Portrait wrap showcase'],
      ['digest', 'Modern Business & Tech Digest', 'Publisher Teal header, KPI table, callout sidebar & wrap'],
      ['campus', 'School & Campus Chronicle', 'Athletics standings table, oval wrap, pull-quote & RSVP'],
    ],
    broadsheet: [
      ['metro', 'Metro Daily Chronicle (4-Pane)', 'Full 4-pane newspaper: ear-boxes, contour wrap, tables, classifieds'],
      ['ledger', 'Financial & Civic Ledger (4-Pane)', 'Teal/Slate broadsheet: market table, civic report & directory'],
      ['weekend', 'Weekend Arts & Living (4-Pane)', 'Warm editorial edition: dining table, arts feature & listings'],
    ],
    magazine: [
      ['northstar', 'Northstar Editorial & Print', 'Full 4/8/12-page magazine: cover, TOC, spreads, tables & back'],
      ['arch', 'Design & Architecture Quarterly', 'Swiss slate & copper grid across every signature page'],
      ['culinary', 'Table & Harvest Culinary', 'Forest & terracotta editorial with recipe tables & spreads'],
    ],
    pamphlet: [
      ['civic', 'Community & Civic Guide', 'Folded neighborhood guide: cover, welcome, schedule table, map notes & contact back'],
      ['program', 'Concert / Museum Program', 'Elegant dark & gold program: performance lineup, artist notes & venue credits'],
      ['health', 'Informational / Wellness Handout', 'Clean Publisher Teal guide: quick-reference checklist, FAQ & helpline panel'],
    ],
    book: [
      ['novel', 'Trade Novel / Literary Fiction', 'Wraparound cover + spine, Title, Copyright/ISBN, TOC, Chapter 1 Drop Cap & threaded spreads'],
      ['nonfiction', 'Non-Fiction / Technical Handbook', 'Modern teal/slate cover + spine, numbered chapters, specs table, callout box & running folios'],
      ['illustrated', 'Illustrated Storybook / Photo Book', 'Layered full-bleed cover, display typography & transparent alpha cutouts with contour wrap'],
    ],
    flyer: [
      ['concert', 'Acoustic Night (Layered + Guitar Wrap)', 'Midnight gold full-page bg, transparent acoustic guitar & contour wrap'],
      ['bistro', 'Artisan Cafe & Bistro (Layered + Coffee)', 'Warm linen layered bg, steaming coffee cutout, contour wrap & menu'],
      ['music', 'Lessons & Tear-Off Tabs', '3-D headline, clip art, info block & cut-out tear-off tabs'],
      ['event', 'Community Festival Flyer', 'Framed border, schedule table, star badge & highlights'],
      ['promo', 'Grand Opening & Coupon', 'Bold sale banner, pricing table & dashed clip-out coupon'],
    ],
    brochure: [
      ['garden', 'Lakeside Garden Club', 'Classic nature brochure with threaded inside story'],
      ['studio', 'Studio Services & Pricing', 'Modern teal agency brochure with services table & contact'],
    ],
    emailcard: [
      ['celebration', 'Gold & Teal Celebration E-Card', 'Midnight gold full-page layered bg, foreground card & gold ribbon seal'],
      ['botanical', 'Botanical Wishes E-Card', 'Watercolor botanical bg, Monstera & Roses cutouts with contour wrap'],
      ['cafe', 'Coffee & Brunch Invite E-Card', 'Warm linen bg, Artisan Coffee & Croissant cutout with contour wrap'],
    ],
    sign: [
      ['concert_poster', 'Live Acoustic Poster (Layered)', 'Full-page midnight gold background + transparent guitar & event block'],
      ['botanical_sign', 'Botanical Studio Welcome Sign', 'Watercolor layered background + potted Monstera cutout & contour text'],
    ],
    certificate: [
      ['exec_cert', 'Executive Gold Seal Certificate', 'Guilloché cream layered background + embossed gold ribbon seal cutout'],
    ],
    postcard: [
      ['photo_studio', 'Editorial Travel & Photo Postcard', 'Diagonal teal layered front + Alpine Peaks & Vintage Camera cutouts'],
    ],
    card: [
      ['botanical_gala', 'Botanical Monstera & Roses Card', 'Watercolor full-page bg + transparent Monstera & Bouquet contour wrap'],
    ],
  };

  // Rich, publication-length stories so even Tabloid (11x17) and Broadsheet (17x22) sheets fill completely
  const COPY = {
    civicLead:
      'Spring cleanup day is set for Saturday morning across all four downtown districts. Neighbors will meet at the corner of Elm and Third at 9 a.m. with gloves, rakes, paint rollers, and plenty of good cheer. Fresh coffee, cider, and warm donuts will be waiting at the pavilion picnic tables, courtesy of the Lakeside Garden Club and downtown merchants.\n' +
      'Last year more than one hundred and forty volunteers filled two hundred bags of leaves, restored six historic streetlamp planters, and planted five hundred tulip and daffodil bulbs along the riverfront walking path. This season the organizing committee has expanded the work list to repaint the 1924 wooden bandstand, install three cedar benches beside the duck pond, and rebuild the cedar pergola overlooking the north meadow.\n' +
      'Families and students are warmly invited to join every shift. A sidewalk chalk drawing contest will run from 10 a.m. to noon on the basketball court, with ribbon prizes for the brightest neighborhood scene, the most creative wildlife portrait, and the best architectural sketch of Main Street.\n' +
      'Hardware donations make a huge difference. If you can lend an extension ladder, a steel wheelbarrow, pruning shears, or a cordless paint sprayer, please drop a note in the community box at the library desk or scan the volunteer desk roster before Friday evening. Hot chili and cornbread lunch will be served at noon sharp, followed by the brass bandstand concert at four o\'clock.\n' +
      'City parks director Elena Vasquez noted that volunteer hours logged this weekend directly unlock matching state forestry grants for autumn shade-tree planting along Maple Avenue and the elementary school bikeway. Every hour counts toward our goal of two hundred new street trees before winter arrives.\n' +
      'Organizers have also arranged free tool sharpening at the west pavilion and complimentary compost bags for home gardeners. Rain date is Sunday at 10 a.m., with live updates posted on the community bulletin board.',

    readingFeat:
      'The municipal library summer reading club launches next month with an expanded program for every age group, from picture-book toddlers to lifelong history buffs. Readers can pick up a stamped linen reading log at the front desk and add a gold foil sticker for every book, audiobook, or graphic novel completed.\n' +
      'Participants who complete ten books before August earn a free hand-scooped ice cream cone at the corner creamery and have their name hand-lettered onto the wooden honor board in the main rotunda. Youth librarians have scheduled four special Friday evenings, including a lantern-lit pajama story night, a bookbinding craft table, and a live Q&A with visiting regional illustrators.\n' +
      'New this season is the Community Swap Shelf just inside the east reading room, where neighbors can trade a well-loved paperback for something fresh from the mystery, biography, gardening, or local history shelves. Over six hundred donated titles are already cataloged and ready for opening day.\n' +
      'Adult evening workshops will run every Thursday at 6:30 p.m., covering family archive preservation, letterpress poster printing, and neighborhood oral history recording. Registration is free with any library card, and light refreshments are provided by the Friends of the Library.',

    gardenSpot:
      'Volunteers cultivate heirloom vegetables, culinary herbs, and pollinator flowers across eighteen raised cedar beds behind the civic library. Every member household receives a dedicated plot, shared wheelbarrows, rainwater cistern access, and seasonal planting guides tailored to our local frost dates.\n' +
      'Hands-on workshops run continuously from March through October: indoor seed starting, hot-pile composting, fruit-tree espalier pruning, small-balcony container gardening, and preserving late-summer harvests. Sessions are free for garden members and five dollars for visiting guests.\n' +
      'Each June the club opens its gates for the Lakeside Garden Tour—twelve private and community gardens on one walking map, with cold mint lemonade and acoustic fiddle music at every stop. Proceeds fund free seed packets for local school science classrooms.\n' +
      'Annual household membership is twenty dollars, with sliding-scale scholarships available at the library desk. Youth gardeners participate free alongside a parent or mentor.',

    techBrief:
      'Regional studios and independent print shops are reporting a strong resurgence in tactile print publications—from quarterly neighborhood journals and saddle-stitched zines to four-pane folding broadsheets. Production managers cite faster prepress proofing, accurate four-color CMYK separation checks, and crisp vector typography as the primary drivers behind shorter turnaround times.\n' +
      'In a survey of forty-two print coordinators across the valley, seventy-eight percent said combining multi-column automated text flow with live contour wrapping cut page-layout revisions nearly in half. Instead of exporting back and forth between separate illustration and typesetting tools, editors now adjust kerning, margins, tab stops, and wrap clearance on a single calibrated canvas.\n' +
      'Local schools have also adopted standardized millimeter and inch precision rulers in journalism classes, allowing student reporters on different laptops to collaborate on the same 11×17 tabloid signature without layout drift. Print-ready PDFs export cleanly with crop marks, registration targets, and color control bars.\n' +
      'Looking ahead to Q4, the regional press cooperative plans to host open-house demonstrations covering duplex saddle-stitch imposition, monochrome dot-matrix retro editions, and custom 16-spot decorative borders for certificates and event programs.',

    artsCulture:
      'The Riverfront Arts Conservatory opens its autumn exhibition next Friday with forty-eight original woodblock prints, hand-set letterpress broadsides, and architectural watercolors by regional makers. Curators arranged the main gallery chronologically, tracing a century of local poster design from 1920s civic flyers to contemporary digital-to-press studio editions.\n' +
      'Highlights include an interactive press demonstration table where visitors can inspect real four-color cyan, magenta, yellow, and black halftone plates under a loupe and pull a commemorative bookmark on heavy cotton stock. Evening chamber concerts will accompany the gallery on the first and third Thursdays of each month.\n' +
      'Downstairs in the studio wing, weekend classes welcome beginners in botanical sketching, calligraphy, bookbinding, and editorial layout. Materials are included in the single-session fee, and student work will be featured in the December winter showcase.\n' +
      'Gallery admission is free to residents every Saturday morning from 9 a.m. to noon, with docent-led tours starting on the hour beneath the main skylight.',
  };

  function getCtx(helpers) {
    const PC = window.PC;
    const { px, ptPx, fam } = PC;
    const canvas = PC.canvas;
    return { PC, px, ptPx, fam, canvas, ...helpers };
  }

  function addFooter(ctx, p, m, leftText, rightText, accent) {
    const { PC, px, ptPx, fam, canvas } = ctx;
    canvas.add(PC.buildShape({ type: 'line', w: p.w - 2 * m, h: 0, stroke: accent || '#94a3b8', sw: 0.35 }).set({ left: px(m), top: px(p.h - 11.5) }));
    canvas.add(new fabric.IText(leftText, { fontFamily: fam('Segoe UI'), fontSize: ptPx(7.5), fill: '#64748b', left: px(m), top: px(p.h - 9.5), kind: 'text', wrap: false }));
    const rt = new fabric.IText(rightText, { fontFamily: fam('Segoe UI'), fontSize: ptPx(7.5), fontWeight: 'bold', fill: accent || '#334155', top: px(p.h - 9.5), kind: 'text', wrap: false });
    rt.set({ left: px(p.w - m) - rt.width });
    canvas.add(rt);
  }

  function addRunningHeader(ctx, p, m, text, accent) {
    const { PC, px, ptPx, fam, canvas, add } = ctx;
    add(new fabric.IText(text, { fontFamily: fam('Oswald'), fontSize: ptPx(8.5), charSpacing: 110, fill: accent, kind: 'text', wrap: false }), p.w / 2, 10.5);
    canvas.add(PC.buildShape({ type: 'line', w: p.w - 2 * m, h: 0, stroke: accent, sw: 0.6 }).set({ left: px(m), top: px(15) }));
  }

  function addPullQuote(ctx, xMm, yMm, wMm, hMm, quote, attrib, accent, bg) {
    const { PC, px, canvas } = ctx;
    const box = PC.buildShape({
      type: 'rect', w: wMm, h: hMm, round: 14,
      fill: bg || '#f0fdfa', stroke: accent || '#0d7377', sw: 0.6,
      text: `${quote}\n— ${attrib}`,
      font: 'Georgia', size: 9.5, italic: true, color: '#0f172a',
      align: 'center', valign: 'middle', pad: 3, lead: 1.28,
      shadow: { color: 'rgba(15,23,42,0.18)', blur: 1.2, x: 0.7, y: 0.7 },
    });
    box.set({ left: px(xMm), top: px(yMm), wrap: true, wrapMode: 'both', wrapShape: 'square', wrapMargin: { t: 2, r: 2.5, b: 2, l: 2.5 }, wrapJustify: true });
    canvas.add(box);
    return box;
  }

  function addTableAt(ctx, xMm, yMm, opts) {
    const { PC, px, canvas } = ctx;
    const tb = PC.buildTable(PC.defaultTable({ wrap: true, ...opts }));
    tb.set({ left: px(xMm), top: px(yMm), wrap: opts.wrap ?? true, wrapMode: 'both', wrapShape: 'square', wrapMargin: { t: 2, r: 2.5, b: 2, l: 2.5 } });
    canvas.add(tb);
    return tb;
  }

  async function addWrappedClip(ctx, id, sizeFrac, cxMm, cyMm, shape = 'contour', margin = 1.2) {
    const { px, ins } = ctx;
    const pic = await ins.clip(id, { size: sizeFrac, at: { x: px(cxMm), y: px(cyMm) } });
    if (pic) {
      pic.wrap = true;
      pic.wrapMode = 'both';
      pic.wrapShape = shape;
      pic.wrapJustify = true;
      pic.wrapMargin = { t: margin, r: margin, b: margin, l: margin };
    }
    return pic;
  }

  function addStarBadge(ctx, cxMm, cyMm, sizeMm, text, fill, ink) {
    const { PC, px, canvas, put } = ctx;
    const star = PC.buildShape({
      type: 'star', points: 10, w: sizeMm, h: sizeMm,
      fill: fill || '#0d7377', stroke: '#ffffff', sw: 0.5,
      text, font: 'Oswald', size: 8, bold: true, color: ink || '#ffffff',
      align: 'center', valign: 'middle', pad: 1.5, lead: 1.1,
      shadow: { color: 'rgba(0,0,0,0.28)', blur: 1.2, x: 0.7, y: 0.7 },
    });
    star.wrap = true; star.wrapMode = 'both'; star.wrapShape = 'contour'; star.wrapMargin = { t: 1.2, r: 1.2, b: 1.2, l: 1.2 };
    put(star, cxMm, cyMm);
    return star;
  }

  function addCouponBox(ctx, xMm, yMm, wMm, hMm, title, body, accent) {
    const { PC, px, canvas } = ctx;
    const box = PC.buildShape({
      type: 'rect', w: wMm, h: hMm, round: 10,
      fill: '#fffbeb', stroke: accent || '#b45309', sw: 0.65, dash: true,
      text: `${title}\n${body}`,
      font: 'Oswald', size: 9, bold: true, color: '#1e293b',
      align: 'center', valign: 'middle', pad: 2.5, lead: 1.3,
    });
    box.set({ left: px(xMm), top: px(yMm), wrap: true, wrapMode: 'both', wrapMargin: { t: 2, r: 2, b: 2, l: 2 } });
    canvas.add(box);
    return box;
  }

  // ---- 1. FULL-PAGE & MULTI-PAGE NEWSLETTER TEMPLATES ----
  async function buildNewsletter(ctx, tpl) {
    const { PC, px, ptPx, fam, canvas, on, T, put, fit, ins } = ctx;
    const d = PC.doc;
    const month = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const isDigest = tpl === 'digest';
    const isCampus = tpl === 'campus';
    const theme = isDigest
      ? { title: 'NORTHSTAR DIGEST', font: 'Oswald', accent: '#0d7377', ink: '#0f172a', soft: '#e6f4f1', h1: 'Print Workflows & Studio Automation Surge', h2: 'Q4 Production Metrics & Workshops', s1: COPY.techBrief, s2: COPY.readingFeat, clip1: 'gear', clip2: 'book', badge: 'Q4\nREPORT' }
      : isCampus
        ? { title: 'The Campus Chronicle', font: 'Playfair Display', accent: '#1d4ed8', ink: '#1e293b', soft: '#eff6ff', h1: 'Spring Science Fair & Athletics Preview', h2: 'Library Reading Challenge & Clubs', s1: COPY.civicLead, s2: COPY.readingFeat, clip1: 'star', clip2: 'book', badge: 'HONOR\nROLL' }
        : { title: 'The Neighborhood News', font: 'UnifrakturMaguntia', accent: '#0d7377', ink: '#1e293b', soft: '#f0fdfa', h1: 'Cleanup Day Brings Out the Best', h2: 'Summer Reading Club Returns', s1: COPY.civicLead, s2: COPY.readingFeat, clip1: 'house', clip2: 'book', badge: 'SPRING\nEDITION' };

    const sLead = PC.newStory(theme.s1, { size: 9.5, lead: 1.26, typeset: 'newspaper', kerning: -8, hyphenate: true, indent: 4, gap: 0 });
    const sSub = PC.newStory(theme.s2, { size: 9.5, lead: 1.26, typeset: 'newspaper', kerning: -6, hyphenate: true, indent: 4, gap: 0 });
    const sPage2 = PC.newStory(COPY.gardenSpot + '\n\n' + COPY.artsCulture, { size: 9.5, lead: 1.26, typeset: 'newspaper', kerning: -6, hyphenate: true, indent: 4, gap: 0 });

    // Page 1: Full Front Page (adapts cleanly to Letter, Legal, Tabloid, A4)
    await on(0, async (p) => {
      const m = 12, W = p.w - 2 * m;
      const cols = p.w >= 260 ? 4 : 3;
      const earW = Math.min(34, W * 0.17);

      if (isDigest) {
        canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: 34, fill: theme.accent, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
        put(fit({ text: theme.title, font: theme.font, size: 42, fill: '#ffffff', effect: 'solid', bold: true }, p, 0.72), p.w / 2, 16);
        put(new fabric.IText(`EXECUTIVE BRIEFING  ·  ${month.toUpperCase()}  ·  VOL. 14`, { fontFamily: fam('Segoe UI'), fontSize: ptPx(8.5), fill: '#ccfbf1', kind: 'text', wrap: false }), p.w / 2, 29);
      } else {
        // Classic Masthead with Left & Right Ear-Boxes
        canvas.add(PC.buildShape({ type: 'rect', w: earW, h: 15, round: 8, fill: theme.soft, stroke: theme.accent, sw: 0.45, text: 'FORECAST\nSunny · 72°F', font: 'Oswald', size: 7.5, color: theme.ink, align: 'center', valign: 'middle', pad: 1.5 }).set({ left: px(m), top: px(12) }));
        canvas.add(PC.buildShape({ type: 'rect', w: earW, h: 15, round: 8, fill: theme.soft, stroke: theme.accent, sw: 0.45, text: 'EDITION\nFree Local Copy', font: 'Oswald', size: 7.5, color: theme.ink, align: 'center', valign: 'middle', pad: 1.5 }).set({ left: px(p.w - m - earW), top: px(12) }));
        put(fit({ text: theme.title, font: theme.font, size: Math.round(46 * p.w / 215.9), fill: theme.ink, effect: 'solid' }, p, 0.58), p.w / 2, 19.5);
        canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: theme.accent, sw: 0.9 }).set({ left: px(m), top: px(30.5) }));
        put(new fabric.IText(`Volume 1 · Number 1 · ${month} · All-Elements Interactive Edition`, { fontFamily: fam('Old Standard TT'), fontSize: ptPx(9), fill: '#334155', kind: 'text', wrap: false }), p.w / 2, 34.5);
        canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: theme.ink, sw: 0.4 }).set({ left: px(m), top: px(38.5) }));
      }

      // Lead Headline + Byline
      const yLead = isDigest ? 38 : 42;
      const h1 = T({ text: theme.h1, font: isDigest ? 'Oswald' : 'Old Standard TT', size: Math.round(20 * p.w / 215.9), fill: theme.ink, effect: 'solid', bold: true, align: 'left' });
      h1.set({ left: px(m), top: px(yLead) }); h1.wrap = false; canvas.add(h1);
      canvas.add(new fabric.IText('By Staff Editorial Desk  ·  Community & Regional Report', { fontFamily: fam('Libre Baskerville'), fontStyle: 'italic', fontSize: ptPx(8.5), fill: '#64748b', left: px(m), top: px(yLead + 9.5), kind: 'text', wrap: false }));

      // Upper Story Frame (approx 47% of page height)
      const story1Y = yLead + 14.5;
      const story1H = Math.max(92, p.h * 0.44);
      const f1 = PC.newFrame(sLead, W, story1H, cols);
      f1.set({ left: px(m), top: px(story1Y) }); canvas.add(f1);

      // Contour-Wrapped Illustration centered inside Column 2
      const colW = (W - 4 * (cols - 1)) / cols;
      if (tpl === 'wraplab' && window.PressCraftCutouts) {
        await window.PressCraftCutouts.insertSample('bouquet', { sizeMm: 46, xMm: m + colW + 4 + colW * 0.5, yMm: story1Y + story1H * 0.44, wrapShape: 'contour', wrapProp: true, wrapPropPct: 3.5, select: false });
        await window.PressCraftCutouts.insertSample('camera', { sizeMm: 40, xMm: m + colW * 0.52, yMm: story1Y + story1H * 0.72, wrapShape: 'contour', wrapMargin: { t: 1.0, r: 1.0, b: 1.0, l: 1.0 }, select: false });
      } else {
        await addWrappedClip(ctx, theme.clip1, 0.15, m + colW + 4 + colW * 0.5, story1Y + story1H * 0.42, 'contour', 1.0);
      }

      // Pull-Quote Box tucked neatly in right column
      addPullQuote(ctx, p.w - m - colW + 1, story1Y + story1H - 28, colW - 2, 26, '“Every neighbor who lends a hand helps build a stronger block.”', 'Committee Chair', theme.accent, theme.soft);

      // Mid-page Rule
      const yMid = story1Y + story1H + 4;
      canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: theme.accent, sw: 0.7 }).set({ left: px(m), top: px(yMid) }));

      // Lower Section: Left 62% Secondary 2-Col Story + Oval-Wrapped Book | Right 35% Events/KPI Table + Star Badge
      const leftW = W * 0.62, rightW = W - leftW - 5;
      const yLow = yMid + 4;
      const lowH = Math.max(46, p.h - yLow - 15);
      const h2 = T({ text: theme.h2, font: isDigest ? 'Oswald' : 'Old Standard TT', size: 15, fill: theme.ink, effect: 'solid', bold: true, align: 'left' });
      h2.set({ left: px(m), top: px(yLow) }); h2.wrap = false; canvas.add(h2);

      const f2 = PC.newFrame(sSub, leftW, lowH - 9, 2);
      f2.set({ left: px(m), top: px(yLow + 8.5) }); canvas.add(f2);
      if (tpl === 'wraplab' && window.PressCraftCutouts) {
        await window.PressCraftCutouts.insertSample('portrait', { sizeMm: 34, xMm: m + leftW * 0.5, yMm: yLow + 8.5 + (lowH - 9) * 0.52, wrapShape: 'round', wrapMargin: { t: 1.2, r: 1.2, b: 1.2, l: 1.2 }, select: false });
      } else {
        await addWrappedClip(ctx, theme.clip2, 0.11, m + leftW * 0.52, yLow + 8.5 + (lowH - 9) * 0.52, 'oval', 1.2);
      }

      // Right Column: Structured Data Table
      const tableText = isDigest
        ? 'Metric | Q3 | Q4\nPrint Runs | 42 | 68\nAvg Proof | 18m | 7m\nCMYK Pass | 94% | 99%\nTurnaround | 4d | 2d'
        : isCampus
          ? 'Club / Team | Day | Room\nRobotics | Mon | 204\nJournalism | Tue | 112\nTrack Team | Wed | Field\nArt Guild | Thu | Studio'
          : 'Event | Time | Place\nCleanup | 9:00 | Elm & 3rd\nChalk Art | 10:00 | Courts\nLunch | 12:00 | Pavilion\nConcert | 4:00 | Bandstand';
      addTableAt(ctx, m + leftW + 5, yLow + 2, {
        text: tableText, cols: [44, 24, 32], w: rightW, rowH: 6.2, size: 7.8,
        header: true, headFill: theme.accent, headInk: '#ffffff', stripe: theme.soft, line: '#94a3b8', lw: 0.25, right: [], wrap: false,
      });

      // Star Badge or Coupon below table if room
      if (lowH > 46) {
        addCouponBox(ctx, m + leftW + 5, yLow + 37, rightW, Math.min(24, lowH - 38), 'CLIP & SAVE · FREE ENTRY', 'Bring this voucher to the Pavilion\nfor a complimentary coffee & map.', theme.accent);
      }

      addFooter(ctx, p, m, `${theme.title} · ${month}`, 'Page 1', theme.accent);
      PC.flow(canvas, 0);
    });

    // Populate Pages 2..N (never leave extra pages blank!)
    for (let pi = 1; pi < d.panels.length; pi++) {
      await on(pi, async (p) => {
        const m = 12, W = p.w - 2 * m;
        const cols = p.w >= 260 ? 4 : 3;
        addRunningHeader(ctx, p, m, `${theme.title.toUpperCase()}  ·  PAGE ${pi + 1}  ·  FEATURES, EVENTS & DIRECTORY`, theme.accent);
        const h = T({ text: pi === 1 ? 'Community Gardens, Arts & Workshops' : `Local Spotlight & Directory (Page ${pi + 1})`, font: isDigest ? 'Oswald' : 'Old Standard TT', size: 17, fill: theme.ink, effect: 'solid', bold: true, align: 'left' });
        h.set({ left: px(m), top: px(19) }); h.wrap = false; canvas.add(h);

        const bodyH = Math.max(90, p.h * 0.5);
        const f = PC.newFrame(pi === 1 ? sPage2 : sLead, W, bodyH, cols);
        f.set({ left: px(m), top: px(29) }); canvas.add(f);
        await addWrappedClip(ctx, pi % 2 === 1 ? 'flower' : 'tree', 0.14, m + W * 0.5, 29 + bodyH * 0.45, 'contour', 1.2);
        addStarBadge(ctx, p.w - m - 16, 29 + 16, 26, theme.badge, theme.accent, '#ffffff');

        // Bottom half: Directory Table + Coupon / Callout
        const yBot = 29 + bodyH + 6;
        const botH = Math.max(40, p.h - yBot - 16);
        addTableAt(ctx, m, yBot, {
          text: 'Community Resource | Contact | Hours\nPublic Library Desk | (555) 010-1100 | 9am–8pm\nParks & Pavilion | (555) 010-2200 | 8am–5pm\nLakeside Garden Club | (555) 010-0142 | Tue 7pm\nArts Conservatory | (555) 010-3340 | Wed–Sun',
          cols: [42, 30, 28], w: W * 0.62, rowH: 6.5, size: 8,
          header: true, headFill: theme.accent, headInk: '#ffffff', stripe: theme.soft, line: '#94a3b8', lw: 0.25, right: [], wrap: false,
        });
        addCouponBox(ctx, m + W * 0.65, yBot, W * 0.35, Math.min(34, botH), 'VOLUNTEER SIGN-UP', 'Drop off at Library Desk\nor call (555) 010-2026\nAll ages welcome!', theme.accent);
        addFooter(ctx, p, m, `${theme.title} · ${month}`, `Page ${pi + 1}`, theme.accent);
        PC.flow(canvas, pi);
      });
    }
  }

  // ---- 2. FULL 4-PANE FOLDING NEWSPAPER (TABLOID 11x17 & BROADSHEET 17x22) ----
  async function buildBroadsheet(ctx, tpl) {
    const { PC, px, ptPx, fam, canvas, on, T, put, fit, add } = ctx;
    const d = PC.doc;
    const month = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const biz = (window.PressCraftPublisher && window.PressCraftPublisher.getProfile) ? window.PressCraftPublisher.getProfile() : { org: 'The Daily Chronicle', tagline: 'Independent Regional Edition', phone: '(555) 010-2026', web: 'presscraft.local' };

    const isLedger = tpl === 'ledger';
    const isWeekend = tpl === 'weekend';
    const theme = isLedger
      ? { name: 'THE CIVIC LEDGER', font: 'Oswald', accent: '#0f766e', ink: '#0f172a', soft: '#f0fdfa', h1: 'Regional Print & Civic Infrastructure Report', h3: 'Municipal Budget & Transit Updates', h4: 'Market Indices & Business Directory' }
      : isWeekend
        ? { name: 'Weekend Arts & Living', font: 'Playfair Display', accent: '#b45309', ink: '#1c1917', soft: '#fffbeb', h1: 'Autumn Print Exhibition Opens Riverfront Hall', h3: 'Lakeside Gardens & Home Workshops', h4: 'Weekend Dining, Concerts & Listings' }
        : { name: biz.org || 'The Daily Chronicle', font: 'UnifrakturMaguntia', accent: '#077568', ink: '#1b2428', soft: '#eef7f6', h1: 'Community Revitalization Leads Front Page', h3: 'Summer Reading & Riverfront Arts Festival', h4: 'Gardens, Standings & Local Directory' };

    const isBig = d.paper === 'Broadsheet';
    const sLead = PC.newStory(
      COPY.civicLead + '\n\n' + COPY.techBrief + '\n\n' + COPY.gardenSpot + '\n\n' + COPY.readingFeat +
      (isBig ? '\n\n' + COPY.artsCulture + '\n\n' + COPY.civicLead + '\n\n' + COPY.techBrief : ''),
      { size: isBig ? 10.5 : 9.5, lead: 1.26, typeset: 'newspaper', kerning: -8, hyphenate: true, indent: 4, gap: 0 }
    );
    const sFeat = PC.newStory(
      COPY.artsCulture + '\n\n' + COPY.readingFeat + '\n\n' + COPY.gardenSpot +
      (isBig ? '\n\n' + COPY.techBrief + '\n\n' + COPY.artsCulture : ''),
      { size: isBig ? 10.5 : 9.5, lead: 1.26, typeset: 'newspaper', kerning: -8, hyphenate: true, indent: 4, gap: 0 }
    );
    const sBack = PC.newStory(
      COPY.gardenSpot + '\n\n' + COPY.civicLead +
      (isBig ? '\n\n' + COPY.readingFeat + '\n\n' + COPY.techBrief : ''),
      { size: isBig ? 10.5 : 9.5, lead: 1.26, typeset: 'newspaper', kerning: -8, hyphenate: true, indent: 4, gap: 0 }
    );

    // PANE 1: FULL FRONT PAGE
    await on(0, async (p) => {
      const m = 12, W = p.w - 2 * m;
      const cols = p.w >= 260 ? 4 : 3;
      const earW = Math.min(38, W * 0.18);

      // Masthead Ear-Boxes + Main Flag
      canvas.add(PC.buildShape({ type: 'rect', w: earW, h: 17, round: 6, fill: theme.soft, stroke: theme.accent, sw: 0.5, text: 'TODAY\'S WEATHER\nClear · High 74°F', font: 'Oswald', size: 7.5, color: theme.ink, align: 'center', valign: 'middle', pad: 1.5 }).set({ left: px(m), top: px(10) }));
      canvas.add(PC.buildShape({ type: 'rect', w: earW, h: 17, round: 6, fill: theme.soft, stroke: theme.accent, sw: 0.5, text: `${d.paper.toUpperCase()} FOLD\n4-Pane · $1.50`, font: 'Oswald', size: 7.5, color: theme.ink, align: 'center', valign: 'middle', pad: 1.5 }).set({ left: px(p.w - m - earW), top: px(10) }));
      put(fit({ text: theme.name, font: theme.font, size: Math.round(44 * p.w / 215.9), fill: theme.ink, effect: 'solid' }, p, 0.58), p.w / 2, 18.5);
      canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: theme.accent, sw: 1.0 }).set({ left: px(m), top: px(30) }));
      add(new fabric.IText(`4-Pane Folding Edition  ·  ${d.paper} Signature  ·  ${month}  ·  ${biz.tagline || 'Complete Print Proof'}`, { fontFamily: fam('Old Standard TT'), fontSize: ptPx(8.5), fill: '#475569', kind: 'text', wrap: false }), p.w / 2, 34);
      canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: '#334155', sw: 0.4 }).set({ left: px(m), top: px(38) }));

      // Lead Headline + Deck
      const h1 = T({ text: theme.h1, font: 'Libre Baskerville', size: Math.round(19 * p.w / 215.9), fill: theme.ink, effect: 'solid', bold: true, align: 'left' });
      h1.set({ left: px(m), top: px(41) }); h1.wrap = false; canvas.add(h1);
      canvas.add(new fabric.IText('By Editorial Bureau  ·  Continued on Page 2 (Inside Left)', { fontFamily: fam('Libre Baskerville'), fontStyle: 'italic', fontSize: ptPx(8.5), fill: '#64748b', left: px(m), top: px(50.5), kind: 'text', wrap: false }));

      // Main Story + Contour-Wrapped House + Index Table + Pull-Quote
      const yBody = 56, hBody = p.h - 94;
      const f1 = PC.newFrame(sLead, W, hBody, cols);
      f1.set({ left: px(m), top: px(yBody) }); canvas.add(f1);

      const colW = (W - 4 * (cols - 1)) / cols;
      await addWrappedClip(ctx, isWeekend ? 'flower' : 'house', 0.16, m + colW + 4 + colW * 0.5, yBody + hBody * 0.36, 'contour', 1.0);
      addPullQuote(ctx, p.w - m - colW + 0.5, yBody + 2, colW - 1, 28, '“Four-pane broadsheet layout unites classic print craft with live prepress tools.”', 'Press Desk', theme.accent, theme.soft);

      // Bottom Strip: In This Issue Index Table + Star Seal
      const yIdx = p.h - 35;
      addTableAt(ctx, m, yIdx, {
        text: 'INSIDE THIS 4-PANE EDITION | PANE | SECTION\nLead Story Continuation & Budget Table | Pane 2 | Inside Left\nRiverfront Arts, Reading & Star Feature | Pane 3 | Inside Right\nSports, Weather, Classifieds & Colophon | Pane 4 | Back Page',
        cols: [56, 18, 26], w: W - 30, rowH: 5.8, size: 7.8,
        header: true, headFill: theme.accent, headInk: '#ffffff', stripe: theme.soft, line: '#94a3b8', lw: 0.25, right: [], wrap: false,
      });
      addStarBadge(ctx, p.w - m - 13, yIdx + 12, 24, '4-PANE\nPROOF', theme.accent, '#ffffff');
      addFooter(ctx, p, m, `${theme.name} · Front Page`, 'Pane 1 of 4', theme.accent);
      PC.flow(canvas, 0);
    });

    // PANE 2: INSIDE LEFT (Threaded Continuation + Data Table + Opinion Box + Screen Magic Accent)
    await on(1, async (p) => {
      const m = 12, W = p.w - 2 * m;
      const cols = p.w >= 260 ? 4 : 3;
      addRunningHeader(ctx, p, m, `PAGE 2  ·  INSIDE LEFT  ·  CONTINUED FROM FRONT PAGE & CIVIC DATA`, theme.accent);

      const topH = Math.max(85, p.h * 0.45);
      const f2 = PC.newFrame(sLead, W, topH, cols);
      f2.set({ left: px(m), top: px(20) }); canvas.add(f2);
      await addWrappedClip(ctx, 'tree', 0.13, m + W * 0.5, 20 + topH * 0.48, 'oval', 1.2);

      // Decorative Screen Magic thin banner divider
      const yDiv = 20 + topH + 4;
      try {
        const mag = await PC.buildMagic({ seed: 202612, style: 'waves', palette: 'Ocean', sym: 8, weight: 0.8, w: W, h: 9 });
        mag.set({ left: px(m), top: px(yDiv), opacity: 0.55, wrap: false });
        canvas.add(mag);
      } catch (e) {}

      // Lower Section: Civic/Market Table + Editorial Opinion Box
      const yLow = yDiv + 13, lowH = Math.max(46, p.h - yLow - 16);
      const tText = isLedger
        ? 'Index / Sector | Last | Chg | YTD\nRegional Craft | 412.8 | +2.4% | +14%\nPaper & Print | 198.4 | +1.1% | +9%\nCivic Bonds | 102.6 | +0.3% | +4%\nLocal Retail | 318.2 | +1.8% | +11%\nGreen Energy | 274.5 | +3.1% | +19%'
        : 'Civic Initiative | Volunteers | Budget | Status\nBandstand Restore | 45 | $3,200 | Saturday\nPond Benches | 18 | $1,450 | Active\nShade Trees | 62 | $6,800 | Funded\nChalk Contest | 24 | $450 | 10 a.m.\nLibrary Swap | 31 | $600 | Open';
      addTableAt(ctx, m, yLow, {
        text: tText, cols: [38, 20, 20, 22], w: W * 0.6, rowH: 6.4, size: 8,
        header: true, headFill: theme.accent, headInk: '#ffffff', stripe: theme.soft, line: '#94a3b8', lw: 0.25, right: [1, 2], wrap: false,
      });
      addPullQuote(ctx, m + W * 0.63, yLow, W * 0.37, Math.min(38, lowH), '“Working together across every block turns a neighborhood into a lasting community.”', 'Editorial Board', theme.accent, theme.soft);
      addFooter(ctx, p, m, `${theme.name} · Inside Left`, 'Pane 2 of 4', theme.accent);
      PC.flow(canvas, 1);
    });

    // PANE 3: INSIDE RIGHT (Arts & Culture Feature + Contour Wrap + Listings Table + Star Badge)
    await on(2, async (p) => {
      const m = 12, W = p.w - 2 * m;
      const cols = p.w >= 260 ? 4 : 3;
      addRunningHeader(ctx, p, m, `PAGE 3  ·  INSIDE RIGHT  ·  ARTS, READING & WEEKEND CULTURE`, theme.accent);
      const h3 = T({ text: theme.h3, font: 'Libre Baskerville', size: Math.round(17 * p.w / 215.9), fill: theme.ink, effect: 'solid', bold: true, align: 'left' });
      h3.set({ left: px(m), top: px(19) }); h3.wrap = false; canvas.add(h3);

      const featH = Math.max(95, p.h * 0.56);
      const f3 = PC.newFrame(sFeat, W, featH, cols);
      f3.set({ left: px(m), top: px(30) }); canvas.add(f3);
      await addWrappedClip(ctx, 'book', 0.15, m + W * 0.5, 30 + featH * 0.45, 'contour', 1.1);
      addStarBadge(ctx, p.w - m - 16, 30 + 16, 26, 'FREE\nGALLERY', theme.accent, '#ffffff');

      // Bottom Arts Schedule Table
      const yTbl = 30 + featH + 5;
      addTableAt(ctx, m, yTbl, {
        text: 'Arts & Culture Calendar | Day & Time | Venue | Admission\nWoodblock & Press Exhibit | Fri–Sun 10–6 | Riverfront Hall | Free\nLetterpress Bookmark Demo | Sat 11:00 a.m. | Studio Wing | Free\nChamber Music Evening | Thu 7:00 p.m. | Main Skylight | $10\nPajama Story Night | Fri 6:30 p.m. | Library Rotunda | Free',
        cols: [38, 22, 24, 16], w: W, rowH: 6.2, size: 8,
        header: true, headFill: theme.accent, headInk: '#ffffff', stripe: theme.soft, line: '#94a3b8', lw: 0.25, right: [], wrap: false,
      });
      addFooter(ctx, p, m, `${theme.name} · Inside Right`, 'Pane 3 of 4', theme.accent);
      PC.flow(canvas, 2);
    });

    // PANE 4: BACK PAGE (Spotlight + Standings Table + Classifieds Coupon + Colophon)
    await on(3, async (p) => {
      const m = 12, W = p.w - 2 * m;
      const cols = p.w >= 260 ? 3 : 2;
      addRunningHeader(ctx, p, m, `PAGE 4  ·  BACK PAGE  ·  COMMUNITY DIRECTORY, SPORTS & CLASSIFIEDS`, theme.accent);
      const h4 = T({ text: theme.h4, font: 'Libre Baskerville', size: Math.round(17 * p.w / 215.9), fill: theme.ink, effect: 'solid', bold: true, align: 'left' });
      h4.set({ left: px(m), top: px(19) }); h4.wrap = false; canvas.add(h4);

      const topH = Math.max(82, p.h * 0.44);
      const f4 = PC.newFrame(sBack, W, topH, cols);
      f4.set({ left: px(m), top: px(30) }); canvas.add(f4);
      await addWrappedClip(ctx, 'sun', 0.13, m + W * 0.5, 30 + topH * 0.42, 'oval', 1.2);

      // Standings / Directory Table + Dashed Coupon
      const yMid = 30 + topH + 5;
      addTableAt(ctx, m, yMid, {
        text: 'Neighborhood League | W | L | Next Match\nElm Street Oaks | 8 | 2 | Sat 2 p.m.\nRiverfront Swifts | 7 | 3 | Sat 4 p.m.\nMaple Hill Foxes | 5 | 5 | Sun 1 p.m.\nLakeside Herons | 4 | 6 | Sun 3 p.m.',
        cols: [44, 12, 12, 32], w: W * 0.58, rowH: 6.2, size: 8,
        header: true, headFill: theme.accent, headInk: '#ffffff', stripe: theme.soft, line: '#94a3b8', lw: 0.25, right: [1, 2], wrap: false,
      });
      addCouponBox(ctx, m + W * 0.61, yMid, W * 0.39, 31, 'CLASSIFIEDS & SUBSCRIPTIONS', 'Place a free community notice!\nCall (555) 010-2026 · Clip & mail.', theme.accent);

      // Publisher Colophon Bar
      canvas.add(PC.buildShape({ type: 'rect', w: W, h: 18, round: 6, fill: theme.soft, stroke: theme.accent, sw: 0.6 }).set({ left: px(m), top: px(p.h - 32) }));
      add(new fabric.IText(`${biz.org || theme.name}  ·  ${biz.phone || '(555) 010-2026'}  ·  ${biz.web || 'presscraft.local'}  ·  Printed in PressCraft Studio`, { fontFamily: fam('Segoe UI'), fontSize: ptPx(8.5), fontWeight: 'bold', fill: theme.accent, kind: 'text', wrap: false }), p.w / 2, p.h - 23);
      addFooter(ctx, p, m, `${theme.name} · Back Page`, 'Pane 4 of 4', theme.accent);
      PC.flow(canvas, 3);
    });
  }

  // ---- 3. FULL 4 / 8 / 12-PAGE SADDLE-STITCH MAGAZINE ----
  async function buildMagazine(ctx, tpl) {
    const { PC, px, ptPx, fam, canvas, on, T, put, fit } = ctx;
    const d = PC.doc;
    const month = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const biz = window.PressCraftPublisher ? window.PressCraftPublisher.getProfile() : { org: 'Northstar Publishing Co.', phone: '(555) 014-8920', web: 'www.northstarpub.local' };

    const isArch = tpl === 'arch';
    const isCul = tpl === 'culinary';
    const sc = isArch
      ? { title: 'ATELIER', sub: 'DESIGN & ARCHITECTURE QUARTERLY', accent: '#b45309', accent2: '#1e293b', soft: '#fef3c7', ink: '#1e293b', hero: 'house', hl: 'TIMELESS FORMS\nIN MODERN PRINT' }
      : isCul
        ? { title: 'HARVEST', sub: 'TABLE & SEASONAL CULINARY ISSUE', accent: '#15803d', accent2: '#14532d', soft: '#dcfce7', ink: '#1c1917', hero: 'flower', hl: 'AUTUMN GARDENS\n& HEARTH RECIPES' }
        : { title: 'NORTHSTAR', sub: 'QUARTERLY MAGAZINE · PRINT & DESIGN', accent: '#077568', accent2: '#0f172a', soft: '#e6f4f1', ink: '#1e293b', hero: 'mountain', hl: 'THE NEW CRAFT\nOF PRINT DESIGN' };

    const total = d.panels.length;

    // Page 1: Glossy Cover
    await on(0, async (p) => {
      p.bg = '#f8fafc'; canvas.backgroundColor = p.bg;
      canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: 48, fill: sc.accent2, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
      put(fit({ text: sc.title, font: 'Playfair Display', size: 68, fill: '#ffffff', effect: 'solid', bold: true }, p, 0.88), p.w / 2, 23);
      canvas.add(new fabric.IText(`${sc.sub}  ·  ${month.toUpperCase()}  ·  ${total} PAGES  ·  $8.95`, { fontFamily: fam('Oswald'), fontSize: ptPx(9), fill: '#99f6e4', left: px(14), top: px(40), kind: 'text', wrap: false }));
      canvas.add(PC.buildShape({ type: 'rect', w: p.w - 28, h: p.h * 0.44, fill: sc.soft, stroke: sc.accent, sw: 0.8 }).set({ left: px(14), top: px(56) }));
      await ctx.ins.clip(sc.hero, { size: 0.44, at: { x: px(p.w * 0.5), y: px(56 + p.h * 0.22) } });
      const cl1 = T({ text: sc.hl, font: 'Oswald', size: 32, fill: sc.accent2, effect: 'solid', bold: true, align: 'left' });
      cl1.set({ left: px(14), top: px(56 + p.h * 0.47) }); canvas.add(cl1);
      canvas.add(new fabric.IText('Inside 4-Color CMYK Press Workflows, Contour Text Wrapping,\nTypesetter Kerning & Modern Studio Publishing Systems', { fontFamily: fam('Libre Baskerville'), fontSize: ptPx(10.5), fill: '#334155', left: px(14), top: px(56 + p.h * 0.62), lineHeight: 1.35, kind: 'text', wrap: false }));
      addStarBadge(ctx, p.w - 30, 56 + 18, 30, `ISSUE 14\n${total} PGS`, sc.accent, '#ffffff');
      canvas.add(PC.buildShape({ type: 'rect', w: 58, h: 24, round: 6, fill: sc.accent, stroke: null, sw: 0, text: 'SPECIAL ISSUE\nCMYK + B&W\nPREPRESS GUIDE', font: 'Oswald', size: 8, bold: true, color: '#ffffff', align: 'center', valign: 'middle', pad: 2 }).set({ left: px(p.w - 72), top: px(p.h - 36) }));
    });

    // Page 2: Table of Contents + Editor's Note
    if (d.panels[1]) await on(1, async (p) => {
      canvas.add(PC.buildShape({ type: 'rect', w: 66, h: p.h, fill: sc.soft, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
      const th = T({ text: 'CONTENTS', font: 'Oswald', size: 26, fill: sc.accent, effect: 'solid', bold: true, align: 'left' });
      th.set({ left: px(9), top: px(14) }); canvas.add(th);
      const tocRows = ['Page | Feature', '02 | Editor\'s Note'];
      for (let k = 3; k < total; k++) tocRows.push(`${String(k).padStart(2, '0')} | ${k % 2 === 1 ? 'Feature Spread' : 'Data & Workshop'}`);
      tocRows.push(`${String(total).padStart(2, '0')} | Studio Back Cover`);
      addTableAt(ctx, 8, 30, {
        text: tocRows.join('\n'), cols: [26, 74], w: 50, rowH: 6.4, size: 7.8,
        header: true, headFill: sc.accent, headInk: '#ffffff', stripe: '#ffffff', line: '#cbd5e1', lw: 0.2, right: [], wrap: false,
      });
      const edH = T({ text: 'From the Editor', font: 'Playfair Display', size: 22, fill: sc.accent2, effect: 'solid', bold: true, align: 'left' });
      edH.set({ left: px(74), top: px(16) }); canvas.add(edH);
      canvas.add(PC.buildShape({ type: 'line', w: p.w - 86, h: 0, stroke: sc.accent, sw: 0.7 }).set({ left: px(74), top: px(29) }));
      const sEd = PC.newStory(COPY.readingFeat + '\n\n' + COPY.techBrief, { size: 9.5, lead: 1.28, typeset: 'newspaper', kerning: -6, hyphenate: true, indent: 4, gap: 0 });
      const fEd = PC.newFrame(sEd, p.w - 86, p.h - 74, 2);
      fEd.set({ left: px(74), top: px(34) }); canvas.add(fEd);
      await addWrappedClip(ctx, 'book', 0.13, 74 + (p.w - 86) * 0.5, 34 + (p.h - 74) * 0.45, 'contour', 1.2);
      addPullQuote(ctx, 74, p.h - 36, p.w - 86, 22, '“Good typography disappears into the joy of reading.”', biz.org, sc.accent, sc.soft);
      addFooter(ctx, p, 12, `${sc.title} · Contents`, 'Page 2', sc.accent);
      PC.flow(canvas, 1);
    });

    // Interior Pages 3 .. total-1 (fills EVERY page even on 8-page and 12-page signatures!)
    const interiors = [
      { kicker: 'FEATURE STORY · PRINT & DESIGN', title: 'Precision Color & Multi-Column Craft', copy: COPY.techBrief + '\n\n' + COPY.civicLead, clip: 'sun', shape: 'contour', tbl: 'Press Spec | Standard | Studio Pro\nResolution | 300 DPI | 600 DPI\nTotal Ink | <=300% | Calibrated\nBleed | 3.0 mm | 3.2 mm\nBinding | Fold | Saddle-Stitch' },
      { kicker: 'WORKSHOP & STUDIO GUIDE', title: 'Mastering Contour Wrap & Typography', copy: COPY.artsCulture + '\n\n' + COPY.gardenSpot, clip: 'flower', shape: 'oval', tbl: 'Wrap Mode | Best For | Clearance\nContour | Illustrations | 0.8–1.5 mm\nSquare | Callout Boxes | 2.0–3.0 mm\nOval | Round Badges | 1.2–2.0 mm\nTop/Bot | Wide Charts | 2.5 mm' },
      { kicker: 'COMMUNITY & LOCAL MAKERS', title: 'Inside Independent Print Rooms', copy: COPY.civicLead + '\n\n' + COPY.readingFeat, clip: 'house', shape: 'contour', tbl: 'Format | Sheet Size | Panes\nLetter | 8.5×11 in | 1–4 pgs\nTabloid | 11×17 in | 4 Panes\nBroadsheet | 17×22 in | 4 Panes\nMagazine | 8.5×11 in | 4–12 pgs' },
      { kicker: 'ARCHIVE & EXHIBITION', title: 'A Century of Civic Poster Craft', copy: COPY.gardenSpot + '\n\n' + COPY.artsCulture, clip: 'tree', shape: 'contour', tbl: 'Era | Typeface | Print Method\n1920s | Blackletter | Letterpress\n1950s | Grotesque | Offset\n1980s | Pixel Serif | Dot-Matrix\n2026 | Variable | PressCraft' },
    ];
    for (let pi = 2; pi < total - 1; pi++) {
      const spec = interiors[(pi - 2) % interiors.length];
      await on(pi, async (p) => {
        const m = 13, W = p.w - 2 * m;
        addRunningHeader(ctx, p, m, `${sc.title}  ·  ${spec.kicker}`, sc.accent);
        const fh = T({ text: spec.title, font: 'Playfair Display', size: 22, fill: sc.accent2, effect: 'solid', bold: true, align: 'left' });
        fh.set({ left: px(m), top: px(19) }); fh.wrap = false; canvas.add(fh);
        canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: sc.accent2, sw: 0.7 }).set({ left: px(m), top: px(31.5) }));

        const storyH = Math.max(95, p.h * 0.56);
        const s = PC.newStory(spec.copy, { size: 9.5, lead: 1.26, typeset: 'newspaper', kerning: -6, hyphenate: true, indent: 4, gap: 0 });
        const f = PC.newFrame(s, W, storyH, 3);
        f.set({ left: px(m), top: px(36) }); canvas.add(f);
        await addWrappedClip(ctx, spec.clip, 0.15, m + W * 0.5, 36 + storyH * 0.44, spec.shape, 1.1);

        const yBot = 36 + storyH + 5;
        addTableAt(ctx, m, yBot, {
          text: spec.tbl, cols: [34, 33, 33], w: W * 0.62, rowH: 6.2, size: 8,
          header: true, headFill: sc.accent, headInk: '#ffffff', stripe: sc.soft, line: '#94a3b8', lw: 0.25, right: [], wrap: false,
        });
        addPullQuote(ctx, m + W * 0.65, yBot, W * 0.35, 31, '“Every spread is calibrated to exact millimeter & inch print specs.”', `Page ${pi + 1}`, sc.accent, sc.soft);
        addFooter(ctx, p, m, `${sc.title} · ${month}`, `Page ${pi + 1} of ${total}`, sc.accent);
        PC.flow(canvas, pi);
      });
    }

    // Last Page: Full-Bleed Back Cover
    const lastIdx = total - 1;
    if (lastIdx >= 3) await on(lastIdx, async (p) => {
      p.bg = sc.accent2; canvas.backgroundColor = p.bg;
      put(fit({ text: `${sc.title}\nSTUDIO`, font: 'Playfair Display', size: 46, fill: '#ffffff', effect: 'solid', bold: true }, p, 0.78), p.w / 2, p.h * 0.26);
      canvas.add(PC.buildShape({ type: 'line', w: p.w * 0.55, h: 0, stroke: '#5eead4', sw: 0.8 }).set({ left: px(p.w * 0.225), top: px(p.h * 0.41) }));
      addPullQuote(ctx, p.w * 0.16, p.h * 0.46, p.w * 0.68, 34, '“Crafted for print rooms, classrooms, newsrooms, and independent studios.”', biz.org || 'Northstar Publishing Co.', '#5eead4', '#1e293b');
      // Fix pull quote ink to white on dark cover
      const lastObj = canvas.getObjects()[canvas.getObjects().length - 1];
      if (lastObj && lastObj.shape) {
        const rebuilt = PC.buildShape({ ...lastObj.shape, color: '#f8fafc', stroke: '#5eead4' });
        rebuilt.set({ left: lastObj.left, top: lastObj.top });
        canvas.remove(lastObj); canvas.add(rebuilt);
      }
      put(new fabric.IText(`${biz.org || 'Northstar Publishing Co.'}\n${biz.phone || '(555) 014-8920'}  ·  ${biz.web || 'www.northstarpub.local'}\nSaddle-Stitch ${total}-Page Signature · PressCraft`, { fontFamily: fam('Segoe UI'), fontSize: ptPx(10), fill: '#cbd5e1', textAlign: 'center', lineHeight: 1.5, kind: 'text', wrap: false }), p.w / 2, p.h * 0.78);
    });
  }

  // ---- 4. EXTRA FLYER & BROCHURE TEMPLATES ----
  async function buildFlyerTemplate(ctx, tpl) {
    if (tpl === 'concert' || tpl === 'bistro') return await buildLayeredFlyerOrSign(ctx, tpl);
    if (tpl === 'music' || !tpl) return false; // fall back to classic built-in Piano Lessons flyer
    const { PC, px, ptPx, fam, canvas, on, put, fit, ins } = ctx;
    await on(0, async (p) => {
      const m = 14, W = p.w - 2 * m;
      const isPromo = tpl === 'promo';
      const accent = isPromo ? '#b91c1c' : '#0d7377';
      const soft = isPromo ? '#fef2f2' : '#f0fdfa';
      await ins.border(isPromo ? 'thickthin' : 'deco', { color: accent, size: 6 });
      put(fit({ text: isPromo ? 'GRAND\nOPENING' : 'SPRING\nFESTIVAL', font: 'Bungee', size: 96, fill: accent, shade: '#1e293b', effect: '3d', depth: 2.2 }, p, 0.78), p.w / 2, p.h * 0.2);
      await ins.clip(isPromo ? 'tag' : 'flower', { size: 0.24, at: { x: px(p.w * 0.5), y: px(p.h * 0.43) } });
      addStarBadge(ctx, p.w - m - 18, p.h * 0.36, 30, isPromo ? '25% OFF\nALL WEEK' : 'FREE\nENTRY', accent, '#ffffff');
      addTableAt(ctx, m + 4, p.h * 0.58, {
        text: isPromo
          ? 'Department | Opening Special | Hours\nStationery | Buy 2 Get 1 Free | 9–7\nArt Supplies | 25% Off Storewide | 9–7\nCustom Print | Free Proof Sheet | 10–6'
          : 'Activity | Time | Location\nFarmers Market | 9:00 a.m. | Town Square\nLive Folk Band | 1:00 p.m. | Bandstand\nLantern Walk | 7:30 p.m. | Riverfront',
        cols: [36, 36, 28], w: W - 8, rowH: 7.2, size: 9,
        header: true, headFill: accent, headInk: '#ffffff', stripe: soft, line: '#94a3b8', lw: 0.25, right: [], wrap: false,
      });
      addCouponBox(ctx, m + 4, p.h * 0.81, W - 8, 26, isPromo ? 'CLIP FOR EXTRA $5 OFF ANY PURCHASE' : 'BRING THIS FLYER FOR A FREE LEMONADE', '412 Maple Street · Saturday & Sunday · (555) 010-2026', accent);
    });
    return true;
  }

  async function buildBrochureTemplate(ctx, tpl) {
    if (tpl !== 'studio') return false;
    const { PC, px, ptPx, fam, canvas, on, T, put, fit, ins } = ctx;
    const tri = PC.doc.fold !== 'bi', back = tri ? 1 : 3;
    await on(0, async (p) => {
      p.bg = '#0f172a'; canvas.backgroundColor = p.bg;
      canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: 10, fill: '#0d7377', stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
      put(fit({ text: 'NORTHSTAR\nSTUDIO', font: 'Oswald', size: 36, fill: '#ffffff', effect: 'solid', bold: true }, p, 0.84), p.w / 2, p.h * 0.24);
      await ins.clip('star', { size: 0.42, at: { x: px(p.w / 2), y: px(p.h * 0.54) } });
      put(new fabric.IText('Editorial Design · Prepress · Print', { fontFamily: fam('Segoe UI'), fontSize: ptPx(10), fill: '#5eead4', kind: 'text', wrap: false }), p.w / 2, p.h * 0.82);
    });
    await on(back, async (p) => {
      put(fit({ text: 'Contact Us', font: 'Oswald', size: 22, fill: '#0d7377', effect: 'solid', bold: true }, p, 0.72), p.w / 2, p.h * 0.24);
      put(new fabric.IText('Northstar Publishing Co.\n123 Maple Street · Suite 4B\n(555) 014-8920\nwww.northstarpub.local', { fontFamily: fam('Libre Baskerville'), fontSize: ptPx(9.5), fill: '#1e293b', textAlign: 'center', lineHeight: 1.5, kind: 'text', wrap: false }), p.w / 2, p.h * 0.52);
    });
    if (tri) await on(2, async (p) => {
      put(fit({ text: 'Pricing', font: 'Oswald', size: 22, fill: '#0d7377', effect: 'solid', bold: true }, p, 0.7), p.w / 2, p.h * 0.14);
      addTableAt(ctx, 6, p.h * 0.24, {
        text: 'Package | Turnaround | Price\nFlyer Pack | 2 Days | $140\nNewsletter | 3 Days | $320\nBroadsheet | 5 Days | $580\nMagazine | 7 Days | $890',
        cols: [42, 30, 28], w: p.w - 12, rowH: 7.5, size: 8,
        header: true, headFill: '#0d7377', headInk: '#ffffff', stripe: '#f0fdfa', line: '#94a3b8', lw: 0.25, right: [2], wrap: false,
      });
      addCouponBox(ctx, 6, p.h * 0.68, p.w - 12, 30, 'FREE CMYK PROOF', 'Mention this brochure for a\ncomplimentary press proof.', '#0d7377');
    });
    const inside = tri ? [3, 4, 5] : [1, 2];
    const s = PC.newStory(COPY.techBrief + '\n\n' + COPY.artsCulture, { size: 9.5, lead: 1.28, typeset: 'newspaper', kerning: -4, hyphenate: true, indent: 3, gap: 0 });
    for (const [n, i] of inside.entries()) {
      await on(i, async (p) => {
        const head = ['Editorial Craft', 'CMYK Prepress', 'Print Delivery'][n] || 'Services';
        const h = T({ text: head, font: 'Oswald', size: 18, fill: '#0d7377', effect: 'solid', bold: true, align: 'left' });
        h.set({ left: px(8), top: px(12) }); h.wrap = false; canvas.add(h);
        const f = PC.newFrame(s, p.w - 16, p.h - 46, 1);
        f.set({ left: px(8), top: px(25) }); canvas.add(f);
        await addWrappedClip(ctx, ['book', 'sun', 'house'][n] || 'star', 0.26, p.w * 0.5, p.h * 0.55, 'contour', 1.2);
        PC.flow(canvas, i);
      });
    }
    return true;
  }

  /* --- Full-Page Background + Foreground Layered Templates (All Media Types) --- */
  async function placeBg(style) {
    if (window.PressCraftCutouts && window.PressCraftCutouts.placeLayeredBackground) {
      await window.PressCraftCutouts.placeLayeredBackground(style);
    }
  }
  async function placeCutout(id, opts) {
    if (window.PressCraftCutouts && window.PressCraftCutouts.insertSample) {
      return await window.PressCraftCutouts.insertSample(id, { select: false, ...opts });
    }
    return null;
  }

  async function buildLayeredFlyerOrSign(ctx, tpl) {
    const { PC, px, ptPx, fam, canvas, on, put, fit } = ctx;
    const isConcert = tpl === 'concert' || tpl === 'concert_poster';
    const isBistro = tpl === 'bistro';
    await on(0, async (p) => {
      const m = 14, W = p.w - 2 * m;
      await placeBg(isConcert ? 'midnight_gold' : isBistro ? 'warm_linen' : 'watercolor_botanical');

      if (isConcert) {
        canvas.add(PC.buildShape({ type: 'rect', w: W, h: p.h * 0.2, round: 10, fill: 'rgba(15,23,42,0.72)', stroke: '#f59e0b', sw: 0.7 }).set({ left: px(m), top: px(15), wrap: false }));
        put(fit({ text: 'ACOUSTIC NIGHTS', font: 'Oswald', size: 40, fill: '#fef08a', effect: 'solid', bold: true }, p, 0.8), p.w / 2, 29);
        put(new fabric.IText('LIVE UNPLUGGED SESSIONS · RIVERFRONT CONSERVATORY', { fontFamily: fam('Oswald'), fontSize: ptPx(10.5), charSpacing: 130, fill: '#5eead4', kind: 'text', wrap: false }), p.w / 2, 46);

        canvas.add(PC.buildShape({ type: 'rect', w: W, h: p.h * 0.48, round: 10, fill: 'rgba(255,255,255,0.93)', stroke: '#f59e0b', sw: 0.5 }).set({ left: px(m), top: px(p.h * 0.28), wrap: false }));
        const story = PC.newStory(COPY.artsCulture + '\n\n' + COPY.civicLead, { size: 9.2, lead: 1.28, typeset: 'newspaper', kerning: -4, hyphenate: true, indent: 3, gap: 0 });
        const fr = PC.newFrame(story, W - 12, p.h * 0.44, 2);
        fr.set({ left: px(m + 6), top: px(p.h * 0.30) }); canvas.add(fr);
        await placeCutout('guitar', { sizeMm: Math.min(W, p.h) * 0.36, xMm: p.w / 2, yMm: p.h * 0.52, wrapShape: 'contour', wrapMode: 'both', wrapMargin: { t: 1.2, r: 1.6, b: 1.2, l: 1.6 } });
        PC.flow(canvas, 0);

        addTableAt(ctx, m, p.h * 0.79, {
          text: 'Set Time | Artist | Stage\n7:00 PM | Cedar & Brass Trio | Main Hall\n8:15 PM | Elena Vasquez Acoustic | Courtyard\n9:30 PM | Late Strings Quartet | Main Hall',
          cols: [24, 48, 28], w: W, rowH: 7.5, size: 8.5,
          header: true, headFill: '#0f766e', headInk: '#ffffff', stripe: '#f8fafc', line: '#cbd5e1', lw: 0.25, wrap: false,
        });
      } else if (isBistro) {
        put(fit({ text: 'MAPLE STREET ROASTERY', font: 'Oswald', size: 34, fill: '#fef3c7', effect: 'solid', bold: true }, p, 0.84), p.w / 2, 16);
        put(new fabric.IText('ARTISAN ESPRESSO · MORNING PASTRIES · WARM SOURDOUGH', { fontFamily: fam('Segoe UI'), fontSize: ptPx(8.5), charSpacing: 90, fill: '#fde68a', kind: 'text', wrap: false }), p.w / 2, 28);

        const story = PC.newStory(COPY.gardenSpot + '\n\n' + COPY.readingFeat, { size: 9.5, lead: 1.3, typeset: 'newspaper', kerning: -3, hyphenate: true, indent: 3, gap: 0 });
        const fr = PC.newFrame(story, W, p.h * 0.45, 2);
        fr.set({ left: px(m), top: px(p.h * 0.17) }); canvas.add(fr);
        await placeCutout('coffee', { sizeMm: Math.min(W, p.h) * 0.36, xMm: p.w * 0.52, yMm: p.h * 0.40, wrapShape: 'contour', wrapMode: 'both', wrapMargin: { t: 1.2, r: 1.6, b: 1.2, l: 1.6 } });
        PC.flow(canvas, 0);

        addTableAt(ctx, m, p.h * 0.66, {
          text: 'Morning Specialty | Notes | Price\nSingle-Origin Pour Over | Ethiopian Yirgacheffe | $4.75\nHoney Oat Cortado | Double Espresso & Raw Honey | $5.25\nButter Croissant | Laminated French Butter | $4.50\nSeasonal Tartine | Whipped Ricotta & Fig | $8.50',
          cols: [36, 46, 18], w: W, rowH: 8.0, size: 8.5,
          header: true, headFill: '#3f2314', headInk: '#fef3c7', stripe: '#fffbeb', line: '#d6ccc2', lw: 0.25, right: [2], wrap: false,
        });
      } else {
        put(fit({ text: 'BOTANICAL STUDIO', font: 'Lobster', size: 38, fill: '#14532d', effect: 'solid' }, p, 0.82), p.w / 2, 26);
        put(new fabric.IText('GREENHOUSE WORKSHOPS · SEASONAL FLORALS · OPEN DAILY', { fontFamily: fam('Oswald'), fontSize: ptPx(9.5), charSpacing: 110, fill: '#0d7377', kind: 'text', wrap: false }), p.w / 2, 42);
        canvas.add(PC.buildShape({ type: 'rect', w: W, h: p.h * 0.56, round: 12, fill: 'rgba(255,255,255,0.86)', stroke: '#15803d', sw: 0.6 }).set({ left: px(m), top: px(54), wrap: false }));
        const story = PC.newStory(COPY.gardenSpot + '\n\n' + COPY.civicLead, { size: 9.8, lead: 1.32, typeset: 'newspaper', kerning: -2, hyphenate: true, indent: 3, gap: 0 });
        const fr = PC.newFrame(story, W - 14, p.h * 0.50, 2);
        fr.set({ left: px(m + 7), top: px(60) }); canvas.add(fr);
        await placeCutout('monstera', { sizeMm: Math.min(W, p.h) * 0.36, xMm: p.w * 0.5, yMm: p.h * 0.52, wrapShape: 'contour', wrapMode: 'both', wrapMargin: { t: 1.4, r: 1.8, b: 1.4, l: 1.8 } });
        PC.flow(canvas, 0);
        addFooter(ctx, p, m, '412 Greenhouse Lane · Open 9 AM – 6 PM', 'Free Weekend Tours', '#14532d');
      }
    });
    return true;
  }

  async function buildEmailCardTemplate(ctx, tpl) {
    const { PC, px, ptPx, fam, canvas, on, put, fit } = ctx;
    await on(0, async (p) => {
      const m = 12, W = p.w - 2 * m;
      if (tpl === 'botanical') {
        await placeBg('watercolor_botanical');
        put(fit({ text: 'Warm Wishes', font: 'Lobster', size: 36, fill: '#14532d', effect: 'solid' }, p, 0.78), p.w / 2, 26);
        put(new fabric.IText('A PERSONAL E-CARD FROM OUR STUDIO', { fontFamily: fam('Oswald'), fontSize: ptPx(8.5), charSpacing: 120, fill: '#0d7377', kind: 'text', wrap: false }), p.w / 2, 40);
        canvas.add(PC.buildShape({ type: 'rect', w: W, h: p.h * 0.56, round: 12, fill: 'rgba(255,255,255,0.88)', stroke: '#15803d', sw: 0.5 }).set({ left: px(m), top: px(48), wrap: false }));
        const story = PC.newStory('Thinking of you and sending bright, joyful wishes your way this season. May your days be filled with fresh inspiration, good company, and quiet moments in the sun.\n\nWe would love to catch up soon—reply directly to this email card or stop by the garden studio whenever you are in town.', { size: 10.5, lead: 1.38, typeset: 'modern', kerning: 0, hyphenate: false, indent: 0, gap: 3 });
        const fr = PC.newFrame(story, W - 12, p.h * 0.50, 1);
        fr.set({ left: px(m + 6), top: px(54) }); canvas.add(fr);
        await placeCutout('monstera', { sizeMm: 44, xMm: p.w * 0.74, yMm: p.h * 0.50, wrapShape: 'contour', wrapMode: 'both', wrapMargin: { t: 1.5, r: 1.5, b: 1.5, l: 1.5 } });
        await placeCutout('bouquet', { sizeMm: 34, xMm: p.w * 0.22, yMm: p.h * 0.78, wrapShape: 'contour', wrapMode: 'both' });
        PC.flow(canvas, 0);
        put(new fabric.IText('Click ✉ Email Card in the top bar to send as HTML or PNG', { fontFamily: fam('Segoe UI'), fontSize: ptPx(8), fill: '#0f766e', kind: 'text', wrap: false }), p.w / 2, p.h - 14);
      } else if (tpl === 'cafe') {
        await placeBg('warm_linen');
        put(fit({ text: 'Coffee & Catch Up', font: 'Oswald', size: 28, fill: '#fef3c7', effect: 'solid', bold: true }, p, 0.84), p.w / 2, 14);
        canvas.add(PC.buildShape({ type: 'rect', w: W, h: p.h * 0.62, round: 10, fill: 'rgba(255,255,255,0.92)', stroke: '#d97706', sw: 0.6 }).set({ left: px(m), top: px(38), wrap: false }));
        const story = PC.newStory('You are warmly invited to join us for Saturday morning espresso, fresh butter croissants, and great conversation at the Maple Street Roastery.\n\nSaturday at 10:00 AM\n412 Maple Street · Patio Table\n\nJust reply to this email card to let us know you can make it!', { size: 10.5, lead: 1.38, typeset: 'modern', kerning: 0, hyphenate: false, indent: 0, gap: 3 });
        const fr = PC.newFrame(story, W - 12, p.h * 0.54, 1);
        fr.set({ left: px(m + 6), top: px(46) }); canvas.add(fr);
        await placeCutout('coffee', { sizeMm: 52, xMm: p.w * 0.68, yMm: p.h * 0.58, wrapShape: 'contour', wrapMode: 'both', wrapMargin: { t: 1.4, r: 1.6, b: 1.4, l: 1.6 } });
        PC.flow(canvas, 0);
        addCouponBox(ctx, m, p.h - 32, W, 22, 'FIRST ESPRESSO IS ON US', 'Reply to RSVP · Sent with PressCraft Email Card', '#b45309');
      } else {
        await placeBg('midnight_gold');
        canvas.add(PC.buildShape({ type: 'rect', w: W, h: p.h * 0.72, round: 12, fill: 'rgba(15,23,42,0.78)', stroke: '#f59e0b', sw: 0.8 }).set({ left: px(m), top: px(24), wrap: false }));
        put(fit({ text: 'CELEBRATE!', font: 'Oswald', size: 38, fill: '#fef08a', effect: 'solid', bold: true }, p, 0.78), p.w / 2, 42);
        put(new fabric.IText('CONGRATULATIONS & BEST WISHES', { fontFamily: fam('Oswald'), fontSize: ptPx(9.5), charSpacing: 130, fill: '#5eead4', kind: 'text', wrap: false }), p.w / 2, 58);
        await placeCutout('seal', { sizeMm: 52, xMm: p.w / 2, yMm: p.h * 0.48, wrapShape: 'contour', wrapMode: 'both' });
        put(new fabric.IText('Wishing you every success on this milestone!\nClick ✉ Email Card in the top bar to customize & send.', { fontFamily: fam('Libre Baskerville'), fontSize: ptPx(10), fill: '#f8fafc', textAlign: 'center', lineHeight: 1.5, kind: 'text', wrap: false }), p.w / 2, p.h * 0.73);
      }
    });
    return true;
  }

  async function buildCertificateTemplate(ctx, tpl) {
    if (tpl !== 'exec_cert') return false;
    const { PC, px, ptPx, fam, canvas, on, put, fit } = ctx;
    await on(0, async (p) => {
      await placeBg('guilloche_cream');
      put(fit({ text: 'CERTIFICATE OF EXCELLENCE', font: 'Old Standard TT', size: 34, fill: '#0f172a', effect: 'solid', bold: true }, p, 0.82), p.w / 2, p.h * 0.20);
      put(new fabric.IText('PROUDLY PRESENTED TO', { fontFamily: fam('Oswald'), fontSize: ptPx(10.5), charSpacing: 160, fill: '#0d7377', kind: 'text', wrap: false }), p.w / 2, p.h * 0.32);
      put(fit({ text: 'Jordan Avery', font: 'Lobster', size: 42, fill: '#0d7377', effect: 'solid' }, p, 0.65), p.w / 2, p.h * 0.45);
      canvas.add(PC.buildShape({ type: 'line', w: p.w * 0.48, h: 0, stroke: '#d97706', sw: 0.7 }).set({ left: px(p.w * 0.26), top: px(p.h * 0.53) }));
      put(new fabric.IText('In recognition of outstanding craftsmanship, editorial leadership,\nand dedicated service to the PressCraft Design Community.', { fontFamily: fam('Libre Baskerville'), fontSize: ptPx(11.5), fill: '#334155', textAlign: 'center', lineHeight: 1.5, kind: 'text', wrap: false }), p.w / 2, p.h * 0.64);
      await placeCutout('seal', { sizeMm: 40, xMm: p.w * 0.82, yMm: p.h * 0.74, wrapShape: 'contour', wrapMode: 'both' });
      canvas.add(PC.buildShape({ type: 'line', w: 56, h: 0, stroke: '#475569', sw: 0.45 }).set({ left: px(p.w * 0.16), top: px(p.h * 0.80) }));
      put(new fabric.IText('Director Signature', { fontFamily: fam('Segoe UI'), fontSize: ptPx(8.5), fill: '#64748b', kind: 'text', wrap: false }), p.w * 0.16 + 28, p.h * 0.84);
      canvas.add(PC.buildShape({ type: 'line', w: 56, h: 0, stroke: '#475569', sw: 0.45 }).set({ left: px(p.w * 0.44), top: px(p.h * 0.80) }));
      put(new fabric.IText('Date Awarded', { fontFamily: fam('Segoe UI'), fontSize: ptPx(8.5), fill: '#64748b', kind: 'text', wrap: false }), p.w * 0.44 + 28, p.h * 0.84);
    });
    return true;
  }

  async function buildPostcardTemplate(ctx, tpl) {
    if (tpl !== 'photo_studio') return false;
    const { PC, px, ptPx, fam, canvas, on, put, fit } = ctx;
    await on(0, async (p) => {
      await placeBg('editorial_teal');
      put(fit({ text: 'ALPINE STUDIO', font: 'Oswald', size: 28, fill: '#ffffff', effect: 'solid', bold: true }, p, 0.76), p.w * 0.44, p.h * 0.20);
      put(new fabric.IText('PHOTOGRAPHY & PRINT EXPEDITIONS', { fontFamily: fam('Segoe UI'), fontSize: ptPx(8), charSpacing: 100, fill: '#5eead4', kind: 'text', wrap: false }), p.w * 0.44, p.h * 0.32);
      await placeCutout('alpine', { sizeMm: Math.min(p.w, p.h) * 0.56, xMm: p.w * 0.28, yMm: p.h * 0.68, wrapShape: 'contour', wrapMode: 'both' });
      await placeCutout('camera', { sizeMm: Math.min(p.w, p.h) * 0.46, xMm: p.w * 0.75, yMm: p.h * 0.64, wrapShape: 'contour', wrapMode: 'both' });
    });
    await on(1, async (p) => {
      const m = 8;
      canvas.add(PC.buildShape({ type: 'line', w: 0, h: p.h - 2 * m, stroke: '#94a3b8', sw: 0.4 }).set({ left: px(p.w * 0.54), top: px(m) }));
      const story = PC.newStory('Greetings from the north ridge! Captured crisp morning light over the peaks and printed this postcard straight from PressCraft with full contour wrap.', { size: 9, lead: 1.35, typeset: 'modern', kerning: 0, hyphenate: false, indent: 0, gap: 2 });
      const fr = PC.newFrame(story, p.w * 0.44, p.h - 2 * m, 1);
      fr.set({ left: px(m), top: px(m) }); canvas.add(fr);
      await placeCutout('portrait', { sizeMm: 22, xMm: p.w * 0.40, yMm: p.h * 0.72, wrapShape: 'round', wrapMode: 'both' });
      PC.flow(canvas, 1);
      canvas.add(PC.buildShape({ type: 'rect', w: 18, h: 22, fill: '#f8fafc', stroke: '#94a3b8', sw: 0.4, text: 'STAMP', font: 'Oswald', size: 7, color: '#64748b' }).set({ left: px(p.w - 26), top: px(m) }));
      put(new fabric.IText('Recipient Name\n123 Maple Street\nAnytown, ST 00000', { fontFamily: fam('Libre Baskerville'), fontSize: ptPx(9), fill: '#1e293b', lineHeight: 1.6, kind: 'text', wrap: false }), p.w * 0.76, p.h * 0.64);
    });
    return true;
  }

  async function buildCardTemplate(ctx, tpl) {
    if (tpl !== 'botanical_gala') return false;
    const { PC, px, ptPx, fam, canvas, on, put, fit } = ctx;
    await on(0, async (p) => {
      await placeBg('watercolor_botanical');
      put(fit({ text: 'You Are Invited', font: 'Lobster', size: 30, fill: '#14532d', effect: 'solid' }, p, 0.8), p.w / 2, p.h * 0.22);
      await placeCutout('monstera', { sizeMm: Math.min(p.w, p.h) * 0.48, xMm: p.w / 2, yMm: p.h * 0.56, wrapShape: 'contour', wrapMode: 'both' });
      put(new fabric.IText('SPRING BOTANICAL GALA · MAY 18', { fontFamily: fam('Oswald'), fontSize: ptPx(8.5), charSpacing: 110, fill: '#0d7377', kind: 'text', wrap: false }), p.w / 2, p.h * 0.86);
    });
    await on(2, async (p) => {
      const m = 10;
      const story = PC.newStory('Join us for an evening of conservatory music, seasonal tastings, and floral art under the glass pavilion.\n\nDoors open at 6:30 PM. Formal or garden attire welcome.', { size: 9.5, lead: 1.35, typeset: 'modern', kerning: 0, hyphenate: false, indent: 0, gap: 2 });
      const fr = PC.newFrame(story, p.w - 2 * m, p.h - 2 * m, 1);
      fr.set({ left: px(m), top: px(m) }); canvas.add(fr);
      await placeCutout('bouquet', { sizeMm: 34, xMm: p.w * 0.74, yMm: p.h * 0.68, wrapShape: 'contour', wrapMode: 'both' });
      PC.flow(canvas, 2);
    });
    return true;
  }

  // ------------------------------------------------------------------ Book Publisher Templates (Cover + Spine + Interior)
  async function buildBook(ctx, tpl) {
    const { PC, canvas, on, T, put, px, ptPx, fam } = ctx;
    const d = PC.doc;
    const themes = {
      novel: {
        title: 'THE NORTHSTAR CHRONICLES',
        subtitle: 'A Novel of Craft, Time & Forgotten Printing Houses',
        author: 'ELENA M. VASQUEZ',
        publisher: 'NORTHSTAR LITERARY PRESS',
        isbn: '978-1-964820-41-7',
        bg: '#0f2730', accent: '#c9a252', ink: '#1e293b', soft: '#f8f5ee',
        headFont: 'Playfair Display', bodyFont: 'Libre Baskerville',
        blurb: 'In a coastal town where the last letterpress shop still hums at dawn, a young typesetter discovers a manuscript hidden inside a walnut type cabinet—setting off a journey across four decades of print, memory, and craft.',
        ch1Title: 'Chapter One',
        ch1Sub: 'The Type Cabinet on Harbor Street',
        ch1Body: 'Morning fog curled off the harbor like damp newsprint as Clara unlocked the heavy oak door of Northstar Press. Inside, the air smelled faintly of linseed oil, warm lead, and cedar shavings—a scent she had known since childhood.\n\nOn the imposing stone sat the proof she had pulled before midnight: crisp 11-point Baskerville set in twenty-four-pica measure, every hyphen balanced, every quotation mark hung cleanly in the optical margin. Good typography, her grandfather used to say, was like a clear windowpane—you only noticed it when someone left a smudge.\n\nHalfway through sorting a tray of 18-point ligatures, her fingers brushed a folded signature tucked behind the lower-case drawer. The paper was heavy cotton rag, deckle-edged and faintly yellowed, stamped in publisher teal with a single line: First Proof — Do Not Distribute.\n\nShe carried the pages to the tall north window, where the gray Atlantic light fell squarely across the galley proofs. Whoever had set this book had measured every lead and em-quad with extraordinary care—and had stopped abruptly at the bottom of page forty-two.',
        ch2Title: 'Chapter Two',
        ch2Sub: 'Ink, Paper, and the Second Signature',
        ch2Body: 'By noon the rain had cleared, leaving the harbor glass-flat and bright. Clara spread the recovered sheets along the bindery table beside her brass line gauge and loupe.\n\nEach folio carried a tiny printer’s fleur-de-lis next to the page number, a mark used only by three workshops along the coast between 1954 and 1978. In the margin of the third leaf, a penciled note in a brisk hand read: Check spine bulk for 60 lb cream before locking the chase.\n\nShe opened the ledger book beneath the counter and began turning back through the decades, one autumn issue at a time.',
      },
      nonfiction: {
        title: 'MODERN EDITORIAL PRODUCTION',
        subtitle: 'Precision Typography, Grids & Commercial Print Systems',
        author: 'DR. MARCUS CHEN & R. ALVAREZ',
        publisher: 'PRESSCRAFT TECHNICAL SERIES',
        isbn: '978-1-964820-88-2',
        bg: '#132a33', accent: '#0d9488', ink: '#0f172a', soft: '#f1f5f9',
        headFont: 'Oswald', bodyFont: 'Libre Baskerville',
        blurb: 'A practical studio handbook covering exact metric/imperial measurement systems, multi-column grid geometry, CMYK ink separation, optical margins, saddle-stitch imposition, and print-ready PDF workflows.',
        ch1Title: 'Chapter 1 · Foundations',
        ch1Sub: 'Measurement Precision & Page Geometry',
        ch1Body: 'Every reliable publication begins with an unambiguous coordinate system. Whether a book is trimmed to US Trade 6 × 9 inches or ISO A5 148 × 210 millimeters, interior gutters must accommodate the physical mechanics of the binding method.\n\nFor perfect-bound paperbacks, the inside gutter margin should exceed the outer trim margin by at least 4 to 6 millimeters so lines never disappear into the adhesive fold. Casewrap hardcovers require an additional board overhang allowance on the wraparound cover.\n\nIn PressCraft, all coordinates are stored in exact millimeters and converted on the fly to inches, picas, points, and ciceros without rounding drift across operating systems or display resolutions.',
        ch2Title: 'Chapter 2 · Prepress',
        ch2Sub: 'Color Separations & Bleed Verification',
        ch2Body: 'Before sending a book to a commercial press or print-on-demand bureau, verify three checkpoints: effective image resolution at 300 DPI or higher, full 3 mm bleed extension on all full-bleed artwork, and Total Area Coverage (TAC) below 300% on uncoated stocks.\n\nUse the built-in CMYK Separations Inspector to check each process plate individually and export a print-ready PDF with crop marks, registration targets, and color control bars.',
      },
      illustrated: {
        title: 'THE BOTANICAL NOTEBOOK',
        subtitle: 'A Field Guide to Studio Flora, Light & Watercolor',
        author: 'CLARA & JULIAN MERCER',
        publisher: 'WILLOW CREEK EDITIONS',
        isbn: '978-1-964820-55-4',
        bg: '#1c3b36', accent: '#d97706', ink: '#1e293b', soft: '#fbf8f2',
        headFont: 'Playfair Display', bodyFont: 'Libre Baskerville',
        blurb: 'Blending delicate botanical studies with hands-on studio notes, this illustrated volume celebrates seasonal foliage, natural light, and timeless bookmaking.',
        ch1Title: 'Plate I · Conservatory Light',
        ch1Sub: 'Drawing Foliage with Live Contour Wrap',
        ch1Body: 'In the conservatory at eight in the morning, broad monstera leaves catch the slanted sunlight in layered emerald silhouettes. Notice how text flows gracefully around the natural edges of each botanical specimen without crowding the stem or leaf tips.\n\nEach spread in this illustrated edition pairs generous white space with crisp serif typography, allowing color plates and transparent cutouts to breathe across facing pages.',
        ch2Title: 'Plate II · Autumn Harvest',
        ch2Sub: 'Warm Pigments & Paper Grain',
        ch2Body: 'Cold-pressed cotton paper holds pigment differently than smooth matte coated stock. By testing color proofs at 300 and 600 DPI before final binding, illustrators preserve delicate midtone washes and fine ink linework.',
      },
    };
    const th = themes[tpl] || themes.novel;
    const isCoverWrap = d.panels[0] && d.panels[0].bookRole === 'cover-wrap';
    const isCoverFront = d.panels[0] && d.panels[0].bookRole === 'cover-front';
    const startInterior = (isCoverWrap || isCoverFront) ? 1 : 0;

    // 1. Cover Panel (Full Wraparound Cover + Spine OR Front Cover)
    if (isCoverWrap) {
      await on(0, async (p) => {
        const tw = p.trimW || (p.w / 2), sp = p.spineMm || Math.max(4, p.w - tw * 2);
        const frontX = tw + sp;
        // Full wrap dark cover backdrop
        canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: p.h, fill: th.bg, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
        // Spine accent band
        canvas.add(PC.buildShape({ type: 'rect', w: sp, h: p.h, fill: '#0b1c22', stroke: th.accent, sw: 0.25 }).set({ left: px(tw), top: 0 }));
        // Front cover decorative frame
        canvas.add(PC.buildShape({ type: 'rect', w: tw - 16, h: p.h - 18, fill: null, stroke: th.accent, sw: 0.6 }).set({ left: px(frontX + 8), top: px(9) }));
        // Front Cover Title, Subtitle & Author
        put(T({ text: th.title, font: th.headFont, size: Math.min(24, tw * 0.145), fill: '#ffffff', effect: 'solid' }), frontX + tw / 2, p.h * 0.28);
        canvas.add(PC.buildShape({ type: 'line', w: tw * 0.45, h: 0, stroke: th.accent, sw: 0.8 }).set({ left: px(frontX + tw * 0.275), top: px(p.h * 0.41) }));
        canvas.add(new fabric.Textbox(th.subtitle, { fontFamily: fam(th.bodyFont), fontStyle: 'italic', fontSize: ptPx(10.5), fill: '#e2e8f0', textAlign: 'center', width: px(tw - 28), left: px(frontX + 14), top: px(p.h * 0.45), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.author, { fontFamily: fam('Oswald'), fontSize: ptPx(11), fill: th.accent, textAlign: 'center', width: px(tw - 24), left: px(frontX + 12), top: px(p.h * 0.82), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.publisher, { fontFamily: fam('Oswald'), fontSize: ptPx(7.5), fill: '#94a3b8', textAlign: 'center', width: px(tw - 24), left: px(frontX + 12), top: px(p.h * 0.89), kind: 'text' }));
        // Spine rotated title (reads top-to-bottom like US books)
        if (sp >= 5) {
          const spTxt = new fabric.IText(`${th.title}  ·  ${th.author}`, { fontFamily: fam('Oswald'), fontSize: ptPx(Math.min(10, sp * 0.85)), fill: '#ffffff', originX: 'center', originY: 'center', angle: 90, left: px(tw + sp / 2), top: px(p.h / 2), kind: 'text' });
          canvas.add(spTxt);
        }
        // Back Cover Blurb + ISBN Barcode Box
        canvas.add(new fabric.Textbox('ABOUT THIS EDITION', { fontFamily: fam('Oswald'), fontSize: ptPx(9.5), fill: th.accent, width: px(tw - 28), left: px(14), top: px(p.h * 0.18), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.blurb, { fontFamily: fam(th.bodyFont), fontSize: ptPx(9.5), lineHeight: 1.48, fill: '#e2e8f0', width: px(tw - 28), left: px(14), top: px(p.h * 0.24), kind: 'text' }));
        // ISBN box bottom-right of back cover
        canvas.add(PC.buildShape({ type: 'rect', w: 42, h: 22, fill: '#ffffff', stroke: '#94a3b8', sw: 0.3 }).set({ left: px(tw - 54), top: px(p.h - 34) }));
        canvas.add(new fabric.Textbox(`ISBN ${th.isbn}\n||||||||||||| |||||||||||||`, { fontFamily: fam('Oswald'), fontSize: ptPx(7.5), fill: '#111827', textAlign: 'center', width: px(40), left: px(tw - 53), top: px(p.h - 31), kind: 'text' }));
      });
    } else if (isCoverFront) {
      await on(0, async (p) => {
        canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: p.h, fill: th.bg, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
        canvas.add(PC.buildShape({ type: 'rect', w: p.w - 16, h: p.h - 18, fill: null, stroke: th.accent, sw: 0.6 }).set({ left: px(8), top: px(9) }));
        put(T({ text: th.title, font: th.headFont, size: Math.min(24, p.w * 0.145), fill: '#ffffff', effect: 'solid' }), p.w / 2, p.h * 0.30);
        canvas.add(new fabric.Textbox(th.subtitle, { fontFamily: fam(th.bodyFont), fontStyle: 'italic', fontSize: ptPx(10.5), fill: '#e2e8f0', textAlign: 'center', width: px(p.w - 28), left: px(14), top: px(p.h * 0.48), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.author, { fontFamily: fam('Oswald'), fontSize: ptPx(11), fill: th.accent, textAlign: 'center', width: px(p.w - 24), left: px(12), top: px(p.h * 0.82), kind: 'text' }));
      });
    }

    // 2. Title Page (i)
    if (d.panels[startInterior]) {
      await on(startInterior, async (p) => {
        const m = 18;
        put(T({ text: th.title, font: th.headFont, size: Math.min(20, p.w * 0.12), fill: th.ink, effect: 'solid' }), p.w / 2, p.h * 0.28);
        canvas.add(PC.buildShape({ type: 'line', w: p.w * 0.35, h: 0, stroke: th.accent, sw: 0.7 }).set({ left: px(p.w * 0.325), top: px(p.h * 0.38) }));
        canvas.add(new fabric.Textbox(th.subtitle, { fontFamily: fam(th.bodyFont), fontStyle: 'italic', fontSize: ptPx(10.5), fill: '#475569', textAlign: 'center', width: px(p.w - 2 * m), left: px(m), top: px(p.h * 0.42), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.author, { fontFamily: fam('Oswald'), fontSize: ptPx(11), fill: th.ink, textAlign: 'center', width: px(p.w - 2 * m), left: px(m), top: px(p.h * 0.56), kind: 'text' }));
        canvas.add(new fabric.Textbox(`${th.publisher}\nFirst PressCraft Edition`, { fontFamily: fam(th.bodyFont), fontSize: ptPx(8.5), fill: '#64748b', textAlign: 'center', width: px(p.w - 2 * m), left: px(m), top: px(p.h * 0.84), kind: 'text' }));
      });
    }

    // 3. Copyright & ISBN Page (ii)
    if (d.panels[startInterior + 1]) {
      await on(startInterior + 1, async (p) => {
        const m = 18;
        const trim = (PC.BOOK_TRIMS && PC.BOOK_TRIMS[d.bookTrim]) || { name: '6 × 9 in' };
        const bind = (PC.BOOK_BINDINGS && PC.BOOK_BINDINGS[d.bookBinding]) || { name: 'Perfect Bound' };
        const copyText = `Copyright © 2026 by ${th.author}\n\nAll rights reserved. No part of this publication may be reproduced, distributed, or transmitted in any form without prior written permission of the publisher.\n\nPublished by ${th.publisher}\nISBN: ${th.isbn}\nTrim Format: ${trim.name}\nBinding: ${bind.name}\n\nTypeset in ${th.headFont} & ${th.bodyFont} using PressCraft Studio.\nPrinted on archival acid-free book paper.\n\n10 9 8 7 6 5 4 3 2 1`;
        canvas.add(new fabric.Textbox(copyText, { fontFamily: fam(th.bodyFont), fontSize: ptPx(8.2), lineHeight: 1.5, fill: '#475569', width: px(p.w - 2 * m), left: px(m), top: px(p.h * 0.46), kind: 'text' }));
      });
    }

    // 4. Table of Contents (iii)
    if (d.panels[startInterior + 2]) {
      await on(startInterior + 2, async (p) => {
        const m = 18;
        canvas.add(new fabric.Textbox('CONTENTS', { fontFamily: fam('Oswald'), fontSize: ptPx(14), fill: th.accent, width: px(p.w - 2 * m), left: px(m), top: px(22), kind: 'text' }));
        canvas.add(PC.buildShape({ type: 'line', w: p.w - 2 * m, h: 0, stroke: th.accent, sw: 0.6 }).set({ left: px(m), top: px(32) }));
        const tocTbl = PC.buildTable(PC.defaultTable({
          w: p.w - 2 * m, rowH: 8.5, font: th.bodyFont, size: 9.5, header: false, grid: 'rows', line: '#cbd5e1', lw: 0.2, right: [1], cols: [82, 18],
          text: `Title & Front Matter | i\nCopyright & Edition Notes | ii\n${th.ch1Title}: ${th.ch1Sub} | 1\n${th.ch2Title}: ${th.ch2Sub} | 4\nAbout the Author & Colophon | ${Math.max(5, d.panels.length - startInterior - 3)}`,
        }));
        tocTbl.set({ left: px(m), top: px(38) });
        canvas.add(tocTbl);
      });
    }

    // 5. Chapter 1 Opening & Threaded Continuation
    const sCh1 = PC.newStory(th.ch1Body, { font: th.bodyFont, size: 10, lead: 1.42, typeset: 'newspaper', align: 'justify', indent: 5, gap: 0, hyphenate: true, opticalMargin: true, dropCapLines: 3, dropCapColor: th.accent });
    if (d.panels[startInterior + 3]) {
      await on(startInterior + 3, async (p) => {
        const inM = 18, outM = 14;
        canvas.add(new fabric.Textbox(th.ch1Title.toUpperCase(), { fontFamily: fam('Oswald'), fontSize: ptPx(10), fill: th.accent, textAlign: 'center', width: px(p.w - inM - outM), left: px(inM), top: px(24), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.ch1Sub, { fontFamily: fam(th.headFont), fontSize: ptPx(16), fill: th.ink, textAlign: 'center', width: px(p.w - inM - outM), left: px(inM), top: px(33), kind: 'text' }));
        canvas.add(PC.buildShape({ type: 'line', w: 34, h: 0, stroke: th.accent, sw: 0.6 }).set({ left: px(p.w / 2 - 17), top: px(46) }));
        const f1 = PC.newFrame(sCh1, p.w - inM - outM, p.h - 68, 1);
        f1.set({ left: px(inM), top: px(52) }); canvas.add(f1);
        if (tpl === 'illustrated' && window.PressCraftCutouts) {
          await placeCutout('monstera', { sizeMm: Math.min(46, p.w * 0.28), xMm: p.w * 0.72, yMm: p.h * 0.66, wrapShape: 'contour', wrapMode: 'both' });
        }
        canvas.add(new fabric.IText('1', { fontFamily: fam('Oswald'), fontSize: ptPx(8.5), fill: '#64748b', originX: 'center', left: px(p.w / 2), top: px(p.h - 12), kind: 'text', masterRole: 'folio' }));
        PC.flow(canvas, startInterior + 3);
      });
    }

    // 6. Chapter 1 Continuation Spread (Page 2)
    if (d.panels[startInterior + 4]) {
      await on(startInterior + 4, async (p) => {
        const inM = 18, outM = 14;
        canvas.add(new fabric.IText(th.title, { fontFamily: fam('Oswald'), fontSize: ptPx(7.5), fill: '#64748b', left: px(outM), top: px(10), kind: 'text', masterRole: 'header' }));
        const f2 = PC.newFrame(sCh1, p.w - inM - outM, p.h - 38, 1);
        f2.set({ left: px(outM), top: px(20) }); canvas.add(f2);
        if (tpl === 'nonfiction') {
          const specTbl = PC.buildTable(PC.defaultTable({
            w: p.w - inM - outM, rowH: 7.5, font: 'Oswald', size: 8.5, header: true, headFill: th.accent, headInk: '#ffffff', stripe: '#f1f5f9',
            text: 'Trim Format | Dimensions | Ideal Use\nUS Trade 6×9 | 152.4 × 228.6 mm | Novels & Non-Fiction\nDigest 5.5×8.5 | 139.7 × 215.9 mm | Indie & Chapbooks\nISO A5 | 148 × 210 mm | International Editions',
          }));
          specTbl.set({ left: px(outM), top: px(p.h - 56) });
          canvas.add(specTbl);
        }
        canvas.add(new fabric.IText('2', { fontFamily: fam('Oswald'), fontSize: ptPx(8.5), fill: '#64748b', left: px(outM), top: px(p.h - 12), kind: 'text', masterRole: 'folio' }));
        PC.flow(canvas, startInterior + 4);
      });
    }

    // 7. Chapter 2 Opening (if panel exists)
    const ch2Idx = startInterior + 5;
    if (d.panels[ch2Idx]) {
      const sCh2 = PC.newStory(th.ch2Body, { font: th.bodyFont, size: 10, lead: 1.42, typeset: 'newspaper', align: 'justify', indent: 5, gap: 0, hyphenate: true, opticalMargin: true, dropCapLines: 3, dropCapColor: th.accent });
      await on(ch2Idx, async (p) => {
        const inM = 18, outM = 14;
        canvas.add(new fabric.Textbox(th.ch2Title.toUpperCase(), { fontFamily: fam('Oswald'), fontSize: ptPx(10), fill: th.accent, textAlign: 'center', width: px(p.w - inM - outM), left: px(inM), top: px(24), kind: 'text' }));
        canvas.add(new fabric.Textbox(th.ch2Sub, { fontFamily: fam(th.headFont), fontSize: ptPx(16), fill: th.ink, textAlign: 'center', width: px(p.w - inM - outM), left: px(inM), top: px(33), kind: 'text' }));
        canvas.add(PC.buildShape({ type: 'line', w: 34, h: 0, stroke: th.accent, sw: 0.6 }).set({ left: px(p.w / 2 - 17), top: px(46) }));
        const f3 = PC.newFrame(sCh2, p.w - inM - outM, p.h - 68, 1);
        f3.set({ left: px(inM), top: px(52) }); canvas.add(f3);
        canvas.add(new fabric.IText('3', { fontFamily: fam('Oswald'), fontSize: ptPx(8.5), fill: '#64748b', originX: 'center', left: px(p.w / 2), top: px(p.h - 12), kind: 'text', masterRole: 'folio' }));
        PC.flow(canvas, ch2Idx);
      });
    }

    // Configure A-Master for facing-page running headers/folios
    d.masters = {
      A: { name: 'A-Master (Book Interior)', header: th.title, footer: th.author, pageNums: true, folioFormat: '#', folioAlign: 'outside', rule: false, accent: th.accent, marginMm: 14, cols: 0, facingMirror: true },
      B: { name: 'B-Master (Chapter Opener / Blank)', header: '', footer: '', pageNums: true, folioFormat: '#', folioAlign: 'center', rule: false, accent: th.accent, marginMm: 14, cols: 0, facingMirror: false },
    };
  }

  // ------------------------------------------------------------------ Pamphlet Templates (Z-Fold, Gate Fold, 4-Panel Roll, Double-Parallel, Half-Fold)
  async function buildPamphlet(ctx, tpl) {
    const { PC, canvas, on, T, put, px, ptPx, fam } = ctx;
    const d = PC.doc;
    const sets = {
      civic: {
        title: 'RIVERFRONT\nCIVIC GUIDE',
        kicker: 'COMMUNITY PAMPHLET · 2026 EDITION',
        sub: 'Parks, Transit, Libraries & Seasonal Events',
        bg: '#0f2d34', accent: '#0d9488', gold: '#c9a252', ink: '#1e293b', soft: '#f0fdfa',
        headFont: 'Oswald', bodyFont: 'Libre Baskerville',
        story: 'Welcome to the Riverfront District! This folded civic pamphlet gathers essential neighborhood services, seasonal trail hours, and public workshop schedules in one easy-to-carry guide.\n\nAll public libraries and community centers offer free printing, seed lending, and weekly youth art hours. Volunteers are always welcome for Saturday trail stewardship mornings starting at 9:00 AM.\n\nVisit the Civic Pavilion or scan the back-panel directory for live transit alerts and seasonal festival dates.',
        tableText: 'Service | Hours\nMain Library | 9 AM – 8 PM\nTransit Hub | 5 AM – 12 AM\nFarmers Market | Sat 8 – 2 PM\nPark Office | 8 AM – 5 PM',
        contact: 'RIVERFRONT CIVIC OFFICE\n214 Harbor Ave, Suite 100\n(555) 234-8910\nriverfront.example.org',
      },
      program: {
        title: 'AUTUMN\nCONSERVATORY\nPROGRAM',
        kicker: 'CHAMBER SERIES · EVENING RECITAL',
        sub: 'String Quartet in Residence & Guest Soloists',
        bg: '#141923', accent: '#c9a252', gold: '#c9a252', ink: '#1e293b', soft: '#faf7f0',
        headFont: 'Playfair Display', bodyFont: 'Libre Baskerville',
        story: 'Tonight’s program celebrates three centuries of chamber repertoire, opening with a brisk classical overture and concluding with a newly commissioned work for strings and acoustic guitar.\n\nPlease silence mobile devices prior to the downbeat. A fifteen-minute intermission will follow the second movement, with refreshments available in the Glass Atrium.\n\nSpecial thanks to our season patrons and community music scholars.',
        tableText: 'Movement | Duration\nI. Allegro | 8 min\nII. Adagio | 11 min\nIntermission | 15 min\nIII. Finale | 10 min',
        contact: 'WILLOW CREEK CONSERVATORY\n88 Botanical Way\nBox Office: (555) 774-2200\nconservatory.example.org',
      },
      health: {
        title: 'EVERYDAY\nWELLNESS &\nCARE GUIDE',
        kicker: 'PATIENT & FAMILY INFORMATIONAL PAMPHLET',
        sub: 'Preventive Checkups, Nutrition & Local Clinics',
        bg: '#0d5955', accent: '#077568', gold: '#14b8a6', ink: '#0f172a', soft: '#f1f5f9',
        headFont: 'Oswald', bodyFont: 'Libre Baskerville',
        story: 'Staying proactive about everyday wellness starts with simple, repeatable habits: regular hydration, thirty minutes of daily movement, balanced whole-food meals, and annual preventive screenings.\n\nKeep this pamphlet handy for quick-reference clinic hours, nurse advice lines, and seasonal immunization walk-in schedules.\n\nIf you have questions about your care plan, bring this guide to your next appointment.',
        tableText: 'Clinic Service | Availability\nWalk-In Care | Daily 8–8\nNurse Line | 24 / 7\nPharmacy | Mon–Sat 9–7\nLab Draw | Mon–Fri 7–3',
        contact: 'NORTHSTAR COMMUNITY HEALTH\n410 Cedar Medical Plaza\n24/7 Nurse Line: (555) 890-4400\nnorthstarhealth.example.org',
      },
    };
    const s = sets[tpl] || sets.civic;
    const n = d.panels.length;
    const storyId = PC.newStory(s.story, { font: s.bodyFont, size: 9, lead: 1.38, typeset: 'newspaper', align: 'justify', indent: 3, gap: 1.5, hyphenate: true, opticalMargin: true });

    for (let i = 0; i < n; i++) {
      await on(i, async (p) => {
        const m = Math.max(6, Math.min(11, p.w * 0.1));
        const W = p.w - 2 * m;
        if (i === 0) {
          // Front Cover / First Flap
          canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: p.h, fill: s.bg, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
          canvas.add(PC.buildShape({ type: 'rect', w: p.w - 10, h: p.h - 10, fill: null, stroke: s.gold, sw: 0.55 }).set({ left: px(5), top: px(5) }));
          canvas.add(new fabric.Textbox(s.kicker, { fontFamily: fam('Oswald'), fontSize: ptPx(7.5), fill: s.gold, textAlign: 'center', width: px(W), left: px(m), top: px(16), kind: 'text' }));
          put(T({ text: s.title, font: s.headFont, size: Math.min(20, p.w * 0.2), fill: '#ffffff', effect: 'solid' }), p.w / 2, p.h * 0.40);
          canvas.add(PC.buildShape({ type: 'line', w: W * 0.55, h: 0, stroke: s.gold, sw: 0.7 }).set({ left: px(p.w / 2 - W * 0.275), top: px(p.h * 0.57) }));
          canvas.add(new fabric.Textbox(s.sub, { fontFamily: fam(s.bodyFont), fontStyle: 'italic', fontSize: ptPx(9), fill: '#e2e8f0', textAlign: 'center', width: px(W), left: px(m), top: px(p.h * 0.62), kind: 'text' }));
        } else if (i === n - 1) {
          // Back Cover / Contact Panel
          canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: p.h, fill: s.soft, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
          canvas.add(PC.buildShape({ type: 'rect', w: p.w, h: 22, fill: s.bg, stroke: null, sw: 0 }).set({ left: 0, top: 0 }));
          canvas.add(new fabric.Textbox('CONTACT & DIRECTORY', { fontFamily: fam('Oswald'), fontSize: ptPx(10), fill: '#ffffff', textAlign: 'center', width: px(W), left: px(m), top: px(8), kind: 'text' }));
          canvas.add(new fabric.Textbox(s.contact, { fontFamily: fam(s.bodyFont), fontSize: ptPx(9), lineHeight: 1.55, fill: s.ink, textAlign: 'center', width: px(W), left: px(m), top: px(p.h * 0.34), kind: 'text' }));
          canvas.add(PC.buildShape({ type: 'rect', w: W, h: 28, fill: '#ffffff', stroke: s.accent, sw: 0.4, dash: true }).set({ left: px(m), top: px(p.h - 40) }));
          canvas.add(new fabric.Textbox('NOTES / STAMP / QR AREA', { fontFamily: fam('Oswald'), fontSize: ptPx(7.5), fill: '#64748b', textAlign: 'center', width: px(W - 4), left: px(m + 2), top: px(p.h - 29), kind: 'text' }));
        } else if (i === 1) {
          // Inside Welcome + Threaded Story Frame 1
          canvas.add(new fabric.Textbox(p.name.toUpperCase(), { fontFamily: fam('Oswald'), fontSize: ptPx(11), fill: s.accent, width: px(W), left: px(m), top: px(12), kind: 'text' }));
          canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: s.accent, sw: 0.5 }).set({ left: px(m), top: px(20) }));
          const f1 = PC.newFrame(storyId, W, p.h - 32, 1);
          f1.set({ left: px(m), top: px(24) }); canvas.add(f1);
          PC.flow(canvas, i);
        } else if (i === 2) {
          // Schedule / Quick-Reference Table + Highlights
          canvas.add(new fabric.Textbox('SCHEDULE & QUICK FACTS', { fontFamily: fam('Oswald'), fontSize: ptPx(10.5), fill: s.accent, width: px(W), left: px(m), top: px(12), kind: 'text' }));
          canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: s.accent, sw: 0.5 }).set({ left: px(m), top: px(20) }));
          const tbl = PC.buildTable(PC.defaultTable({
            w: W, rowH: 8, font: 'Oswald', size: 8, header: true, headFill: s.accent, headInk: '#ffffff', stripe: s.soft, cols: [58, 42],
            text: s.tableText,
          }));
          tbl.set({ left: px(m), top: px(25) }); canvas.add(tbl);
          const f2 = PC.newFrame(storyId, W, Math.max(40, p.h - 84), 1);
          f2.set({ left: px(m), top: px(74) }); canvas.add(f2);
          PC.flow(canvas, i);
        } else {
          // Additional Interior / Wing Panels (clean callout + editable copy block)
          canvas.add(new fabric.Textbox(p.name.toUpperCase(), { fontFamily: fam('Oswald'), fontSize: ptPx(10), fill: s.accent, width: px(W), left: px(m), top: px(12), kind: 'text' }));
          canvas.add(PC.buildShape({ type: 'line', w: W, h: 0, stroke: s.accent, sw: 0.45 }).set({ left: px(m), top: px(20) }));
          canvas.add(PC.buildShape({ type: 'rect', w: W, h: 36, fill: s.soft, stroke: s.accent, sw: 0.35 }).set({ left: px(m), top: px(25) }));
          canvas.add(new fabric.Textbox('KEY HIGHLIGHTS\n• Double-click any text to edit live\n• Insert photos, tables, or QR codes\n• Prints duplex with exact fold marks', { fontFamily: fam(s.bodyFont), fontSize: ptPx(8.2), lineHeight: 1.45, fill: s.ink, width: px(W - 6), left: px(m + 3), top: px(29), kind: 'text' }));
          const fN = PC.newFrame(storyId, W, Math.max(40, p.h - 76), 1);
          fN.set({ left: px(m), top: px(66) }); canvas.add(fN);
          PC.flow(canvas, i);
        }
      });
    }
  }

  window.PressCraftTemplates = {
    CATALOG,
    async build(kind, tpl, helpers) {
      const ctx = getCtx(helpers);
      if (kind === 'newsletter') { await buildNewsletter(ctx, tpl || 'gazette'); return true; }
      if (kind === 'broadsheet') { await buildBroadsheet(ctx, tpl || 'metro'); return true; }
      if (kind === 'magazine') { await buildMagazine(ctx, tpl || 'northstar'); return true; }
      if (kind === 'pamphlet') { await buildPamphlet(ctx, tpl || 'civic'); return true; }
      if (kind === 'book') { await buildBook(ctx, tpl || 'novel'); return true; }
      if (kind === 'flyer') return await buildFlyerTemplate(ctx, tpl);
      if (kind === 'brochure') return await buildBrochureTemplate(ctx, tpl);
      if (kind === 'emailcard') return await buildEmailCardTemplate(ctx, tpl || 'celebration');
      if (kind === 'sign') return await buildLayeredFlyerOrSign(ctx, tpl || 'concert_poster');
      if (kind === 'certificate') return await buildCertificateTemplate(ctx, tpl || 'exec_cert');
      if (kind === 'postcard') return await buildPostcardTemplate(ctx, tpl || 'photo_studio');
      if (kind === 'card') return await buildCardTemplate(ctx, tpl || 'botanical_gala');
      return false;
    },
  };
})();
