/* 📚 PressCraft Live Editorial Metrics, Glossary & Bibliography Studio (presscraft-editorial-metrics.js)
 *   - Live bottom status-line counts: Words, Lines, Paragraphs, Pages, Glossary entries, Bibliography entries (+ Selection word count)
 *   - Select any text on the PressCraft canvas -> 1-click "+ Glossary Term" or "+ Bibliography Citation"
 *   - Full MLA / APA / Chicago / IEEE citation formatter & 1-click Insert on Current Page or New Dedicated Page
 * 100% offline, zero external dependencies. */
(function () {
  'use strict';
  if (window.PressCraftEditorialMetrics) return;

  function pcToast(msg) {
    if (typeof window.toast === 'function') window.toast(msg);
    else if (window.PC && typeof window.PC.toast === 'function') window.PC.toast(msg);
  }

  function ensureDocStores() {
    const PC = window.PC;
    if (!PC || !PC.doc) return { glossary: [], bibliography: [], references: [], indexTerms: [] };
    if (!Array.isArray(PC.doc.glossary)) PC.doc.glossary = [];
    if (!Array.isArray(PC.doc.bibliography)) PC.doc.bibliography = [];
    if (!Array.isArray(PC.doc.references)) PC.doc.references = [];
    if (!Array.isArray(PC.doc.indexTerms)) PC.doc.indexTerms = [];
    return { glossary: PC.doc.glossary, bibliography: PC.doc.bibliography, references: PC.doc.references, indexTerms: PC.doc.indexTerms };
  }

  function countSyllablesInWord(word) {
    let w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 0;
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const m = w.match(/[aeiouy]{1,2}/g);
    return Math.max(1, m ? m.length : 1);
  }

  function countTextStats(str) {
    const s = String(str || '').replace(/\r\n/g, '\n');
    const trimmed = s.trim();
    if (!trimmed) return { words: 0, chars: 0, charsNoSpace: 0, lines: 0, paras: 0, sentences: 0, syllables: 0, syl1: 0, syl2: 0, syl3p: 0 };
    const wordList = trimmed.split(/\s+/).filter(Boolean);
    const words = wordList.length;
    const paras = s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).length || 1;
    const lines = s.split('\n').filter((l) => l.trim().length > 0).length || 1;
    const sentences = (trimmed.match(/[.!?]+(?:\s|$)/g) || []).length || 1;
    let syllables = 0, syl1 = 0, syl2 = 0, syl3p = 0;
    for (const w of wordList) {
      const sy = countSyllablesInWord(w);
      syllables += sy;
      if (sy <= 1) syl1++;
      else if (sy === 2) syl2++;
      else syl3p++;
    }
    return {
      words,
      chars: s.length,
      charsNoSpace: s.replace(/\s+/g, '').length,
      lines,
      paras,
      sentences,
      syllables,
      syl1,
      syl2,
      syl3p,
    };
  }

  function collectCanvasText(objs, out) {
    if (!Array.isArray(objs)) return;
    for (const o of objs) {
      if (!o || o.isPunchLegalGuide || o.isLegalMarginObj || o.isLegalLineNumObj) continue;
      if (o.kind === 'frame') continue; // story frames counted via PC.doc.stories to avoid double-counting
      if (typeof o.text === 'string' && o.text.trim()) {
        const st = countTextStats(o.text);
        const visualLines = Array.isArray(o.textLines) && o.textLines.length ? o.textLines.length : st.lines;
        out.words += st.words;
        out.chars += st.chars;
        out.charsNoSpace += st.charsNoSpace;
        out.lines += Math.max(st.lines, visualLines);
        out.paras += st.paras;
        out.sentences += st.sentences;
        out.syllables += st.syllables;
        out.syl1 += st.syl1;
        out.syl2 += st.syl2;
        out.syl3p += st.syl3p;
        out.rawTexts.push(o.text);
      }
      if (Array.isArray(o._objects) && o._objects.length) {
        collectCanvasText(o._objects, out);
      } else if (Array.isArray(o.objects) && o.objects.length) {
        collectCanvasText(o.objects, out);
      }
    }
  }

  function getSelectedText() {
    const cv = window.PC && window.PC.canvas;
    if (!cv || typeof cv.getActiveObject !== 'function') return '';
    const act = cv.getActiveObject();
    if (!act) return '';
    if (typeof act.getSelectedText === 'function') {
      const sel = (act.getSelectedText() || '').trim();
      if (sel) return sel;
    }
    if (typeof act.text === 'string' && act.text.trim()) return act.text.trim();
    if (act._objects) {
      const parts = act._objects.filter((x) => x && typeof x.text === 'string').map((x) => x.text.trim()).filter(Boolean);
      if (parts.length) return parts.join(' ');
    }
    return '';
  }

  function computeDocumentMetrics() {
    const PC = window.PC;
    const out = { words: 0, chars: 0, charsNoSpace: 0, lines: 0, paras: 0, sentences: 0, syllables: 0, syl1: 0, syl2: 0, syl3p: 0, pages: 0, curPage: 1, selWords: 0, glossCount: 0, bibCount: 0, refCount: 0, rawTexts: [] };
    if (!PC || !PC.doc) return out;
    const d = PC.doc;
    const stores = ensureDocStores();
    out.glossCount = stores.glossary.length;
    out.bibCount = stores.bibliography.length;
    out.refCount = stores.references.length;
    out.pages = Array.isArray(d.panels) ? d.panels.length : 1;
    out.curPage = (PC.cur || 0) + 1;

    // 1. Threaded stories (multi-column newspapers, newsletters, pamphlets)
    if (d.stories && typeof d.stories === 'object') {
      Object.values(d.stories).forEach((st) => {
        if (st && typeof st.text === 'string' && st.text.trim()) {
          const m = countTextStats(st.text);
          out.words += m.words;
          out.chars += m.chars;
          out.charsNoSpace += m.charsNoSpace;
          out.lines += Math.max(m.lines, Math.ceil(m.words / 11));
          out.paras += m.paras;
          out.sentences += m.sentences;
          out.syllables += m.syllables;
          out.syl1 += m.syl1;
          out.syl2 += m.syl2;
          out.syl3p += m.syl3p;
          out.rawTexts.push(st.text);
        }
      });
    }

    // 2. Current live Fabric canvas + serialized non-current panels
    const curIdx = PC.cur || 0;
    if (PC.canvas && typeof PC.canvas.getObjects === 'function') {
      collectCanvasText(PC.canvas.getObjects(), out);
    }
    if (Array.isArray(d.panels)) {
      d.panels.forEach((pn, idx) => {
        if (idx === curIdx) return;
        const j = pn && pn.json;
        if (j && Array.isArray(j.objects)) collectCanvasText(j.objects, out);
      });
    }

    // 3. Selected text word count
    const selTxt = getSelectedText();
    if (selTxt) out.selWords = countTextStats(selTxt).words;
    return out;
  }

  function formatCitation(entry, style) {
    const a = (entry.author || 'Anonymous').trim();
    const t = (entry.title || 'Untitled Work').trim();
    const pub = (entry.publisher || 'Studio Press').trim();
    const yr = (entry.year || '2026').trim();
    const url = (entry.url || '').trim();
    if (style === 'APA') {
      return `${a} (${yr}). ${t}. ${pub}.${url ? ' ' + url : ''}`;
    }
    if (style === 'Chicago') {
      return `${a}. ${t}. ${pub}, ${yr}.${url ? ' ' + url : ''}`;
    }
    if (style === 'IEEE') {
      return `${a}, "${t}," ${pub}, ${yr}.${url ? ' Available: ' + url : ''}`;
    }
    // Default MLA 9th
    return `${a}. ${t}. ${pub}, ${yr}.${url ? ' ' + url + '.' : ''}`;
  }

  function getActivePaletteColors() {
    const active = window.CraftPalette10 && typeof window.CraftPalette10.getActive === 'function' ? window.CraftPalette10.getActive() : null;
    if (active && active.colors) {
      return { c: active.colors, fHead: active.primaryFont || 'Playfair Display', fBody: active.secondaryFont || 'Georgia' };
    }
    return {
      c: { paper: '#ffffff', surface: '#f8fafc', heading: '#0f172a', body: '#1e293b', muted: '#64748b', primary: '#1e3a8a', secondary: '#b45309', highlight: '#f59e0b', border: '#cbd5e1', badgeInk: '#ffffff' },
      fHead: 'Playfair Display',
      fBody: 'Georgia',
    };
  }

  async function jumpToDocumentSection(pageNum, sectionHint) {
    const PC = window.PC;
    if (!PC || !PC.doc || !Array.isArray(PC.doc.panels)) return false;
    const idx = Math.max(0, Math.min(PC.doc.panels.length - 1, (Number(pageNum) || 1) - 1));
    if (typeof PC.loadPanel === 'function') await PC.loadPanel(idx);
    if (typeof PC.renderPages === 'function') PC.renderPages();
    const cv = PC.canvas;
    if (cv && sectionHint && typeof cv.getObjects === 'function') {
      const q = String(sectionHint).toLowerCase().trim();
      const hit = cv.getObjects().find((o) => o && typeof o.text === 'string' && o.text.toLowerCase().includes(q));
      if (hit) {
        cv.setActiveObject(hit);
        cv.requestRenderAll();
      }
    }
    updateStatusChip();
    pcToast(`Jumped to Page ${idx + 1}${sectionHint ? ' · ' + sectionHint : ''}`);
    return true;
  }

  const AUTO_LAYOUTS = [
    { id: 'classic',  name: 'Classic Editorial Serif' },
    { id: 'banner',   name: 'Framed Archival Banner' },
    { id: 'swiss2',   name: 'Modern Swiss Two-Column' },
    { id: 'academic', name: 'Minimalist Academic / Legal' },
  ];
  let _autoLayoutPref = 'classic';

  function renderAutoSheetLayout(cv, p, titleText, subtitleText, lineItems, layoutId) {
    const PC = window.PC;
    const px = PC.px || ((mm) => mm * (300 / 25.4));
    const ptPx = PC.ptPx || ((pt) => pt * (300 / 72));
    const fam = PC.fam || ((f) => f);
    const { c, fHead, fBody } = getActivePaletteColors();
    const lid = layoutId || _autoLayoutPref || 'classic';
    const m = lid === 'academic' ? 25.4 : 16;
    const W = p.w - 2 * m;
    let bodyTop = 32;

    if (lid === 'banner') {
      // Framed Archival Banner Layout
      cv.add(new fabric.Rect({ left: px(0), top: px(0), width: px(p.w), height: px(p.h), fill: c.paper, selectable: true, wrap: false }));
      cv.add(new fabric.Rect({ left: px(6), top: px(6), width: px(p.w - 12), height: px(p.h - 12), fill: null, stroke: c.border, strokeWidth: Math.max(2, px(0.7)), wrap: false }));
      cv.add(new fabric.Rect({ left: px(8.2), top: px(8.2), width: px(p.w - 16.4), height: px(p.h - 16.4), fill: null, stroke: c.secondary, strokeWidth: Math.max(1, px(0.28)), wrap: false }));
      cv.add(new fabric.Rect({ left: px(10), top: px(10), width: px(p.w - 20), height: px(24), fill: c.primary, wrap: false }));
      cv.add(new fabric.Rect({ left: px(10), top: px(34), width: px(p.w - 20), height: px(1.8), fill: c.highlight, wrap: false }));
      cv.add(new fabric.Textbox(titleText, { left: px(m), top: px(14), width: px(W), fontFamily: fam(fHead), fontSize: ptPx(15.5), fontWeight: 'bold', fill: c.badgeInk, textAlign: 'center', kind: 'text', wrap: false }));
      if (subtitleText) {
        cv.add(new fabric.Textbox(subtitleText, { left: px(m), top: px(25.5), width: px(W), fontFamily: fam(fBody), fontSize: ptPx(8.2), italic: true, fill: c.highlight, textAlign: 'center', kind: 'text', wrap: false }));
      }
      bodyTop = 43;
    } else if (lid === 'academic') {
      // Minimalist Academic / Legal Layout (1" margins, centered serif, double thin rule)
      cv.add(new fabric.Textbox(titleText, { left: px(m), top: px(20), width: px(W), fontFamily: fam('Times New Roman'), fontSize: ptPx(14), fontWeight: 'bold', fill: '#0f172a', textAlign: 'center', kind: 'text', wrap: false }));
      cv.add(new fabric.Line([px(m), px(28.5), px(m + W), px(28.5)], { stroke: '#0f172a', strokeWidth: Math.max(1.5, px(0.5)), wrap: false }));
      cv.add(new fabric.Line([px(m), px(29.8), px(m + W), px(29.8)], { stroke: '#0f172a', strokeWidth: Math.max(1, px(0.25)), wrap: false }));
      bodyTop = 35;
    } else if (lid === 'swiss2') {
      // Modern Swiss Two-Column Layout
      cv.add(new fabric.Rect({ left: px(m), top: px(14), width: px(4.5), height: px(15), fill: c.highlight, wrap: false }));
      cv.add(new fabric.Textbox(titleText, { left: px(m + 8), top: px(14), width: px(W - 8), fontFamily: fam(fHead), fontSize: ptPx(16.5), fontWeight: 'bold', fill: c.heading, kind: 'text', wrap: false }));
      if (subtitleText) {
        cv.add(new fabric.Textbox(subtitleText, { left: px(m + 8), top: px(24), width: px(W - 8), fontFamily: fam(fBody), fontSize: ptPx(8.2), fill: c.muted, kind: 'text', wrap: false }));
      }
      cv.add(new fabric.Line([px(m), px(32), px(m + W), px(32)], { stroke: c.border, strokeWidth: Math.max(1.5, px(0.45)), wrap: false }));
      const mid = Math.ceil(lineItems.length / 2);
      const colW = (W - 8) / 2;
      const leftBox = new fabric.Textbox(lineItems.slice(0, mid).join('\n\n'), { left: px(m), top: px(37), width: px(colW), fontFamily: fam(fBody), fontSize: ptPx(9.2), fill: c.body, lineHeight: 1.5, kind: 'text', wrap: false });
      const rightBox = new fabric.Textbox(lineItems.slice(mid).join('\n\n') || ' ', { left: px(m + colW + 8), top: px(37), width: px(colW), fontFamily: fam(fBody), fontSize: ptPx(9.2), fill: c.body, lineHeight: 1.5, kind: 'text', wrap: false });
      cv.add(leftBox, rightBox);
      cv.setActiveObject(leftBox);
      return leftBox;
    } else {
      // Classic Editorial Serif
      cv.add(new fabric.Textbox(titleText, { left: px(m), top: px(16), width: px(W), fontFamily: fam(fHead), fontSize: ptPx(17), fontWeight: 'bold', fill: c.heading, kind: 'text', wrap: false }));
      cv.add(new fabric.Line([px(m), px(25.5), px(m + W), px(25.5)], { stroke: c.primary, strokeWidth: Math.max(2, px(0.6)), wrap: false }));
      bodyTop = 31;
    }

    const sep = lineItems.length > 8 ? '\n' : '\n\n';
    const bodyBox = new fabric.Textbox(lineItems.join(sep), {
      left: px(m), top: px(bodyTop), width: px(W),
      fontFamily: fam(lid === 'academic' ? 'Times New Roman' : fBody),
      fontSize: ptPx(lid === 'academic' ? 10.2 : (lineItems.length > 10 ? 9.0 : 9.8)),
      fill: lid === 'academic' ? '#0f172a' : c.body,
      lineHeight: lid === 'academic' ? 1.55 : (lineItems.length > 8 ? 1.55 : 1.5),
      kind: 'text', wrap: false,
    });
    cv.add(bodyBox);
    cv.setActiveObject(bodyBox);
    return bodyBox;
  }

  async function insertSectionOntoPressCraft(kind, style, asNewPage, layoutId) {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas || !window.fabric) {
      pcToast('Open a PressCraft document first to insert a Glossary, Bibliography, or References sheet.');
      return;
    }
    const stores = ensureDocStores();
    const items = kind === 'glossary' ? stores.glossary.slice().sort((a, b) => (a.term || '').localeCompare(b.term || ''))
      : kind === 'references' ? stores.references.slice()
      : stores.bibliography.slice().sort((a, b) => (a.author || a.title || '').localeCompare(b.author || b.title || ''));
    if (!items.length) {
      pcToast(kind === 'glossary' ? 'Add at least one Glossary term first.' : kind === 'references' ? 'Add at least one Reference first.' : 'Add at least one Bibliography citation first.');
      return;
    }

    if (asNewPage && Array.isArray(PC.doc.panels) && typeof PC.loadPanel === 'function') {
      const refP = PC.doc.panels[PC.cur || 0] || { w: 215.9, h: 279.4 };
      const pgName = kind === 'glossary' ? 'Glossary' : kind === 'references' ? 'References & Notes' : 'Bibliography';
      PC.doc.panels.push({ name: pgName, w: refP.w, h: refP.h, json: null });
      await PC.loadPanel(PC.doc.panels.length - 1);
      if (typeof PC.renderPages === 'function') PC.renderPages();
    }

    const cv = PC.canvas;
    const p = (PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };
    const headingTitle = kind === 'glossary'
      ? `GLOSSARY OF TERMS (${items.length})`
      : kind === 'references'
      ? `REFERENCES, CROSS-LINKS & EXPLANATORY NOTES (${items.length})`
      : `BIBLIOGRAPHY & WORKS CITED (${items.length} · ${style || 'MLA'})`;

    const lineItems = items.map((it, idx) => {
      if (kind === 'glossary') {
        const pgTag = it.page ? ` (p. ${it.page})` : '';
        const catTag = it.cat ? ` [${it.cat}]` : '';
        return `${it.term}${catTag}${pgTag} — ${it.def || ''}`;
      }
      if (kind === 'references') {
        const parts = [`[${idx + 1}] "${it.anchor}" (from p. ${it.sourcePage || 1})`];
        if (it.jumpPage) parts.push(`    → Jump to Section: Page ${it.jumpPage}${it.jumpSection ? ' · ' + it.jumpSection : ''}`);
        if (it.glossId) {
          const g = stores.glossary.find((x) => x.id === it.glossId);
          if (g) parts.push(`    → Glossary (${g.term}): ${g.def}`);
        }
        if (it.bibId) {
          const b = stores.bibliography.find((x) => x.id === it.bibId);
          if (b) parts.push(`    → Authority / Citation: ${formatCitation(b, style || 'MLA')}`);
        }
        if (it.explanation) parts.push(`    → Deeper Explanation: ${it.explanation}`);
        return parts.join('\n');
      }
      return `${idx + 1}. ${formatCitation(it, style || 'MLA')}`;
    });

    const lid = layoutId || _autoLayoutPref || 'classic';
    renderAutoSheetLayout(cv, p, headingTitle, `${(PC.doc && PC.doc.name) || 'Document'} · Archival Press Layout`, lineItems, lid);
    cv.requestRenderAll();
    if (typeof PC.saveLive === 'function') PC.saveLive();
    updateStatusChip();
    pcToast(`Inserted ${headingTitle} (${lid}) onto Page ${(PC.cur || 0) + 1}!`);
  }

  function replaceSelectedTextOnCanvas(newText) {
    const PC = window.PC;
    const cv = PC && PC.canvas;
    if (!cv || typeof cv.getActiveObject !== 'function') return false;
    const act = cv.getActiveObject();
    if (!act) return false;
    if (typeof act.text === 'string') {
      if (act.isEditing && typeof act.selectionStart === 'number' && typeof act.selectionEnd === 'number' && act.selectionEnd > act.selectionStart) {
        const before = act.text.slice(0, act.selectionStart);
        const after = act.text.slice(act.selectionEnd);
        act.set('text', before + newText + after);
      } else {
        act.set('text', newText);
      }
      cv.requestRenderAll();
      if (typeof PC.saveLive === 'function') PC.saveLive();
      updateStatusChip();
      return true;
    }
    return false;
  }

  // ── Smart English Case & Tense/Plural Morphology Engine for Find & Replace ──
  const IRREG_VERBS = {
    be: { past: 'was', pp: 'been', ing: 'being', s: 'is' },
    begin: { past: 'began', pp: 'begun', ing: 'beginning', s: 'begins' },
    bring: { past: 'brought', pp: 'brought', ing: 'bringing', s: 'brings' },
    build: { past: 'built', pp: 'built', ing: 'building', s: 'builds' },
    buy: { past: 'bought', pp: 'bought', ing: 'buying', s: 'buys' },
    choose: { past: 'chose', pp: 'chosen', ing: 'choosing', s: 'chooses' },
    come: { past: 'came', pp: 'come', ing: 'coming', s: 'comes' },
    do: { past: 'did', pp: 'done', ing: 'doing', s: 'does' },
    draw: { past: 'drew', pp: 'drawn', ing: 'drawing', s: 'draws' },
    find: { past: 'found', pp: 'found', ing: 'finding', s: 'finds' },
    get: { past: 'got', pp: 'gotten', ing: 'getting', s: 'gets' },
    give: { past: 'gave', pp: 'given', ing: 'giving', s: 'gives' },
    go: { past: 'went', pp: 'gone', ing: 'going', s: 'goes' },
    grow: { past: 'grew', pp: 'grown', ing: 'growing', s: 'grows' },
    have: { past: 'had', pp: 'had', ing: 'having', s: 'has' },
    hold: { past: 'held', pp: 'held', ing: 'holding', s: 'holds' },
    keep: { past: 'kept', pp: 'kept', ing: 'keeping', s: 'keeps' },
    know: { past: 'knew', pp: 'known', ing: 'knowing', s: 'knows' },
    lead: { past: 'led', pp: 'led', ing: 'leading', s: 'leads' },
    leave: { past: 'left', pp: 'left', ing: 'leaving', s: 'leaves' },
    make: { past: 'made', pp: 'made', ing: 'making', s: 'makes' },
    meet: { past: 'met', pp: 'met', ing: 'meeting', s: 'meets' },
    pay: { past: 'paid', pp: 'paid', ing: 'paying', s: 'pays' },
    run: { past: 'ran', pp: 'run', ing: 'running', s: 'runs' },
    say: { past: 'said', pp: 'said', ing: 'saying', s: 'says' },
    see: { past: 'saw', pp: 'seen', ing: 'seeing', s: 'sees' },
    send: { past: 'sent', pp: 'sent', ing: 'sending', s: 'sends' },
    set: { past: 'set', pp: 'set', ing: 'setting', s: 'sets' },
    show: { past: 'showed', pp: 'shown', ing: 'showing', s: 'shows' },
    speak: { past: 'spoke', pp: 'spoken', ing: 'speaking', s: 'speaks' },
    stand: { past: 'stood', pp: 'stood', ing: 'standing', s: 'stands' },
    take: { past: 'took', pp: 'taken', ing: 'taking', s: 'takes' },
    tell: { past: 'told', pp: 'told', ing: 'telling', s: 'tells' },
    think: { past: 'thought', pp: 'thought', ing: 'thinking', s: 'thinks' },
    understand: { past: 'understood', pp: 'understood', ing: 'understanding', s: 'understands' },
    write: { past: 'wrote', pp: 'written', ing: 'writing', s: 'writes' },
  };

  function inflectWord(baseWord, form) {
    const w = String(baseWord || '').trim();
    if (!w || form === 'base') return w;
    const lw = w.toLowerCase();
    if (IRREG_VERBS[lw] && IRREG_VERBS[lw][form]) return IRREG_VERBS[lw][form];
    if (form === 's') {
      if (/(?:s|x|z|ch|sh|o)$/i.test(lw)) return lw + 'es';
      if (/[^aeiou]y$/i.test(lw)) return lw.slice(0, -1) + 'ies';
      return lw + 's';
    }
    if (form === 'past' || form === 'pp') {
      if (/e$/i.test(lw)) return lw + 'd';
      if (/[^aeiou]y$/i.test(lw)) return lw.slice(0, -1) + 'ied';
      if (/^[^aeiou]*[aeiou][^aeiouwxy]$/i.test(lw) && lw.length <= 5) return lw + lw.slice(-1) + 'ed';
      return lw + 'ed';
    }
    if (form === 'ing') {
      if (/ie$/i.test(lw)) return lw.slice(0, -2) + 'ying';
      if (/[^e]e$/i.test(lw)) return lw.slice(0, -1) + 'ing';
      if (/^[^aeiou]*[aeiou][^aeiouwxy]$/i.test(lw) && lw.length <= 5) return lw + lw.slice(-1) + 'ing';
      return lw + 'ing';
    }
    return w;
  }

  function buildInflectionMap(findBase) {
    const lw = String(findBase || '').trim().toLowerCase();
    if (!lw || /\s/.test(lw)) return [{ word: lw, form: 'base' }];
    const map = new Map();
    map.set(lw, 'base');
    ['s', 'past', 'pp', 'ing'].forEach((f) => {
      const inf = inflectWord(lw, f);
      if (inf && !map.has(inf)) map.set(inf, f);
    });
    return Array.from(map.entries()).map(([word, form]) => ({ word, form }));
  }

  function isSentenceStart(fullText, matchIndex) {
    const before = String(fullText || '').slice(0, matchIndex);
    if (!before.trim()) return true;
    return /(?:[.!?]\s+|\n\s*)$/.test(before);
  }

  function applyCaseRule(originalMatch, rawReplacement, caseMode, fullText, matchIndex) {
    const orig = String(originalMatch || '');
    const rep = String(rawReplacement || '');
    if (!rep) return rep;
    const sentStart = isSentenceStart(fullText, matchIndex);
    const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

    if (caseMode === 'exact') return rep;
    if (caseMode === 'lower-sent') {
      const lo = rep.toLowerCase();
      return sentStart ? capFirst(lo) : lo;
    }
    if (caseMode === 'upper-sent') {
      const up = rep.toUpperCase();
      return sentStart ? (up.charAt(0).toUpperCase() + up.slice(1).toLowerCase()) : up;
    }
    if (caseMode === 'lower-all') return rep.toLowerCase();
    if (caseMode === 'upper-all') return rep.toUpperCase();
    if (caseMode === 'lang-rule') {
      const lo = rep.toLowerCase();
      return sentStart ? capFirst(lo) : lo;
    }
    // Default 'match': Smart Match Original Case
    if (orig.length > 1 && orig === orig.toUpperCase() && /[A-Z]/.test(orig)) return rep.toUpperCase();
    if (/^[A-Z]/.test(orig)) return capFirst(rep.toLowerCase());
    if (orig === orig.toLowerCase()) return rep.toLowerCase();
    return rep;
  }

  function findReplaceMatches(findText, replaceText, opts) {
    const PC = window.PC;
    const o = opts || {};
    const q = String(findText || '').trim();
    if (!PC || !q) return [];
    const caseMode = o.caseMode || 'match';
    const matchTense = !!o.matchTense;
    const wholeWord = o.wholeWord !== false;

    let formLookup = {};
    let patternStr = '';
    if (matchTense && !/\s/.test(q)) {
      const forms = buildInflectionMap(q);
      forms.sort((a, b) => b.word.length - a.word.length);
      forms.forEach((f) => { formLookup[f.word.toLowerCase()] = f.form; });
      patternStr = forms.map((f) => f.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    } else {
      patternStr = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    const re = new RegExp(wholeWord ? `\\b(?:${patternStr})\\b` : `(?:${patternStr})`, 'gi');

    const matches = [];
    const scanText = (sourceLabel, getter, setter) => {
      const txt = getter();
      if (!txt) return;
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(txt)) !== null) {
        const matched = m[0];
        const idx = m.index;
        const form = matchTense ? (formLookup[matched.toLowerCase()] || 'base') : 'base';
        const inflectedRep = (matchTense && !/\s/.test(replaceText)) ? inflectWord(replaceText, form) : replaceText;
        const finalRep = applyCaseRule(matched, inflectedRep, caseMode, txt, idx);
        const snippetStart = Math.max(0, idx - 22);
        const snippetEnd = Math.min(txt.length, idx + matched.length + 26);
        matches.push({
          id: 'm_' + matches.length,
          source: sourceLabel,
          index: idx,
          length: matched.length,
          original: matched,
          replacement: finalRep,
          form,
          snippet: (snippetStart > 0 ? '…' : '') + txt.slice(snippetStart, snippetEnd).replace(/\n/g, ' ') + (snippetEnd < txt.length ? '…' : ''),
          getter,
          setter,
        });
      }
    };

    if (PC.canvas && typeof PC.canvas.getObjects === 'function') {
      const walk = (objs, pfx) => {
        if (!Array.isArray(objs)) return;
        objs.forEach((obj, i) => {
          if (!obj || obj.isPunchLegalGuide || obj.isLegalMarginObj || obj.isLegalLineNumObj || obj.kind === 'frame') return;
          if (typeof obj.text === 'string' && obj.text.trim()) {
            scanText(`${pfx}Box #${i + 1}`, () => obj.text, (v) => obj.set('text', v));
          }
          if (Array.isArray(obj._objects)) walk(obj._objects, `${pfx}Grp.`);
        });
      };
      walk(PC.canvas.getObjects(), `Pg ${(PC.cur || 0) + 1} · `);
    }
    if (PC.doc && PC.doc.stories) {
      Object.entries(PC.doc.stories).forEach(([sid, st]) => {
        if (st && typeof st.text === 'string' && st.text.trim()) {
          scanText(`Story (${sid})`, () => st.text, (v) => { st.text = v; });
        }
      });
    }
    return matches;
  }

  function executeSelectedReplacements(selectedMatches) {
    const PC = window.PC;
    if (!PC || !selectedMatches || !selectedMatches.length) return 0;
    // Group by setter and apply from highest index to lowest index so offsets never shift!
    const byTarget = new Map();
    selectedMatches.forEach((m) => {
      if (!byTarget.has(m.setter)) byTarget.set(m.setter, []);
      byTarget.get(m.setter).push(m);
    });
    let count = 0;
    byTarget.forEach((list, setter) => {
      list.sort((a, b) => b.index - a.index);
      let txt = list[0].getter();
      list.forEach((m) => {
        txt = txt.slice(0, m.index) + m.replacement + txt.slice(m.index + m.length);
        count++;
      });
      setter(txt);
    });
    if (PC.doc && PC.doc.stories && typeof PC.flow === 'function') PC.flow(PC.canvas, PC.cur || 0);
    if (PC.canvas) PC.canvas.requestRenderAll();
    if (typeof PC.saveLive === 'function') PC.saveLive();
    updateStatusChip();
    return count;
  }

  function replaceWordInDocument(oldWord, newWord, caseMode) {
    const hits = findReplaceMatches(oldWord, newWord, { caseMode: caseMode || 'match', matchTense: false, wholeWord: true });
    return executeSelectedReplacements(hits) > 0;
  }

  // ── Local AI Cascade: Browser Built-In AI -> Ollama (:11434) -> LM Studio (:1234) -> llama.cpp (:8080) -> Offline Style Coach ──
  const AI_PREF_KEY = 'pc-local-ai-pref-v1';
  function getAiPref() {
    try { return JSON.parse(localStorage.getItem(AI_PREF_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveAiPref(p) {
    try { localStorage.setItem(AI_PREF_KEY, JSON.stringify(p || {})); } catch (e) { /* ignore */ }
  }

  async function fetchTimeout(url, opts, ms) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms || 1800);
    try {
      const r = await fetch(url, Object.assign({}, opts || {}, { signal: ctrl.signal }));
      clearTimeout(t);
      return r;
    } catch (e) {
      clearTimeout(t);
      throw e;
    }
  }

  function sortModelsBySpeed(models) {
    const score = (name) => {
      const s = String(name || '').toLowerCase();
      if (/(?:^|[^0-9])(?:27b|32b|35b|64k|70b|72b|480b)\b/.test(s)) return 5;
      if (/(?:^|[^0-9])(?:1b|2b|3b|4b|e4b|mini|nano|tiny|small)\b/.test(s)) return 1;
      if (/(?:^|[^0-9])(?:7b|8b|9b|phi4|llama3\.2)\b/.test(s)) return 2;
      if (/(?:^|[^0-9])(?:12b|14b|16b)\b/.test(s)) return 3;
      return 4;
    };
    return (models || []).slice().sort((a, b) => score(a) - score(b) || String(a).localeCompare(String(b)));
  }

  async function probeLocalAiBackends(customUrl) {
    const found = [];
    // 1. Browser built-in Prompt API (Chrome / Edge LanguageModel or self.ai.languageModel)
    try {
      const lm = window.LanguageModel || (window.ai && window.ai.languageModel);
      if (lm && typeof lm.availability === 'function') {
        const av = await lm.availability();
        if (av && av !== 'no' && av !== 'unavailable') {
          found.push({ id: 'browser', tier: 'browser', label: 'Browser Built-In AI (On-Device)', endpoint: 'browser://prompt-api', model: 'built-in' });
        }
      } else if (lm && typeof lm.capabilities === 'function') {
        const cap = await lm.capabilities();
        if (cap && cap.available && cap.available !== 'no') {
          found.push({ id: 'browser', tier: 'browser', label: 'Browser Built-In AI (On-Device)', endpoint: 'browser://prompt-api', model: 'built-in' });
        }
      }
    } catch (e) { /* not available */ }

    // 2. Ollama (default 127.0.0.1:11434 or custom)
    const ollamaUrls = Array.from(new Set([customUrl && /11434/.test(customUrl) ? customUrl.replace(/\/+$/, '') : null, 'http://127.0.0.1:11434'].filter(Boolean)));
    for (const base of ollamaUrls) {
      try {
        const r = await fetchTimeout(base + '/api/tags', { method: 'GET' }, 1400);
        if (r.ok) {
          const j = await r.json();
          const models = sortModelsBySpeed((j.models || []).map((m) => m.name || m.model).filter(Boolean));
          found.push({ id: 'ollama', tier: 'local', label: `Ollama (${base.replace(/^https?:\/\//, '')})`, endpoint: base, model: models[0] || 'llama3.2', models });
          break;
        }
      } catch (e) { /* not running */ }
    }

    // 3. LM Studio (OpenAI-compatible :1234)
    try {
      const r = await fetchTimeout('http://127.0.0.1:1234/v1/models', { method: 'GET' }, 1200);
      if (r.ok) {
        const j = await r.json();
        const models = sortModelsBySpeed((j.data || []).map((m) => m.id).filter(Boolean));
        found.push({ id: 'lmstudio', tier: 'local', label: 'LM Studio (127.0.0.1:1234)', endpoint: 'http://127.0.0.1:1234', model: models[0] || 'local-model', models });
      }
    } catch (e) { /* not running */ }

    // 4. llama.cpp server (OpenAI-compatible :8080)
    try {
      const r = await fetchTimeout('http://127.0.0.1:8080/v1/models', { method: 'GET' }, 1200);
      if (r.ok) {
        const j = await r.json();
        const models = (j.data || []).map((m) => m.id).filter(Boolean);
        found.push({ id: 'llamacpp', tier: 'local', label: 'llama.cpp Server (127.0.0.1:8080)', endpoint: 'http://127.0.0.1:8080', model: models[0] || 'local-model', models });
      }
    } catch (e) { /* not running */ }

    // 5. Custom OpenAI-compatible URL if user specified one
    if (customUrl && !/11434|1234|8080/.test(customUrl)) {
      const base = customUrl.replace(/\/+$/, '');
      found.push({ id: 'custom', tier: 'local', label: `Custom Local Endpoint (${base})`, endpoint: base, model: 'default', models: [] });
    }

    // Always include built-in Offline Editorial Coach as zero-dependency fallback
    found.push({ id: 'offline', tier: 'browser', label: 'Built-In Offline Editorial Coach (Always Ready)', endpoint: 'offline://coach', model: 'rule-engine' });
    return found;
  }

  function analyzePageComposition() {
    const PC = window.PC;
    const cv = PC && PC.canvas;
    if (!cv || typeof cv.getObjects !== 'function') return { summary: 'No active page canvas detected.', tips: [] };
    const p = (PC.doc && PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };
    const cw = cv.getWidth() || 1, ch = cv.getHeight() || 1;
    const objs = cv.getObjects().filter((o) => o && !o.isPunchLegalGuide && !o.isLegalMarginObj && !o.isLegalLineNumObj);
    const texts = objs.filter((o) => typeof o.text === 'string' && o.text.trim());
    const images = objs.filter((o) => o.kind === 'image' || o.type === 'image');
    const fontSizes = texts.map((t) => Number(t.fontSize) || 0).filter(Boolean).sort((a, b) => b - a);
    const tips = [];

    // 1. Visual Hierarchy check
    if (fontSizes.length >= 2) {
      const ratio = fontSizes[0] / Math.max(1, fontSizes[fontSizes.length - 1]);
      if (ratio < 1.35) tips.push(`• Typography Hierarchy: Your largest and smallest text sizes are very close (${ratio.toFixed(2)}×). Increase your primary headline by ~40–60% to create an unmistakable focal point.`);
      else tips.push(`• Typography Hierarchy: Strong contrast (${ratio.toFixed(1)}× headline-to-body scale).`);
    }

    // 2. Visual balance & breathing room
    let coveredArea = 0, edgeCrowded = 0, punchRisk = 0;
    const safeEdge = Math.min(cw, ch) * 0.035;
    const punchZone = cw * 0.095; // ~0.80" on Letter
    objs.forEach((o) => {
      const b = o.getBoundingRect ? o.getBoundingRect(true, true) : null;
      if (!b) return;
      if (b.width < cw * 0.92 || b.height < ch * 0.92) coveredArea += b.width * b.height;
      if (typeof o.text === 'string' && o.text.trim()) {
        if (b.left < safeEdge || b.top < safeEdge || (b.left + b.width) > (cw - safeEdge)) edgeCrowded++;
        if (b.left < punchZone) punchRisk++;
      }
    });
    const density = Math.min(100, Math.round((coveredArea / (cw * ch)) * 100));
    if (density > 78) tips.push(`• Page Density (~${density}%): The page is fairly packed. Add breathing room (whitespace), split long copy into 2 columns, or pull a key sentence into a shaded callout box.`);
    else if (density < 18 && objs.length > 0) tips.push(`• Page Density (~${density}%): Lots of open space — consider adding a focal illustration, divider swash, or structured summary table.`);
    else tips.push(`• Whitespace Balance (~${density}% coverage across ${objs.length} layers, ${texts.length} text blocks, ${images.length} graphics).`);

    if (edgeCrowded > 0) tips.push(`• Margin Safety: ${edgeCrowded} text block${edgeCrowded === 1 ? '' : 's'} sit very close to the trim edge — pull inward by at least 0.4" (10mm) for clean printing.`);
    if (punchRisk > 0) tips.push(`• Binder / Hole-Punch Check: ${punchRisk} text block${punchRisk === 1 ? '' : 's'} enter the left 0.85" 3-hole punch zone. Toggle ⚖️ Punch & Legal to verify clearance if binding.`);
    if (texts.length >= 4 && images.length === 0) tips.push(`• Visual Anchor: This page is all text (${texts.length} blocks). Try dropping a crest, divider, or wrapped graphic from 🎨 Design Kit to guide the reader's eye.`);

    return {
      summary: `Page ${(PC.cur || 0) + 1} (${p.w.toFixed(0)}×${p.h.toFixed(0)}mm): ${objs.length} objects · ${texts.length} text blocks · ${images.length} graphics · ~${density}% density`,
      tips,
    };
  }

  function runOfflineWritingCoach(text, action, customPrompt) {
    const clean = String(text || '').trim();
    if (action === 'brainstorm') {
      const topic = clean.slice(0, 72) || 'this section';
      return {
        engine: 'Offline Thought Partner',
        feedback: `3 Distinct Angles to Unblock "${topic}":\n\n1. Outcome-First Angle: Open with the concrete result or stakes in sentence 1, then explain the method.\n2. Reader-Question Angle: Frame the section around the #1 question a reader or client asks here, then answer it directly.\n3. Structured 3-Part Proof: Break the idea into (a) Context, (b) Evidence/Example, and (c) Clear Takeaway.`,
        rewrite: `Key Takeaway: ${clean}\n\nWhy It Matters: [State the direct impact on the reader or project in 1 crisp sentence.]\n\nSupporting Detail: [Add one concrete number, example, or citation to anchor the claim.]`,
      };
    }
    if (action === 'outline') {
      return {
        engine: 'Offline Thought Partner',
        feedback: `Structured Section Outline:\n• Beat 1 — Hook / Core Claim (1 sentence stating the point)\n• Beat 2 — Context & Scope (why this matters right now)\n• Beat 3 — Concrete Proof (data point, clause, or example)\n• Beat 4 — Bridge / Next Step (hand-off to the next section)`,
        rewrite: `1. Core Point: ${clean}\n2. Supporting Evidence: [Insert key fact, clause, or example]\n3. Practical Implication: [Explain what the reader should do or notice next]\n4. Transition: [Connect cleanly into the following section]`,
      };
    }
    if (action === 'bridge') {
      return {
        engine: 'Offline Thought Partner',
        feedback: `Transition & Flow Options:\n• Building forward: "Building on this foundation, the next section examines…"\n• Contrasting: "While these principles establish the baseline, practical execution requires…"\n• Summarizing into action: "Taken together, these findings point directly to…"`,
        rewrite: `${clean} Building directly on this point, the next section outlines the concrete details and supporting evidence.`,
      };
    }
    if (action === 'questions') {
      return {
        engine: 'Offline Thought Partner',
        feedback: `3 Thought-Partner Questions to Clarify Your Section:\n1. If the reader remembers only ONE sentence from this section, which sentence is it?\n2. What is the strongest objection or question a skeptical reader would raise here?\n3. Can any abstract phrase be replaced with a specific number, date, or real example?`,
        rewrite: clean,
      };
    }
    if (action === 'layout') {
      const comp = analyzePageComposition();
      return {
        engine: 'Live Page Composition Analyzer',
        feedback: `${comp.summary}\n\n${comp.tips.join('\n')}`,
        rewrite: clean,
      };
    }
    const sents = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
    const words = clean.split(/\s+/).filter(Boolean);
    const avgLen = sents.length ? (words.length / sents.length) : words.length;
    const notes = [];

    if (avgLen > 24) notes.push(`• Long sentences (avg ${avgLen.toFixed(1)} words/sentence): split 1–2 compound sentences for sharper rhythm.`);
    else if (words.length > 0) notes.push(`• Sentence pacing looks balanced (avg ${avgLen.toFixed(1)} words/sentence across ${sents.length} sentence${sents.length === 1 ? '' : 's'}).`);

    const passiveMatches = clean.match(/\b(is|are|was|were|be|been|being)\s+\w+ed\b/gi) || [];
    if (passiveMatches.length) notes.push(`• Passive voice detected (${passiveMatches.slice(0, 3).join(', ')}): convert to active verbs for stronger authority.`);

    const wordyMap = [
      [/\bin order to\b/gi, 'to'],
      [/\bdue to the fact that\b/gi, 'because'],
      [/\bat this point in time\b/gi, 'now'],
      [/\bmake use of\b/gi, 'use'],
      [/\bin the event that\b/gi, 'if'],
      [/\bvery unique\b/gi, 'unique'],
      [/\bprior to\b/gi, 'before'],
      [/\bsubsequent to\b/gi, 'after'],
    ];
    let tightened = clean;
    const trimmedHits = [];
    wordyMap.forEach(([re, rep]) => {
      if (re.test(tightened)) {
        trimmedHits.push(`"${tightened.match(re)[0]}" → "${rep}"`);
        tightened = tightened.replace(re, rep);
      }
    });
    if (trimmedHits.length) notes.push(`• Wordy phrases tightened: ${trimmedHits.join(', ')}.`);

    // Repeated non-stopword check
    const stop = new Set(['the', 'and', 'for', 'that', 'with', 'this', 'from', 'have', 'your', 'will', 'into', 'are', 'was', 'were', 'not', 'but', 'all', 'can', 'has', 'our', 'their', 'about']);
    const freq = {};
    words.forEach((w) => { const lw = w.toLowerCase().replace(/[^a-z]/g, ''); if (lw.length >= 4 && !stop.has(lw)) freq[lw] = (freq[lw] || 0) + 1; });
    const reps = Object.entries(freq).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 4);
    if (reps.length) notes.push(`• Repeated words: ${reps.map(([w, n]) => `"${w}" (${n}×)`).join(', ')} — try the LibraryCraft Thesaurus tab for fresh synonyms.`);

    let suggestion = tightened.replace(/\s{2,}/g, ' ').trim();
    if (suggestion && /^[a-z]/.test(suggestion) && /^[A-Z]/.test(clean)) {
      suggestion = suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
    }
    if (action === 'legal') {
      suggestion = `Pursuant to the terms set forth herein, ${suggestion.charAt(0).toLowerCase() + suggestion.slice(1)}`;
    } else if (action === 'shorten' && sents.length > 2) {
      suggestion = sents.slice(0, Math.ceil(sents.length * 0.7)).join(' ');
    }
    return {
      engine: 'Offline Editorial Coach',
      feedback: notes.join('\n') || '• Clear, concise paragraph structure. Connect Ollama, LM Studio, llama.cpp, or Chrome Built-in AI for generative rewrites.',
      rewrite: suggestion,
    };
  }

  async function runLocalAiAssist(backend, text, action, customPrompt) {
    const actionPrompts = {
      polish: 'Rewrite the following paragraph for maximum clarity, flow, and polished editorial quality. Preserve meaning. Return ONLY the improved paragraph.',
      shorten: 'Tighten and shorten the following paragraph by ~30% while keeping all key facts. Return ONLY the tightened paragraph.',
      legal: 'Rewrite the following paragraph in crisp, formal legal / court-filing prose. Return ONLY the revised paragraph.',
      editorial: 'Rewrite the following paragraph in crisp, engaging newspaper / magazine editorial style. Return ONLY the revised paragraph.',
      academic: 'Rewrite the following paragraph in clear, formal academic / research paper prose. Return ONLY the revised paragraph.',
      expand: 'Expand and enrich the following paragraph with concrete detail and stronger transitions. Return ONLY the expanded paragraph.',
      critique: 'Provide 3–4 concise, actionable editorial feedback bullets on clarity, tone, grammar, and structure for the following paragraph.',
      brainstorm: 'I am having a composition / writing block on this section. Give me 3 distinct creative angles or opening hooks I could use, plus a brief draft of the strongest angle.',
      outline: 'Turn this rough section idea into a clear 4-bullet logical outline (Hook, Context, Evidence/Detail, Transition) so I can compose it smoothly.',
      bridge: 'Write 2–3 smooth transitional bridge sentences that connect this section naturally into the next part of the document.',
      questions: 'Act as a sharp editorial thought partner: ask me 3 probing questions about this section to help me clarify my thinking and composition.',
      layout: `Analyze both the writing structure of this section AND the current page layout metrics (${analyzePageComposition().summary}) and give 3–4 concrete composition & visual hierarchy suggestions.`,
    };
    const instr = customPrompt ? customPrompt : (actionPrompts[action] || actionPrompts.polish);
    const fullPrompt = `${instr}\n\nParagraph:\n"""\n${text}\n"""`;
    const isFeedbackOnly = action === 'critique' || action === 'brainstorm' || action === 'questions' || action === 'layout';
    const t0 = performance.now();

    const exec = async () => {
      if (!backend || backend.id === 'offline') {
        return runOfflineWritingCoach(text, action, customPrompt);
      }
      if (backend.id === 'browser') {
        const lm = window.LanguageModel || (window.ai && window.ai.languageModel);
        const sess = await lm.create({ systemPrompt: 'You are a concise, expert editorial writing and page composition coach.' });
        const out = await sess.prompt(fullPrompt);
        if (typeof sess.destroy === 'function') sess.destroy();
        return { engine: 'Browser Built-In AI', feedback: isFeedbackOnly ? out : 'Generated on-device with Browser Built-In AI.', rewrite: isFeedbackOnly ? text : out.trim() };
      }
      if (backend.id === 'ollama') {
        const r = await fetchTimeout(backend.endpoint + '/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: backend.model || 'llama3.2', prompt: fullPrompt, stream: false }),
        }, 45000);
        if (!r.ok) throw new Error('Ollama HTTP ' + r.status);
        const j = await r.json();
        const out = (j.response || '').trim();
        return { engine: `Ollama (${backend.model})`, feedback: isFeedbackOnly ? out : `Generated locally via Ollama (${backend.model}).`, rewrite: isFeedbackOnly ? text : out };
      }
      // OpenAI-compatible: LM Studio (:1234), llama.cpp (:8080), or custom local endpoint
      const r = await fetchTimeout(backend.endpoint + '/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: backend.model || 'local-model',
          messages: [
            { role: 'system', content: 'You are a concise, expert editorial writing and page composition coach.' },
            { role: 'user', content: fullPrompt },
          ],
          temperature: 0.5,
        }),
      }, 45000);
      if (!r.ok) throw new Error(`${backend.label} HTTP ${r.status}`);
      const j = await r.json();
      const out = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content || '').trim();
      return { engine: backend.label, feedback: isFeedbackOnly ? out : `Generated locally via ${backend.label}.`, rewrite: isFeedbackOnly ? text : out };
    };

    try {
      const res = (window.CraftKeys && typeof window.CraftKeys.track === 'function')
        ? await window.CraftKeys.track(backend.tier || 'local', exec, { engine: backend.label })
        : await exec();
      if (window.CraftKeys && typeof window.CraftKeys.activity === 'function') {
        window.CraftKeys.activity({ where: backend.tier || 'local', engine: res.engine, model: backend.model || '', ms: Math.round(performance.now() - t0), ok: true, sent: text.slice(0, 120), came: (res.rewrite || res.feedback || '').slice(0, 120) });
      }
      return res;
    } catch (err) {
      const fb = runOfflineWritingCoach(text, action, customPrompt);
      fb.feedback = `(${backend.label} unavailable: ${err.message} — fell back to Offline Coach)\n` + fb.feedback;
      return fb;
    }
  }

  // ── Live Auto-Updating Document Field Stamps (Header / Footer / Body) ──
  function toRomanNum(num) {
    let n = Math.max(1, Math.min(3999, Math.floor(Number(num) || 1)));
    const pairs = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
    let out = '';
    for (const [v, s] of pairs) { while (n >= v) { out += s; n -= v; } }
    return out;
  }
  function toAlphaNum(num) {
    let n = Math.max(1, Math.floor(Number(num) || 1));
    let out = '';
    while (n > 0) { n--; out = String.fromCharCode(65 + (n % 26)) + out; n = Math.floor(n / 26); }
    return out;
  }

  function resolveLiveFieldTemplate(tplStr, pageIdxOverride) {
    const PC = window.PC;
    const m = computeDocumentMetrics();
    const curDpi = (PC && typeof PC.getDocDpi === 'function' ? PC.getDocDpi() : 300) || 300;
    const pgIdx = pageIdxOverride != null ? pageIdxOverride : (PC && PC.cur != null ? PC.cur : 0);
    const startNum = Math.max(1, Number(PC && PC.doc && PC.doc.pageNumStart) || 1);
    const dispPg = pgIdx + startNum;
    const totalPgs = Math.max(1, m.pages || 1);
    const dispTotal = totalPgs + startNum - 1;
    const p = (PC && PC.doc && PC.doc.panels && PC.doc.panels[pgIdx]) || { w: 215.9, h: 279.4 };
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const isoDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const docName = (PC && PC.doc && PC.doc.name) || 'Document';
    const biz = (window.PressCraftPublisher && window.PressCraftPublisher.getProfile) ? window.PressCraftPublisher.getProfile() : {};
    const author = biz.org || 'Studio Author';
    const sizeStr = `${fmtSizeInUnit(p.w, p.h, activeUnit, curDpi)} ${activeUnit}`;
    const rom = toRomanNum(dispPg);
    const map = {
      date: dateStr,
      date_iso: isoDate,
      time: timeStr,
      datetime: `${dateStr} · ${timeStr}`,
      doc_name: docName,
      author,
      page: String(dispPg),
      page_roman: rom.toLowerCase(),
      page_upper_roman: rom,
      page_alpha: toAlphaNum(dispPg),
      pages: String(dispTotal),
      page_of: `Page ${dispPg} of ${dispTotal}`,
      words: m.words.toLocaleString(),
      syllables: m.syllables.toLocaleString(),
      lines: m.lines.toLocaleString(),
      paras: m.paras.toLocaleString(),
      gloss_count: String(m.glossCount),
      bib_count: String(m.bibCount),
      ref_count: String(m.refCount),
      size: sizeStr,
      dpi: `${curDpi} DPI`,
    };
    return String(tplStr || '').replace(/\{\{\s*([a-zA-Z_]+)\s*\}\}/g, (_, key) => {
      if (key === 'page_ROMAN') return rom;
      const k = key.toLowerCase();
      return Object.prototype.hasOwnProperty.call(map, k) ? map[k] : `{{${key}}}`;
    });
  }

  function refreshLiveStampsOnCanvas() {
    const PC = window.PC;
    const cv = PC && PC.canvas;
    if (!cv || typeof cv.getObjects !== 'function') return 0;
    let updated = 0;
    const curIdx = PC.cur || 0;
    const walk = (objs) => {
      if (!Array.isArray(objs)) return;
      for (const o of objs) {
        if (!o) continue;
        if (o.liveFieldTemplate && typeof o.set === 'function') {
          const nextTxt = resolveLiveFieldTemplate(o.liveFieldTemplate, curIdx);
          if (o.text !== nextTxt) {
            o.set('text', nextTxt);
            updated++;
          }
        }
        if (Array.isArray(o._objects)) walk(o._objects);
      }
    };
    walk(cv.getObjects());
    if (updated) cv.requestRenderAll();
    return updated;
  }

  async function clearRunningStamps(placement) {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas) return 0;
    const curIdx = PC.cur || 0;
    const targets = Array.isArray(PC.doc.panels) ? PC.doc.panels.map((_, i) => i) : [curIdx];
    const matchName = placement ? `Live Stamp (${placement})` : 'Live Stamp (';
    const ruleName = placement ? `Live Stamp Rule (${placement})` : 'Live Stamp Rule (';
    let removed = 0;
    for (const pgIdx of targets) {
      if (targets.length > 1 && typeof PC.loadPanel === 'function') await PC.loadPanel(pgIdx);
      const list = PC.canvas.getObjects().slice();
      let dirty = false;
      for (const o of list) {
        if (!o) continue;
        const nm = String(o.name || '');
        if (o.liveFieldTemplate || o.isLiveStampRule || nm.startsWith(matchName) || nm.startsWith(ruleName)) {
          if (placement && !nm.startsWith(matchName) && !nm.startsWith(ruleName) && o.isLiveStampRule !== placement) continue;
          PC.canvas.remove(o);
          removed++;
          dirty = true;
        }
      }
      if (dirty) { PC.canvas.requestRenderAll(); if (typeof PC.saveLive === 'function') PC.saveLive(); }
    }
    if (targets.length > 1 && typeof PC.loadPanel === 'function') await PC.loadPanel(curIdx);
    updateStatusChip();
    return removed;
  }

  async function insertLiveStamp(templateStr, opts) {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas || !window.fabric) {
      pcToast('Open a PressCraft document first to insert a Live Stamp.');
      return false;
    }
    const o = opts || {};
    const placement = o.placement || 'footer'; // 'header' | 'footer' | 'body'
    const align = o.align || 'center';
    const allPages = !!o.allPages;
    const skipFirst = !!o.skipFirst;
    const mirrorFacing = !!o.mirrorFacing;
    const ruleLine = !!o.ruleLine;
    const replaceExisting = o.replaceExisting !== false && placement !== 'body';
    if (o.startPage != null) PC.doc.pageNumStart = Math.max(1, Number(o.startPage) || 1);
    const px = PC.px || ((mm) => mm * (300 / 25.4));
    const ptPx = PC.ptPx || ((pt) => pt * (300 / 72));
    const fam = PC.fam || ((f) => f);
    const { c, fBody } = getActivePaletteColors();
    const curIdx = PC.cur || 0;
    const allTargets = (allPages && Array.isArray(PC.doc.panels)) ? PC.doc.panels.map((_, i) => i) : [curIdx];
    const targets = skipFirst ? allTargets.filter((idx) => idx > 0) : allTargets;

    for (const pgIdx of targets) {
      if (allTargets.length > 1 && typeof PC.loadPanel === 'function') {
        await PC.loadPanel(pgIdx);
      }
      if (replaceExisting) {
        const matchName = `Live Stamp (${placement})`;
        const ruleName = `Live Stamp Rule (${placement})`;
        PC.canvas.getObjects().slice().forEach((ex) => {
          if (ex && (ex.name === matchName || ex.name === ruleName)) PC.canvas.remove(ex);
        });
      }
      const p = (PC.doc.panels && PC.doc.panels[pgIdx]) || { w: 215.9, h: 279.4 };
      const m = 14, W = p.w - 2 * m;
      const topMm = placement === 'header' ? 6.5 : placement === 'footer' ? (p.h - 11.5) : (p.h * 0.46);
      const effAlign = mirrorFacing ? ((pgIdx % 2 === 0) ? 'right' : 'left') : align;
      const resolved = resolveLiveFieldTemplate(templateStr, pgIdx);
      if (ruleLine && (placement === 'header' || placement === 'footer')) {
        const ruleY = placement === 'header' ? (topMm + 4.8) : (topMm - 1.8);
        const ln = new fabric.Line([px(m), px(ruleY), px(p.w - m), px(ruleY)], {
          stroke: c.border || '#cbd5e1',
          strokeWidth: Math.max(1, px(0.25)),
          selectable: false,
          evented: false,
          isLiveStampRule: placement,
          name: `Live Stamp Rule (${placement})`,
        });
        PC.canvas.add(ln);
      }
      const tb = new fabric.Textbox(resolved, {
        left: px(m),
        top: px(topMm),
        width: px(W),
        fontFamily: fam(fBody),
        fontSize: ptPx(placement === 'body' ? 10 : 8.2),
        fill: placement === 'body' ? c.heading : c.muted,
        textAlign: effAlign,
        kind: 'text',
        wrap: false,
        name: `Live Stamp (${placement})`,
        liveFieldTemplate: templateStr,
      });
      PC.canvas.add(tb);
      if (targets.length === 1) PC.canvas.setActiveObject(tb);
      PC.canvas.requestRenderAll();
      if (typeof PC.saveLive === 'function') PC.saveLive();
    }
    if (allTargets.length > 1 && typeof PC.loadPanel === 'function') await PC.loadPanel(curIdx);
    updateStatusChip();
    pcToast(`Applied Live Running ${placement}${mirrorFacing ? ' (Mirrored Facing Pages)' : ''}${skipFirst ? ' (Skipped Cover)' : ''} across ${targets.length} page(s)!`);
    return true;
  }

  // ── Auto Table of Contents (TOC) Scanner across All Document Pages ──
  function scanDocumentHeadings() {
    const PC = window.PC;
    if (!PC || !PC.doc || !Array.isArray(PC.doc.panels)) return [];
    const curIdx = PC.cur || 0;
    const entries = [];
    PC.doc.panels.forEach((pn, idx) => {
      const pgNum = idx + 1;
      const pgName = (pn && pn.name) ? String(pn.name).trim() : `Page ${pgNum}`;
      const objs = (idx === curIdx && PC.canvas && typeof PC.canvas.getObjects === 'function')
        ? PC.canvas.getObjects()
        : (pn && pn.json && Array.isArray(pn.json.objects) ? pn.json.objects : []);
      const candidates = [];
      const walk = (list) => {
        if (!Array.isArray(list)) return;
        for (const o of list) {
          if (!o || o.isPunchLegalGuide || o.isLegalMarginObj || o.isLegalLineNumObj || o.liveFieldTemplate) continue;
          if (typeof o.text === 'string' && o.text.trim()) {
            const firstLine = o.text.trim().split('\n')[0].trim();
            const fsz = Number(o.fontSize) || 0;
            const isBold = o.fontWeight === 'bold' || Number(o.fontWeight) >= 600;
            if (firstLine.length >= 3 && firstLine.length <= 85 && (isBold || fsz >= 42)) {
              candidates.push({ text: firstLine, size: fsz, top: Number(o.top) || 0 });
            }
          }
          if (Array.isArray(o._objects)) walk(o._objects);
          else if (Array.isArray(o.objects)) walk(o.objects);
        }
      };
      walk(objs);
      candidates.sort((a, b) => a.top - b.top);
      const seen = new Set();
      // Always include page section name if distinct, plus top 2 headings per page
      const picked = candidates.filter((c) => {
        const k = c.text.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }).slice(0, 3);
      if (picked.length) {
        picked.forEach((h, hIdx) => {
          entries.push({ id: `toc_${idx}_${hIdx}`, title: h.text, page: pgNum, level: hIdx === 0 ? 1 : 2, sectionHint: h.text });
        });
      } else {
        entries.push({ id: `toc_${idx}_pg`, title: pgName, page: pgNum, level: 1, sectionHint: '' });
      }
    });
    return entries;
  }

  async function insertTocOntoPressCraft(tocEntries, leaderStyle, asNewPage, layoutId) {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas || !window.fabric || !tocEntries.length) return;
    if (asNewPage && Array.isArray(PC.doc.panels) && typeof PC.loadPanel === 'function') {
      const refP = PC.doc.panels[PC.cur || 0] || { w: 215.9, h: 279.4 };
      PC.doc.panels.push({ name: 'Table of Contents', w: refP.w, h: refP.h, json: null });
      await PC.loadPanel(PC.doc.panels.length - 1);
      if (typeof PC.renderPages === 'function') PC.renderPages();
    }
    const cv = PC.canvas;
    const p = (PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };
    const leaderChar = leaderStyle === 'dash' ? ' - ' : leaderStyle === 'space' ? '   ' : '.';
    const lid = layoutId || _autoLayoutPref || 'classic';
    const maxChars = lid === 'swiss2' ? 34 : 64;
    const lines = tocEntries.map((e) => {
      const indent = e.level > 1 ? '   ' : '';
      const cleanTitle = (e.title || '').slice(0, maxChars - 8);
      const pgStr = String(e.page);
      const padLen = Math.max(3, maxChars - indent.length - cleanTitle.length - pgStr.length);
      const leader = leaderChar === '.' ? ' ' + '.'.repeat(padLen) + ' ' : leaderChar.repeat(Math.max(2, Math.floor(padLen / 3)));
      return `${indent}${cleanTitle}${leader}${pgStr}`;
    });
    renderAutoSheetLayout(cv, p, 'TABLE OF CONTENTS', `${(PC.doc && PC.doc.name) || 'Document'} · ${tocEntries.length} Sections`, lines, lid);
    cv.requestRenderAll();
    if (typeof PC.saveLive === 'function') PC.saveLive();
    updateStatusChip();
    pcToast(`Inserted Table of Contents (${lid} · ${tocEntries.length} entries) onto Page ${(PC.cur || 0) + 1}!`);
  }

  // ── CSV / Variable Data Mail Merge Batch Page Generator ──
  function parseCsvData(rawText) {
    const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return { headers: [], rows: [] };
    const delim = lines[0].includes('\t') ? '\t' : ',';
    const splitRow = (line) => {
      const cells = [];
      let cur = '', inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
          else inQ = !inQ;
        } else if (ch === delim && !inQ) {
          cells.push(cur.trim()); cur = '';
        } else {
          cur += ch;
        }
      }
      cells.push(cur.trim());
      return cells;
    };
    const headers = splitRow(lines[0]).map((h) => h.replace(/[^a-zA-Z0-9_ -]/g, '').trim()).filter(Boolean);
    const rows = lines.slice(1).map((ln) => {
      const vals = splitRow(ln);
      const obj = {};
      headers.forEach((h, idx) => { obj[h.toLowerCase()] = vals[idx] != null ? vals[idx] : ''; });
      return obj;
    });
    return { headers, rows };
  }

  function applyRowToPanelJson(jsonObj, rowObj) {
    const clone = JSON.parse(JSON.stringify(jsonObj));
    const sub = (str) => String(str || '').replace(/\{\{\s*([a-zA-Z0-9_ -]+)\s*\}\}/g, (full, k) => {
      const lk = k.trim().toLowerCase();
      return Object.prototype.hasOwnProperty.call(rowObj, lk) ? rowObj[lk] : full;
    });
    const walk = (objs) => {
      if (!Array.isArray(objs)) return;
      for (const o of objs) {
        if (!o) continue;
        if (typeof o.text === 'string') o.text = sub(o.text);
        if (Array.isArray(o.objects)) walk(o.objects);
      }
    };
    if (clone && Array.isArray(clone.objects)) walk(clone.objects);
    return clone;
  }

  async function runDataMergeBatch(csvText) {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas) {
      pcToast('Open a PressCraft template page first to run Data Merge.');
      return 0;
    }
    const { headers, rows } = parseCsvData(csvText);
    if (!headers.length || !rows.length) {
      pcToast('Paste CSV with a header row and at least 1 data row.');
      return 0;
    }
    if (typeof PC.saveLive === 'function') PC.saveLive();
    const curIdx = PC.cur || 0;
    const basePanel = PC.doc.panels[curIdx];
    if (!basePanel || !basePanel.json) {
      pcToast('Current page has no saved content to merge.');
      return 0;
    }
    const firstKey = headers[0].toLowerCase();
    const newPanels = rows.map((row, idx) => ({
      name: `Merge ${idx + 1} · ${(row[firstKey] || 'Record').slice(0, 22)}`,
      w: basePanel.w,
      h: basePanel.h,
      bg: basePanel.bg || '#ffffff',
      json: applyRowToPanelJson(basePanel.json, row),
    }));
    // Append merged pages after the template page (or replace if single blank)
    PC.doc.panels.push(...newPanels);
    const firstNewIdx = PC.doc.panels.length - newPanels.length;
    if (typeof PC.loadPanel === 'function') await PC.loadPanel(firstNewIdx);
    if (typeof PC.renderPages === 'function') PC.renderPages();
    if (typeof PC.changed === 'function') PC.changed();
    updateStatusChip();
    pcToast(`Data Merge complete: generated ${newPanels.length} personalized pages (${PC.doc.panels.length} total)!`);
    return newPanels.length;
  }

  // ── Back-of-Book Alphabetical Keyword Index Scanner across All Pages ──
  function getPageTextMap() {
    const PC = window.PC;
    if (!PC || !PC.doc || !Array.isArray(PC.doc.panels)) return [];
    const curIdx = PC.cur || 0;
    return PC.doc.panels.map((pn, idx) => {
      const chunks = [];
      const objs = (idx === curIdx && PC.canvas && typeof PC.canvas.getObjects === 'function')
        ? PC.canvas.getObjects()
        : (pn && pn.json && Array.isArray(pn.json.objects) ? pn.json.objects : []);
      const walk = (list) => {
        if (!Array.isArray(list)) return;
        for (const o of list) {
          if (!o || o.isPunchLegalGuide || o.isLegalMarginObj || o.isLegalLineNumObj || o.liveFieldTemplate) continue;
          if (typeof o.text === 'string' && o.text.trim()) chunks.push(o.text);
          if (Array.isArray(o._objects)) walk(o._objects);
          else if (Array.isArray(o.objects)) walk(o.objects);
        }
      };
      walk(objs);
      return { page: idx + 1, name: (pn && pn.name) || `Page ${idx + 1}`, text: chunks.join('\n') };
    });
  }

  function scanIndexTerms(terms) {
    const pageMap = getPageTextMap();
    const list = (terms || []).slice().sort((a, b) => a.localeCompare(b));
    return list.map((term) => {
      const re = new RegExp('\\b' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
      const pages = pageMap.filter((pm) => re.test(pm.text)).map((pm) => pm.page);
      return { term, pages };
    });
  }

  function autoExtractIndexKeywords(maxTerms) {
    const pageMap = getPageTextMap();
    const stop = new Set(['about', 'above', 'after', 'again', 'against', 'between', 'could', 'every', 'first', 'found', 'great', 'house', 'large', 'never', 'other', 'place', 'point', 'right', 'shall', 'should', 'small', 'sound', 'still', 'study', 'their', 'there', 'these', 'thing', 'think', 'those', 'three', 'through', 'under', 'water', 'where', 'which', 'while', 'world', 'would', 'write', 'years', 'please', 'notice', 'studio', 'presscraft', 'letter', 'document', 'pages', 'total']);
    const freq = {};
    pageMap.forEach((pm) => {
      const words = pm.text.match(/\b[A-Za-z][A-Za-z'-]{4,}\b/g) || [];
      const seenOnPg = new Set();
      words.forEach((raw) => {
        const lw = raw.toLowerCase();
        if (stop.has(lw) || seenOnPg.has(lw)) return;
        seenOnPg.add(lw);
        if (!freq[lw]) freq[lw] = { label: raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase(), pages: 0 };
        freq[lw].pages++;
      });
    });
    return Object.values(freq)
      .sort((a, b) => (b.pages - a.pages) || a.label.localeCompare(b.label))
      .slice(0, maxTerms || 12)
      .map((x) => x.label);
  }

  async function insertIndexOntoPressCraft(entries, asNewPage, layoutId) {
    const PC = window.PC;
    if (!PC || !PC.doc || !PC.canvas || !window.fabric || !entries.length) return;
    if (asNewPage && Array.isArray(PC.doc.panels) && typeof PC.loadPanel === 'function') {
      const refP = PC.doc.panels[PC.cur || 0] || { w: 215.9, h: 279.4 };
      PC.doc.panels.push({ name: 'Index', w: refP.w, h: refP.h, json: null });
      await PC.loadPanel(PC.doc.panels.length - 1);
      if (typeof PC.renderPages === 'function') PC.renderPages();
    }
    const cv = PC.canvas;
    const p = (PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };
    const lid = layoutId || _autoLayoutPref || 'swiss2';
    const lineItems = entries.map((e) => `${e.term} — ${e.pages.length ? 'p. ' + e.pages.join(', ') : '(not found)'}`);
    renderAutoSheetLayout(cv, p, `INDEX (${entries.length} TERMS)`, `${(PC.doc && PC.doc.name) || 'Document'} · Alphabetical Keyword Index`, lineItems, lid);
    cv.requestRenderAll();
    if (typeof PC.saveLive === 'function') PC.saveLive();
    updateStatusChip();
    pcToast(`Inserted Alphabetical Index (${entries.length} terms · ${lid}) onto Page ${(PC.cur || 0) + 1}!`);
  }

  function openGlossaryBibStudio(initialTab) {
    const old = document.getElementById('pc-ed-studio-ov');
    if (old) old.remove();
    const stores = ensureDocStores();
    const selText = getSelectedText();
    let tab = initialTab || 'glossary';
    let bibStyle = 'MLA';
    let aiBackends = null;
    let selectedBackendId = getAiPref().backendId || '';

    const ov = document.createElement('div');
    ov.id = 'pc-ed-studio-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99994;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;font:12.5px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a';
    if (!document.getElementById('pc-ed-studio-css')) {
      const st = document.createElement('style');
      st.id = 'pc-ed-studio-css';
      st.textContent = `
        #pc-ed-studio-ov .ed-tabbar{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:2px;padding:0 14px;background:#f8fafc;border-bottom:1px solid #cbd5e1;scrollbar-width:thin}
        #pc-ed-studio-ov .ed-tabbar button{flex:none;display:inline-flex;align-items:center;gap:5px;padding:8px 10px;border:0;border-bottom:2.5px solid transparent;background:transparent;color:#475569;font:600 11.5px/1 system-ui,-apple-system,Segoe UI,sans-serif;cursor:pointer;white-space:nowrap;transition:color .12s,border-color .12s,background .12s}
        #pc-ed-studio-ov .ed-tabbar button:hover{color:#077568;background:rgba(7,117,104,.06)}
        #pc-ed-studio-ov .ed-tabbar button.on{color:#077568;border-bottom-color:#077568;background:#ffffff}
        #pc-ed-studio-ov .ed-tabbar button svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
        #pc-ed-studio-ov .ed-h-ico svg{width:13px;height:13px;stroke:#ffffff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      `;
      document.head.appendChild(st);
    }
    const tIco = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const TI = {
      refs:   tIco('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
      toc:    tIco('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'),
      index:  tIco('<path d="M4 6h16M4 12h10M4 18h14"/><path d="M18 11l3 3-3 3"/>'),
      gloss:  tIco('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
      bib:    tIco('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
      styles: tIco('<path d="M4 7V4h16v3M9 20h6M12 4v16"/>'),
      proof:  tIco('<polyline points="20 6 9 17 4 12"/>'),
      find:   tIco('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'),
      stamp:  tIco('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>'),
      merge:  tIco('<rect x="3" y="4" width="18" height="16" rx="2"/><polyline points="3 7 12 13 21 7"/>'),
      ai:     tIco('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
      stats:  tIco('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>'),
    };
    ov.innerHTML = `
      <div style="width:min(980px,96vw);max-height:90vh;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 24px 60px rgba(15,23,42,.35);display:flex;flex-direction:column;overflow:hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:#0f172a;color:#f8fafc">
          <div style="display:inline-flex;align-items:center;gap:8px">
            <span class="ed-h-ico" style="width:22px;height:22px;border-radius:6px;background:#077568;display:grid;place-items:center;color:#fff">${TI.gloss}</span>
            <b style="font-size:13.5px;letter-spacing:.01em">Editorial Studio · Style Sheets · LibraryCraft · Local AI</b>
          </div>
          <button type="button" class="ed-x" style="border:1px solid rgba(255,255,255,.22);border-radius:6px;background:rgba(255,255,255,.08);color:#f8fafc;padding:4px 10px;cursor:pointer;font-weight:600">✕ Close</button>
        </div>
        <div class="ed-tabs ed-tabbar">
          <button type="button" data-t="refs">${TI.refs}<span class="ed-tl">Refs (${stores.references.length})</span></button>
          <button type="button" data-t="toc">${TI.toc}<span class="ed-tl">TOC</span></button>
          <button type="button" data-t="index">${TI.index}<span class="ed-tl">Index</span></button>
          <button type="button" data-t="glossary">${TI.gloss}<span class="ed-tl">Glossary (${stores.glossary.length})</span></button>
          <button type="button" data-t="bib">${TI.bib}<span class="ed-tl">Bib (${stores.bibliography.length})</span></button>
          <button type="button" data-t="styles">${TI.styles}<span class="ed-tl">Styles</span></button>
          <button type="button" data-t="proof">${TI.proof}<span class="ed-tl">Proof</span></button>
          <button type="button" data-t="find">${TI.find}<span class="ed-tl">Replace</span></button>
          <button type="button" data-t="stamps">${TI.stamp}<span class="ed-tl">Stamps</span></button>
          <button type="button" data-t="merge">${TI.merge}<span class="ed-tl">Merge</span></button>
          <button type="button" data-t="ai">${TI.ai}<span class="ed-tl">AI Coach</span></button>
          <button type="button" data-t="stats">${TI.stats}<span class="ed-tl">Stats</span></button>
        </div>
        ${selText ? `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:7px 14px;background:#f0fdfa;border-bottom:1px solid #99f6e4;font-size:11.5px">
          <span style="color:#077568;font-weight:700">Selected:</span>
          <span style="flex:1;min-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#0f172a">“${selText.slice(0, 90).replace(/</g, '&lt;')}”</span>
          <button type="button" class="ed-use-r" style="padding:3px 8px;border:1px solid #0284c7;border-radius:5px;background:#0284c7;color:#fff;font-weight:600;cursor:pointer">+ Ref</button>
          <button type="button" class="ed-use-g" style="padding:3px 8px;border:1px solid #077568;border-radius:5px;background:#077568;color:#fff;font-weight:600;cursor:pointer">+ Glossary</button>
          <button type="button" class="ed-use-b" style="padding:3px 8px;border:1px solid #4f46e5;border-radius:5px;background:#4f46e5;color:#fff;font-weight:600;cursor:pointer">+ Bib</button>
          <button type="button" class="ed-use-ai" style="padding:3px 8px;border:1px solid #0f172a;border-radius:5px;background:#0f172a;color:#fff;font-weight:600;cursor:pointer">Ask AI</button>
        </div>` : ''}
        <div class="ed-body" style="flex:1;min-height:0;overflow:auto;padding:12px 14px"></div>
      </div>
    `;
    document.body.appendChild(ov);
    const bodyEl = ov.querySelector('.ed-body');

    function syncTabs() {
      const st = ensureDocStores();
      ov.querySelectorAll('.ed-tabs button').forEach((b) => {
        const on = b.dataset.t === tab;
        const lbl = b.querySelector('.ed-tl');
        if (lbl) {
          if (b.dataset.t === 'refs') lbl.textContent = `Refs (${st.references.length})`;
          if (b.dataset.t === 'glossary') lbl.textContent = `Glossary (${st.glossary.length})`;
          if (b.dataset.t === 'bib') lbl.textContent = `Bib (${st.bibliography.length})`;
        }
        b.classList.toggle('on', on);
      });
    }

    function renderBody(prefillTerm, prefillBibTitle, prefillRefAnchor) {
      syncTabs();
      const st = ensureDocStores();
      const curPg = (window.PC && window.PC.cur != null) ? (window.PC.cur + 1) : 1;
      const totalPgs = (window.PC && window.PC.doc && Array.isArray(window.PC.doc.panels)) ? window.PC.doc.panels.length : 1;

      if (tab === 'refs') {
        const pgOpts = Array.from({ length: totalPgs }, (_, idx) => {
          const pn = (window.PC && window.PC.doc && window.PC.doc.panels[idx] && window.PC.doc.panels[idx].name) || `Page ${idx + 1}`;
          return `<option value="${idx + 1}">Page ${idx + 1} (${pn.replace(/</g, '&lt;')})</option>`;
        }).join('');
        const layoutSelHtml = () => `<select class="ed-layout-sel" title="Choose visual layout style for auto-generated sheet" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui;background:#fff">${AUTO_LAYOUTS.map((l) => `<option value="${l.id}" ${l.id === _autoLayoutPref ? 'selected' : ''}>📐 ${l.name}</option>`).join('')}</select>`;
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
            <div style="font-size:11.5px;color:#0369a1;font-weight:700">🔗 Create Multi-Target Reference (Combine Jump-to-Section, Glossary, Bibliography &amp; Deeper Explanation)</div>
            <input type="text" class="r-anc" placeholder="Selected Section / Clause / Phrase to Reference…" value="${(prefillRefAnchor || selText || '').slice(0, 120).replace(/"/g, '&quot;')}" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px">
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
                <span>📍 Jump Target Page (optional)</span>
                <select class="r-jpg" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui"><option value="">None</option>${pgOpts}</select>
              </label>
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
                <span>Section / Heading Name to Highlight</span>
                <input type="text" class="r-jsec" placeholder="e.g. Section 3 · Payment Terms / Exhibit A" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui">
              </label>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
                <span>📖 Link Glossary Term (optional)</span>
                <select class="r-gid" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui">
                  <option value="">None</option>
                  ${st.glossary.map((g) => `<option value="${g.id}">${(g.term || '').replace(/</g, '&lt;')}</option>`).join('')}
                </select>
              </label>
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569">
                <span>📚 Link Bibliography / Authority (optional)</span>
                <select class="r-bid" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui">
                  <option value="">None</option>
                  ${st.bibliography.map((b) => `<option value="${b.id}">${(b.author || '').replace(/</g, '&lt;')} — ${(b.title || '').slice(0, 32).replace(/</g, '&lt;')}</option>`).join('')}
                </select>
              </label>
            </div>
            <textarea class="r-exp" rows="2" placeholder="🔎 Deeper Explanation / Legal Commentary / Footnote Analysis (optional)…" style="width:100%;box-sizing:border-box;padding:6px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit"></textarea>
            <div style="display:flex;justify-content:flex-end;gap:6px">
              <button type="button" class="r-add" style="background:#0284c7;color:#fff;border:0;border-radius:6px;padding:5px 12px;font-weight:700;cursor:pointer">🔗 Save Multi-Target Reference</button>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px">
            <span style="font-size:12px;color:#475569"><b>${st.references.length}</b> cross-linked reference${st.references.length === 1 ? '' : 's'}</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              ${layoutSelHtml()}
              <button type="button" class="r-ins-cur" style="padding:4px 10px;border:1px solid #0284c7;border-radius:6px;background:#f0f9ff;color:#0369a1;font-weight:700;cursor:pointer">📄 Insert on Page</button>
              <button type="button" class="r-ins-new" style="padding:4px 10px;border:1px solid #16a34a;border-radius:6px;background:#f0fdf4;color:#166534;font-weight:700;cursor:pointer">➕ Add References Page</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px">
            ${st.references.length ? st.references.map((r, idx) => {
              const g = r.glossId ? st.glossary.find((x) => x.id === r.glossId) : null;
              const b = r.bibId ? st.bibliography.find((x) => x.id === r.bibId) : null;
              return `
                <div style="padding:9px 11px;border:1px solid #bae6fd;border-radius:8px;background:#fff">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                    <div><b style="color:#0369a1">[${idx + 1}]</b> <b style="color:#0f172a">“${(r.anchor || '').replace(/</g, '&lt;')}”</b> <span style="font-size:10.5px;color:#64748b">(from p. ${r.sourcePage || 1})</span></div>
                    <button type="button" data-del-r="${r.id}" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:5px;padding:1px 7px;cursor:pointer;font-size:11px">✕</button>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px">
                    ${r.jumpPage ? `<button type="button" data-jump-pg="${r.jumpPage}" data-jump-sec="${(r.jumpSection || '').replace(/"/g, '&quot;')}" style="padding:3px 8px;border:1px solid #0284c7;border-radius:999px;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:700;cursor:pointer">📍 Jump → Page ${r.jumpPage}${r.jumpSection ? ' · ' + r.jumpSection.replace(/</g, '&lt;') : ''}</button>` : ''}
                    ${g ? `<span style="padding:3px 8px;border:1px solid #bfdbfe;border-radius:999px;background:#eff6ff;color:#1e40af;font-size:11px">📖 <b>${g.term.replace(/</g, '&lt;')}</b>: ${g.def.slice(0, 80).replace(/</g, '&lt;')}</span>` : ''}
                    ${b ? `<span style="padding:3px 8px;border:1px solid #ddd6fe;border-radius:999px;background:#f5f3ff;color:#5b21b6;font-size:11px">📚 ${formatCitation(b, bibStyle).slice(0, 90).replace(/</g, '&lt;')}</span>` : ''}
                  </div>
                  ${r.explanation ? `<div style="margin-top:6px;padding:6px 8px;background:#f8fafc;border-left:3px solid #0284c7;font-size:11.8px;color:#334155"><b>🔎 Deeper Explanation:</b> ${r.explanation.replace(/</g, '&lt;')}</div>` : ''}
                </div>
              `;
            }).join('') : '<div style="padding:22px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:8px">No multi-target references yet. Select a section or clause above to link a Jump-to-Page section, Glossary term, Bibliography authority, and/or Deeper Explanation in any combination!</div>'}
          </div>
        `;
        bodyEl.querySelector('.r-add').addEventListener('click', () => {
          const anchor = (bodyEl.querySelector('.r-anc').value || '').trim();
          const jumpPage = Number(bodyEl.querySelector('.r-jpg').value) || 0;
          const jumpSection = (bodyEl.querySelector('.r-jsec').value || '').trim();
          const glossId = bodyEl.querySelector('.r-gid').value || '';
          const bibId = bodyEl.querySelector('.r-bid').value || '';
          const explanation = (bodyEl.querySelector('.r-exp').value || '').trim();
          if (!anchor) { pcToast('Enter or select a section/phrase to reference.'); return; }
          if (!jumpPage && !glossId && !bibId && !explanation) { pcToast('Attach at least one target (Jump Page, Glossary, Bibliography, or Deeper Explanation).'); return; }
          st.references.push({ id: 'r_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), anchor, sourcePage: curPg, jumpPage, jumpSection, glossId, bibId, explanation });
          updateStatusChip();
          renderBody();
        });
        const getLayout = () => { const s = bodyEl.querySelector('.ed-layout-sel'); if (s) _autoLayoutPref = s.value; return _autoLayoutPref; };
        bodyEl.querySelector('.r-ins-cur').addEventListener('click', () => { const l = getLayout(); ov.remove(); insertSectionOntoPressCraft('references', bibStyle, false, l); });
        bodyEl.querySelector('.r-ins-new').addEventListener('click', () => { const l = getLayout(); ov.remove(); insertSectionOntoPressCraft('references', bibStyle, true, l); });
        bodyEl.querySelectorAll('[data-jump-pg]').forEach((b) => b.addEventListener('click', async () => {
          ov.remove();
          await jumpToDocumentSection(Number(b.dataset.jumpPg), b.dataset.jumpSec);
        }));
        bodyEl.querySelectorAll('[data-del-r]').forEach((b) => b.addEventListener('click', () => {
          const idx = st.references.findIndex((x) => x.id === b.dataset.delR);
          if (idx >= 0) st.references.splice(idx, 1);
          updateStatusChip();
          renderBody();
        }));
        return;
      }

      if (tab === 'toc') {
        const scanned = scanDocumentHeadings();
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:9px">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
              <span style="font-size:12px;color:#334155">Auto-scanned <b>${scanned.length}</b> heading${scanned.length === 1 ? '' : 's'} across <b>${totalPgs}</b> page${totalPgs === 1 ? '' : 's'}</span>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <select class="ed-layout-sel" title="Choose visual layout style for Table of Contents" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui;background:#fff">${AUTO_LAYOUTS.map((l) => `<option value="${l.id}" ${l.id === _autoLayoutPref ? 'selected' : ''}>📐 ${l.name}</option>`).join('')}</select>
                <select class="toc-ldr" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui">
                  <option value="dot" selected>Dot Leaders (.....)</option>
                  <option value="dash">Dash Leaders (- - -)</option>
                  <option value="space">Clean Space</option>
                </select>
                <button type="button" class="toc-ins-cur" style="padding:4px 10px;border:1px solid #2563eb;border-radius:6px;background:#eff6ff;color:#1e40af;font-weight:700;cursor:pointer">📄 Insert on Page</button>
                <button type="button" class="toc-ins-new" style="padding:4px 10px;border:0;border-radius:6px;background:#1e3a8a;color:#fff;font-weight:700;cursor:pointer">➕ Add TOC Page</button>
              </div>
            </div>
            <div class="toc-list" style="display:flex;flex-direction:column;gap:5px;max-height:290px;overflow:auto">
              ${scanned.length ? scanned.map((e, idx) => `
                <div style="display:flex;align-items:center;gap:8px;padding:6px 9px;border:1px solid #e2e8f0;border-radius:6px;background:#fff;padding-left:${e.level > 1 ? '24px' : '9px'}">
                  <input type="checkbox" data-ti="${idx}" checked>
                  <span style="font-size:10px;padding:1px 6px;border-radius:999px;background:${e.level === 1 ? '#dbeafe' : '#f1f5f9'};color:${e.level === 1 ? '#1e40af' : '#475569'};font-weight:700">H${e.level}</span>
                  <span style="flex:1;font-size:12px;font-weight:${e.level === 1 ? '700' : '400'};color:#0f172a">${e.title.replace(/</g, '&lt;')}</span>
                  <button type="button" data-toc-pg="${e.page}" data-toc-sec="${e.sectionHint.replace(/"/g, '&quot;')}" style="padding:2px 8px;border:1px solid #0284c7;border-radius:999px;background:#f0f9ff;color:#0369a1;font-size:11px;font-weight:700;cursor:pointer">📍 p.${e.page}</button>
                </div>
              `).join('') : '<div style="padding:22px;text-align:center;color:#64748b">No headings detected yet. Add titles or open a multi-page suite!</div>'}
            </div>
          </div>
        `;
        const getPicked = () => {
          const out = [];
          bodyEl.querySelectorAll('input[data-ti]:checked').forEach((chk) => {
            const it = scanned[Number(chk.dataset.ti)];
            if (it) out.push(it);
          });
          return out;
        };
        const getTocL = () => { const s = bodyEl.querySelector('.ed-layout-sel'); if (s) _autoLayoutPref = s.value; return _autoLayoutPref; };
        bodyEl.querySelector('.toc-ins-cur').addEventListener('click', () => { const p = getPicked(); if (p.length) { const l = getTocL(); const ldr = bodyEl.querySelector('.toc-ldr').value; ov.remove(); insertTocOntoPressCraft(p, ldr, false, l); } });
        bodyEl.querySelector('.toc-ins-new').addEventListener('click', () => { const p = getPicked(); if (p.length) { const l = getTocL(); const ldr = bodyEl.querySelector('.toc-ldr').value; ov.remove(); insertTocOntoPressCraft(p, ldr, true, l); } });
        bodyEl.querySelectorAll('[data-toc-pg]').forEach((b) => b.addEventListener('click', async () => {
          ov.remove();
          await jumpToDocumentSection(Number(b.dataset.tocPg), b.dataset.tocSec);
        }));
        return;
      }

      if (tab === 'index') {
        const scanned = scanIndexTerms(st.indexTerms);
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:9px">
            <div style="display:flex;flex-wrap:wrap;gap:6px;padding:9px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
              <input type="text" class="ix-term" placeholder="Add index keyword (e.g. Typography, Confidentiality, Invoice)…" value="${(selText || '').trim().split(/\s+/)[0]?.replace(/[^a-zA-Z0-9'-]/g, '') || ''}" style="flex:1;min-width:180px;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
              <button type="button" class="ix-add" style="background:#1e3a8a;color:#fff;border:0;border-radius:6px;padding:5px 11px;font-weight:700;cursor:pointer">+ Add Keyword</button>
              <button type="button" class="ix-auto" style="background:#f5f3ff;color:#5b21b6;border:1px solid #c4b5fd;border-radius:6px;padding:5px 10px;font-weight:700;cursor:pointer">✨ Auto-Extract Top Keywords</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px">
              <span style="font-size:12px;color:#475569"><b>${scanned.length}</b> indexed term${scanned.length === 1 ? '' : 's'} scanned across <b>${totalPgs}</b> page${totalPgs === 1 ? '' : 's'}</span>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                <select class="ed-layout-sel" title="Choose visual layout style for Index" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui;background:#fff">${AUTO_LAYOUTS.map((l) => `<option value="${l.id}" ${l.id === (_autoLayoutPref || 'swiss2') ? 'selected' : ''}>📐 ${l.name}</option>`).join('')}</select>
                <button type="button" class="ix-ins-cur" style="padding:4px 10px;border:1px solid #2563eb;border-radius:6px;background:#eff6ff;color:#1e40af;font-weight:700;cursor:pointer">📄 Insert on Page</button>
                <button type="button" class="ix-ins-new" style="padding:4px 10px;border:0;border-radius:6px;background:#16a34a;color:#fff;font-weight:700;cursor:pointer">➕ Add Index Page</button>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:5px;max-height:270px;overflow:auto">
              ${scanned.length ? scanned.map((e) => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;border:1px solid #e2e8f0;border-radius:6px;background:#fff">
                  <b style="color:#0f172a;font-size:12px">${e.term.replace(/</g, '&lt;')}</b>
                  <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-left:auto">
                    ${e.pages.length ? e.pages.map((pg) => `<button type="button" data-ix-pg="${pg}" data-ix-term="${e.term.replace(/"/g, '&quot;')}" style="padding:2px 7px;border:1px solid #0284c7;border-radius:999px;background:#f0f9ff;color:#0369a1;font-size:11px;font-weight:700;cursor:pointer">p.${pg}</button>`).join('') : '<span style="font-size:11px;color:#94a3b8">0 matches</span>'}
                    <button type="button" data-del-ix="${e.term.replace(/"/g, '&quot;')}" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:5px;padding:1px 6px;cursor:pointer;font-size:11px">✕</button>
                  </div>
                </div>
              `).join('') : '<div style="padding:22px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:8px">No index keywords yet. Click <b>✨ Auto-Extract Top Keywords</b> or add terms above to build a back-of-book alphabetical index!</div>'}
            </div>
          </div>
        `;
        const termInp = bodyEl.querySelector('.ix-term');
        bodyEl.querySelector('.ix-add').addEventListener('click', () => {
          const t = (termInp.value || '').trim();
          if (!t) return;
          if (!st.indexTerms.some((x) => x.toLowerCase() === t.toLowerCase())) st.indexTerms.push(t);
          renderBody();
        });
        bodyEl.querySelector('.ix-auto').addEventListener('click', () => {
          const extracted = autoExtractIndexKeywords(12);
          extracted.forEach((t) => {
            if (!st.indexTerms.some((x) => x.toLowerCase() === t.toLowerCase())) st.indexTerms.push(t);
          });
          pcToast(`Auto-extracted ${extracted.length} keywords across ${totalPgs} pages!`);
          renderBody();
        });
        const getIxL = () => { const s = bodyEl.querySelector('.ed-layout-sel'); if (s) _autoLayoutPref = s.value; return _autoLayoutPref; };
        bodyEl.querySelector('.ix-ins-cur').addEventListener('click', () => { if (scanned.length) { const l = getIxL(); ov.remove(); insertIndexOntoPressCraft(scanned, false, l); } });
        bodyEl.querySelector('.ix-ins-new').addEventListener('click', () => { if (scanned.length) { const l = getIxL(); ov.remove(); insertIndexOntoPressCraft(scanned, true, l); } });
        bodyEl.querySelectorAll('[data-ix-pg]').forEach((b) => b.addEventListener('click', async () => {
          ov.remove();
          await jumpToDocumentSection(Number(b.dataset.ixPg), b.dataset.ixTerm);
        }));
        bodyEl.querySelectorAll('[data-del-ix]').forEach((b) => b.addEventListener('click', () => {
          const idx = st.indexTerms.findIndex((x) => x === b.dataset.delIx);
          if (idx >= 0) st.indexTerms.splice(idx, 1);
          renderBody();
        }));
        return;
      }

      if (tab === 'glossary') {
        const sorted = st.glossary.slice().sort((a, b) => (a.term || '').localeCompare(b.term || ''));
        bodyEl.innerHTML = `
          <div style="display:grid;grid-template-columns:1.2fr 2fr 0.8fr auto;gap:6px;margin-bottom:10px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
            <input type="text" class="g-term" placeholder="Term (e.g. Guilloché)" value="${(prefillTerm || '').replace(/"/g, '&quot;')}" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <input type="text" class="g-def" placeholder="Definition…" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <input type="text" class="g-cat" placeholder="Category (Opt.)" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <button type="button" class="g-add" style="background:#1e3a8a;color:#fff;border:0;border-radius:6px;padding:5px 12px;font-weight:700;cursor:pointer">+ Add Term</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:8px;gap:6px">
            <span style="font-size:12px;color:#475569"><b>${sorted.length}</b> glossary ${sorted.length === 1 ? 'entry' : 'entries'} (sorted A–Z)</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <select class="ed-layout-sel" title="Choose visual layout style for Glossary" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui;background:#fff">${AUTO_LAYOUTS.map((l) => `<option value="${l.id}" ${l.id === _autoLayoutPref ? 'selected' : ''}>📐 ${l.name}</option>`).join('')}</select>
              <button type="button" class="g-ins-cur" style="padding:4px 10px;border:1px solid #2563eb;border-radius:6px;background:#eff6ff;color:#1e40af;font-weight:700;cursor:pointer">📄 Insert on Page</button>
              <button type="button" class="g-ins-new" style="padding:4px 10px;border:1px solid #16a34a;border-radius:6px;background:#f0fdf4;color:#166534;font-weight:700;cursor:pointer">➕ Add Glossary Page</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${sorted.length ? sorted.map((it) => `
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #e2e8f0;border-radius:7px;background:#fff">
                <div>
                  <b style="color:#0f172a">${(it.term || '').replace(/</g, '&lt;')}</b>
                  ${it.cat ? `<span style="font-size:10px;margin-left:5px;padding:1px 6px;border-radius:999px;background:#f1f5f9;color:#475569">${it.cat.replace(/</g, '&lt;')}</span>` : ''}
                  ${it.page ? `<span style="font-size:10px;margin-left:5px;color:#64748b">p. ${it.page}</span>` : ''}
                  <div style="font-size:12px;color:#334155;margin-top:2px">${(it.def || '').replace(/</g, '&lt;')}</div>
                </div>
                <button type="button" data-del-g="${it.id}" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:5px;padding:2px 7px;cursor:pointer;font-size:11px">✕</button>
              </div>
            `).join('') : '<div style="padding:24px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:8px">No glossary terms yet. Select text on your page or type a term above to build your document glossary!</div>'}
          </div>
        `;
        bodyEl.querySelector('.g-add').addEventListener('click', () => {
          const term = (bodyEl.querySelector('.g-term').value || '').trim();
          const def = (bodyEl.querySelector('.g-def').value || '').trim();
          const cat = (bodyEl.querySelector('.g-cat').value || '').trim();
          if (!term) { pcToast('Enter a glossary term first.'); return; }
          st.glossary.push({ id: 'g_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), term, def: def || 'Definition pending.', cat, page: curPg });
          updateStatusChip();
          renderBody();
        });
        const getGl = () => { const s = bodyEl.querySelector('.ed-layout-sel'); if (s) _autoLayoutPref = s.value; return _autoLayoutPref; };
        bodyEl.querySelector('.g-ins-cur').addEventListener('click', () => { const l = getGl(); ov.remove(); insertSectionOntoPressCraft('glossary', null, false, l); });
        bodyEl.querySelector('.g-ins-new').addEventListener('click', () => { const l = getGl(); ov.remove(); insertSectionOntoPressCraft('glossary', null, true, l); });
        bodyEl.querySelectorAll('[data-del-g]').forEach((b) => b.addEventListener('click', () => {
          const idx = st.glossary.findIndex((x) => x.id === b.dataset.delG);
          if (idx >= 0) st.glossary.splice(idx, 1);
          updateStatusChip();
          renderBody();
        }));
        return;
      }

      if (tab === 'bib') {
        const sorted = st.bibliography.slice().sort((a, b) => (a.author || a.title || '').localeCompare(b.author || b.title || ''));
        bodyEl.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1.4fr 1fr 0.55fr;gap:6px;margin-bottom:8px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
            <input type="text" class="b-auth" placeholder="Author (e.g. Vance, Alexandra)" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <input type="text" class="b-title" placeholder="Work / Article Title" value="${(prefillBibTitle || '').replace(/"/g, '&quot;')}" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <input type="text" class="b-pub" placeholder="Publisher / Journal" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <input type="text" class="b-yr" placeholder="Year" value="2026" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <input type="text" class="b-url" placeholder="URL / DOI / Page Ref (optional)" style="grid-column:1/4;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
            <button type="button" class="b-add" style="background:#7c3aed;color:#fff;border:0;border-radius:6px;padding:5px 10px;font-weight:700;cursor:pointer">+ Add Citation</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:#334155">
              <span><b>${sorted.length}</b> citations · Style:</span>
              <select class="b-style" style="padding:3px 7px;border:1px solid #cbd5e1;border-radius:5px;font:inherit">
                ${['MLA', 'APA', 'Chicago', 'IEEE'].map((s) => `<option value="${s}" ${bibStyle === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </label>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <select class="ed-layout-sel" title="Choose visual layout style for Bibliography" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui;background:#fff">${AUTO_LAYOUTS.map((l) => `<option value="${l.id}" ${l.id === _autoLayoutPref ? 'selected' : ''}>📐 ${l.name}</option>`).join('')}</select>
              <button type="button" class="b-ins-cur" style="padding:4px 10px;border:1px solid #7c3aed;border-radius:6px;background:#f5f3ff;color:#6d28d9;font-weight:700;cursor:pointer">📄 Insert on Page</button>
              <button type="button" class="b-ins-new" style="padding:4px 10px;border:1px solid #16a34a;border-radius:6px;background:#f0fdf4;color:#166534;font-weight:700;cursor:pointer">➕ Add Works Cited Page</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${sorted.length ? sorted.map((it, idx) => `
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #e2e8f0;border-radius:7px;background:#fff">
                <div style="font-size:12px;color:#1e293b"><b>${idx + 1}.</b> ${formatCitation(it, bibStyle).replace(/</g, '&lt;')}</div>
                <button type="button" data-del-b="${it.id}" style="border:1px solid #fecaca;background:#fef2f2;color:#dc2626;border-radius:5px;padding:2px 7px;cursor:pointer;font-size:11px">✕</button>
              </div>
            `).join('') : '<div style="padding:24px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:8px">No bibliography citations yet. Add a source above to generate formatted MLA, APA, Chicago, or IEEE citations!</div>'}
          </div>
        `;
        bodyEl.querySelector('.b-style').addEventListener('change', (e) => { bibStyle = e.target.value; renderBody(); });
        bodyEl.querySelector('.b-add').addEventListener('click', () => {
          const author = (bodyEl.querySelector('.b-auth').value || '').trim();
          const title = (bodyEl.querySelector('.b-title').value || '').trim();
          const publisher = (bodyEl.querySelector('.b-pub').value || '').trim();
          const year = (bodyEl.querySelector('.b-yr').value || '').trim();
          const url = (bodyEl.querySelector('.b-url').value || '').trim();
          if (!title && !author) { pcToast('Enter at least an Author or Title.'); return; }
          st.bibliography.push({ id: 'b_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), author: author || 'Anonymous', title: title || 'Untitled', publisher: publisher || 'Press Edition', year: year || '2026', url });
          updateStatusChip();
          renderBody();
        });
        const getBl = () => { const s = bodyEl.querySelector('.ed-layout-sel'); if (s) _autoLayoutPref = s.value; return _autoLayoutPref; };
        bodyEl.querySelector('.b-ins-cur').addEventListener('click', () => { const l = getBl(); ov.remove(); insertSectionOntoPressCraft('bib', bibStyle, false, l); });
        bodyEl.querySelector('.b-ins-new').addEventListener('click', () => { const l = getBl(); ov.remove(); insertSectionOntoPressCraft('bib', bibStyle, true, l); });
        bodyEl.querySelectorAll('[data-del-b]').forEach((b) => b.addEventListener('click', () => {
          const idx = st.bibliography.findIndex((x) => x.id === b.dataset.delB);
          if (idx >= 0) st.bibliography.splice(idx, 1);
          updateStatusChip();
          renderBody();
        }));
        return;
      }

      if (tab === 'styles') {
        const PC = window.PC;
        const { c, fHead, fBody } = getActivePaletteColors();
        const ptPx = (PC && PC.ptPx) ? PC.ptPx : ((pt) => pt * (300 / 72));
        const pxPt = (PC && PC.pxPt) ? PC.pxPt : ((px) => px * (72 / 300));
        const fam = (PC && PC.fam) ? PC.fam : ((f) => f);
        if (!st.styleSheets || !Array.isArray(st.styleSheets) || !st.styleSheets.length) {
          st.styleSheets = [
            { id: 'h1',      name: 'H1 Display',     font: fHead, sizePt: 26, weight: 'bold',   italic: false, lh: 1.12, track: -10, align: 'left',   color: c.heading },
            { id: 'h2',      name: 'H2 Section',     font: fHead, sizePt: 17, weight: 'bold',   italic: false, lh: 1.18, track: 0,   align: 'left',   color: c.accent },
            { id: 'subhead', name: 'Subhead / Deck', font: fBody, sizePt: 13, weight: 'normal', italic: true,  lh: 1.32, track: 0,   align: 'left',   color: c.muted },
            { id: 'body',    name: 'Body Copy',      font: fBody, sizePt: 10.5, weight: 'normal', italic: false, lh: 1.45, track: 0, align: 'left',   color: c.body },
            { id: 'quote',   name: 'Pull Quote',     font: fHead, sizePt: 14, weight: 'bold',   italic: true,  lh: 1.35, track: 10,  align: 'center', color: c.accent },
            { id: 'caption', name: 'Caption / Note', font: fBody, sizePt: 8.5, weight: 'normal', italic: true, lh: 1.3,  track: 15,  align: 'left',   color: c.muted },
            { id: 'folio',   name: 'Folio / Footer', font: fBody, sizePt: 8,  weight: 'bold',   italic: false, lh: 1.2,  track: 60,  align: 'center', color: c.muted },
          ];
        }
        const gridPt = Number((PC && PC.doc && PC.doc.baselineGridPt) || st.baselineGridPt || 0);
        const snapLh = (s) => {
          if (!gridPt || !s.sizePt) return s.lh;
          const mult = Math.max(1, Math.round((s.sizePt * s.lh) / gridPt));
          return +((mult * gridPt) / s.sizePt).toFixed(2);
        };
        const applyStyleToObj = (o, s) => {
          const props = {
            styleSheet: s.id,
            fontFamily: fam(s.font),
            fontSize: ptPx(s.sizePt),
            fontWeight: s.weight,
            fontStyle: s.italic ? 'italic' : 'normal',
            lineHeight: snapLh(s),
            charSpacing: Number(s.track) || 0,
            textAlign: s.align || 'left',
            fill: s.color || c.body,
          };
          if (typeof o.set === 'function') o.set(props);
          else Object.assign(o, props);
        };
        const classifyTextObj = (o) => {
          const pt = pxPt(Number(o.fontSize) || ptPx(10.5));
          const bold = o.fontWeight === 'bold' || Number(o.fontWeight) >= 600;
          const ital = o.fontStyle === 'italic';
          const len = String(o.text || '').trim().length;
          if (pt >= 21) return 'h1';
          if (pt >= 14.5 && bold) return 'h2';
          if (pt >= 12.5 && ital) return len < 140 ? 'quote' : 'subhead';
          if (pt <= 8.5) return bold ? 'folio' : 'caption';
          return 'body';
        };
        const countTagged = (sid) => {
          let n = 0;
          const curIdx = (PC && PC.cur) || 0;
          const panels = (PC && PC.doc && Array.isArray(PC.doc.panels)) ? PC.doc.panels : [];
          panels.forEach((pn, idx) => {
            const list = (idx === curIdx && PC.canvas) ? PC.canvas.getObjects() : (pn && pn.json && pn.json.objects) || [];
            list.forEach((o) => { if (o && o.styleSheet === sid) n++; });
          });
          return n;
        };
        const applyAllTagged = (onlyStyleId) => {
          if (!PC || !PC.doc) return 0;
          const map = Object.fromEntries(st.styleSheets.map((s) => [s.id, s]));
          const curIdx = PC.cur || 0;
          let updated = 0;
          (PC.doc.panels || []).forEach((pn, idx) => {
            const list = (idx === curIdx && PC.canvas) ? PC.canvas.getObjects() : (pn && pn.json && pn.json.objects) || [];
            list.forEach((o) => {
              if (!o || !o.styleSheet) return;
              if (onlyStyleId && o.styleSheet !== onlyStyleId) return;
              const s = map[o.styleSheet];
              if (s) { applyStyleToObj(o, s); updated++; }
            });
          });
          if (PC.canvas) PC.canvas.requestRenderAll();
          if (typeof PC.saveLive === 'function') PC.saveLive();
          return updated;
        };

        bodyEl.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;background:linear-gradient(90deg,#f0fdfa,#f8fafc);margin-bottom:10px">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <b style="color:#077568;font-size:12.5px">Semantic Style Sheets (Global Cascade)</b>
              <label style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:#334155">
                <span>Baseline Grid:</span>
                <select class="ss-grid" style="padding:3px 6px;border:1px solid #cbd5e1;border-radius:5px;font:11.5px system-ui">
                  <option value="0" ${gridPt === 0 ? 'selected' : ''}>Off (Free Leading)</option>
                  <option value="12" ${gridPt === 12 ? 'selected' : ''}>12 pt Grid Lock</option>
                  <option value="14" ${gridPt === 14 ? 'selected' : ''}>14 pt Grid Lock</option>
                  <option value="16" ${gridPt === 16 ? 'selected' : ''}>16 pt Grid Lock</option>
                </select>
              </label>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px">
              <button type="button" class="ss-autotag" style="padding:4px 9px;border:1px solid #0284c7;border-radius:6px;background:#eff6ff;color:#0369a1;font-size:11.5px;font-weight:700;cursor:pointer">Auto-Tag All Pages</button>
              <button type="button" class="ss-sync-pal" style="padding:4px 9px;border:1px solid #7c3aed;border-radius:6px;background:#f5f3ff;color:#6d28d9;font-size:11.5px;font-weight:700;cursor:pointer">Sync from 10-Color Palette</button>
              <button type="button" class="ss-cascade" style="padding:4px 10px;border:0;border-radius:6px;background:#077568;color:#fff;font-size:11.5px;font-weight:700;cursor:pointer">Apply Styles to All Pages</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px">
            ${st.styleSheets.map((s) => `
              <div data-ss="${s.id}" style="display:grid;grid-template-columns:138px 1fr 64px 58px 54px 30px auto;gap:6px;align-items:center;padding:6px 8px;border:1px solid #e2e8f0;border-radius:7px;background:#fff">
                <div>
                  <div style="font-weight:700;font-size:12px;color:#0f172a">${s.name}</div>
                  <div style="font-size:10.5px;color:#64748b">${countTagged(s.id)} tagged · lh ${snapLh(s)}</div>
                </div>
                <input type="text" class="ss-font" value="${String(s.font || '').replace(/"/g, '&quot;')}" title="Font family" style="padding:3px 6px;border:1px solid #cbd5e1;border-radius:5px;font:11.5px system-ui">
                <input type="number" class="ss-pt" value="${s.sizePt}" min="6" max="144" step="0.5" title="Size (pt)" style="padding:3px 5px;border:1px solid #cbd5e1;border-radius:5px;font:11.5px system-ui">
                <input type="number" class="ss-lh" value="${s.lh}" min="0.8" max="3" step="0.05" title="Line Height" style="padding:3px 5px;border:1px solid #cbd5e1;border-radius:5px;font:11.5px system-ui">
                <select class="ss-wt" title="Weight" style="padding:3px 4px;border:1px solid #cbd5e1;border-radius:5px;font:11px system-ui">
                  <option value="normal" ${s.weight === 'normal' ? 'selected' : ''}>Reg</option>
                  <option value="bold" ${s.weight === 'bold' ? 'selected' : ''}>Bold</option>
                </select>
                <input type="color" class="ss-col" value="${/^#[0-9a-f]{6}$/i.test(s.color) ? s.color : '#0f172a'}" title="Text Color" style="width:28px;height:24px;padding:1px;border:1px solid #cbd5e1;border-radius:5px;cursor:pointer">
                <div style="display:inline-flex;gap:4px">
                  <button type="button" class="ss-use" style="padding:3px 8px;border:1px solid #077568;border-radius:5px;background:#f0fdfa;color:#077568;font-size:11px;font-weight:700;cursor:pointer" title="Apply this style to selected text object">Apply</button>
                  <button type="button" class="ss-redef" style="padding:3px 7px;border:1px solid #cbd5e1;border-radius:5px;background:#f8fafc;color:#334155;font-size:11px;font-weight:600;cursor:pointer" title="Redefine this style from the currently selected text object">From Sel</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelector('.ss-grid')?.addEventListener('change', (e) => {
          st.baselineGridPt = Number(e.target.value) || 0;
          if (PC && PC.doc) PC.doc.baselineGridPt = st.baselineGridPt;
          const n = applyAllTagged();
          pcToast(st.baselineGridPt ? `Baseline Grid locked to ${st.baselineGridPt}pt (${n} tagged frames updated)` : 'Baseline Grid lock disabled');
          renderBody('styles');
        });
        bodyEl.querySelector('.ss-autotag')?.addEventListener('click', () => {
          if (!PC || !PC.doc) return;
          const curIdx = PC.cur || 0;
          let tagged = 0;
          (PC.doc.panels || []).forEach((pn, idx) => {
            const list = (idx === curIdx && PC.canvas) ? PC.canvas.getObjects() : (pn && pn.json && pn.json.objects) || [];
            list.forEach((o) => {
              if (!o || o.isLegalMarginObj || o.isLegalLineNumObj || o.isPunchLegalGuide || o.liveFieldTemplate) return;
              if (typeof o.text === 'string' && o.text.trim()) {
                const sid = classifyTextObj(o);
                if (typeof o.set === 'function') o.set('styleSheet', sid);
                else o.styleSheet = sid;
                tagged++;
              }
            });
          });
          if (typeof PC.saveLive === 'function') PC.saveLive();
          pcToast(`Auto-tagged ${tagged} text frame(s) across all pages into Semantic Style Sheets!`);
          renderBody('styles');
        });
        bodyEl.querySelector('.ss-sync-pal')?.addEventListener('click', () => {
          const pal = getActivePaletteColors();
          st.styleSheets.forEach((s) => {
            if (s.id === 'h1') { s.font = pal.fHead; s.color = pal.c.heading; }
            else if (s.id === 'h2' || s.id === 'quote') { s.font = pal.fHead; s.color = pal.c.accent; }
            else if (s.id === 'body') { s.font = pal.fBody; s.color = pal.c.body; }
            else { s.font = pal.fBody; s.color = pal.c.muted; }
          });
          const n = applyAllTagged();
          pcToast(`Synced all 7 Style Sheets to active 10-Color Palette (${n} tagged frames updated)!`);
          renderBody('styles');
        });
        bodyEl.querySelector('.ss-cascade')?.addEventListener('click', () => {
          const n = applyAllTagged();
          pcToast(n ? `Cascaded Style Sheets across ${n} tagged text frame(s)!` : 'No tagged frames yet — click "Auto-Tag All Pages" first.');
          renderBody('styles');
        });
        bodyEl.querySelectorAll('[data-ss]').forEach((row) => {
          const s = st.styleSheets.find((x) => x.id === row.dataset.ss);
          if (!s) return;
          const syncRow = () => {
            s.font = row.querySelector('.ss-font').value.trim() || s.font;
            s.sizePt = Number(row.querySelector('.ss-pt').value) || s.sizePt;
            s.lh = Number(row.querySelector('.ss-lh').value) || s.lh;
            s.weight = row.querySelector('.ss-wt').value || 'normal';
            s.color = row.querySelector('.ss-col').value || s.color;
            applyAllTagged(s.id);
          };
          row.querySelectorAll('.ss-font,.ss-pt,.ss-lh,.ss-wt,.ss-col').forEach((inp) => inp.addEventListener('change', syncRow));
          row.querySelector('.ss-use')?.addEventListener('click', () => {
            const ao = PC && PC.canvas && PC.canvas.getActiveObject();
            if (!ao || typeof ao.text !== 'string') { pcToast('Select a text object on the page first.'); return; }
            applyStyleToObj(ao, s);
            PC.canvas.requestRenderAll();
            if (typeof PC.saveLive === 'function') PC.saveLive();
            pcToast(`Applied "${s.name}" style to selected text!`);
            renderBody('styles');
          });
          row.querySelector('.ss-redef')?.addEventListener('click', () => {
            const ao = PC && PC.canvas && PC.canvas.getActiveObject();
            if (!ao || typeof ao.text !== 'string') { pcToast('Select a text object on the page to redefine this style.'); return; }
            s.font = String(ao.fontFamily || s.font).replace(/['"]/g, '');
            s.sizePt = +pxPt(Number(ao.fontSize) || ptPx(s.sizePt)).toFixed(1);
            s.lh = +(Number(ao.lineHeight) || s.lh).toFixed(2);
            s.weight = (ao.fontWeight === 'bold' || Number(ao.fontWeight) >= 600) ? 'bold' : 'normal';
            s.italic = ao.fontStyle === 'italic';
            if (typeof ao.fill === 'string' && /^#/.test(ao.fill)) s.color = ao.fill;
            const n = applyAllTagged(s.id);
            pcToast(`Redefined "${s.name}" from selection & updated ${n} tagged frame(s)!`);
            renderBody('styles');
          });
        });
        return;
      }

      if (tab === 'proof') {
        const m = computeDocumentMetrics();
        const sampleText = selText || m.rawTexts.join('\n\n');
        const firstWord = (selText || sampleText || '').trim().split(/\s+/)[0]?.replace(/[^a-zA-Z'-]/g, '') || 'craft';

        const smartTypesetTransform = (raw, opts) => {
          let t = String(raw || '');
          const stats = { quotes: 0, dashes: 0, symbols: 0, spaces: 0, widows: 0 };
          if (opts.quotes) {
            const q1 = t.replace(/(^|[\s(\[{—–])"([^"\n]+)"/g, (_, pre, inner) => { stats.quotes++; return `${pre}“${inner}”`; });
            const q2 = q1.replace(/(^|[\s(\[{—–])'([^'\n]+)'/g, (_, pre, inner) => { stats.quotes++; return `${pre}‘${inner}’`; });
            t = q2.replace(/([A-Za-z0-9])'([A-Za-z])/g, (_, a, b) => { stats.quotes++; return `${a}’${b}`; });
          }
          if (opts.dashes) {
            t = t.replace(/\s?--\s?/g, () => { stats.dashes++; return '—'; });
            t = t.replace(/(\b\d{1,4})-(\d{1,4}\b)/g, (_, a, b) => { stats.dashes++; return `${a}–${b}`; });
          }
          if (opts.symbols) {
            t = t.replace(/\.\.\./g, () => { stats.symbols++; return '…'; });
            t = t.replace(/\(c\)/gi, () => { stats.symbols++; return '©'; });
            t = t.replace(/\(r\)/gi, () => { stats.symbols++; return '®'; });
            t = t.replace(/\(tm\)/gi, () => { stats.symbols++; return '™'; });
          }
          if (opts.spaces) {
            t = t.replace(/([.!?]) {2,}/g, (_, p) => { stats.spaces++; return p + ' '; });
          }
          if (opts.widows) {
            t = t.split('\n').map((line) => {
              const trimmed = line.trim();
              if (trimmed.split(/\s+/).length >= 6 && /\s(\S{1,12})$/.test(line) && !/\u00A0\S+$/.test(line)) {
                stats.widows++;
                return line.replace(/\s(\S{1,12})$/, '\u00A0$1');
              }
              return line;
            }).join('\n');
          }
          return { text: t, stats, total: stats.quotes + stats.dashes + stats.symbols + stats.spaces + stats.widows };
        };

        const runSmartTypeset = async (allPages, dryRun) => {
          const opts = {
            quotes: !!bodyEl.querySelector('.ts-quotes')?.checked,
            dashes: !!bodyEl.querySelector('.ts-dashes')?.checked,
            symbols: !!bodyEl.querySelector('.ts-symbols')?.checked,
            spaces: !!bodyEl.querySelector('.ts-spaces')?.checked,
            widows: !!bodyEl.querySelector('.ts-widows')?.checked,
          };
          const PC = window.PC;
          const agg = { quotes: 0, dashes: 0, symbols: 0, spaces: 0, widows: 0, total: 0, objs: 0, pages: 0 };
          if (!PC || !PC.canvas) return agg;
          const curIdx = PC.cur || 0;
          const panels = (allPages && PC.doc && Array.isArray(PC.doc.panels)) ? PC.doc.panels : [null];
          const applyList = (list) => {
            let hit = 0;
            const walk = (arr) => {
              if (!Array.isArray(arr)) return;
              for (const o of arr) {
                if (!o || o.isLegalMarginObj || o.isLegalLineNumObj || o.isPunchLegalGuide || o.liveFieldTemplate) continue;
                if (typeof o.text === 'string' && o.text.trim()) {
                  const res = smartTypesetTransform(o.text, opts);
                  if (res.total > 0 && res.text !== o.text) {
                    agg.quotes += res.stats.quotes; agg.dashes += res.stats.dashes;
                    agg.symbols += res.stats.symbols; agg.spaces += res.stats.spaces;
                    agg.widows += res.stats.widows; agg.total += res.total; agg.objs++; hit++;
                    if (!dryRun) {
                      if (typeof o.set === 'function') o.set('text', res.text);
                      else o.text = res.text;
                    }
                  }
                }
                if (Array.isArray(o._objects)) walk(o._objects);
                if (Array.isArray(o.objects)) walk(o.objects);
              }
            };
            walk(list);
            return hit;
          };
          if (!allPages) {
            if (applyList(PC.canvas.getObjects()) && !dryRun) {
              agg.pages = 1;
              PC.canvas.requestRenderAll();
              if (typeof PC.saveLive === 'function') PC.saveLive();
            }
          } else {
            for (let i = 0; i < panels.length; i++) {
              const pn = panels[i];
              if (i === curIdx) {
                if (applyList(PC.canvas.getObjects())) {
                  agg.pages++;
                  if (!dryRun) { PC.canvas.requestRenderAll(); if (typeof PC.saveLive === 'function') PC.saveLive(); }
                }
              } else if (pn && pn.json && Array.isArray(pn.json.objects)) {
                if (applyList(pn.json.objects)) agg.pages++;
              }
            }
          }
          return agg;
        };

        bodyEl.innerHTML = `
          <div style="border:1px solid #cbd5e1;border-radius:8px;padding:9px 11px;background:linear-gradient(90deg,#f0fdfa,#f8fafc);margin-bottom:10px;display:flex;flex-direction:column;gap:7px">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <div style="display:flex;align-items:center;gap:8px">
                <b style="color:#077568;font-size:12.5px">Smart Typeset (Quark / InDesign Auto-Typography)</b>
                <span class="ts-preview" style="font-size:11px;color:#475569;font-weight:600">Scanning page…</span>
              </div>
              <div style="display:flex;gap:5px">
                <button type="button" class="ts-apply-pg" style="padding:4px 10px;border:0;border-radius:6px;background:#077568;color:#fff;font-size:11.5px;font-weight:700;cursor:pointer">Typeset Page</button>
                <button type="button" class="ts-apply-all" style="padding:4px 10px;border:1px solid #077568;border-radius:6px;background:#fff;color:#077568;font-size:11.5px;font-weight:700;cursor:pointer">Typeset All Pages</button>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:11.5px;color:#334155">
              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="ts-quotes" checked> Curly Quotes (“ ” ‘ ’)</label>
              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="ts-dashes" checked> Em / En Dashes (— –)</label>
              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="ts-symbols" checked> Ellipsis &amp; Legal (… © ® ™)</label>
              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="ts-spaces" checked> Single Sentence Spaces</label>
              <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="ts-widows" checked> Widow / Orphan Guard</label>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div style="border:1px solid #e2e8f0;border-radius:8px;padding:10px;background:#f8fafc;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between">
                <b style="color:#1e3a8a">LibraryCraft Spell Check</b>
                <button type="button" class="lc-run-spell" style="padding:3px 9px;border:0;border-radius:5px;background:#1e3a8a;color:#fff;font-weight:700;cursor:pointer">Run Spell Check</button>
              </div>
              <div class="lc-spell-out" style="font-size:12px;color:#334155;max-height:240px;overflow:auto">Connecting to LibraryCraft word engine…</div>
            </div>
            <div style="border:1px solid #e2e8f0;border-radius:8px;padding:10px;background:#f8fafc;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                <b style="color:#0f766e">LibraryCraft Thesaurus &amp; Dictionary</b>
                <a href="../librarycraft/index.html" target="_blank" style="font-size:11px;color:#2563eb;text-decoration:none;font-weight:600">Open LibraryCraft ↗</a>
              </div>
              <div style="display:flex;gap:5px">
                <input type="text" class="lc-word-q" value="${firstWord.replace(/"/g, '&quot;')}" placeholder="Lookup word (definitions, synonyms, opposites)…" style="flex:1;padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
                <button type="button" class="lc-word-go" style="padding:4px 10px;border:0;border-radius:6px;background:#0f766e;color:#fff;font-weight:700;cursor:pointer">Go</button>
              </div>
              <div class="lc-thes-out" style="font-size:12px;color:#334155;max-height:205px;overflow:auto">Click Go to look up definitions, synonyms &amp; antonyms via LibraryCraft.</div>
            </div>
          </div>
        `;
        const tsPrev = bodyEl.querySelector('.ts-preview');
        const refreshTsPreview = async () => {
          const r = await runSmartTypeset(true, true);
          if (!tsPrev) return;
          if (!r.total) tsPrev.textContent = '✓ Typography already clean across document';
          else tsPrev.textContent = `${r.total} fixes ready (${r.quotes} quotes · ${r.dashes} dashes · ${r.symbols} sym · ${r.spaces} spaces · ${r.widows} widows)`;
        };
        bodyEl.querySelectorAll('.ts-quotes,.ts-dashes,.ts-symbols,.ts-spaces,.ts-widows').forEach((cb) => cb.addEventListener('change', refreshTsPreview));
        bodyEl.querySelector('.ts-apply-pg')?.addEventListener('click', async () => {
          const r = await runSmartTypeset(false, false);
          pcToast(r.total ? `Smart Typeset applied ${r.total} typography fixes on this page!` : 'Typography on this page is already clean.');
          updateStatusChip();
          refreshTsPreview();
        });
        bodyEl.querySelector('.ts-apply-all')?.addEventListener('click', async () => {
          const r = await runSmartTypeset(true, false);
          pcToast(r.total ? `Smart Typeset applied ${r.total} fixes across ${r.pages} page(s)!` : 'Typography across all pages is already clean.');
          updateStatusChip();
          refreshTsPreview();
        });
        refreshTsPreview();
        const spellOut = bodyEl.querySelector('.lc-spell-out');
        const thesOut = bodyEl.querySelector('.lc-thes-out');
        const wordQ = bodyEl.querySelector('.lc-word-q');

        const doSpell = async () => {
          if (!window.CraftWords) {
            spellOut.innerHTML = '<div style="color:#b91c1c">LibraryCraft plugin (craft-words.js) is not loaded.</div>';
            return;
          }
          spellOut.textContent = 'Loading LibraryCraft dictionary & checking document…';
          try {
            const errs = await window.CraftWords.check(sampleText);
            if (!errs || !errs.length) {
              spellOut.innerHTML = '<div style="padding:12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;color:#166534;font-weight:600">✓ Zero spelling issues found via LibraryCraft!</div>';
              return;
            }
            const seen = new Set();
            const uniq = errs.filter((e) => { const k = e.w.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 40);
            spellOut.innerHTML = `<div style="margin-bottom:6px;color:#475569"><b>${uniq.length}</b> unique unknown/misspelled word${uniq.length === 1 ? '' : 's'} — click a suggestion to replace on page:</div>` +
              uniq.map((e) => `
                <div style="padding:6px 8px;margin-bottom:5px;border:1px solid #e2e8f0;border-radius:6px;background:#fff">
                  <b style="color:#b91c1c">${e.w.replace(/</g, '&lt;')}</b>
                  <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">
                    ${(e.suggest && e.suggest.length ? e.suggest.slice(0, 6).map((s) => `<button type="button" data-sp-old="${e.w.replace(/"/g, '&quot;')}" data-sp-new="${s.replace(/"/g, '&quot;')}" style="padding:2px 7px;border:1px solid #93c5fd;border-radius:999px;background:#eff6ff;color:#1e40af;font-size:11px;cursor:pointer">${s.replace(/</g, '&lt;')}</button>`).join('') : '<span style="color:#94a3b8;font-size:11px">No suggestions</span>')}
                  </div>
                </div>
              `).join('');
            spellOut.querySelectorAll('[data-sp-old]').forEach((b) => b.addEventListener('click', () => {
              if (replaceWordInDocument(b.dataset.spOld, b.dataset.spNew)) {
                pcToast(`Replaced "${b.dataset.spOld}" → "${b.dataset.spNew}"`);
                b.closest('div').parentElement.style.opacity = '0.45';
              }
            }));
          } catch (ex) {
            spellOut.innerHTML = `<div style="color:#b91c1c">LibraryCraft spellcheck error: ${String(ex.message || ex).replace(/</g, '&lt;')}</div>`;
          }
        };

        const doLookup = async () => {
          const w = (wordQ.value || '').trim();
          if (!w || !window.CraftWords) return;
          thesOut.textContent = `Looking up "${w}" in LibraryCraft…`;
          try {
            const res = await window.CraftWords.lookup(w);
            if (!res) {
              thesOut.innerHTML = `<div style="color:#64748b">No LibraryCraft entry found for “${w.replace(/</g, '&lt;')}”.</div>`;
              return;
            }
            const firstDef = (res.defs && res.defs[0]) ? (res.defs[0][1] || '') : '';
            thesOut.innerHTML = `
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                <b style="font-size:14px;color:#0f172a">${(res.word || w).replace(/</g, '&lt;')}</b>
                <button type="button" class="lc-send-gloss" style="padding:2px 8px;border:1px solid #2563eb;border-radius:5px;background:#eff6ff;color:#1e40af;font-size:11px;font-weight:700;cursor:pointer">+ Add to Glossary</button>
              </div>
              ${(res.defs && res.defs.length) ? `<div style="margin-bottom:6px">${res.defs.slice(0, 3).map(([pos, txt]) => `<div style="margin-bottom:3px"><i style="color:#0f766e">${pos || ''}</i> ${String(txt || '').replace(/</g, '&lt;')}</div>`).join('')}</div>` : ''}
              ${(res.synonyms && res.synonyms.length) ? `<div style="margin-bottom:6px"><b style="font-size:11px;color:#475569">SYNONYMS (click to swap on page):</b><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:3px">${res.synonyms.slice(0, 14).map((s) => `<button type="button" data-syn="${String(s).replace(/"/g, '&quot;')}" style="padding:2px 7px;border:1px solid #99f6e4;border-radius:999px;background:#f0fdfa;color:#0f766e;font-size:11px;cursor:pointer">${String(s).replace(/</g, '&lt;')}</button>`).join('')}</div></div>` : ''}
              ${(res.opposites && res.opposites.length) ? `<div><b style="font-size:11px;color:#475569">OPPOSITES:</b> <span style="color:#64748b">${res.opposites.slice(0, 8).join(', ')}</span></div>` : ''}
            `;
            thesOut.querySelector('.lc-send-gloss').addEventListener('click', () => {
              st.glossary.push({ id: 'g_' + Date.now().toString(36), term: res.word || w, def: firstDef || 'LibraryCraft entry.', cat: 'LibraryCraft', page: curPg });
              updateStatusChip();
              syncTabs();
              pcToast(`Added "${res.word || w}" from LibraryCraft to Glossary!`);
            });
            thesOut.querySelectorAll('[data-syn]').forEach((b) => b.addEventListener('click', () => {
              if (replaceWordInDocument(w, b.dataset.syn)) pcToast(`Swapped "${w}" → "${b.dataset.syn}" on page!`);
              else pcToast(`Copied synonym: ${b.dataset.syn}`);
            }));
          } catch (ex) {
            thesOut.innerHTML = `<div style="color:#b91c1c">Lookup failed: ${String(ex.message || ex).replace(/</g, '&lt;')}</div>`;
          }
        };

        bodyEl.querySelector('.lc-run-spell').addEventListener('click', doSpell);
        bodyEl.querySelector('.lc-word-go').addEventListener('click', doLookup);
        wordQ.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doLookup(); } });
        doSpell();
        doLookup();
        return;
      }

      if (tab === 'find') {
        const initFind = (selText || '').trim().split(/\s+/)[0]?.replace(/[^a-zA-Z'-]/g, '') || '';
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:9px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px">
                <b>Find Word / Base Verb</b>
                <input type="text" class="fr-find" value="${initFind.replace(/"/g, '&quot;')}" placeholder="e.g. review, notice, write" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
              </label>
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px">
                <b>Replace With</b>
                <input type="text" class="fr-rep" placeholder="e.g. examine, observe, draft" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
              </label>
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11.5px">
                <b>Case Rule (Ask / Choose Explicitly)</b>
                <select class="fr-case" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
                  <option value="match" selected>Smart Match Original Case (Title / UPPER / lower)</option>
                  <option value="lang-rule">By Language / Sentence Rule (Capitalize 1st word in sentence)</option>
                  <option value="exact">Keep Exact Case As Typed</option>
                  <option value="lower-sent">All Lowercase (except 1st word in sentence)</option>
                  <option value="upper-sent">ALL UPPERCASE (except 1st word in sentence)</option>
                  <option value="lower-all">All lowercase everywhere</option>
                  <option value="upper-all">ALL UPPERCASE everywhere</option>
                </select>
              </label>
              <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:5px;font-size:11.5px">
                <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="fr-tense" checked> <b>Match Tense &amp; Plural Forms</b> <span style="color:#64748b">(e.g. -s / -ed / -ing / irregular)</span></label>
                <label style="display:flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="fr-whole" checked> <span>Whole words only</span></label>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <button type="button" class="fr-prev" style="padding:5px 12px;border:0;border-radius:6px;background:#1e3a8a;color:#fff;font-weight:700;cursor:pointer">🔍 Preview Matches</button>
              <span class="fr-st" style="font-size:12px;color:#475569;flex:1"></span>
              <button type="button" class="fr-go" disabled style="padding:5px 12px;border:0;border-radius:6px;background:#16a34a;color:#fff;font-weight:700;cursor:pointer;opacity:.5">✓ Replace Selected</button>
            </div>
            <div class="fr-list" style="display:flex;flex-direction:column;gap:5px;max-height:260px;overflow:auto"></div>
          </div>
        `;
        const findInp = bodyEl.querySelector('.fr-find');
        const repInp = bodyEl.querySelector('.fr-rep');
        const caseSel = bodyEl.querySelector('.fr-case');
        const tenseChk = bodyEl.querySelector('.fr-tense');
        const wholeChk = bodyEl.querySelector('.fr-whole');
        const stSpan = bodyEl.querySelector('.fr-st');
        const goBtn = bodyEl.querySelector('.fr-go');
        const listEl = bodyEl.querySelector('.fr-list');
        let curMatches = [];

        const runPreview = () => {
          const f = (findInp.value || '').trim();
          const r = (repInp.value || '').trim();
          if (!f) { stSpan.textContent = 'Enter a word or phrase to find.'; listEl.innerHTML = ''; goBtn.disabled = true; goBtn.style.opacity = '.5'; return; }
          curMatches = findReplaceMatches(f, r || f, { caseMode: caseSel.value, matchTense: tenseChk.checked, wholeWord: wholeChk.checked });
          stSpan.innerHTML = `Found <b>${curMatches.length}</b> match${curMatches.length === 1 ? '' : 'es'} — untick any exception before replacing:`;
          goBtn.disabled = !curMatches.length || !r;
          goBtn.style.opacity = goBtn.disabled ? '.5' : '1';
          if (!curMatches.length) {
            listEl.innerHTML = '<div style="padding:16px;text-align:center;color:#64748b;border:1px dashed #cbd5e1;border-radius:7px">No matching occurrences found on this page/story.</div>';
            return;
          }
          listEl.innerHTML = curMatches.map((m, idx) => `
            <label style="display:flex;align-items:center;gap:8px;padding:6px 9px;border:1px solid #e2e8f0;border-radius:6px;background:#fff;cursor:pointer;font-size:12px">
              <input type="checkbox" data-mi="${idx}" checked>
              <span style="font-size:10.5px;padding:1px 6px;border-radius:999px;background:#f1f5f9;color:#475569">${m.source}</span>
              <span style="font-weight:700;color:#b91c1c">${m.original.replace(/</g, '&lt;')}</span>
              <span>→</span>
              <span style="font-weight:700;color:#15803d">${m.replacement.replace(/</g, '&lt;')}</span>
              ${m.form && m.form !== 'base' ? `<span style="font-size:10px;padding:1px 5px;border-radius:4px;background:#eff6ff;color:#1e40af">${m.form}</span>` : ''}
              <span style="color:#64748b;font-size:11px;margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px">${m.snippet.replace(/</g, '&lt;')}</span>
            </label>
          `).join('');
        };

        bodyEl.querySelector('.fr-prev').addEventListener('click', runPreview);
        [caseSel, tenseChk, wholeChk].forEach((el) => el.addEventListener('change', () => { if ((findInp.value || '').trim()) runPreview(); }));
        repInp.addEventListener('input', () => { if ((findInp.value || '').trim()) runPreview(); });
        goBtn.addEventListener('click', () => {
          const picked = [];
          listEl.querySelectorAll('input[data-mi]:checked').forEach((chk) => {
            const m = curMatches[Number(chk.dataset.mi)];
            if (m) picked.push(m);
          });
          const n = executeSelectedReplacements(picked);
          pcToast(`Replaced ${n} occurrence${n === 1 ? '' : 's'} with Smart Case & Tense!`);
          runPreview();
        });
        if (initFind) runPreview();
        return;
      }

      if (tab === 'stamps') {
        const PC = window.PC;
        const startPgInit = Math.max(1, Number(PC && PC.doc && PC.doc.pageNumStart) || 1);
        const presets = [
          { lbl: 'Book Running Header', tpl: '{{doc_name}}  ·  {{author}}', place: 'header', align: 'right', mirror: true, rule: true, skip: true },
          { lbl: 'Roman Front Matter (i, ii)', tpl: '{{page_roman}}', place: 'footer', align: 'center', mirror: false, rule: false, skip: true },
          { lbl: 'Page X of Y Folio', tpl: '{{page_of}}', place: 'footer', align: 'center', mirror: true, rule: true, skip: false },
          { lbl: 'Live Doc Info Strip', tpl: '{{doc_name}}  ·  {{words}}w ({{syllables}} syl)  ·  {{size}} @ {{dpi}}  ·  {{page_of}}  ·  {{datetime}}', place: 'footer', align: 'center', mirror: false, rule: true, skip: false },
          { lbl: 'Legal Filing Footer', tpl: '{{doc_name}}  —  {{page_of}}  —  Filed {{date}}  —  Refs: {{ref_count}}', place: 'footer', align: 'center', mirror: false, rule: true, skip: false },
          { lbl: 'Appendix Folio (A, B, C)', tpl: 'Appendix {{page_alpha}}  —  {{doc_name}}', place: 'header', align: 'right', mirror: true, rule: true, skip: false },
        ];
        const tokens = ['{{page}}', '{{page_roman}}', '{{page_ROMAN}}', '{{page_alpha}}', '{{page_of}}', '{{doc_name}}', '{{author}}', '{{date}}', '{{date_iso}}', '{{time}}', '{{datetime}}', '{{words}}', '{{syllables}}', '{{size}}', '{{dpi}}', '{{gloss_count}}', '{{bib_count}}', '{{ref_count}}'];
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="font-size:12px;color:#334155">Insert <b>Master Running Headers, Footers &amp; Auto-Updating Live Fields</b> — supports Facing-Page Odd/Even mirroring, Roman/Alpha numbering, Skip Cover, and hairline separator rules!</div>
            <div style="display:flex;flex-wrap:wrap;gap:5px">
              ${presets.map((pr, idx) => `<button type="button" data-st-pre="${idx}" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;color:#0f172a;font-size:11.5px;font-weight:600;cursor:pointer">${pr.lbl}</button>`).join('')}
            </div>
            <div style="padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;display:flex;flex-direction:column;gap:8px">
              <label style="display:flex;flex-direction:column;gap:3px;font-size:11.5px">
                <b>Master Running Template (Click tokens below to insert)</b>
                <input type="text" class="st-tpl" value="{{doc_name}}  ·  {{words}}w  ·  {{size}} @ {{dpi}}  ·  {{page_of}}  ·  {{datetime}}" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:6px;font:12px Consolas,monospace">
              </label>
              <div style="display:flex;flex-wrap:wrap;gap:4px">
                ${tokens.map((tk) => `<button type="button" data-st-tk="${tk}" style="padding:2px 6px;border:1px solid #bfdbfe;border-radius:5px;background:#eff6ff;color:#1e40af;font:600 10.5px Consolas,monospace;cursor:pointer">${tk}</button>`).join('')}
              </div>
              <div style="padding:6px 9px;border:1px dashed #94a3b8;border-radius:6px;background:#fff;font-size:11.5px;color:#0f172a">
                <span style="color:#64748b;font-weight:700">LIVE PREVIEW: </span><span class="st-prev"></span>
              </div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:11.5px">
                <label style="display:inline-flex;align-items:center;gap:4px"><b>Place in:</b>
                  <select class="st-place" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
                    <option value="footer" selected>Footer (Bottom Margin)</option>
                    <option value="header">Header (Top Margin)</option>
                    <option value="body">Document Body (Free Box)</option>
                  </select>
                </label>
                <label style="display:inline-flex;align-items:center;gap:4px"><b>Align:</b>
                  <select class="st-align" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
                    <option value="left">Left</option>
                    <option value="center" selected>Center</option>
                    <option value="right">Right</option>
                  </select>
                </label>
                <label style="display:inline-flex;align-items:center;gap:4px"><b>Start #:</b>
                  <input type="number" class="st-start" value="${startPgInit}" min="1" max="9999" style="width:58px;padding:3px 6px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
                </label>
              </div>
              <div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:11.5px;color:#334155">
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="st-all" checked> <span>Apply to ALL pages</span></label>
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="st-skip"> <span>Skip Page 1 (Cover)</span></label>
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="st-mirror"> <span>Mirror Facing Pages (Odd/Even)</span></label>
                <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" class="st-rule" checked> <span>Hairline Separator Rule</span></label>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:2px;flex-wrap:wrap">
                <div style="display:inline-flex;gap:6px">
                  <button type="button" class="st-refresh" style="padding:5px 10px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#334155;font-weight:600;cursor:pointer">Refresh Stamps</button>
                  <button type="button" class="st-clear" style="padding:5px 10px;border:1px solid #fca5a5;border-radius:6px;background:#fef2f2;color:#b91c1c;font-weight:600;cursor:pointer">Clear Headers/Footers</button>
                </div>
                <button type="button" class="st-ins" style="padding:6px 14px;border:0;border-radius:6px;background:#077568;color:#fff;font-weight:700;cursor:pointer">Apply Master Running Stamp</button>
              </div>
            </div>
          </div>
        `;
        const tplInp = bodyEl.querySelector('.st-tpl');
        const prevEl = bodyEl.querySelector('.st-prev');
        const placeSel = bodyEl.querySelector('.st-place');
        const alignSel = bodyEl.querySelector('.st-align');
        const startInp = bodyEl.querySelector('.st-start');
        const allChk = bodyEl.querySelector('.st-all');
        const skipChk = bodyEl.querySelector('.st-skip');
        const mirrorChk = bodyEl.querySelector('.st-mirror');
        const ruleChk = bodyEl.querySelector('.st-rule');
        const syncPrev = () => {
          if (PC && PC.doc) PC.doc.pageNumStart = Math.max(1, Number(startInp.value) || 1);
          prevEl.textContent = resolveLiveFieldTemplate(tplInp.value);
        };
        syncPrev();
        tplInp.addEventListener('input', syncPrev);
        startInp.addEventListener('input', syncPrev);
        bodyEl.querySelectorAll('[data-st-pre]').forEach((b) => b.addEventListener('click', () => {
          const pr = presets[Number(b.dataset.stPre)];
          if (!pr) return;
          tplInp.value = pr.tpl;
          placeSel.value = pr.place;
          alignSel.value = pr.align;
          mirrorChk.checked = !!pr.mirror;
          ruleChk.checked = !!pr.rule;
          skipChk.checked = !!pr.skip;
          syncPrev();
        }));
        bodyEl.querySelectorAll('[data-st-tk]').forEach((b) => b.addEventListener('click', () => {
          tplInp.value = (tplInp.value ? tplInp.value + '  ' : '') + b.dataset.stTk;
          syncPrev();
        }));
        bodyEl.querySelector('.st-refresh').addEventListener('click', () => {
          const n = refreshLiveStampsOnCanvas();
          pcToast(`Refreshed ${n} live stamp${n === 1 ? '' : 's'} on current page.`);
        });
        bodyEl.querySelector('.st-clear').addEventListener('click', async () => {
          const n = await clearRunningStamps();
          pcToast(`Cleared ${n} running header/footer stamp object(s) across document.`);
        });
        bodyEl.querySelector('.st-ins').addEventListener('click', async () => {
          const t = (tplInp.value || '').trim();
          if (!t) return;
          ov.remove();
          await insertLiveStamp(t, {
            placement: placeSel.value,
            align: alignSel.value,
            startPage: Number(startInp.value) || 1,
            allPages: allChk.checked,
            skipFirst: skipChk.checked,
            mirrorFacing: mirrorChk.checked,
            ruleLine: ruleChk.checked,
            replaceExisting: true,
          });
        });
        return;
      }

      if (tab === 'merge') {
        const sampleCsv = 'name,title,org,code\nAlexandra Vance-Sterling,Creative Director,Northstar Atelier,CERT-001\nMarcus Chen,Lead Architect,Meridian Design,CERT-002\nElena Vasquez,Senior Curator,Willow Creek Conservatory,CERT-003\nDavid Mercer,Master Typographer,Riverfront Press Guild,CERT-004';
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:9px">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px">
              <span style="font-size:12px;color:#334155">Clone your current page for every row in a CSV/TSV roster — replaces <code>{{column}}</code> placeholders across all text layers!</span>
              <div style="display:flex;gap:6px">
                <button type="button" class="dm-sample" style="padding:3px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;color:#334155;font-size:11.5px;font-weight:600;cursor:pointer">📋 Sample Roster</button>
                <label style="padding:3px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#1e40af;font-size:11.5px;font-weight:600;cursor:pointer">📂 Load .CSV<input type="file" class="dm-file" accept=".csv,.tsv,.txt" style="display:none"></label>
              </div>
            </div>
            <textarea class="dm-csv" rows="6" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:7px;font:12px/1.45 Consolas,monospace">${sampleCsv}</textarea>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:7px 9px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:7px">
              <span style="font-size:11px;font-weight:700;color:#475569">Insert Placeholder on Page:</span>
              <span class="dm-cols" style="display:inline-flex;flex-wrap:wrap;gap:4px"></span>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <span class="dm-st" style="font-size:12px;color:#334155"></span>
              <button type="button" class="dm-go" style="padding:6px 14px;border:0;border-radius:7px;background:#1e3a8a;color:#fff;font-weight:700;cursor:pointer">🚀 Generate Merged Pages</button>
            </div>
          </div>
        `;
        const csvBox = bodyEl.querySelector('.dm-csv');
        const colsEl = bodyEl.querySelector('.dm-cols');
        const stEl = bodyEl.querySelector('.dm-st');
        const goBtn = bodyEl.querySelector('.dm-go');

        const refreshPreview = () => {
          const parsed = parseCsvData(csvBox.value);
          stEl.innerHTML = parsed.rows.length
            ? `Detected <b>${parsed.headers.length}</b> fields &amp; <b>${parsed.rows.length}</b> recipient records ready to merge.`
            : 'Paste CSV with a header row and at least 1 data row.';
          goBtn.disabled = !parsed.rows.length;
          goBtn.style.opacity = parsed.rows.length ? '1' : '.5';
          colsEl.innerHTML = parsed.headers.map((h) => `<button type="button" data-dm-col="${h.replace(/"/g, '&quot;')}" style="padding:2px 7px;border:1px solid #93c5fd;border-radius:5px;background:#eff6ff;color:#1e40af;font:600 10.5px Consolas,monospace;cursor:pointer">+ {{${h}}}</button>`).join('');
          colsEl.querySelectorAll('[data-dm-col]').forEach((b) => b.addEventListener('click', () => {
            const PC = window.PC;
            if (!PC || !PC.canvas || !window.fabric) return;
            const px = PC.px || ((mm) => mm * (300 / 25.4));
            const ptPx = PC.ptPx || ((pt) => pt * (300 / 72));
            const { c, fHead } = getActivePaletteColors();
            const tb = new fabric.Textbox(`{{${b.dataset.dmCol}}}`, { left: px(30), top: px(60), width: px(140), fontFamily: (PC.fam ? PC.fam(fHead) : fHead), fontSize: ptPx(18), fontWeight: 'bold', fill: c.heading, textAlign: 'center', kind: 'text', wrap: false });
            PC.canvas.add(tb);
            PC.canvas.setActiveObject(tb);
            PC.canvas.requestRenderAll();
            if (typeof PC.saveLive === 'function') PC.saveLive();
            pcToast(`Placed {{${b.dataset.dmCol}}} merge placeholder on page!`);
          }));
        };
        csvBox.addEventListener('input', refreshPreview);
        bodyEl.querySelector('.dm-sample').addEventListener('click', () => { csvBox.value = sampleCsv; refreshPreview(); });
        bodyEl.querySelector('.dm-file').addEventListener('change', async (e) => {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          csvBox.value = await f.text();
          refreshPreview();
        });
        goBtn.addEventListener('click', async () => {
          const txt = csvBox.value;
          ov.remove();
          await runDataMergeBatch(txt);
        });
        refreshPreview();
        return;
      }

      if (tab === 'ai') {
        const pref = getAiPref();
        const initText = selText || 'Select any paragraph on your PressCraft page, or paste text here to get writing feedback and rewrites.';
        bodyEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:9px">
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
              <b style="font-size:11.5px;color:#0f766e">🤖 Engine:</b>
              <select class="ai-be" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit;min-width:190px"><option>Detecting Browser AI / Ollama / LM Studio / llama.cpp…</option></select>
              <select class="ai-mod" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:inherit;min-width:155px;display:none" title="Select local model"></select>
              <input type="text" class="ai-url" value="${(pref.customUrl || '').replace(/"/g, '&quot;')}" placeholder="Custom URL (opt.)" style="flex:1;min-width:130px;padding:4px 7px;border:1px solid #cbd5e1;border-radius:6px;font:11.5px system-ui">
              <button type="button" class="ai-probe" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-weight:600;cursor:pointer">🔍 Probe</button>
            </div>
            <textarea class="ai-in" rows="4" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #cbd5e1;border-radius:7px;font:12.5px/1.5 Georgia,serif">${initText.replace(/</g, '&lt;')}</textarea>
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
              <span style="font-size:11px;font-weight:700;color:#475569;margin-right:2px">Rewrite:</span>
              <button type="button" data-ai-act="polish" style="padding:4px 9px;border:0;border-radius:6px;background:#1e3a8a;color:#fff;font-weight:700;cursor:pointer">✨ Polish</button>
              <button type="button" data-ai-act="shorten" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-weight:600;cursor:pointer">✂️ Tighten</button>
              <button type="button" data-ai-act="legal" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-weight:600;cursor:pointer">⚖️ Legal</button>
              <button type="button" data-ai-act="editorial" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-weight:600;cursor:pointer">📰 Editorial</button>
              <button type="button" data-ai-act="academic" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-weight:600;cursor:pointer">🎓 Academic</button>
              <button type="button" data-ai-act="expand" style="padding:4px 9px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;font-weight:600;cursor:pointer">💡 Expand</button>
              <button type="button" data-ai-act="critique" style="padding:4px 9px;border:1px solid #0d9488;border-radius:6px;background:#f0fdfa;color:#0f766e;font-weight:700;cursor:pointer">🔍 Critique</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">
              <span style="font-size:11px;font-weight:700;color:#6d28d9;margin-right:2px">🧠 Thought &amp; Composition Help:</span>
              <button type="button" data-ai-act="brainstorm" style="padding:4px 9px;border:1px solid #c4b5fd;border-radius:6px;background:#f5f3ff;color:#5b21b6;font-weight:700;cursor:pointer">🧠 Brainstorm 3 Angles</button>
              <button type="button" data-ai-act="outline" style="padding:4px 9px;border:1px solid #c4b5fd;border-radius:6px;background:#f5f3ff;color:#5b21b6;font-weight:600;cursor:pointer">🪜 Outline Section</button>
              <button type="button" data-ai-act="bridge" style="padding:4px 9px;border:1px solid #c4b5fd;border-radius:6px;background:#f5f3ff;color:#5b21b6;font-weight:600;cursor:pointer">🔗 Transition Bridge</button>
              <button type="button" data-ai-act="questions" style="padding:4px 9px;border:1px solid #c4b5fd;border-radius:6px;background:#f5f3ff;color:#5b21b6;font-weight:600;cursor:pointer">❓ Ask Me Questions</button>
              <button type="button" data-ai-act="layout" style="padding:4px 9px;border:1px solid #f59e0b;border-radius:6px;background:#fef3c7;color:#92400e;font-weight:700;cursor:pointer">📐 Inspect Page Composition</button>
            </div>
            <div style="display:flex;gap:6px">
              <input type="text" class="ai-custom" placeholder="Or ask a custom writing question (e.g. 'Make this sound warmer for a community newsletter')…" style="flex:1;padding:5px 8px;border:1px solid #cbd5e1;border-radius:6px;font:inherit">
              <button type="button" class="ai-ask" style="padding:5px 12px;border:0;border-radius:6px;background:#0d9488;color:#fff;font-weight:700;cursor:pointer">▶ Ask AI</button>
            </div>
            <div class="ai-out-wrap" style="display:none;border:1px solid #bfdbfe;border-radius:8px;background:#f8fafc;padding:10px">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px">
                <b class="ai-eng" style="color:#1e40af;font-size:11.5px"></b>
                <div style="display:flex;gap:6px">
                  <button type="button" class="ai-cancel" style="display:none;padding:4px 9px;border:1px solid #fecaca;border-radius:6px;background:#fef2f2;color:#dc2626;font-weight:700;cursor:pointer">⏹ Cancel</button>
                  <button type="button" class="ai-ins-new" style="padding:4px 9px;border:1px solid #2563eb;border-radius:6px;background:#eff6ff;color:#1e40af;font-weight:700;cursor:pointer">+ Insert New Box</button>
                  <button type="button" class="ai-apply" style="padding:4px 10px;border:0;border-radius:6px;background:#16a34a;color:#fff;font-weight:700;cursor:pointer">✓ Replace Selected Text</button>
                </div>
              </div>
              <pre class="ai-fb" style="margin:0 0 8px;white-space:pre-wrap;font:12px/1.45 system-ui;color:#334155"></pre>
              <textarea class="ai-rw" rows="4" style="width:100%;box-sizing:border-box;padding:7px;border:1px solid #cbd5e1;border-radius:6px;font:12.5px/1.5 Georgia,serif;background:#fff"></textarea>
            </div>
          </div>
        `;
        const beSel = bodyEl.querySelector('.ai-be');
        const modSel = bodyEl.querySelector('.ai-mod');
        const urlInp = bodyEl.querySelector('.ai-url');
        const inBox = bodyEl.querySelector('.ai-in');
        const customInp = bodyEl.querySelector('.ai-custom');
        const outWrap = bodyEl.querySelector('.ai-out-wrap');
        const engEl = bodyEl.querySelector('.ai-eng');
        const cancelBtn = bodyEl.querySelector('.ai-cancel');
        const fbEl = bodyEl.querySelector('.ai-fb');
        const rwBox = bodyEl.querySelector('.ai-rw');
        let selectedModel = pref.model || '';
        let activeRunToken = 0, elapsedTimer = null;

        const stopTimer = () => {
          if (elapsedTimer) { clearInterval(elapsedTimer); elapsedTimer = null; }
          if (cancelBtn) cancelBtn.style.display = 'none';
        };
        if (cancelBtn) cancelBtn.addEventListener('click', () => {
          activeRunToken++;
          stopTimer();
          engEl.textContent = '⏹ Cancelled — switch to a faster model or Built-In Offline Coach.';
        });

        const syncModels = () => {
          const be = (aiBackends || []).find((x) => x.id === beSel.value);
          if (be && Array.isArray(be.models) && be.models.length) {
            modSel.style.display = 'inline-block';
            modSel.innerHTML = be.models.map((m) => `<option value="${m.replace(/"/g, '&quot;')}">${m}</option>`).join('');
            if (selectedModel && be.models.includes(selectedModel)) modSel.value = selectedModel;
            else { modSel.value = be.models[0]; selectedModel = be.models[0]; }
          } else {
            modSel.style.display = 'none';
          }
        };

        const refreshProbes = async () => {
          beSel.innerHTML = '<option>Probing Browser AI / Ollama / LM Studio / llama.cpp…</option>';
          aiBackends = await probeLocalAiBackends((urlInp.value || '').trim());
          beSel.innerHTML = aiBackends.map((b) => `<option value="${b.id}" ${(selectedBackendId === b.id) ? 'selected' : ''}>${b.label}</option>`).join('');
          if (!selectedBackendId && aiBackends.length) selectedBackendId = aiBackends[0].id;
          beSel.value = selectedBackendId;
          syncModels();
        };

        const runAction = async (act, customP) => {
          const txt = (inBox.value || '').trim();
          if (!txt) { pcToast('Enter or select a paragraph first.'); return; }
          const rawBe = (aiBackends || []).find((x) => x.id === beSel.value) || { id: 'offline', label: 'Offline Editorial Coach' };
          const be = Object.assign({}, rawBe, { model: (modSel.style.display !== 'none' && modSel.value) ? modSel.value : rawBe.model });
          const myToken = ++activeRunToken;
          stopTimer();
          outWrap.style.display = 'block';
          const startedAt = Date.now();
          const baseLbl = `Working with ${be.label}${be.model && be.model !== 'rule-engine' ? ' (' + be.model + ')' : ''}`;
          engEl.textContent = `${baseLbl}…`;
          if (be.id !== 'offline' && cancelBtn) {
            cancelBtn.style.display = 'inline-block';
            elapsedTimer = setInterval(() => {
              if (myToken !== activeRunToken) { stopTimer(); return; }
              engEl.textContent = `${baseLbl}… ${Math.floor((Date.now() - startedAt) / 1000)}s`;
            }, 1000);
          }
          fbEl.textContent = '';
          const res = await runLocalAiAssist(be, txt, act, customP);
          if (myToken !== activeRunToken) return;
          stopTimer();
          engEl.textContent = `✨ ${res.engine}`;
          fbEl.textContent = res.feedback || '';
          rwBox.value = res.rewrite || txt;
        };

        beSel.addEventListener('change', () => { selectedBackendId = beSel.value; syncModels(); saveAiPref({ backendId: selectedBackendId, model: selectedModel, customUrl: urlInp.value.trim() }); });
        modSel.addEventListener('change', () => { selectedModel = modSel.value; saveAiPref({ backendId: selectedBackendId, model: selectedModel, customUrl: urlInp.value.trim() }); });
        bodyEl.querySelector('.ai-probe').addEventListener('click', () => { saveAiPref({ backendId: selectedBackendId, model: selectedModel, customUrl: urlInp.value.trim() }); refreshProbes(); });
        bodyEl.querySelectorAll('[data-ai-act]').forEach((b) => b.addEventListener('click', () => runAction(b.dataset.aiAct, '')));
        bodyEl.querySelector('.ai-ask').addEventListener('click', () => runAction('custom', (customInp.value || '').trim()));
        bodyEl.querySelector('.ai-ins-new').addEventListener('click', () => {
          const rep = (rwBox.value || '').trim();
          const PC = window.PC;
          if (!rep || !PC || !PC.canvas || !window.fabric) return;
          const px = PC.px || ((mm) => mm * (300 / 25.4));
          const ptPx = PC.ptPx || ((pt) => pt * (300 / 72));
          const { c, fBody } = getActivePaletteColors();
          const tb = new fabric.Textbox(rep, { left: px(20), top: px(50), width: px(170), fontFamily: (PC.fam ? PC.fam(fBody) : fBody), fontSize: ptPx(10.5), fill: c.body, lineHeight: 1.5, kind: 'text', wrap: false });
          PC.canvas.add(tb);
          PC.canvas.setActiveObject(tb);
          PC.canvas.requestRenderAll();
          if (typeof PC.saveLive === 'function') PC.saveLive();
          updateStatusChip();
          pcToast('Inserted AI paragraph as a new editable box on page!');
          ov.remove();
        });
        bodyEl.querySelector('.ai-apply').addEventListener('click', () => {
          const rep = (rwBox.value || '').trim();
          if (!rep) return;
          if (replaceSelectedTextOnCanvas(rep)) {
            pcToast('Replaced selected text on PressCraft page!');
            ov.remove();
          } else {
            pcToast('Select a text box on the page first (or click "+ Insert New Box").');
          }
        });
        refreshProbes();
        return;
      }

      // Tab 6: Full Document Information, Syllable & Word Breakdown Sheet
      const m = computeDocumentMetrics();
      const readMin = Math.max(1, Math.ceil(m.words / 225));
      const speakMin = Math.max(1, Math.ceil(m.words / 130));
      const sents = Math.max(1, m.sentences);
      const wps = m.words ? (m.words / sents) : 0;
      const spw = m.words ? (m.syllables / m.words) : 0;
      const flesch = m.words ? Math.max(0, Math.min(100, Math.round(206.835 - 1.015 * wps - 84.6 * spw))) : 0;
      const fkGrade = m.words ? Math.max(0, (0.39 * wps + 11.8 * spw - 15.59)).toFixed(1) : '0.0';
      const easeLabel = flesch >= 70 ? 'Plain / Easy' : flesch >= 50 ? 'Standard Editorial' : flesch >= 30 ? 'Academic / Technical' : 'Dense / Legal';
      const allWords = m.rawTexts.join(' ').toLowerCase().match(/[a-z']+/g) || [];
      const uniqWords = new Set(allWords).size;
      const richPct = allWords.length ? Math.round((uniqWords / allWords.length) * 100) : 0;
      const pct = (n) => m.words ? Math.round((n / m.words) * 100) + '%' : '0%';
      const curDpi = (window.PC && window.PC.getDocDpi ? window.PC.getDocDpi() : 300) || 300;
      const curP = (window.PC && window.PC.doc && window.PC.doc.panels && window.PC.doc.panels[window.PC.cur || 0]) || { w: 215.9, h: 279.4 };
      const dimLine = `${(curP.w / 25.4).toFixed(2)}×${(curP.h / 25.4).toFixed(2)} in · ${curP.w.toFixed(0)}×${curP.h.toFixed(0)} mm · ${Math.round((curP.w / 25.4) * curDpi).toLocaleString()}×${Math.round((curP.h / 25.4) * curDpi).toLocaleString()} px @ ${curDpi} DPI`;

      const cards = [
        ['Words', m.words.toLocaleString()],
        ['Syllables', m.syllables.toLocaleString()],
        ['Sentences', m.sentences.toLocaleString()],
        ['Lines', m.lines.toLocaleString()],
        ['Paragraphs', m.paras.toLocaleString()],
        ['Pages', `${m.curPage} / ${m.pages}`],
        ['Chars / No Sp', `${m.chars.toLocaleString()} / ${m.charsNoSpace.toLocaleString()}`],
        ['Read / Speak', `~${readMin}m / ~${speakMin}m`],
      ];
      bodyEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="padding:7px 10px;border:1px solid #cbd5e1;border-radius:7px;background:#f8fafc;font-size:11.5px;color:#334155;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
            <span><b>Page Spec:</b> ${dimLine}</span>
            <span><b>Unique Words:</b> ${uniqWords.toLocaleString()} (${richPct}%)</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px">
            ${cards.map(([lbl, val]) => `
              <div style="padding:10px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;text-align:center">
                <div style="font-size:17px;font-weight:800;color:#1e3a8a">${val}</div>
                <div style="font-size:10.5px;color:#64748b;margin-top:2px">${lbl}</div>
              </div>
            `).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div style="padding:10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff">
              <b style="font-size:12px;color:#0f766e">📖 Syllable &amp; Word Breakdown</b>
              <div style="font-size:11.8px;color:#334155;margin-top:5px;line-height:1.6">
                <div>1-Syllable Words: <b>${m.syl1.toLocaleString()}</b> (${pct(m.syl1)})</div>
                <div>2-Syllable Words: <b>${m.syl2.toLocaleString()}</b> (${pct(m.syl2)})</div>
                <div>3+ Syllable (Complex): <b>${m.syl3p.toLocaleString()}</b> (${pct(m.syl3p)})</div>
                <div>Avg Syllables/Word: <b>${spw.toFixed(2)}</b> · Avg Words/Sent: <b>${wps.toFixed(1)}</b></div>
              </div>
            </div>
            <div style="padding:10px;border:1px solid #e2e8f0;border-radius:8px;background:#fff">
              <b style="font-size:12px;color:#1e3a8a">📊 Readability &amp; Document Index</b>
              <div style="font-size:11.8px;color:#334155;margin-top:5px;line-height:1.6">
                <div>Flesch Reading Ease: <b>${flesch}/100</b> (${easeLabel})</div>
                <div>Grade Level (FK): <b>Grade ${fkGrade}</b></div>
                <div style="display:flex;gap:5px;margin-top:6px;flex-wrap:wrap">
                  <button type="button" data-st-jump="glossary" style="padding:3px 8px;border:1px solid #93c5fd;border-radius:5px;background:#eff6ff;color:#1e40af;font-weight:700;cursor:pointer;font-size:11px">Glossary (${m.glossCount}) →</button>
                  <button type="button" data-st-jump="bib" style="padding:3px 8px;border:1px solid #ddd6fe;border-radius:5px;background:#f5f3ff;color:#5b21b6;font-weight:700;cursor:pointer;font-size:11px">Bib (${m.bibCount}) →</button>
                  <button type="button" data-st-jump="refs" style="padding:3px 8px;border:1px solid #bae6fd;border-radius:5px;background:#f0f9ff;color:#0369a1;font-weight:700;cursor:pointer;font-size:11px">Refs (${m.refCount}) →</button>
                  <button type="button" class="st-exp-md" style="padding:3px 8px;border:1px solid #16a34a;border-radius:5px;background:#f0fdf4;color:#166534;font-weight:700;cursor:pointer;font-size:11px">⬇️ Export .MD</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('[data-st-jump]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.stJump; renderBody(); }));
      const expBtn = bodyEl.querySelector('.st-exp-md');
      if (expBtn) expBtn.addEventListener('click', () => {
        const docNm = (window.PC && window.PC.doc && window.PC.doc.name) || 'Document';
        const toc = scanDocumentHeadings();
        const ix = scanIndexTerms(st.indexTerms);
        const md = [
          `# ${docNm} — Editorial Summary`,
          `- **Page Spec:** ${dimLine}`,
          `- **Counts:** ${m.words} words · ${m.syllables} syllables · ${m.sentences} sentences · ${m.lines} lines · ${m.paras} paragraphs · ${m.pages} pages`,
          `- **Readability:** Flesch ${flesch}/100 (${easeLabel}) · Grade ${fkGrade} · Unique Words ${uniqWords} (${richPct}%)`,
          '',
          toc.length ? '## Table of Contents\n' + toc.map((t) => `${t.level > 1 ? '  ' : ''}- ${t.title} (p. ${t.page})`).join('\n') : '',
          ix.length ? '\n## Index\n' + ix.map((e) => `- **${e.term}** — p. ${e.pages.join(', ') || '—'}`).join('\n') : '',
          st.glossary.length ? '\n## Glossary\n' + st.glossary.map((g) => `- **${g.term}** (p. ${g.page || 1}): ${g.def}`).join('\n') : '',
          st.bibliography.length ? '\n## Bibliography\n' + st.bibliography.map((b, i) => `${i + 1}. ${formatCitation(b, bibStyle)}`).join('\n') : '',
          st.references.length ? '\n## Cross-References\n' + st.references.map((r, i) => `[${i + 1}] "${r.anchor}"${r.jumpPage ? ` → p. ${r.jumpPage}` : ''}${r.explanation ? ` — ${r.explanation}` : ''}`).join('\n') : '',
        ].filter(Boolean).join('\n');
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = docNm.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-editorial.md';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        pcToast('Exported full Editorial Summary (.md)!');
      });
    }

    ov.querySelector('.ed-tabs').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-t]'); if (!b) return;
      tab = b.dataset.t;
      renderBody();
    });
    const useR = ov.querySelector('.ed-use-r');
    if (useR) useR.addEventListener('click', () => { tab = 'refs'; renderBody('', '', selText); });
    const useG = ov.querySelector('.ed-use-g');
    if (useG) useG.addEventListener('click', () => { tab = 'glossary'; renderBody(selText, '', ''); });
    const useB = ov.querySelector('.ed-use-b');
    if (useB) useB.addEventListener('click', () => { tab = 'bib'; renderBody('', selText, ''); });
    const useAi = ov.querySelector('.ed-use-ai');
    if (useAi) useAi.addEventListener('click', () => { tab = 'ai'; renderBody(); });
    ov.addEventListener('click', (e) => { if (e.target === ov || e.target.closest('.ed-x')) ov.remove(); });
    renderBody();
  }

  // ── Mount Compact, Space-Conservative Document Info, Unit/DPI Picker & Jump Counts in Bottom Status Bar ──
  const UNIT_KEY = 'pc-status-unit-v1';
  let activeUnit = (function () { try { return localStorage.getItem(UNIT_KEY) || 'in'; } catch (e) { return 'in'; } })();
  window._pcActiveUnit = activeUnit;

  function fmtSizeInUnit(wMm, hMm, unit, dpi) {
    const f = (n, dec) => Number(n.toFixed(dec)).toString();
    if (unit === 'mm') return `${Math.round(wMm)}×${Math.round(hMm)}`;
    if (unit === 'cm') return `${f(wMm / 10, 1)}×${f(hMm / 10, 1)}`;
    if (unit === 'px') return `${Math.round((wMm / 25.4) * dpi)}×${Math.round((hMm / 25.4) * dpi)}`;
    if (unit === 'pt') return `${Math.round((wMm / 25.4) * 72)}×${Math.round((hMm / 25.4) * 72)}`;
    return `${f(wMm / 25.4, 2)}×${f(hMm / 25.4, 2)}`;
  }

  let _chip = null;
  function ensureStatusChip() {
    const sb = document.querySelector('footer.statusbar, #status');
    if (!sb) return null;
    if (!_chip || !sb.contains(_chip)) {
      _chip = document.getElementById('pc-ed-metrics');
      if (!_chip) {
        if (!document.getElementById('pc-ed-status-css')) {
          const st = document.createElement('style');
          st.id = 'pc-ed-status-css';
          st.textContent = `
            #pc-ed-metrics{display:inline-flex;align-items:center;gap:4px;margin-left:auto;margin-right:6px;font:600 11px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;color:#f8fafc;white-space:nowrap}
            #pc-ed-metrics .ed-pill{padding:2px 6px;border:1px solid rgba(255,255,255,.22);border-radius:5px;background:rgba(255,255,255,.10);color:#f8fafc;font:inherit;cursor:pointer;transition:background .12s,border-color .12s}
            #pc-ed-metrics .ed-pill:hover{background:rgba(255,255,255,.22);border-color:rgba(255,255,255,.42)}
            #pc-ed-metrics select{padding:2px 5px;border:1px solid rgba(255,255,255,.24);border-radius:5px;background:rgba(255,255,255,.12);color:#f8fafc;font:600 10.5px/1.2 inherit;cursor:pointer}
            #pc-ed-metrics select:hover{background:rgba(255,255,255,.22)}
            #pc-ed-metrics select option{background:#0f172a;color:#f8fafc}
            #pc-ed-metrics .ed-sep{width:1px;height:13px;background:rgba(255,255,255,.22);margin:0 2px}
          `;
          document.head.appendChild(st);
        }
        _chip = document.createElement('div');
        _chip.id = 'pc-ed-metrics';
        _chip.innerHTML = `
          <span class="ed-sz" style="opacity:.95;font-variant-numeric:tabular-nums" title="Active Page Dimensions">8.5×11</span>
          <select id="pc-unit-sel" title="Measurement Unit (shows ONLY selected unit)">
            ${['in', 'mm', 'cm', 'px', 'pt'].map((u) => `<option value="${u}" ${u === activeUnit ? 'selected' : ''}>${u}</option>`).join('')}
          </select>
          <select id="pc-dpi-sel" title="Document Resolution (DPI)">
            ${[150, 300, 600, 1200, 2400].map((v) => `<option value="${v}" ${v === 300 ? 'selected' : ''}>${v} DPI</option>`).join('')}
          </select>
          <i class="ed-sep"></i>
          <button type="button" class="ed-w ed-pill" title="Words &amp; Syllables — Click for full Document Breakdown">0w · 0 syl</button>
          <button type="button" class="ed-pg ed-pill" title="Current / Total Pages — Click for Doc Stats">p.1/1</button>
          <button type="button" class="ed-g ed-pill" title="Glossary Entries — Click to jump to Glossary">G:0</button>
          <button type="button" class="ed-b ed-pill" title="Bibliography Citations — Click to jump to Bibliography">B:0</button>
          <button type="button" class="ed-r ed-pill" title="Cross-Linked References — Click to jump to References">R:0</button>
        `;
        _chip.querySelector('#pc-unit-sel').addEventListener('change', (e) => {
          activeUnit = e.target.value;
          window._pcActiveUnit = activeUnit;
          try { localStorage.setItem(UNIT_KEY, activeUnit); } catch (ex) { /* ignore */ }
          updateStatusChip();
          if (window.PC && window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps();
        });
        _chip.querySelector('#pc-dpi-sel').addEventListener('change', (e) => {
          const v = Number(e.target.value) || 300;
          if (window.PC && typeof window.PC.setDocDpi === 'function') window.PC.setDocDpi(v);
          updateStatusChip();
          if (window.PC && window.PC.ui && window.PC.ui.showProps) window.PC.ui.showProps();
        });
        _chip.querySelector('.ed-w').addEventListener('click', () => openGlossaryBibStudio('stats'));
        _chip.querySelector('.ed-pg').addEventListener('click', () => openGlossaryBibStudio('stats'));
        _chip.querySelector('.ed-g').addEventListener('click', () => openGlossaryBibStudio('glossary'));
        _chip.querySelector('.ed-b').addEventListener('click', () => openGlossaryBibStudio('bib'));
        _chip.querySelector('.ed-r').addEventListener('click', () => openGlossaryBibStudio('refs'));
      }
      sb.appendChild(_chip);
    }
    return _chip;
  }

  function updateStatusChip() {
    const el = ensureStatusChip();
    if (!el) return;
    const m = computeDocumentMetrics();
    const PC = window.PC;
    const curDpi = (PC && typeof PC.getDocDpi === 'function' ? PC.getDocDpi() : 300) || 300;
    const p = (PC && PC.doc && PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };
    const szEl = el.querySelector('.ed-sz');
    const dpiEl = el.querySelector('#pc-dpi-sel');
    if (szEl) szEl.textContent = fmtSizeInUnit(p.w, p.h, activeUnit, curDpi);
    if (dpiEl) {
      if (!Array.from(dpiEl.options).some((o) => Number(o.value) === curDpi)) {
        const opt = document.createElement('option'); opt.value = String(curDpi); opt.textContent = `${curDpi} DPI`;
        dpiEl.appendChild(opt);
      }
      dpiEl.value = String(curDpi);
    }
    const wEl = el.querySelector('.ed-w');
    const pgEl = el.querySelector('.ed-pg');
    const gEl = el.querySelector('.ed-g');
    const bEl = el.querySelector('.ed-b');
    const rEl = el.querySelector('.ed-r');
    if (wEl) wEl.textContent = `${m.selWords > 0 ? m.selWords + '/' : ''}${m.words.toLocaleString()}w · ${m.syllables.toLocaleString()} syl`;
    if (pgEl) pgEl.textContent = `p.${m.curPage}/${m.pages}`;
    if (gEl) gEl.textContent = `G:${m.glossCount}`;
    if (bEl) bEl.textContent = `B:${m.bibCount}`;
    if (rEl) rEl.textContent = `R:${m.refCount}`;
    refreshLiveStampsOnCanvas();
  }

  let _boundCanvas = null;
  let _deb = null;
  function scheduleUpdate() {
    clearTimeout(_deb);
    _deb = setTimeout(updateStatusChip, 160);
  }

  function bindLiveListeners() {
    const cv = window.PC && window.PC.canvas;
    if (cv && cv !== _boundCanvas) {
      _boundCanvas = cv;
      ['object:added', 'object:removed', 'object:modified', 'text:changed', 'selection:created', 'selection:updated', 'selection:cleared'].forEach((ev) => {
        if (typeof cv.on === 'function') cv.on(ev, scheduleUpdate);
      });
    }
    updateStatusChip();
  }

  function boot() {
    bindLiveListeners();
    setInterval(bindLiveListeners, 1200);
    // Also add quick "📚 Gloss & Bib" button into #pc-abdg-bar if present
    const addBarBtn = () => {
      const bar = document.getElementById('pc-abdg-bar');
      if (!bar || document.getElementById('pc-btn-glossbib')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'pc-btn-glossbib';
      btn.className = 'pc-abdg-span2';
      btn.title = 'Open Editorial Studio (TOC, Index, Glossary, Bib, Refs, LibraryCraft Proof, Smart Replace, Live Stamps, Data Merge & AI Coach)';
      btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg><span>Editorial · AI · Proof · Merge</span>';
      btn.addEventListener('click', () => openGlossaryBibStudio('glossary'));
      bar.appendChild(btn);
    };
    addBarBtn();
    setInterval(addBarBtn, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.PressCraftEditorialMetrics = {
    computeDocumentMetrics,
    updateStatusChip,
    openGlossaryBibStudio,
    insertSectionOntoPressCraft,
    scanDocumentHeadings,
    insertTocOntoPressCraft,
    scanIndexTerms,
    autoExtractIndexKeywords,
    insertIndexOntoPressCraft,
    jumpToDocumentSection,
    findReplaceMatches,
    executeSelectedReplacements,
    inflectWord,
    applyCaseRule,
    formatCitation,
    resolveLiveFieldTemplate,
    refreshLiveStampsOnCanvas,
    insertLiveStamp,
    parseCsvData,
    runDataMergeBatch,
    probeLocalAiBackends,
    runLocalAiAssist,
  };
})();
