/* Live Interactive Business Form Engine for PressCraft (presscraft-forms-engine.js)
 * Makes every Business Form (Invoice, Quote/Estimate, Work Order, Purchase Order,
 * Receipt, Timesheet, Expense Report) 100% functional with live auto-calculating
 * line items, subtotal/discount/tax/shipping/grand-total math, auto-incrementing
 * document numbers, payment terms + auto due dates, checkboxes, CSV export, and
 * 1-click 300-DPI placement directly onto the active PressCraft page. 100% offline. */
(function () {
  'use strict';
  if (window.PressCraftFormsEngine) return;

  const SEQ_KEY = 'pc-form-seq-v1';
  const FORM_TYPES = [
    { id: 'invoice',   name: 'Invoice',         prefix: 'INV', qtyLbl: 'Qty',   rateLbl: 'Unit Price', items: [
      { desc: 'Custom Editorial Layout & 300 DPI Prepress', qty: 1, rate: 450 },
      { desc: 'Archival Print Production (100lb Matte)',    qty: 250, rate: 2.40 },
      { desc: 'Foil Embossing & Bindery Finishing',         qty: 1, rate: 180 },
    ]},
    { id: 'quote',     name: 'Quote / Estimate', prefix: 'QT',  qtyLbl: 'Qty',   rateLbl: 'Est. Rate', items: [
      { desc: 'Brand Identity & 10-Color Palette System',   qty: 1, rate: 850 },
      { desc: 'Multi-Page Brochure & Catalog Design',       qty: 8, rate: 95 },
      { desc: 'Press Proofing & Color Calibration',         qty: 2, rate: 120 },
    ]},
    { id: 'workorder', name: 'Work Order',       prefix: 'WO',  qtyLbl: 'Hours', rateLbl: 'Labor Rate', items: [
      { desc: 'On-Site Equipment Inspection & Diagnostics', qty: 2, rate: 115 },
      { desc: 'Replacement Assembly & Calibration',         qty: 1, rate: 265 },
      { desc: 'Final Safety QA & Certification Sign-Off',   qty: 1, rate: 95 },
    ]},
    { id: 'po',        name: 'Purchase Order',   prefix: 'PO',  qtyLbl: 'Qty',   rateLbl: 'Unit Cost', items: [
      { desc: 'Archival Cotton Cover Stock (Case / 500)',   qty: 4, rate: 142 },
      { desc: 'Soy-Based Offset Process Ink Set (CMYK)',    qty: 2, rate: 88 },
      { desc: 'Brass Binding Screws & Corner Protectors',   qty: 10, rate: 14.5 },
    ]},
    { id: 'receipt',   name: 'Payment Receipt',  prefix: 'REC', qtyLbl: 'Qty',   rateLbl: 'Amount', items: [
      { desc: 'Studio Retainer & Print Production Deposit', qty: 1, rate: 650 },
      { desc: 'Rush 24-Hour Proofing Fee',                  qty: 1, rate: 75 },
    ]},
    { id: 'timesheet', name: 'Timesheet',        prefix: 'TS',  qtyLbl: 'Hours', rateLbl: 'Hourly Rate', items: [
      { desc: 'Mon — Typography & Grid Architecture',       qty: 7.5, rate: 85 },
      { desc: 'Tue — Illustration Plates & Image Wrap',     qty: 8.0, rate: 85 },
      { desc: 'Wed — Preflight, CMYK Audit & Client Proof', qty: 6.5, rate: 85 },
    ]},
    { id: 'expense',   name: 'Expense Report',   prefix: 'EXP', qtyLbl: 'Qty',   rateLbl: 'Cost', items: [
      { desc: 'Client Press Check Travel & Mileage',        qty: 1, rate: 64.50 },
      { desc: 'Specialty Paper Swatch Book & Samples',      qty: 2, rate: 29.00 },
      { desc: 'Courier Delivery — Archival Proofs',         qty: 1, rate: 42.00 },
    ]},
  ];

  function getSeqMap() {
    try { return JSON.parse(localStorage.getItem(SEQ_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function nextDocNum(prefix, bump) {
    const m = getSeqMap();
    const yr = new Date().getFullYear();
    const n = (Number(m[prefix]) || 1);
    if (bump) {
      m[prefix] = n + 1;
      try { localStorage.setItem(SEQ_KEY, JSON.stringify(m)); } catch (_) {}
    }
    return `${prefix}-${yr}-${String(n).padStart(4, '0')}`;
  }

  function addDaysIso(isoDate, days) {
    const d = isoDate ? new Date(isoDate + 'T12:00:00') : new Date();
    if (isNaN(d.getTime())) return '';
    d.setDate(d.getDate() + (Number(days) || 0));
    return d.toISOString().slice(0, 10);
  }

  function fmtMoney(n) {
    return '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getPalette() {
    const fallback = {
      primary: '#077568', secondary: '#0f766e', highlight: '#d97706',
      heading: '#0f172a', body: '#1e293b', muted: '#64748b',
      surface: '#f8fafc', paper: '#ffffff', border: '#cbd5e1', badgeInk: '#ffffff',
    };
    const fHead = 'Playfair Display', fBody = 'Georgia';
    return { c: fallback, fHead, fBody };
  }

  function openFormStudio() {
    const old = document.getElementById('pc-forms-ov');
    if (old) old.remove();

    const biz = (window.PressCraftPublisher && window.PressCraftPublisher.getProfile) ? window.PressCraftPublisher.getProfile() : {};
    const today = new Date().toISOString().slice(0, 10);
    const state = {
      type: 'invoice',
      docNum: nextDocNum('INV', false),
      issueDate: today,
      termsDays: 30,
      fromName: biz.org || 'Northstar Craft Studio',
      fromAddr: biz.addr || '420 Artisan Way · (555) 014-8920 · billing@northstar.studio',
      toName: 'Willow Creek Conservatory',
      toAddr: 'Attn: Elena Vasquez · 880 Botanical Ave, Suite 200',
      taxPct: 8.25,
      discPct: 0,
      shipping: 0,
      notes: 'Thank you for your business. Please reference the document number on all remittances.',
      optSig: true,
      optPaid: false,
      optBinder3: false,
      items: FORM_TYPES[0].items.map((x) => Object.assign({}, x)),
    };

    const ov = document.createElement('div');
    ov.id = 'pc-forms-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;font:12.5px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a';
    ov.innerHTML = `
      <div style="width:min(880px,96vw);max-height:90vh;background:#fff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 24px 60px rgba(15,23,42,.35);display:flex;flex-direction:column;overflow:hidden">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#0f172a;color:#f8fafc">
          <div style="display:inline-flex;align-items:center;gap:8px">
            <span style="width:22px;height:22px;border-radius:6px;background:#077568;display:grid;place-items:center;color:#fff">
              <svg viewBox="0 0 16 16" style="width:13px;height:13px;stroke:#fff;fill:none;stroke-width:1.9"><rect x="2.5" y="2" width="11" height="12" rx="1.4"/><path d="M5 5.5h6M5 8.5h6M5 11.5h3.5"/></svg>
            </span>
            <b style="font-size:13.5px">Live Functional Business Forms · Auto-Calc Studio</b>
          </div>
          <button type="button" class="fm-x" style="border:1px solid rgba(255,255,255,.22);border-radius:6px;background:rgba(255,255,255,.08);color:#f8fafc;padding:4px 10px;cursor:pointer;font-weight:600">✕ Close</button>
        </div>
        <div class="fm-types" style="display:flex;flex-wrap:wrap;gap:4px;padding:8px 14px;background:#f8fafc;border-bottom:1px solid #e2e8f0"></div>
        <div style="flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px">
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px">
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569"><b>Document #</b><input type="text" class="fm-num" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:600 12px Consolas,monospace"></label>
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569"><b>Issue Date</b><input type="date" class="fm-date" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui"></label>
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569"><b>Terms</b>
              <select class="fm-terms" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui">
                <option value="0">Due on Receipt</option>
                <option value="15">Net 15 Days</option>
                <option value="30" selected>Net 30 Days</option>
                <option value="60">Net 60 Days</option>
              </select>
            </label>
            <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569"><b>Due Date (Auto)</b><input type="text" class="fm-due" readonly style="padding:5px 7px;border:1px solid #e2e8f0;border-radius:6px;background:#f8fafc;font:600 12px system-ui;color:#077568"></label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div style="padding:8px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;display:flex;flex-direction:column;gap:4px">
              <b style="font-size:11px;color:#475569">FROM / ISSUER</b>
              <input type="text" class="fm-from" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:5px;font:600 12px system-ui">
              <input type="text" class="fm-from-a" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:5px;font:11.5px system-ui">
            </div>
            <div style="padding:8px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;display:flex;flex-direction:column;gap:4px">
              <b style="font-size:11px;color:#475569">BILL TO / RECIPIENT</b>
              <input type="text" class="fm-to" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:5px;font:600 12px system-ui">
              <input type="text" class="fm-to-a" style="padding:4px 7px;border:1px solid #cbd5e1;border-radius:5px;font:11.5px system-ui">
            </div>
          </div>
          <div style="border:1px solid #cbd5e1;border-radius:8px;overflow:hidden">
            <div style="display:grid;grid-template-columns:1fr 74px 96px 104px 32px;gap:6px;padding:6px 8px;background:#0f172a;color:#f8fafc;font-size:11px;font-weight:700">
              <span>Line Item Description</span><span class="fm-qlbl" style="text-align:right">Qty</span><span class="fm-rlbl" style="text-align:right">Unit Price</span><span style="text-align:right">Line Total</span><span></span>
            </div>
            <div class="fm-rows" style="display:flex;flex-direction:column"></div>
            <div style="padding:6px 8px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between">
              <button type="button" class="fm-add-row" style="padding:4px 10px;border:1px solid #077568;border-radius:5px;background:#f0fdfa;color:#077568;font-size:11.5px;font-weight:700;cursor:pointer">+ Add Line Item</button>
              <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:11.5px">
                <label>Disc % <input type="number" class="fm-disc" value="0" min="0" max="100" step="0.5" style="width:52px;padding:3px 5px;border:1px solid #cbd5e1;border-radius:5px"></label>
                <label>Tax % <input type="number" class="fm-tax" value="8.25" min="0" max="50" step="0.25" style="width:58px;padding:3px 5px;border:1px solid #cbd5e1;border-radius:5px"></label>
                <label>Shipping $ <input type="number" class="fm-ship" value="0" min="0" step="1" style="width:62px;padding:3px 5px;border:1px solid #cbd5e1;border-radius:5px"></label>
              </div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1.25fr 0.75fr;gap:10px;align-items:start">
            <div style="display:flex;flex-direction:column;gap:6px">
              <label style="display:flex;flex-direction:column;gap:2px;font-size:11px;color:#475569"><b>Notes / Payment Instructions</b>
                <textarea class="fm-notes" rows="2" style="padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font:12px system-ui;resize:vertical"></textarea>
              </label>
              <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:11.5px;color:#334155">
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="fm-sig" checked> Signature Block</label>
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="fm-paid"> Stamp "PAID"</label>
                <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="fm-b3"> 3-Hole Binder Safe Margin</label>
              </div>
            </div>
            <div class="fm-totals" style="padding:9px 12px;border:1px solid #99f6e4;border-radius:8px;background:#f0fdfa;display:flex;flex-direction:column;gap:4px;font-size:12px"></div>
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 14px;background:#f8fafc;border-top:1px solid #e2e8f0">
          <button type="button" class="fm-csv" style="padding:6px 11px;border:1px solid #cbd5e1;border-radius:6px;background:#fff;color:#334155;font-weight:600;cursor:pointer">Export CSV (Accounting)</button>
          <button type="button" class="fm-place" style="padding:7px 16px;border:0;border-radius:7px;background:#077568;color:#fff;font-weight:700;cursor:pointer">Place Functional Form on Page (300 DPI)</button>
        </div>
      </div>
    `;
    document.body.appendChild(ov);
    ov.querySelector('.fm-x').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };

    const numIn = ov.querySelector('.fm-num');
    const dateIn = ov.querySelector('.fm-date');
    const termsIn = ov.querySelector('.fm-terms');
    const dueIn = ov.querySelector('.fm-due');
    const fromIn = ov.querySelector('.fm-from');
    const fromAIn = ov.querySelector('.fm-from-a');
    const toIn = ov.querySelector('.fm-to');
    const toAIn = ov.querySelector('.fm-to-a');
    const discIn = ov.querySelector('.fm-disc');
    const taxIn = ov.querySelector('.fm-tax');
    const shipIn = ov.querySelector('.fm-ship');
    const notesIn = ov.querySelector('.fm-notes');
    const rowsEl = ov.querySelector('.fm-rows');
    const totEl = ov.querySelector('.fm-totals');
    const typesEl = ov.querySelector('.fm-types');

    function calcTotals() {
      const sub = state.items.reduce((s, r) => s + ((Number(r.qty) || 0) * (Number(r.rate) || 0)), 0);
      const disc = sub * ((Number(state.discPct) || 0) / 100);
      const taxable = Math.max(0, sub - disc);
      const tax = taxable * ((Number(state.taxPct) || 0) / 100);
      const ship = Number(state.shipping) || 0;
      const grand = taxable + tax + ship;
      return { sub, disc, tax, ship, grand };
    }

    function renderTotals() {
      const t = calcTotals();
      dueIn.value = addDaysIso(state.issueDate, state.termsDays);
      totEl.innerHTML = `
        <div style="display:flex;justify-content:space-between"><span>Subtotal</span><b>${fmtMoney(t.sub)}</b></div>
        ${t.disc > 0 ? `<div style="display:flex;justify-content:space-between;color:#b45309"><span>Discount (${state.discPct}%)</span><b>−${fmtMoney(t.disc)}</b></div>` : ''}
        <div style="display:flex;justify-content:space-between"><span>Tax (${state.taxPct}%)</span><b>${fmtMoney(t.tax)}</b></div>
        ${t.ship > 0 ? `<div style="display:flex;justify-content:space-between"><span>Shipping</span><b>${fmtMoney(t.ship)}</b></div>` : ''}
        <div style="display:flex;justify-content:space-between;margin-top:4px;padding-top:5px;border-top:1.5px solid #077568;font-size:14px;color:#077568"><b>GRAND TOTAL</b><b>${fmtMoney(t.grand)}</b></div>
      `;
    }

    function renderRows() {
      rowsEl.innerHTML = '';
      state.items.forEach((r, idx) => {
        const lineTot = (Number(r.qty) || 0) * (Number(r.rate) || 0);
        const row = document.createElement('div');
        row.style.cssText = 'display:grid;grid-template-columns:1fr 74px 96px 104px 32px;gap:6px;padding:5px 8px;border-top:1px solid #f1f5f9;align-items:center';
        row.innerHTML = `
          <input type="text" class="r-d" value="${String(r.desc || '').replace(/"/g, '&quot;')}" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:5px;font:12px system-ui">
          <input type="number" class="r-q" value="${r.qty}" min="0" step="0.5" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:5px;text-align:right;font:12px system-ui">
          <input type="number" class="r-r" value="${r.rate}" min="0" step="0.5" style="padding:4px 6px;border:1px solid #cbd5e1;border-radius:5px;text-align:right;font:12px system-ui">
          <span class="r-t" style="text-align:right;font:700 12px Consolas,monospace;color:#0f172a">${fmtMoney(lineTot)}</span>
          <button type="button" class="r-del" title="Remove row" style="border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:5px;height:24px;cursor:pointer">✕</button>
        `;
        row.querySelector('.r-d').oninput = (e) => { r.desc = e.target.value; };
        row.querySelector('.r-q').oninput = (e) => { r.qty = Number(e.target.value) || 0; row.querySelector('.r-t').textContent = fmtMoney(r.qty * r.rate); renderTotals(); };
        row.querySelector('.r-r').oninput = (e) => { r.rate = Number(e.target.value) || 0; row.querySelector('.r-t').textContent = fmtMoney(r.qty * r.rate); renderTotals(); };
        row.querySelector('.r-del').onclick = () => { state.items.splice(idx, 1); renderRows(); renderTotals(); };
        rowsEl.appendChild(row);
      });
    }

    function renderTypes() {
      typesEl.innerHTML = FORM_TYPES.map((ft) => `<button type="button" data-ft="${ft.id}" style="padding:4px 10px;border:1px solid ${state.type === ft.id ? '#077568' : '#cbd5e1'};border-radius:99px;background:${state.type === ft.id ? '#077568' : '#fff'};color:${state.type === ft.id ? '#fff' : '#334155'};font-size:11.5px;font-weight:700;cursor:pointer">${ft.name}</button>`).join('');
      typesEl.querySelectorAll('[data-ft]').forEach((b) => b.onclick = () => {
        const ft = FORM_TYPES.find((x) => x.id === b.dataset.ft);
        if (!ft) return;
        state.type = ft.id;
        state.docNum = nextDocNum(ft.prefix, false);
        state.items = ft.items.map((x) => Object.assign({}, x));
        numIn.value = state.docNum;
        ov.querySelector('.fm-qlbl').textContent = ft.qtyLbl;
        ov.querySelector('.fm-rlbl').textContent = ft.rateLbl;
        renderTypes(); renderRows(); renderTotals();
      });
    }

    numIn.value = state.docNum; dateIn.value = state.issueDate; termsIn.value = String(state.termsDays);
    fromIn.value = state.fromName; fromAIn.value = state.fromAddr;
    toIn.value = state.toName; toAIn.value = state.toAddr;
    discIn.value = state.discPct; taxIn.value = state.taxPct; shipIn.value = state.shipping;
    notesIn.value = state.notes;

    numIn.oninput = () => { state.docNum = numIn.value; };
    dateIn.oninput = () => { state.issueDate = dateIn.value; renderTotals(); };
    termsIn.onchange = () => { state.termsDays = Number(termsIn.value) || 0; renderTotals(); };
    fromIn.oninput = () => { state.fromName = fromIn.value; };
    fromAIn.oninput = () => { state.fromAddr = fromAIn.value; };
    toIn.oninput = () => { state.toName = toIn.value; };
    toAIn.oninput = () => { state.toAddr = toAIn.value; };
    discIn.oninput = () => { state.discPct = Number(discIn.value) || 0; renderTotals(); };
    taxIn.oninput = () => { state.taxPct = Number(taxIn.value) || 0; renderTotals(); };
    shipIn.oninput = () => { state.shipping = Number(shipIn.value) || 0; renderTotals(); };
    notesIn.oninput = () => { state.notes = notesIn.value; };
    ov.querySelector('.fm-sig').onchange = (e) => { state.optSig = e.target.checked; };
    ov.querySelector('.fm-paid').onchange = (e) => { state.optPaid = e.target.checked; };
    ov.querySelector('.fm-b3').onchange = (e) => { state.optBinder3 = e.target.checked; };
    ov.querySelector('.fm-add-row').onclick = () => { state.items.push({ desc: 'New Line Item', qty: 1, rate: 100 }); renderRows(); renderTotals(); };

    ov.querySelector('.fm-csv').onclick = () => {
      const t = calcTotals();
      const lines = ['Description,Qty,Rate,Total', ...state.items.map((r) => `"${String(r.desc || '').replace(/"/g, '""')}",${r.qty},${r.rate},${((Number(r.qty) || 0) * (Number(r.rate) || 0)).toFixed(2)}`), `"Subtotal",,,${t.sub.toFixed(2)}`, `"Tax (${state.taxPct}%)",,,${t.tax.toFixed(2)}`, `"GRAND TOTAL",,,${t.grand.toFixed(2)}`];
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
      a.download = `${state.docNum.replace(/[^a-z0-9_-]+/gi, '_')}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    };

    ov.querySelector('.fm-place').onclick = () => {
      const PC = window.PC;
      if (!PC || !PC.canvas || !window.fabric) return;
      const ft = FORM_TYPES.find((x) => x.id === state.type) || FORM_TYPES[0];
      nextDocNum(ft.prefix, true); // increment sequence for next document
      const cv = PC.canvas;
      const p = (PC.doc && PC.doc.panels && PC.doc.panels[PC.cur || 0]) || { w: 215.9, h: 279.4 };
      const px = PC.px || ((mm) => mm * (300 / 25.4));
      const ptPx = PC.ptPx || ((pt) => pt * (300 / 72));
      const fam = PC.fam || ((f) => f);
      const { c, fHead, fBody } = getPalette();
      const mL = state.optBinder3 ? 23 : 14, mR = 14, W = p.w - mL - mR;
      const t = calcTotals();

      cv.clear();
      cv.backgroundColor = c.paper;
      // Top Header Banner
      cv.add(new fabric.Rect({ left: 0, top: 0, width: px(p.w), height: px(34), fill: c.primary, selectable: true, name: 'Form Banner' }));
      cv.add(new fabric.Rect({ left: 0, top: px(34), width: px(p.w), height: px(2), fill: c.highlight, selectable: false }));
      cv.add(new fabric.Textbox(ft.name.toUpperCase(), { left: px(mL), top: px(7), width: px(W * 0.58), fontFamily: fam(fHead), fontSize: ptPx(20), fontWeight: 'bold', fill: c.badgeInk, name: 'Form Title' }));
      cv.add(new fabric.Textbox(`${state.fromName}\n${state.fromAddr}`, { left: px(mL), top: px(20), width: px(W * 0.65), fontFamily: fam(fBody), fontSize: ptPx(7.8), fill: '#e2e8f0', name: 'Issuer Info' }));
      cv.add(new fabric.Textbox(`${state.docNum}\nIssued: ${state.issueDate}\nDue: ${addDaysIso(state.issueDate, state.termsDays)}`, { left: px(mL + W * 0.64), top: px(7.5), width: px(W * 0.36), fontFamily: fam(fBody), fontSize: ptPx(8.5), fontWeight: 'bold', fill: c.badgeInk, textAlign: 'right', lineHeight: 1.38, name: 'Form Meta' }));

      // Bill To Box
      cv.add(new fabric.Rect({ left: px(mL), top: px(42), width: px(W), height: px(24), fill: c.surface, stroke: c.border, strokeWidth: Math.max(1, px(0.35)), rx: px(3), ry: px(3), name: 'Bill To Box' }));
      cv.add(new fabric.Textbox(`BILL TO / RECIPIENT\n${state.toName}\n${state.toAddr}`, { left: px(mL + 5), top: px(45), width: px(W - 10), fontFamily: fam(fBody), fontSize: ptPx(8.8), fill: c.body, lineHeight: 1.4, name: 'Recipient Info' }));

      // Auto-Calculated Line-Item Table
      const tblRows = [
        `${ft.name} Line Item | ${ft.qtyLbl} | ${ft.rateLbl} | Amount`,
        ...state.items.map((r) => `${r.desc || 'Item'} | ${r.qty} | ${fmtMoney(r.rate)} | ${fmtMoney((Number(r.qty) || 0) * (Number(r.rate) || 0))}`),
      ].join('\n');
      if (typeof PC.buildTable === 'function' && typeof PC.defaultTable === 'function') {
        const tbl = PC.buildTable(PC.defaultTable({
          w: W, rowH: 10, font: fBody, size: 8.8, header: true,
          headFill: c.primary, headInk: c.badgeInk, stripe: c.surface, cols: [52, 12, 18, 18], right: [1, 2, 3],
          text: tblRows,
        }));
        tbl.set({ left: px(mL), top: px(73), name: 'Form Line Items Table' });
        cv.add(tbl);
      }

      // Auto-Calculated Totals Summary Box
      const totY = Math.min(p.h - 86, 78 + (state.items.length + 1) * 10.5 + 8);
      const totW = 76;
      cv.add(new fabric.Rect({ left: px(mL + W - totW), top: px(totY), width: px(totW), height: px(36), fill: c.surface, stroke: c.primary, strokeWidth: Math.max(1, px(0.5)), rx: px(3), ry: px(3), name: 'Form Totals Card' }));
      const totLines = [
        `Subtotal:  ${fmtMoney(t.sub)}`,
        t.disc > 0 ? `Discount (${state.discPct}%):  -${fmtMoney(t.disc)}` : null,
        `Tax (${state.taxPct}%):  ${fmtMoney(t.tax)}`,
        t.ship > 0 ? `Shipping:  ${fmtMoney(t.ship)}` : null,
        `GRAND TOTAL:  ${fmtMoney(t.grand)}`,
      ].filter(Boolean).join('\n');
      cv.add(new fabric.Textbox(totLines, { left: px(mL + W - totW + 4), top: px(totY + 4), width: px(totW - 8), fontFamily: fam(fBody), fontSize: ptPx(9.2), fontWeight: 'bold', fill: c.heading, textAlign: 'right', lineHeight: 1.48, name: 'Form Grand Total' }));

      // Notes & Signature Block
      cv.add(new fabric.Textbox(`NOTES & TERMS\n${state.notes}`, { left: px(mL), top: px(totY + 2), width: px(W - totW - 8), fontFamily: fam(fBody), fontSize: ptPx(8.5), fill: c.muted, lineHeight: 1.45, name: 'Form Notes' }));
      if (state.optSig) {
        const sigY = p.h - 28;
        cv.add(new fabric.Line([px(mL), px(sigY), px(mL + 72), px(sigY)], { stroke: c.border, strokeWidth: Math.max(1, px(0.4)) }));
        cv.add(new fabric.Textbox('Authorized Signature', { left: px(mL), top: px(sigY + 2), width: px(72), fontFamily: fam(fBody), fontSize: ptPx(7.8), fill: c.muted }));
        cv.add(new fabric.Line([px(mL + 88), px(sigY), px(mL + 140), px(sigY)], { stroke: c.border, strokeWidth: Math.max(1, px(0.4)) }));
        cv.add(new fabric.Textbox('Date', { left: px(mL + 88), top: px(sigY + 2), width: px(52), fontFamily: fam(fBody), fontSize: ptPx(7.8), fill: c.muted }));
      }
      if (state.optPaid) {
        const paid = new fabric.Textbox('PAID', { left: px(mL + W * 0.36), top: px(totY + 4), width: px(46), fontFamily: fam(fHead), fontSize: ptPx(24), fontWeight: 'bold', fill: '#16a34a', textAlign: 'center', angle: -14, opacity: 0.72, name: 'PAID Stamp' });
        cv.add(paid);
      }

      cv.requestRenderAll();
      if (typeof PC.saveLive === 'function') PC.saveLive();
      ov.remove();
    };

    renderTypes(); renderRows(); renderTotals();
  }

  window.PressCraftFormsEngine = { open: openFormStudio, FORM_TYPES };
})();
