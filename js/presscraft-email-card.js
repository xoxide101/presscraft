/* PressCraft Email Card Generator & Sender (js/presscraft-email-card.js)
 * Turns any PressCraft page / Email Card into a crisp, responsive, email-client-safe HTML Email Card
 * (Gmail, Outlook, Apple Mail, Thunderbird) + downloadable PNG + Copy HTML + mailto launch.
 * 100% offline. */
(function (root) {
  'use strict';

  const MODAL_ID = 'pc-email-card-ov';

  function esc(s) {
    return String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  }

  function renderCardPng(targetWidthPx = 600) {
    const PC = root.PC;
    const c = PC && PC.canvas;
    if (!c) return '';
    try {
      const prevZoom = c.getZoom ? c.getZoom() : 1;
      const w = c.getWidth() / prevZoom;
      const mult = Math.max(0.5, Math.min(3, targetWidthPx / Math.max(100, w)));
      return c.toDataURL({ format: 'png', multiplier: mult });
    } catch {
      try { return document.getElementById('c').toDataURL('image/png'); } catch { return ''; }
    }
  }

  function buildEmailHtml(opts) {
    const bgMap = {
      dark: { outer: '#0f172a', card: '#1e293b', text: '#e2e8f0', muted: '#94a3b8', btn: '#0d7377' },
      ivory: { outer: '#f5f0e6', card: '#ffffff', text: '#1e293b', muted: '#64748b', btn: '#0d7377' },
      white: { outer: '#f1f5f9', card: '#ffffff', text: '#0f172a', muted: '#475569', btn: '#0f766e' },
      teal: { outer: '#0b2528', card: '#ffffff', text: '#0f172a', muted: '#475569', btn: '#0d7377' },
    };
    const pal = bgMap[opts.theme] || bgMap.ivory;
    const w = Math.max(480, Math.min(760, Number(opts.widthPx) || 600));
    const safeMsg = esc(opts.message || '').replace(/\r?\n/g, '<br>');
    const ctaHtml = opts.ctaText && opts.ctaUrl
      ? `<tr><td align="center" style="padding:14px 28px 24px"><a href="${esc(opts.ctaUrl)}" style="display:inline-block;background:${pal.btn};color:#ffffff;text-decoration:none;font:600 14px/1 system-ui,-apple-system,Segoe UI,Arial,sans-serif;padding:12px 26px;border-radius:6px">${esc(opts.ctaText)}</a></td></tr>`
      : '';

    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(opts.subject || 'PressCraft Email Card')}</title>
</head>
<body style="margin:0;padding:24px 12px;background:${pal.outer};font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${pal.outer}">
    <tr>
      <td align="center">
        <table role="presentation" width="${w}" cellspacing="0" cellpadding="0" border="0" style="max-width:${w}px;width:100%;background:${pal.card};border-radius:10px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,0.18)">
          <tr>
            <td style="padding:0;line-height:0">
              <img src="${opts.imgSrc}" alt="${esc(opts.subject || 'Greeting Card')}" width="${w}" style="display:block;width:100%;height:auto;border:0">
            </td>
          </tr>
          ${safeMsg ? `<tr><td style="padding:22px 28px ${ctaHtml ? '8px' : '24px'};color:${pal.text};font-size:15px;line-height:1.55">${safeMsg}</td></tr>` : ''}
          ${ctaHtml}
          <tr>
            <td align="center" style="padding:10px 20px 16px;color:${pal.muted};font-size:11px;border-top:1px solid rgba(148,163,184,0.2)">
              Created with PressCraft Studio
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  function downloadFile(name, content, mime) {
    const a = document.createElement('a');
    if (typeof content === 'string' && content.startsWith('data:')) {
      a.href = content;
    } else {
      a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    }
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { if (!String(content).startsWith('data:')) URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  function toast(msg) {
    const old = document.getElementById('pc-ec-toast');
    if (old) old.remove();
    const d = document.createElement('div');
    d.id = 'pc-ec-toast';
    d.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0d7377;color:#fff;padding:8px 16px;border-radius:8px;font:600 12px/1.2 system-ui,sans-serif;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.45)';
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 2500);
  }

  function open() {
    const old = document.getElementById(MODAL_ID);
    if (old) old.remove();

    const state = {
      to: '',
      subject: 'A Special Card for You',
      message: 'Warm wishes! Open this card to see your personal note and event details.',
      ctaText: 'View Details / RSVP',
      ctaUrl: '',
      theme: 'ivory',
      widthPx: 600,
    };

    const ov = document.createElement('div');
    ov.id = MODAL_ID;
    ov.style.cssText = 'position:fixed;inset:0;z-index:99988;background:rgba(15,23,42,.76);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#e2e8f0';
    ov.innerHTML = `
      <div style="width:min(1040px,96vw);height:min(760px,93vh);background:#1b2028;border:1px solid #334155;border-radius:10px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.6)">
        <div style="height:46px;background:#14181f;border-bottom:1px solid #2d3640;display:flex;align-items:center;gap:8px;padding:0 14px;flex-shrink:0">
          <strong style="font-size:13.5px;color:#f8fafc">✉ Email Card Generator &amp; Sender</strong>
          <span style="font-size:11px;color:#5eead4">Responsive HTML Email + Embedded E-Card PNG</span>
          <div style="flex:1"></div>
          <button type="button" id="ec-dl-png" class="pc-pro-btn" style="height:28px;padding:0 10px">⬇ E-Card PNG</button>
          <button type="button" id="ec-copy-html" class="pc-pro-btn" style="height:28px;padding:0 10px">📋 Copy HTML</button>
          <button type="button" id="ec-dl-html" class="pc-pro-btn pri" style="height:28px;padding:0 11px">⬇ Download Email HTML</button>
          <button type="button" id="ec-mailto" class="pc-pro-btn" style="height:28px;padding:0 10px">✉ Open Mail App</button>
          <button type="button" id="ec-close" class="pc-pro-btn" style="height:28px;padding:0 9px">✕</button>
        </div>
        <div style="flex:1;min-height:0;display:flex;overflow:hidden">
          <aside style="width:320px;flex-shrink:0;background:#171c23;border-right:1px solid #2d3640;padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;font-size:11.5px">
            <label style="display:flex;flex-direction:column;gap:4px"><span>Recipient Email (optional)</span><input id="ec-to" type="email" placeholder="friend@example.com" style="height:30px;border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:0 8px"></label>
            <label style="display:flex;flex-direction:column;gap:4px"><span>Email Subject</span><input id="ec-sub" type="text" value="${esc(state.subject)}" style="height:30px;border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:0 8px"></label>
            <label style="display:flex;flex-direction:column;gap:4px"><span>Personal Message (below card image)</span><textarea id="ec-msg" rows="4" style="border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:7px 8px;font:inherit;resize:vertical">${esc(state.message)}</textarea></label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
              <label style="display:flex;flex-direction:column;gap:4px"><span>Email Width</span>
                <select id="ec-w" style="height:30px;border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:0 6px">
                  <option value="600" selected>600 px (Standard)</option>
                  <option value="640">640 px (Wide)</option>
                  <option value="720">720 px (HD)</option>
                </select>
              </label>
              <label style="display:flex;flex-direction:column;gap:4px"><span>Backdrop Theme</span>
                <select id="ec-theme" style="height:30px;border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:0 6px">
                  <option value="ivory" selected>Warm Ivory</option>
                  <option value="dark">Studio Dark</option>
                  <option value="teal">Deep Teal</option>
                  <option value="white">Clean White</option>
                </select>
              </label>
            </div>
            <label style="display:flex;flex-direction:column;gap:4px"><span>Action Button Label (optional)</span><input id="ec-cta-t" type="text" value="${esc(state.ctaText)}" style="height:30px;border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:0 8px"></label>
            <label style="display:flex;flex-direction:column;gap:4px"><span>Action Button Link URL (optional)</span><input id="ec-cta-u" type="url" placeholder="https://..." style="height:30px;border-radius:5px;border:1px solid #364152;background:#101419;color:#f8fafc;padding:0 8px"></label>
            <p style="margin:2px 0 0;color:#94a3b8;font-size:11px;line-height:1.4">Generates a self-contained HTML email with your PressCraft page embedded as a crisp PNG. Paste or attach directly in Gmail, Outlook, or Apple Mail.</p>
          </aside>
          <section style="flex:1;min-width:0;background:#0f1317;display:flex;flex-direction:column">
            <div style="height:30px;background:#161b21;border-bottom:1px solid #2d3640;display:flex;align-items:center;padding:0 12px;font-size:11px;color:#94a3b8">Live Email Client Preview</div>
            <iframe id="ec-prev" style="flex:1;width:100%;border:0;background:#fff" title="Email Card Preview"></iframe>
          </section>
        </div>
      </div>`;
    document.body.appendChild(ov);

    let pngUrl = renderCardPng(state.widthPx);
    const prevFrame = ov.querySelector('#ec-prev');
    function refresh() {
      const html = buildEmailHtml({ ...state, imgSrc: pngUrl });
      prevFrame.srcdoc = html;
      return html;
    }

    ov.querySelector('#ec-to').oninput = (e) => { state.to = e.target.value.trim(); };
    ov.querySelector('#ec-sub').oninput = (e) => { state.subject = e.target.value; refresh(); };
    ov.querySelector('#ec-msg').oninput = (e) => { state.message = e.target.value; refresh(); };
    ov.querySelector('#ec-w').onchange = (e) => { state.widthPx = Number(e.target.value) || 600; pngUrl = renderCardPng(state.widthPx); refresh(); };
    ov.querySelector('#ec-theme').onchange = (e) => { state.theme = e.target.value; refresh(); };
    ov.querySelector('#ec-cta-t').oninput = (e) => { state.ctaText = e.target.value; refresh(); };
    ov.querySelector('#ec-cta-u').oninput = (e) => { state.ctaUrl = e.target.value.trim(); refresh(); };

    ov.querySelector('#ec-dl-png').onclick = () => {
      const slug = (state.subject || 'email-card').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      downloadFile(`${slug}.png`, pngUrl, 'image/png');
      toast('Downloaded E-Card PNG');
    };
    ov.querySelector('#ec-dl-html').onclick = () => {
      const slug = (state.subject || 'email-card').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      downloadFile(`${slug}.html`, refresh(), 'text/html');
      toast('Downloaded responsive Email Card HTML');
    };
    ov.querySelector('#ec-copy-html').onclick = async () => {
      try { await navigator.clipboard.writeText(refresh()); toast('Copied Email Card HTML to clipboard'); }
      catch { toast('Clipboard blocked — use Download Email HTML'); }
    };
    ov.querySelector('#ec-mailto').onclick = () => {
      const url = `mailto:${encodeURIComponent(state.to)}?subject=${encodeURIComponent(state.subject)}&body=${encodeURIComponent(state.message + '\n\n(Attach the downloaded E-Card PNG or HTML file)')}`;
      window.open(url, '_blank');
    };
    ov.querySelector('#ec-close').onclick = () => ov.remove();
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };

    refresh();
  }

  function attachButton() {
    const bar = document.getElementById('pc-pro-bar');
    if (!bar || document.getElementById('pc-btn-emailcard')) return !!document.getElementById('pc-btn-emailcard');
    const b = document.createElement('button');
    b.id = 'pc-btn-emailcard';
    b.type = 'button';
    b.className = 'pc-pro-btn';
    b.textContent = '✉ Email Card';
    b.title = 'Generate & Send this page as a responsive HTML Email Card + PNG';
    b.onclick = open;
    const sp = bar.querySelector('.pc-pro-sp');
    if (sp) bar.insertBefore(b, sp);
    else bar.appendChild(b);
    return true;
  }

  const boot = setInterval(() => { if (attachButton()) clearInterval(boot); }, 350);
  root.PressCraftEmailCard = { v: 1, open, buildEmailHtml };
})(typeof window !== 'undefined' ? window : globalThis);
