/* Listing Creative Director chat widget. Answers from site facts via lcd-api /api/chat. */
(function () {
  'use strict';
  if (window.__lcdChat) return;
  window.__lcdChat = true;
  var API = (window.LCD && window.LCD.api) || 'https://lcd-api-production.up.railway.app';
  var MAX = 500;

  var css = '' +
    '.lcdc-btn,.lcdc-panel,.lcdc-panel *{box-sizing:border-box}' +
    '.lcdc-btn{position:fixed;right:16px;bottom:16px;z-index:60;width:56px;height:56px;border-radius:50%;border:0;background:#111214;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.18);cursor:pointer;transition:none}' +
    '.lcdc-btn:focus-visible{outline:2px solid #15803d;outline-offset:3px}' +
    '.lcdc-btn svg{width:26px;height:26px}' +
    '.lcdc-panel{position:fixed;right:16px;bottom:84px;z-index:61;width:370px;max-width:calc(100vw - 32px);height:540px;max-height:calc(100dvh - 104px);background:#fff;border:1px solid #e7e6e1;border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.18);display:flex;flex-direction:column;overflow:hidden;font:400 15px/1.5 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;color:#111214}' +
    '.lcdc-panel[hidden]{display:none}' +
    '.lcdc-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #e7e6e1;background:#faf9f6}' +
    '.lcdc-head strong{display:block;font-size:15px}.lcdc-head span{display:block;font-size:12.5px;color:#55575e}' +
    '.lcdc-x{border:0;background:none;font-size:24px;line-height:1;color:#55575e;padding:4px 6px;cursor:pointer}' +
    '.lcdc-log{flex:1;min-height:0;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}' +
    '.lcdc-msg{flex-shrink:0;max-width:86%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.lcdc-msg a{color:#166534}' +
    '.lcdc-bot{align-self:flex-start;background:#f5f5f2;border-bottom-left-radius:4px}' +
    '.lcdc-user{align-self:flex-end;background:#15803d;color:#fff;border-bottom-right-radius:4px}' +
    '.lcdc-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}' +
    '.lcdc-chip{border:1px solid #d5d4ce;background:#fff;border-radius:99px;padding:6px 11px;font-size:13.5px;cursor:pointer}' +
    '.lcdc-chip:hover{border-color:#111214}' +
    '.lcdc-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #e7e6e1}' +
    '.lcdc-form input,.lcdc-hand input,.lcdc-hand textarea{width:100%;min-width:0;border:1px solid #d5d4ce;border-radius:10px;padding:10px 12px;font:inherit;font-size:16px;background:#fff}' +
    '.lcdc-send{border:0;border-radius:10px;background:#15803d;color:#fff;font-weight:600;padding:0 16px;cursor:pointer;min-height:44px}' +
    '.lcdc-send:disabled{opacity:.6;cursor:default}' +
    '.lcdc-human{align-self:flex-start;border:0;background:none;color:#166534;text-decoration:underline;font-size:13.5px;padding:0;cursor:pointer}' +
    '.lcdc-hand{align-self:stretch;border:1px solid #e7e6e1;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;background:#faf9f6}' +
    '.lcdc-hand p{margin:0;font-size:14px}' +
    '.lcdc-hand textarea{min-height:70px;resize:vertical}' +
    '.lcdc-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}' +
    '.lcdc-note{font-size:12px;color:#73757e;margin:0;padding:0 14px 8px}' +
    '@media(max-width:480px){.lcdc-btn{right:12px;bottom:12px;width:52px;height:52px}.lcdc-panel{right:8px;left:8px;bottom:max(74px,env(safe-area-inset-bottom));width:auto;max-width:none;height:auto;top:80px;max-height:none}}' +
    '@media(prefers-reduced-motion:reduce){.lcdc-btn{transition:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lcdc-btn';
  btn.setAttribute('aria-label', 'Open chat');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H8l-5 3 1.4-4.2A8 8 0 1 1 21 12z"/></svg>';

  var panel = document.createElement('section');
  panel.className = 'lcdc-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Chat with Listing Creative Director');
  panel.innerHTML =
    '<div class="lcdc-head"><div><strong>Questions? Ask here.</strong><span>Answers about our briefs, prices and delivery.</span></div><button type="button" class="lcdc-x" aria-label="Close chat">&times;</button></div>' +
    '<div class="lcdc-log" aria-live="polite"></div>' +
    '<p class="lcdc-note">Want a person? <button type="button" class="lcdc-human">Ask Vamsy by email</button></p>' +
    '<form class="lcdc-form"><label class="lcdc-hp" for="lcdc-in">Your question</label><input id="lcdc-in" maxlength="' + MAX + '" autocomplete="off" placeholder="Type your question"><button class="lcdc-send" type="submit">Send</button></form>';
  document.body.appendChild(btn);
  document.body.appendChild(panel);

  var log = panel.querySelector('.lcdc-log');
  var form = panel.querySelector('.lcdc-form');
  var input = panel.querySelector('#lcdc-in');
  var sendBtn = panel.querySelector('.lcdc-send');
  var history = [];
  var busy = false;
  var greeted = false;

  function linkify(el, text) {
    var re = /(https:\/\/listingcreativedirector\.com\/[^\s)]*)/g;
    var last = 0, m;
    while ((m = re.exec(text))) {
      el.appendChild(document.createTextNode(text.slice(last, m.index)));
      var a = document.createElement('a');
      var url = m[1].replace(/[.,]$/, '');
      a.href = url; a.textContent = url.replace('https://listingcreativedirector.com', '');
      el.appendChild(a);
      if (url.length < m[1].length) el.appendChild(document.createTextNode(m[1].slice(url.length)));
      last = m.index + m[1].length;
    }
    el.appendChild(document.createTextNode(text.slice(last)));
  }
  function add(role, text) {
    var d = document.createElement('div');
    d.className = 'lcdc-msg ' + (role === 'user' ? 'lcdc-user' : 'lcdc-bot');
    linkify(d, text);
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  function greet() {
    if (greeted) return;
    greeted = true;
    add('bot', 'Hi. Ask me about our briefs, prices, delivery or refunds.');
    var chips = document.createElement('div');
    chips.className = 'lcdc-chips';
    ['What does a brief cost?', 'What is in a brief?', 'How fast is delivery?', 'Can I see a sample?'].forEach(function (q) {
      var c = document.createElement('button');
      c.type = 'button'; c.className = 'lcdc-chip'; c.textContent = q;
      c.addEventListener('click', function () { chips.remove(); ask(q); });
      chips.appendChild(c);
    });
    log.appendChild(chips);
  }
  function open() {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', 'Close chat');
    greet();
    if (matchMedia('(min-width:481px)').matches) input.focus();
  }
  function close() {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open chat');
    btn.focus();
    avoid();
  }
  btn.addEventListener('click', function () { panel.hidden ? open() : close(); });
  panel.querySelector('.lcdc-x').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });

  function handoffForm(prefill) {
    var old = panel.querySelector('.lcdc-hand');
    if (old) { old.querySelector('input[type=email]').focus(); return; }
    var box = document.createElement('form');
    box.className = 'lcdc-hand';
    box.innerHTML = '<p>Leave your email and question. Vamsy will reply by email.</p>' +
      '<label class="lcdc-hp">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<input type="email" name="email" required placeholder="Your email" autocomplete="email" aria-label="Your email">' +
      '<textarea name="question" required maxlength="2000" placeholder="Your question" aria-label="Your question"></textarea>' +
      '<button class="lcdc-send" type="submit">Send to Vamsy</button>';
    var lastUser = history.filter(function (h) { return h.role === 'user'; }).pop();
    box.querySelector('textarea').value = prefill || (lastUser ? lastUser.text : '');
    log.appendChild(box);
    log.scrollTop = log.scrollHeight;
    box.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = box.querySelector('button');
      b.disabled = true;
      fetch(API + '/api/chat/handoff', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: box.querySelector('[name=email]').value, question: box.querySelector('textarea').value, website: box.querySelector('[name=website]').value, history: history.slice(-12), page: location.pathname })
      }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j.ok) { box.remove(); add('bot', 'Thanks. Your question is sent, and Vamsy will reply by email.'); }
          else { b.disabled = false; add('bot', (res.j && res.j.error) || 'We could not send your question right now. Please try again later.'); }
        })
        .catch(function () { b.disabled = false; add('bot', 'We could not send your question right now. Please try again later.'); });
    });
  }
  panel.querySelector('.lcdc-human').addEventListener('click', function () { handoffForm(); });

  function ask(text) {
    text = String(text || '').trim().slice(0, MAX);
    if (!text || busy) return;
    if (history.filter(function (h) { return h.role === 'user'; }).length >= 15) {
      add('bot', 'This chat is getting long. Leave your email and question below, and Vamsy will reply by email.');
      handoffForm(text);
      return;
    }
    busy = true; sendBtn.disabled = true;
    add('user', text);
    var typing = add('bot', '...');
    fetch(API + '/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: history.slice(-12) })
    }).then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        typing.remove();
        var reply = j.reply || j.error || 'I could not answer that here. Leave your email and question below, and Vamsy will reply by email.';
        add('bot', reply);
        history.push({ role: 'user', text: text });
        if (j.reply) history.push({ role: 'assistant', text: j.reply });
        if (j.handoff || !j.reply) handoffForm(text);
      })
      .catch(function () {
        typing.remove();
        add('bot', 'I could not answer that here. Leave your email and question below, and Vamsy will reply by email.');
        history.push({ role: 'user', text: text });
        handoffForm(text);
      })
      .then(function () { busy = false; sendBtn.disabled = false; });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = input.value;
    input.value = '';
    var chips = log.querySelector('.lcdc-chips');
    if (chips) chips.remove();
    ask(t);
  });

  /* Keep the bubble off any button or link that sits under it (for example the order button). */
  function avoid() {
    var els = Array.prototype.slice.call(document.querySelectorAll('a.btn, .btn, button, input[type=submit], [data-pay]'));
    els = els.filter(function(el){ return !el.closest('.lcdc-panel') && el !== btn; });
    var mobile = matchMedia('(max-width:480px)').matches;
    var base = mobile ? 12 : 16;
    var size = btn.offsetHeight || 52;
    var right = window.innerWidth - (mobile ? 12 : 16);
    var left = right - (btn.offsetWidth || 52);
    var rects = els.map(function(el){return el.getBoundingClientRect();}).filter(function(b){return b.width && b.height;});
    var bottom = base;
    var found = false;
    for (var n=0;n<20;n++) {
      var top = window.innerHeight - bottom - size;
      var end = window.innerHeight - bottom;
      var hit = rects.find(function(b){return b.right > left-4 && b.left < right+4 && b.bottom > top-4 && b.top < end+4;});
      if (!hit) { found=true; break; }
      bottom = window.innerHeight - hit.top + 10;
    }
    if (!found || window.innerHeight-bottom-size < 80) {
      btn.style.visibility='hidden';
    } else {
      btn.style.visibility='';
      btn.style.bottom=bottom+'px';
    }
  }

  var tick = false;
  function schedule() { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; avoid(); }); }
  if (window.MutationObserver) new MutationObserver(schedule).observe(document.body, { attributes: true, childList: true, subtree: true, attributeFilter: ['hidden', 'open'] });
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  addEventListener('load', schedule);
  schedule();
})();
