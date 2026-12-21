/* PressCraft output: how panels sit on sheets of paper, printing (pixels or vectors), and saving as
   PDF, PNG, JPEG or SVG files (several files are put in one .zip). */
(function () {
  'use strict';
  const PC = window.PC;
  const { PAPER, px } = PC;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ------------------------------------------------------------------ quality and paper
  PC.QUALITY = [[72, 'Screen / Web (72 DPI)'], [96, 'Standard Display (96 DPI)'], [150, 'Draft (150 DPI)'], [200, 'Newspaper / Standard (200 DPI)'], [300, 'Print Normal (300 DPI)'], [600, 'High / Press (600 DPI)'], [1200, 'Very high (1200 DPI, vector)'], [2400, 'Photo (2400 DPI, vector)'], [4800, 'Maximum (4800 DPI, vector)']];
  PC.MEDIA = [
    ['plain', 'Plain paper', 'Normal printer settings are fine.'],
    ['bright', 'Bright white or premium paper', 'Choose "Premium" or "Bright white" in your printer settings for crisper colours.'],
    ['cardstock', 'Card stock', 'Use the rear or manual feed if your printer has one, and choose "Card stock" or "Heavyweight" in your printer settings.'],
    ['matte', 'Matte photo paper', 'Choose "Matte photo paper" and high quality in your printer settings.'],
    ['glossy', 'Glossy photo paper', 'Choose "Glossy photo paper" and best or photo quality in your printer settings. Let it dry before folding.'],
    ['labels', 'Label sheets', 'Print one test on plain paper first and hold it against the label sheet to check the line-up.'],
    ['envelope', 'Envelopes', 'Feed envelopes the way your printer\'s manual shows and choose the envelope size in the print window.'],
    ['sticker', 'Sticker paper', 'Choose "Matte" or "Glossy" to match the sticker paper, and feed one sheet at a time.'],
    ['magnet', 'Magnet sheets', 'Feed one sheet at a time through the straightest paper path.'],
    ['transparency', 'Transparency film', 'Use film made for your kind of printer and print on the rough side.'],
    ['ironon', 'Iron-on transfer (prints mirrored)', 'The page prints mirrored so it reads correctly once it is ironed onto fabric.'],
  ];
  // Browsers limit picture sizes, so pixel output tops out at about 64 million pixels per sheet.
  const maxDpi = (wmm, hmm) => Math.floor(Math.min(16000 / (Math.max(wmm, hmm) / 25.4), Math.sqrt(64e6 / ((wmm / 25.4) * (hmm / 25.4)))));

  // ------------------------------------------------------------------ layout: which panel goes where on which sheet
  // A sheet: { w, h (mm), items: [{ i, x, y, w, h, rot, crop, merge, cut }], marks: [[x1, y1, x2, y2, dashed]], note }
  function grid(spec, i, { mirror = false, slots = null, merge = null, cut = false } = {}) {
    const items = [], n = spec.cols * spec.rows;
    (slots || Array.from({ length: n }, (_, k) => k)).forEach((k, j) => {
      const c = k % spec.cols, r = Math.floor(k / spec.cols);
      let x = spec.left + c * spec.hp;
      if (mirror) x = spec.page[0] - x - spec.w;
      items.push({ i, x, y: spec.top + r * spec.vp, w: spec.w, h: spec.h, rot: 0, merge: merge ? merge[j] : null, cut });
    });
    return items;
  }
  const hasContent = (i) => { const p = PC.doc && PC.doc.panels && PC.doc.panels[i]; return !!(p && p.json && p.json.objects && p.json.objects.length) || (p && p.bg && p.bg !== '#ffffff'); };
  PC.addressList = () => (!PC.doc ? [] : String(PC.doc.addresses || '').split(/\n\s*\n/).map((a) => a.trim()).filter(Boolean));
  PC.IMPOSE_MODES = [
    ['auto', 'Auto (match document format)'],
    ['single', 'Single Pages (1-Up)'],
    ['booklet', 'Saddle-Stitch Booklet (4-1 / 2-3 Duplex)'],
    ['spreads', '2-Up Reader Spreads (1-2 / 3-4)'],
    ['broadsheet', '4-Pane Folding Newspaper (4-1 / 2-3)'],
  ];
  PC.BLEED_MODES = [
    [0, 'No Bleed (0 mm)'],
    [3, 'Standard Print Bleed (3 mm / 1/8 in)'],
    [5, 'Wide Commercial Bleed (5 mm)'],
  ];
  PC.layout = function () {
    PC.saveLive();
    const d = PC.doc, [pw, ph] = PAPER[d.paper] || PAPER.Letter, S = [];
    const sheet = (w, h, items, note = '', marks = []) => S.push({ w, h, items, note, marks });
    const fold = (x1, y1, x2, y2) => [x1, y1, x2, y2, true];
    const impose = (d.print && d.print.impose) || 'auto';

    // Explicit imposition overrides (apply to any multi-page publication)
    if (impose === 'single') {
      d.panels.forEach((p, i) => sheet(p.w, p.h, [{ i, x: 0, y: 0, w: p.w, h: p.h }], `Page ${i + 1}: ${p.name}`));
      return applyBleed(S, d);
    }
    if (impose === 'booklet') {
      const n = d.panels.length, p0 = d.panels[0] || { w: pw, h: ph };
      const bw = p0.w, bh = p0.h, total = Math.max(4, Math.ceil(n / 4) * 4), spreads = total / 4;
      for (let s = 0; s < spreads; s++) {
        const outL = total - 1 - 2 * s, outR = 2 * s;
        const inL = 2 * s + 1, inR = total - 2 - 2 * s;
        const itemsOut = [];
        if (outL < n) itemsOut.push({ i: outL, x: 0, y: 0, w: bw, h: bh });
        if (outR < n) itemsOut.push({ i: outR, x: bw, y: 0, w: bw, h: bh });
        sheet(bw * 2, bh, itemsOut, `Booklet Sig ${s + 1} Outside: p.${outL + 1} left + p.${outR + 1} right (duplex saddle-stitch).`, [fold(bw, 0, bw, 8), fold(bw, bh - 8, bw, bh)]);
        const itemsIn = [];
        if (inL < n) itemsIn.push({ i: inL, x: 0, y: 0, w: bw, h: bh });
        if (inR < n) itemsIn.push({ i: inR, x: bw, y: 0, w: bw, h: bh });
        sheet(bw * 2, bh, itemsIn, `Booklet Sig ${s + 1} Inside: p.${inL + 1} left + p.${inR + 1} right.`, [fold(bw, 0, bw, 8), fold(bw, bh - 8, bw, bh)]);
      }
      return applyBleed(S, d);
    }
    if (impose === 'spreads') {
      const p0 = d.panels[0] || { w: pw, h: ph };
      for (let i = 0; i < d.panels.length; i += 2) {
        const items = [{ i, x: 0, y: 0, w: p0.w, h: p0.h }];
        if (i + 1 < d.panels.length) items.push({ i: i + 1, x: p0.w, y: 0, w: p0.w, h: p0.h });
        sheet(p0.w * 2, p0.h, items, `Spread: p.${i + 1}${i + 1 < d.panels.length ? ` + p.${i + 2}` : ''}.`, [fold(p0.w, 0, p0.w, 8), fold(p0.w, p0.h - 8, p0.w, p0.h)]);
      }
      return applyBleed(S, d);
    }
    if (impose === 'broadsheet') {
      const p0 = d.panels[0] || { w: pw, h: ph };
      const itemsOut = [];
      if (d.panels[3]) itemsOut.push({ i: 3, x: 0, y: 0, w: p0.w, h: p0.h });
      if (d.panels[0]) itemsOut.push({ i: 0, x: p0.w, y: 0, w: p0.w, h: p0.h });
      sheet(p0.w * 2, p0.h, itemsOut, '4-Pane Outside Spread: Pane 4 (Back) left + Pane 1 (Front) right.', [fold(p0.w, 0, p0.w, 8), fold(p0.w, p0.h - 8, p0.w, p0.h)]);
      const itemsIn = [];
      if (d.panels[1]) itemsIn.push({ i: 1, x: 0, y: 0, w: p0.w, h: p0.h });
      if (d.panels[2]) itemsIn.push({ i: 2, x: p0.w, y: 0, w: p0.w, h: p0.h });
      sheet(p0.w * 2, p0.h, itemsIn, '4-Pane Inside Spread: Pane 2 (Inside Left) + Pane 3 (Inside Right).', [fold(p0.w, 0, p0.w, 8), fold(p0.w, p0.h - 8, p0.w, p0.h)]);
      return applyBleed(S, d);
    }

    switch (d.kind) {
      case 'card':
        if (d.fold === 'half') {
          const w = ph / 2;
          sheet(ph, pw, [{ i: 3, x: 0, y: 0, w, h: pw }, { i: 0, x: w, y: 0, w, h: pw }], 'Sheet 1 is the outside (back and front).', [fold(w, 0, w, 6), fold(w, pw - 6, w, pw)]);
          sheet(ph, pw, [{ i: 1, x: 0, y: 0, w, h: pw }, { i: 2, x: w, y: 0, w, h: pw }], 'Sheet 2 is the inside: print it on the back of sheet 1, then fold in half.', [fold(w, 0, w, 6), fold(w, pw - 6, w, pw)]);
        } else {
          const w = pw / 2, h = ph / 2;
          sheet(pw, ph, [{ i: 0, x: w, y: h, w, h }, { i: 3, x: 0, y: h, w, h }, { i: 2, x: 0, y: 0, w, h, rot: 180 }, { i: 1, x: w, y: 0, w, h, rot: 180 }],
            'Fold in half top to bottom with the printing outside, then in half again so the front is on top.', [fold(0, h, 6, h), fold(pw - 6, h, pw, h), fold(w, 0, w, 6), fold(w, ph - 6, w, ph)]);
        }
        break;
      case 'brochure':
        if (d.fold === 'bi') {
          const w = ph / 2;
          sheet(ph, pw, [{ i: 3, x: 0, y: 0, w, h: pw }, { i: 0, x: w, y: 0, w, h: pw }], 'Sheet 1 is the outside (back cover and front cover).', [fold(w, 0, w, 6), fold(w, pw - 6, w, pw)]);
          sheet(ph, pw, [{ i: 1, x: 0, y: 0, w, h: pw }, { i: 2, x: w, y: 0, w, h: pw }], 'Sheet 2 is the inside: print it on the back of sheet 1, then fold in half.', [fold(w, 0, w, 6), fold(w, pw - 6, w, pw)]);
        } else {
          const w = ph / 3, f = [fold(w, 0, w, 6), fold(w, pw - 6, w, pw), fold(2 * w, 0, 2 * w, 6), fold(2 * w, pw - 6, 2 * w, pw)];
          sheet(ph, pw, [{ i: 2, x: 0, y: 0, w, h: pw }, { i: 1, x: w, y: 0, w, h: pw }, { i: 0, x: 2 * w, y: 0, w, h: pw }], 'Sheet 1 is the outside: inside flap, back cover, front cover.', f);
          sheet(ph, pw, [{ i: 3, x: 0, y: 0, w, h: pw }, { i: 4, x: w, y: 0, w, h: pw }, { i: 5, x: 2 * w, y: 0, w, h: pw }], 'Sheet 2 is the inside: print it on the back of sheet 1. Fold the right panel in first, then the left one over it.', f);
        }
        break;
      case 'pamphlet': {
        const pf = d.pamphletFold || 'zfold';
        if (pf === 'half') {
          const w = ph / 2;
          sheet(ph, pw, [{ i: 3, x: 0, y: 0, w, h: pw }, { i: 0, x: w, y: 0, w, h: pw }], 'Pamphlet Sheet 1 (Outside): Back Cover left + Front Cover right.', [fold(w, 0, w, 6), fold(w, pw - 6, w, pw)]);
          sheet(ph, pw, [{ i: 1, x: 0, y: 0, w, h: pw }, { i: 2, x: w, y: 0, w, h: pw }], 'Pamphlet Sheet 2 (Inside): Print duplex on back of Sheet 1, fold in half.', [fold(w, 0, w, 6), fold(w, pw - 6, w, pw)]);
        } else if (pf === 'gate') {
          const fw = ph / 4, cw = ph / 2;
          const f = [fold(fw, 0, fw, 6), fold(fw, pw - 6, fw, pw), fold(fw + cw, 0, fw + cw, 6), fold(fw + cw, pw - 6, fw + cw, pw)];
          sheet(ph, pw, [{ i: 2, x: 0, y: 0, w: fw, h: pw }, { i: 1, x: fw, y: 0, w: cw, h: pw }, { i: 0, x: fw + cw, y: 0, w: fw, h: pw }], 'Gate-Fold Outside: Right Flap + Back Center + Left Flap. Fold both outer flaps inward to meet at center.', f);
          sheet(ph, pw, [{ i: 3, x: 0, y: 0, w: fw, h: pw }, { i: 4, x: fw, y: 0, w: cw, h: pw }, { i: 5, x: fw + cw, y: 0, w: fw, h: pw }], 'Gate-Fold Inside: Left Wing + Wide Center Showcase + Right Wing (print duplex).', f);
        } else if (pf === 'roll4' || pf === 'double_parallel') {
          const qw = ph / 4;
          const f = [1, 2, 3].flatMap((n) => [fold(n * qw, 0, n * qw, 6), fold(n * qw, pw - 6, n * qw, pw)]);
          sheet(ph, pw, [{ i: 3, x: 0, y: 0, w: qw, h: pw }, { i: 2, x: qw, y: 0, w: qw, h: pw }, { i: 1, x: 2 * qw, y: 0, w: qw, h: pw }, { i: 0, x: 3 * qw, y: 0, w: qw, h: pw }], `8-Panel ${pf === 'roll4' ? 'Roll/Accordion' : 'Double-Parallel'} Outside (Panels 6, 7, 8, Front 1).`, f);
          sheet(ph, pw, [{ i: 4, x: 0, y: 0, w: qw, h: pw }, { i: 5, x: qw, y: 0, w: qw, h: pw }, { i: 6, x: 2 * qw, y: 0, w: qw, h: pw }, { i: 7, x: 3 * qw, y: 0, w: qw, h: pw }], '8-Panel Inside (Panels 2, 3, 4, 5). Print duplex on back of Sheet 1.', f);
        } else {
          // Z-Fold / Accordion (6 panels)
          const w = ph / 3, f = [fold(w, 0, w, 6), fold(w, pw - 6, w, pw), fold(2 * w, 0, 2 * w, 6), fold(2 * w, pw - 6, 2 * w, pw)];
          sheet(ph, pw, [{ i: 4, x: 0, y: 0, w, h: pw }, { i: 5, x: w, y: 0, w, h: pw }, { i: 0, x: 2 * w, y: 0, w, h: pw }], 'Z-Fold Pamphlet Outside: Panel 5, Back Cover (6), Front Cover (1). Accordion-fold along marks.', f);
          sheet(ph, pw, [{ i: 1, x: 0, y: 0, w, h: pw }, { i: 2, x: w, y: 0, w, h: pw }, { i: 3, x: 2 * w, y: 0, w, h: pw }], 'Z-Fold Pamphlet Inside: Panels 2, 3, 4 (print duplex on back of Sheet 1).', f);
        }
        break;
      }
      case 'broadsheet':
      case 'folding_news': {
        const p0 = d.panels[0] || { w: ph / 2, h: pw };
        const w = p0.w, h = p0.h;
        const outItems = [];
        if (d.panels[3]) outItems.push({ i: 3, x: 0, y: 0, w, h });
        if (d.panels[0]) outItems.push({ i: 0, x: w, y: 0, w, h });
        sheet(w * 2, h, outItems, 'Outside spread: Pane 4 (Back Page) left + Pane 1 (Front Page) right. Fold in half down the center spine.', [fold(w, 0, w, 8), fold(w, h - 8, w, h)]);
        const inItems = [];
        if (d.panels[1]) inItems.push({ i: 1, x: 0, y: 0, w, h });
        if (d.panels[2]) inItems.push({ i: 2, x: w, y: 0, w, h });
        sheet(w * 2, h, inItems, 'Inside spread: Pane 2 (Inside Left) + Pane 3 (Inside Right). Print duplex on the back of Sheet 1 and fold.', [fold(w, 0, w, 8), fold(w, h - 8, w, h)]);
        break;
      }
      case 'magazine': {
        const n = d.panels.length;
        const total = Math.max(4, Math.ceil(n / 4) * 4);
        const spreads = total / 4;
        for (let s = 0; s < spreads; s++) {
          const outL = total - 1 - 2 * s, outR = 2 * s;
          const inL = 2 * s + 1, inR = total - 2 - 2 * s;
          const itemsOut = [];
          if (outL < n) itemsOut.push({ i: outL, x: 0, y: 0, w: pw, h: ph });
          if (outR < n) itemsOut.push({ i: outR, x: pw, y: 0, w: pw, h: ph });
          sheet(pw * 2, ph, itemsOut, `Signature ${s + 1} Outside: p.${outL + 1} left + p.${outR + 1} right. Saddle-stitch & fold at center spine.`, [fold(pw, 0, pw, 8), fold(pw, ph - 8, pw, ph)]);
          const itemsIn = [];
          if (inL < n) itemsIn.push({ i: inL, x: 0, y: 0, w: pw, h: ph });
          if (inR < n) itemsIn.push({ i: inR, x: pw, y: 0, w: pw, h: ph });
          sheet(pw * 2, ph, itemsIn, `Signature ${s + 1} Inside: p.${inL + 1} left + p.${inR + 1} right. Print duplex on back of outside spread.`, [fold(pw, 0, pw, 8), fold(pw, ph - 8, pw, ph)]);
        }
        break;
      }
      case 'book': {
        let startIdx = 0;
        const p0 = d.panels[0];
        if (p0 && p0.bookRole === 'cover-wrap') {
          const spMarks = (p0.folds || []).flatMap((fx) => [fold(fx, 0, fx, 8), fold(fx, p0.h - 8, fx, p0.h)]);
          sheet(p0.w, p0.h, [{ i: 0, x: 0, y: 0, w: p0.w, h: p0.h, cut: true }], `Full Wraparound Cover (Back + ${p0.spineMm || 0} mm Spine + Front).`, spMarks);
          startIdx = 1;
        }
        const interior = d.panels.slice(startIdx);
        if (d.bookBinding === 'saddle' && interior.length >= 2) {
          const tw = interior[0].w, th = interior[0].h, n = interior.length;
          const total = Math.max(4, Math.ceil(n / 4) * 4), spreads = total / 4;
          for (let s = 0; s < spreads; s++) {
            const outL = total - 1 - 2 * s, outR = 2 * s;
            const inL = 2 * s + 1, inR = total - 2 - 2 * s;
            const itemsOut = [];
            if (outL < n) itemsOut.push({ i: startIdx + outL, x: 0, y: 0, w: tw, h: th });
            if (outR < n) itemsOut.push({ i: startIdx + outR, x: tw, y: 0, w: tw, h: th });
            sheet(tw * 2, th, itemsOut, `Chapbook Sig ${s + 1} Outside: p.${outL + 1} + p.${outR + 1}.`, [fold(tw, 0, tw, 8), fold(tw, th - 8, tw, th)]);
            const itemsIn = [];
            if (inL < n) itemsIn.push({ i: startIdx + inL, x: 0, y: 0, w: tw, h: th });
            if (inR < n) itemsIn.push({ i: startIdx + inR, x: tw, y: 0, w: tw, h: th });
            sheet(tw * 2, th, itemsIn, `Chapbook Sig ${s + 1} Inside: p.${inL + 1} + p.${inR + 1}.`, [fold(tw, 0, tw, 8), fold(tw, th - 8, tw, th)]);
          }
        } else {
          interior.forEach((p, idx) => {
            sheet(p.w, p.h, [{ i: startIdx + idx, x: 0, y: 0, w: p.w, h: p.h }], `Interior ${idx + 1}: ${p.name}`);
          });
        }
        break;
      }
      case 'postcard': {
        const spec = PC.POSTCARD[d.pcSize] || PC.POSTCARD['4x6'];
        sheet(spec.page[0], spec.page[1], grid(spec, 0, { cut: true }), 'Fronts. Cut at the marks.');
        if (hasContent(1)) sheet(spec.page[0], spec.page[1], grid(spec, 1, { mirror: true, cut: true }), 'Backs: print on the other side of the fronts sheet.');
        break;
      }
      case 'businesscard': {
        const spec = PC.BCARD[d.paper] || PC.BCARD.Letter;
        sheet(spec.page[0], spec.page[1], grid(spec, 0), 'Fronts. Use perforated business card sheets, or cut at the card edges.');
        if (hasContent(1)) sheet(spec.page[0], spec.page[1], grid(spec, 1, { mirror: true }), 'Backs: print on the other side of the fronts sheet.');
        break;
      }
      case 'labels': {
        const spec = PC.LABEL_STOCK[d.stock] || PC.LABEL_STOCK['5160'], n = spec.cols * spec.rows, list = PC.addressList();
        let start = Math.max(1, Math.min(n, d.labelStart || 1)) - 1;
        if (!list.length) sheet(spec.page[0], spec.page[1], grid(spec, 0, { slots: Array.from({ length: n - start }, (_, k) => k + start) }), `${spec.name}.`);
        else {
          let at = 0;
          while (at < list.length) {
            const slots = [], merge = [];
            for (let k = start; k < n && at < list.length; k++) { slots.push(k); merge.push(list[at++]); }
            sheet(spec.page[0], spec.page[1], grid(spec, 0, { slots, merge }), S.length ? '' : `${list.length} addresses, one per label.`);
            start = 0;
          }
        }
        break;
      }
      case 'cd': {
        const spec = PC.DISC[d.paper] || PC.DISC.Letter;
        sheet(spec.page[0], spec.page[1], grid(spec, 0), `${spec.name}.`);
        const fx = (pw - 120) / 2, bx = (pw - 150) / 2, by = 20 + 120 + 14;
        sheet(pw, ph, [{ i: 1, x: fx, y: 20, w: 120, h: 120, cut: true }, { i: 2, x: bx, y: by, w: 150, h: 118, cut: true }], 'Case inserts: cut at the marks and fold the back insert at the spine marks.',
          [fold(bx + 6.5, by - 8, bx + 6.5, by - 2), fold(bx + 143.5, by - 8, bx + 143.5, by - 2), fold(bx + 6.5, by + 120, bx + 6.5, by + 126), fold(bx + 143.5, by + 120, bx + 143.5, by + 126)]);
        break;
      }
      case 'stationery': {
        const e = PC.ENVELOPE[d.paper] || PC.ENVELOPE.Letter, spec = PC.BCARD[d.paper] || PC.BCARD.Letter;
        sheet(pw, ph, [{ i: 0, x: 0, y: 0, w: pw, h: ph }], 'Letterhead.');
        sheet(e.w, e.h, [{ i: 1, x: 0, y: 0, w: e.w, h: e.h }], `${e.name}: choose this envelope size in the print window.`);
        sheet(spec.page[0], spec.page[1], grid(spec, 2), 'Business cards.');
        break;
      }
      case 'banner': {
        const seg = ph - 12.7, bh = pw - 25.4;
        for (let n = 0; n < d.bannerPages; n++) {
          const x = (pw - bh) / 2, y = (ph - seg) / 2;
          sheet(pw, ph, [{ i: 0, x, y, w: bh, h: seg, rot: 90, crop: { x: n * seg, w: seg } }], n === 0 ? 'Trim each page at the marks and tape them together in order.' : '',
            [[x - 4, y, x - 1, y], [x + bh + 1, y, x + bh + 4, y], [x - 4, y + seg, x - 1, y + seg], [x + bh + 1, y + seg, x + bh + 4, y + seg]]);
          S[S.length - 1].label = `${n + 1} of ${d.bannerPages}`;
        }
        break;
      }
      default:
        d.panels.forEach((p, i) => sheet(p.w, p.h, [{ i, x: 0, y: 0, w: p.w, h: p.h }]));
    }
    return applyBleed(S, d);
  };
  function applyBleed(sheets, d) {
    const bleed = Number(d.print && d.print.bleed) || 0;
    if (bleed <= 0) return sheets;
    return sheets.map((sh) => {
      const nw = sh.w + bleed * 2, nh = sh.h + bleed * 2;
      const items = sh.items.map((it) => ({ ...it, x: it.x + bleed, y: it.y + bleed }));
      const marks = (sh.marks || []).map(([x1, y1, x2, y2, dash]) => [x1 + bleed, y1 + bleed, x2 + bleed, y2 + bleed, dash]);
      // Add trim corner crop ticks showing exact trim edge inside the bleed zone
      const g = Math.min(1.5, bleed * 0.45), len = Math.max(2, bleed - g);
      [[bleed, bleed, -1, -1], [bleed + sh.w, bleed, 1, -1], [bleed, bleed + sh.h, -1, 1], [bleed + sh.w, bleed + sh.h, 1, 1]].forEach(([cx, cy, sx, sy]) => {
        marks.push([cx + sx * g, cy, cx + sx * (g + len), cy, false]);
        marks.push([cx, cy + sy * g, cx, cy + sy * (g + len), false]);
      });
      return { ...sh, w: nw, h: nh, items, marks, note: (sh.note ? sh.note + ' ' : '') + `(+${bleed} mm bleed)` };
    });
  }

  // ------------------------------------------------------------------ drawing sheets as pixels
  async function rasterSheets(sheets, dpi, onStep) {
    const cache = new Map(), out = [];
    const art = async (i, merge) => { const key = i + '|' + (merge ?? ''); if (!cache.has(key)) cache.set(key, await PC.renderPanel(i, dpi, { merge })); return cache.get(key); };
    for (let s = 0; s < sheets.length; s++) {
      const sh = sheets[s], k = Math.min(dpi, maxDpi(sh.w, sh.h)) / 25.4;
      const c = document.createElement('canvas'); c.width = Math.round(sh.w * k); c.height = Math.round(sh.h * k);
      const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
      for (const it of sh.items) {
        const img = await art(it.i, it.merge), p = PC.doc.panels[it.i];
        x.save();
        x.translate((it.x + it.w / 2) * k, (it.y + it.h / 2) * k); x.rotate(((it.rot || 0) * Math.PI) / 180);
        const bw = it.rot % 180 ? it.h : it.w, bh = it.rot % 180 ? it.w : it.h; // the box before turning
        if (it.crop) { const sx = img.width / p.w; x.drawImage(img, it.crop.x * sx, 0, it.crop.w * sx, img.height, (-bw / 2) * k, (-bh / 2) * k, bw * k, bh * k); }
        else x.drawImage(img, (-bw / 2) * k, (-bh / 2) * k, bw * k, bh * k);
        x.restore();
      }
      drawMarks(x, sh, k);
      if (PC.doc.print && PC.doc.print.media === 'ironon') { const m = document.createElement('canvas'); m.width = c.width; m.height = c.height; const mx = m.getContext('2d'); mx.translate(c.width, 0); mx.scale(-1, 1); mx.drawImage(c, 0, 0); out.push({ canvas: m, w: sh.w, h: sh.h, label: sh.note ? `Sheet ${s + 1}: ${sh.note}` : `Sheet ${s + 1}` }); }
      else out.push({ canvas: c, w: sh.w, h: sh.h, label: sh.note ? `Sheet ${s + 1}: ${sh.note}` : `Sheet ${s + 1}` });
      onStep && onStep(s + 1, sheets.length);
    }
    return window.PressCraftPrepress ? window.PressCraftPrepress.processSheets(out, PC.doc) : out;
  }
  function markLines(sh) {
    const L = [...sh.marks];
    sh.items.forEach((it) => { if (!it.cut) return; const g = 2, n = 5; [[it.x, it.y, -1, -1], [it.x + it.w, it.y, 1, -1], [it.x, it.y + it.h, -1, 1], [it.x + it.w, it.y + it.h, 1, 1]].forEach(([cx, cy, sx, sy]) => { L.push([cx + sx * g, cy, cx + sx * (g + n), cy]); L.push([cx, cy + sy * g, cx, cy + sy * (g + n)]); }); });
    return L;
  }
  function drawMarks(x, sh, k) {
    x.save(); x.strokeStyle = '#8a8f99'; x.lineWidth = Math.max(1, 0.2 * k);
    markLines(sh).forEach(([a, b, c, d, dashed]) => { x.setLineDash(dashed ? [1.5 * k, 1.2 * k] : []); x.beginPath(); x.moveTo(a * k, b * k); x.lineTo(c * k, d * k); x.stroke(); });
    if (sh.label) { x.fillStyle = '#9aa1ad'; x.font = `${3 * k}px Arial`; x.textAlign = 'center'; x.fillText(sh.label, (sh.w / 2) * k, (sh.h - 1.5) * k); }
    x.restore();
  }

  // ------------------------------------------------------------------ drawing sheets as vectors (SVG)
  let uid = 0;
  async function vectorSheets(sheets, onStep) {
    const cache = new Map(), out = [];
    const art = async (i, merge) => { const key = i + '|' + (merge ?? ''); if (!cache.has(key)) cache.set(key, await PC.renderPanelSVG(i, { merge })); return cache.get(key); };
    for (let s = 0; s < sheets.length; s++) {
      const sh = sheets[s];
      let body = '';
      for (const it of sh.items) {
        const a = await art(it.i, it.merge), p = a.p, sc = p.w / a.W, rot = it.rot || 0;
        const bw = rot % 180 ? it.h : it.w, bh = rot % 180 ? it.w : it.h, id = 'pc' + ++uid;
        let inner = a.inner, clip = '';
        if (p.shape === 'disc') { clip = `<clipPath id="${id}d"><path clip-rule="evenodd" d="${PC.discPath(a.W, a.H, px(p.hole || 41))}"/></clipPath>`; inner = `<g clip-path="url(#${id}d)">${inner}</g>`; }
        let g = `<g transform="translate(${-bw / 2} ${-bh / 2}) scale(${sc})">${inner}</g>`;
        if (it.crop) { g = `<clipPath id="${id}c"><rect x="${-bw / 2}" y="${-bh / 2}" width="${bw}" height="${bh}"/></clipPath><g clip-path="url(#${id}c)"><g transform="translate(${-it.crop.x} 0)">${g}</g></g>`; }
        body += `${clip}<g transform="translate(${it.x + it.w / 2} ${it.y + it.h / 2}) rotate(${rot})">${g}</g>`;
      }
      body += markLines(sh).map(([a, b, c, d, dashed]) => `<path d="M${a} ${b}L${c} ${d}" stroke="#8a8f99" stroke-width="0.2" ${dashed ? 'stroke-dasharray="1.5 1.2"' : ''} fill="none"/>`).join('');
      if (sh.label) body += `<text x="${sh.w / 2}" y="${sh.h - 1.5}" font-size="3" font-family="Arial" fill="#9aa1ad" text-anchor="middle">${esc(sh.label)}</text>`;
      if (PC.doc.print && PC.doc.print.media === 'ironon') body = `<g transform="translate(${sh.w} 0) scale(-1 1)">${body}</g>`;
      out.push({ svg: `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${sh.w}mm" height="${sh.h}mm" viewBox="0 0 ${sh.w} ${sh.h}"><rect width="${sh.w}" height="${sh.h}" fill="#ffffff"/>${body}</svg>`, w: sh.w, h: sh.h });
      onStep && onStep(s + 1, sheets.length);
    }
    return out;
  }

  // ------------------------------------------------------------------ files: PDF and ZIP writers
  const enc = new TextEncoder();
  function makePDF(pages) { // pages: [{ jpeg: Uint8Array, pw, ph (pixels), w, h (mm) }]
    const chunks = [], offsets = [];
    let size = 0;
    const add = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); size += b.length; };
    const obj = (n, body) => { offsets[n] = size; add(`${n} 0 obj\n`); body.forEach(add); add('\nendobj\n'); };
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const n = pages.length, kids = pages.map((_, k) => `${3 + k * 3} 0 R`).join(' ');
    obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2, [`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`]);
    pages.forEach((p, k) => {
      const W = (p.w / 25.4) * 72, H = (p.h / 25.4) * 72, pg = 3 + k * 3, content = `q ${W.toFixed(2)} 0 0 ${H.toFixed(2)} 0 0 cm /Im0 Do Q`;
      obj(pg, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W.toFixed(2)} ${H.toFixed(2)}] /Resources << /XObject << /Im0 ${pg + 2} 0 R >> >> /Contents ${pg + 1} 0 R >>`]);
      obj(pg + 1, [`<< /Length ${content.length} >>\nstream\n${content}\nendstream`]);
      obj(pg + 2, [`<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`, p.jpeg, '\nendstream']);
    });
    const xref = size, count = 3 + n * 3;
    add(`xref\n0 ${count}\n0000000000 65535 f \n`);
    for (let k = 1; k < count; k++) add(`${String(offsets[k]).padStart(10, '0')} 00000 n \n`);
    add(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks, { type: 'application/pdf' });
  }
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function makeZip(files) { // files: [{ name, bytes }] stored without compression (pictures are compressed already)
    const parts = [], central = [];
    let off = 0;
    const u16 = (v) => [v & 255, (v >> 8) & 255], u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
    files.forEach((f) => {
      const name = enc.encode(f.name), crc = crc32(f.bytes), len = f.bytes.length;
      const head = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(len), ...u32(len), ...u16(name.length), ...u16(0)]);
      parts.push(head, name, f.bytes);
      central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(len), ...u32(len), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), name);
      off += head.length + name.length + len;
    });
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const end = new Uint8Array([0x50, 0x4b, 5, 6, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(off), ...u16(0)]);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }
  const blobBytes = async (b) => new Uint8Array(await b.arrayBuffer());
  const canvasBlob = (c, type, q) => new Promise((r) => c.toBlob(r, type, q));
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  const baseName = () => (PC.doc.name || 'presscraft').replace(/[^\w -]+/g, '').trim() || 'presscraft';

  // ------------------------------------------------------------------ the Print and export dialog
  const opts = () => (PC.doc.print = PC.doc.print || { dpi: 300, media: 'plain' });
  function parsePageRange(str, maxN) {
    const clean = String(str || '').trim();
    if (!clean) return null;
    const set = new Set();
    clean.split(',').forEach((part) => {
      const m = part.trim().match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        const a = Math.max(1, Math.min(maxN, +m[1])), b = Math.max(1, Math.min(maxN, +m[2]));
        for (let k = Math.min(a, b); k <= Math.max(a, b); k++) set.add(k - 1);
      } else if (/^\d+$/.test(part.trim())) {
        const k = Math.max(1, Math.min(maxN, +part.trim()));
        set.add(k - 1);
      }
    });
    return set.size ? [...set].sort((a, b) => a - b) : null;
  }
  async function preview() {
    const allSheets = exportSheets();
    const MAX_PREV = 16;
    const sheets = allSheets.slice(0, MAX_PREV);
    $('print-prev').innerHTML = '<p class="hint">Getting the sheets ready…</p>';
    const imgs = await rasterSheets(sheets, 42, (n, of) => { $('print-prev').innerHTML = `<p class="hint">Getting the sheets ready… ${n} of ${of}</p>`; });
    const moreNote = allSheets.length > MAX_PREV ? `<p class="hint" style="grid-column:1/-1;text-align:center;font-weight:600;color:#077568">Showing first ${MAX_PREV} of ${allSheets.length} sheets for speed — all ${allSheets.length} sheets will be exported to PDF / Print.</p>` : '';
    $('print-prev').innerHTML = imgs.map((s, i) => `<figure><img alt="${esc(s.label || `Sheet ${i + 1}`)}" src="${s.canvas.toDataURL('image/png')}"><figcaption>${esc(s.label || (`Sheet ${i + 1}` + (sheets[i] && sheets[i].note ? ': ' + sheets[i].note : '')))}</figcaption></figure>`).join('') + moreNote;
    const sizes = [...new Set(imgs.map((s) => `${s.w.toFixed(1)}×${s.h.toFixed(1)}`))].length;
    const cm = (opts().colorMode || 'color');
    const sepNote = cm.startsWith('cmyk') ? ' (4-color CMYK plates: C, M, Y, K)' : cm === 'bw' ? ' (B&W K-only plate)' : '';
    const totalCount = allSheets.length > MAX_PREV ? allSheets.length : imgs.length;
    $('print-note').textContent = `${totalCount} output sheet${totalCount === 1 ? '' : 's'}${sepNote}${sizes > 1 ? ' in different sizes' : ''}. In the print window choose margins None and scale 100% (Actual size); choose "Save as PDF" as the printer to make a PDF from there.`;
  }
  function showOpts() {
    const o = opts(), d = PC.doc;
    const curDpi = PC.getDocDpi ? PC.getDocDpi() : (o.dpi || 300);
    o.dpi = curDpi;
    const qOpts = PC.QUALITY.slice();
    if (!qOpts.some(([v]) => v === curDpi)) qOpts.push([curDpi, `Custom (${curDpi} DPI)`]);
    qOpts.sort((a, b) => a[0] - b[0]);
    $('pq').innerHTML = qOpts.map(([v, n]) => `<option value="${v}" ${v === curDpi ? 'selected' : ''}>${n}</option>`).join('');
    $('pm').innerHTML = PC.MEDIA.map(([v, n]) => `<option value="${v}" ${v === o.media ? 'selected' : ''}>${n}</option>`).join('');
    const tip = () => {
      const m = PC.MEDIA.find(([v]) => v === opts().media) || PC.MEDIA[0], dpi = opts().dpi;
      $('pm-tip').textContent = m[2];
      $('pq-tip').textContent = d.retro ? 'The retro look is made of dots, so it always prints as a picture (up to about 800 DPI for a full page).'
        : dpi > 600 ? 'Text, shapes and clip art are sent as vectors, so they print as sharp as your printer allows. Set the same quality in your printer settings.'
        : 'Pages are sent as pictures at this resolution. 300 DPI suits most printing; 600 DPI for small text and photo paper.';
    };
    tip();
    $('pq').onchange = () => { const v = +$('pq').value; if (PC.setDocDpi) PC.setDocDpi(v); else { opts().dpi = v; PC.changed(); } tip(); };
    $('pm').onchange = () => { opts().media = $('pm').value; tip(); PC.changed(); preview(); };
    if ($('p-color') && window.PressCraftPrepress) {
      $('p-color').innerHTML = window.PressCraftPrepress.COLOR_MODES.map(([v, n]) => `<option value="${v}" ${v === (o.colorMode || 'color') ? 'selected' : ''}>${n}</option>`).join('');
      $('p-color').onchange = () => { opts().colorMode = $('p-color').value; PC.changed(); preview(); };
    }
    if ($('p-impose')) {
      $('p-impose').innerHTML = PC.IMPOSE_MODES.map(([v, n]) => `<option value="${v}" ${v === (o.impose || 'auto') ? 'selected' : ''}>${n}</option>`).join('');
      $('p-impose').onchange = () => { opts().impose = $('p-impose').value; PC.changed(); preview(); };
    }
    if ($('p-bleed')) {
      $('p-bleed').innerHTML = PC.BLEED_MODES.map(([v, n]) => `<option value="${v}" ${Number(o.bleed || 0) === v ? 'selected' : ''}>${n}</option>`).join('');
      $('p-bleed').onchange = () => { opts().bleed = Number($('p-bleed').value) || 0; PC.changed(); preview(); };
    }
    if ($('px-marks')) {
      $('px-marks').checked = !!o.pressMarks;
      $('px-marks').onchange = () => { opts().pressMarks = $('px-marks').checked; PC.changed(); preview(); };
    }
    const bookExtra = d.kind === 'book'
      ? '<option value="cover">Book Cover Only (Wraparound + Spine PDF)</option><option value="interior">Book Interior Only (KDP / IngramSpark Ready)</option>'
      : '';
    $('px-what').innerHTML = '<option value="sheets">Printable sheets (as they print)</option>' + bookExtra + '<option value="panels">Each page or panel on its own</option>';
    $('px-what').onchange = () => preview();
    if ($('px-range')) {
      $('px-range').value = '';
      $('px-range').onchange = () => preview();
    }
  }
  PC.openPrint = async function () {
    if (!PC.doc) return;
    $('px-smooth').checked = PC.doc.smooth !== false; $('px-smooth').onchange = () => { PC.doc.smooth = $('px-smooth').checked; PC.changed(); };
    $('printdlg').hidden = false;
    showOpts();
    await preview();
  };
  // Sheets or panels to save: supports Book Cover Only, Book Interior Only, and custom sheet ranges (e.g. 1-50).
  function exportSheets() {
    const what = $('px-what') ? $('px-what').value : 'sheets';
    let list;
    if (what === 'panels') {
      list = PC.doc.panels.map((p, i) => ({ w: p.w, h: p.h, items: [{ i, x: 0, y: 0, w: p.w, h: p.h }], marks: [], note: p.name }));
    } else if (what === 'cover' && PC.doc.kind === 'book') {
      const all = PC.layout();
      list = all.length ? [all[0]] : [];
    } else if (what === 'interior' && PC.doc.kind === 'book') {
      const hasWrap = PC.doc.panels[0] && (PC.doc.panels[0].bookRole === 'cover-wrap' || PC.doc.panels[0].bookRole === 'cover-front');
      const all = PC.layout();
      list = hasWrap ? all.slice(1) : all;
    } else {
      list = PC.layout();
    }
    const rangeStr = $('px-range') ? $('px-range').value : '';
    const idxs = parsePageRange(rangeStr, list.length);
    return idxs ? idxs.map((k) => list[k]).filter(Boolean) : list;
  }
  const busy = (on, msg) => { $('print-note').textContent = on ? msg : ''; document.querySelectorAll('#printdlg .dialog-actions .btn, #printdlg .px-btn').forEach((b) => { b.disabled = on; }); };
  $('print-go').onclick = async () => {
    const o = opts(), sheets = PC.layout(), needsPrepress = (o.colorMode && o.colorMode !== 'color') || !!o.pressMarks, vector = o.dpi > 600 && !PC.doc.retro && !needsPrepress;
    busy(true, 'Getting the sheets ready to print…');
    const area = $('print-area');
    const sizes = [...new Set(sheets.map((s) => `${s.w}x${s.h}`))];
    let css = sizes.map((sz, k) => { const [w, h] = sz.split('x'); return `@page s${k} { size: ${w}mm ${h}mm; margin: 0; }`; }).join('\n');
    css += `\n@page { size: ${sheets[0].w}mm ${sheets[0].h}mm; margin: 0; }`;
    const pageOf = (s) => 's' + sizes.indexOf(`${s.w}x${s.h}`);
    if (vector) {
      const out = await vectorSheets(sheets);
      area.innerHTML = `<style>${css} #print-area .sheet { break-after: page; page-break-after: always; } #print-area .sheet:last-child { break-after: auto; }</style>`
        + out.map((s, k) => `<div class="sheet" style="page:${pageOf(sheets[k])};width:${s.w}mm;height:${s.h}mm;overflow:hidden">${s.svg.replace('<svg ', `<svg style="display:block;width:${s.w}mm;height:${s.h}mm" `)}</div>`).join('');
    } else {
      const out = await rasterSheets(sheets, o.dpi, (n, of) => { $('print-note').textContent = `Getting the sheets ready to print… ${n} of ${of}`; });
      const outSizes = [...new Set(out.map((s) => `${s.w}x${s.h}`))];
      const outCss = outSizes.map((sz, k) => { const [w, h] = sz.split('x'); return `@page ps${k} { size: ${w}mm ${h}mm; margin: 0; }`; }).join('\n') + `\n@page { size: ${out[0].w}mm ${out[0].h}mm; margin: 0; }`;
      const outPageOf = (s) => 'ps' + outSizes.indexOf(`${s.w}x${s.h}`);
      area.innerHTML = `<style>${outCss}</style>` + out.map((s) => `<img alt="" src="${s.canvas.toDataURL('image/png')}" style="page:${outPageOf(s)};width:${s.w}mm;height:${s.h}mm">`).join('');
      await Promise.all([...area.querySelectorAll('img')].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = r; }))));
    }
    busy(false);
    $('printdlg').hidden = true;
    window.print();
  };
  async function rasterFiles(type) {
    const o = opts(), sheets = exportSheets(), dpi = Math.min(o.dpi, 1200);
    const out = await rasterSheets(sheets, dpi, (n, of) => { $('print-note').textContent = `Making the pictures… ${n} of ${of}`; });
    return { out, sheets, capped: sheets.some((s) => Math.min(o.dpi, maxDpi(s.w, s.h)) < o.dpi) };
  }
  async function saveRaster(fmt) {
    busy(true, 'Making the pictures…');
    try {
      const { out, capped } = await rasterFiles(fmt), name = baseName(), type = fmt === 'jpg' ? 'image/jpeg' : 'image/png';
      if (fmt === 'pdf') {
        const pages = [];
        for (const s of out) pages.push({ jpeg: await blobBytes(await canvasBlob(s.canvas, 'image/jpeg', 0.92)), pw: s.canvas.width, ph: s.canvas.height, w: s.w, h: s.h });
        const cm = (opts().colorMode || 'color');
        const imp = (opts().impose || 'auto');
        const suf = cm.startsWith('cmyk') ? '-cmyk-plates' : imp === 'booklet' ? '-booklet' : '';
        download(makePDF(pages), `${name}${suf}.pdf`);
      } else if (out.length === 1) download(await canvasBlob(out[0].canvas, type, 0.92), `${name}.${fmt}`);
      else {
        const files = [];
        for (let k = 0; k < out.length; k++) files.push({ name: `${name}-${String(k + 1).padStart(2, '0')}.${fmt}`, bytes: await blobBytes(await canvasBlob(out[k].canvas, type, 0.92)) });
        download(makeZip(files), `${name}-${fmt}.zip`);
      }
      busy(false);
      PC.ui.toast(`Saved${capped ? ' (pictures were limited to the largest size the browser can make)' : ''}.`);
    } catch (e) { busy(false); PC.ui.toast('Could not save: ' + e.message); }
  }
  async function saveSVG() {
    if (PC.doc.retro) PC.ui.toast('SVG files keep the design sharp, without the retro dots.');
    busy(true, 'Making the SVG files…');
    const out = await vectorSheets(exportSheets()), name = baseName();
    if (out.length === 1) download(new Blob([out[0].svg], { type: 'image/svg+xml' }), `${name}.svg`);
    else download(makeZip(out.map((s, k) => ({ name: `${name}-${String(k + 1).padStart(2, '0')}.svg`, bytes: enc.encode(s.svg) }))), `${name}-svg.zip`);
    busy(false);
    PC.ui.toast('Saved. The SVG uses the font names, so open it on a computer that has the same fonts.');
  }
  $('px-pdf').onclick = () => saveRaster('pdf');
  if ($('px-cmyk-pdf')) {
    $('px-cmyk-pdf').onclick = async () => {
      const o = opts();
      const prevMode = o.colorMode, prevMarks = o.pressMarks;
      o.colorMode = 'cmyk-tinted';
      o.pressMarks = true;
      try { await saveRaster('pdf'); } finally { o.colorMode = prevMode; o.pressMarks = prevMarks; }
    };
  }
  $('px-png').onclick = () => saveRaster('png');
  $('px-jpg').onclick = () => saveRaster('jpg');
  $('px-svg').onclick = saveSVG;
  $('print-cancel').onclick = () => { $('printdlg').hidden = true; };
  PC.output = { makePDF, makeZip, rasterSheets, vectorSheets, maxDpi };
})();
