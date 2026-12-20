/* Listing Creative Director. Small, dependency-free behaviour for every page. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  var btn = $('.menu-btn'), menu = $('#menu');
  if (btn && menu) {
    var setMenu = function (open) { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Close' : 'Menu'; };
    btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (ev) { if (ev.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });
  }

  /* ---------- hero board: category tabs ---------- */
  $$('[data-board]').forEach(function (board) {
    var tabs = $$('[role=tab]', board);
    var pick = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (ev) {
        var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
        if (d) { ev.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
        else if (ev.key === 'Home') { ev.preventDefault(); pick(tabs[0], true); }
        else if (ev.key === 'End') { ev.preventDefault(); pick(tabs[tabs.length - 1], true); }
      });
    });
  });

  /* ---------- the seven pains: one open at a time, and #pain-N links open their panel ---------- */
  var pains = $('[data-pains]');
  if (pains) {
    var items = $$('li[id^="pain-"]', pains);
    var openPain = function (li) {
      items.forEach(function (x) {
        var on = x === li, b = $('button', x), f = $('.fix', x);
        b.setAttribute('aria-expanded', String(on));
        if (on) f.setAttribute('data-on', ''); else f.removeAttribute('data-on');
      });
    };
    items.forEach(function (li) {
      $('button', li).addEventListener('click', function () {
        var isOpen = $('button', li).getAttribute('aria-expanded') === 'true';
        openPain(isOpen ? null : li);
      });
    });
    var fromHash = function () {
      var m = /^#pain-([1-7])$/.exec(location.hash);
      if (!m) return;
      var li = document.getElementById('pain-' + m[1]);
      openPain(li);
      // the panels above it may have just closed, so settle the scroll after the layout moves
      setTimeout(function () { li.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }, calm ? 0 : 520);
    };
    addEventListener('hashchange', fromHash); fromHash();
  }

  /* ---------- scroll reveal. Only blocks below the fold start hidden, and every one is always shown:
     when it scrolls in, when the page is jumped past it, or after a short safety delay. ---------- */
  var blocks = $$('[data-rv]');
  if (blocks.length && !calm && 'IntersectionObserver' in window) {
    var show = function (el) { if (!el.classList.contains('rv')) return; el.classList.add('rv-in'); el.classList.remove('rv'); };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        // on screen, or already scrolled past (an anchor jump): show it either way
        if (en.isIntersecting || en.boundingClientRect.top < 0) { show(en.target); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    blocks.forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add('rv'); io.observe(el); }
    });
    addEventListener('beforeprint', function () { blocks.forEach(show); });
    addEventListener('pagehide', function () { blocks.forEach(show); });
  }

  /* ---------- intake form: free check and orders ---------- */
  var form = $('[data-intake]');
  if (form) {
    var C = window.LCD || { plans: {} };
    var done = $('[data-done]'), planSel = form.elements.plan, submit = $('[data-submit]', form);
    var q = new URLSearchParams(location.search);
    var labelOf = function (id) { var p = C.plans[id]; return p ? p.name + ', $' + p.price : 'Free listing check'; };

    var showPlan = function () {
      var id = planSel.value, p = C.plans[id];
      $('[data-plan-name]').textContent = p ? p.name + ', $' + p.price : 'Free listing check';
      $('[data-plan-text]').textContent = p
        ? p.line + ' ' + (p.later ? C.founding + '. Then $' + p.later + '. ' : p.unit + '. ') + 'No payment is taken on this page. We reply with a payment link and a short list of what to send: label text, proof and brand rules. Your 48 hours start when both are in.'
        : 'Your first images against your closest rivals. You get the top problem and one finished image card. No card needed.';
      submit.textContent = p ? 'Send my order request' : 'Request my free check';
      $('[data-check-only]').hidden = !!p;
    };
    if (q.get('plan') && (C.plans[q.get('plan')] || q.get('plan') === 'check')) planSel.value = q.get('plan');
    planSel.addEventListener('change', showPlan); showPlan();

    var asinOf = function (v) {
      v = v.trim();
      if (/^[A-Za-z0-9]{10}$/.test(v)) return v.toUpperCase();
      var m = /amazon\.[a-z.]+\/.*?(?:dp|gp\/product|gp\/aw\/d)\/([A-Za-z0-9]{10})/i.exec(v) || /(?:^|\/)(?:dp|product)\/([A-Za-z0-9]{10})(?:[/?]|$)/i.exec(v);
      return m ? m[1].toUpperCase() : '';
    };
    var RULES = {
      asin: function (v) { return asinOf(v) ? '' : 'Enter a 10-character ASIN, or paste the product’s Amazon link.'; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address we can reply to.'; },
      products: function (v) { return v ? '' : 'Choose how many products you sell.'; },
      sales: function (v) { return v ? '' : 'Choose a sales range. “I’d rather not say” is fine.'; },
      designer: function (v) { return v ? '' : 'Choose who designs your images.'; },
      timing: function (v) { return v ? '' : 'Choose when you plan to update.'; }
    };
    var val = function (name) { var f = form.elements[name]; return f ? (f.value || '') : ''; };
    var mark = function (name, msg) {
      var box = $('[data-field="' + name + '"]', form), err = $('.err', box), ctl = $('input:not([type=radio]),select', box);
      err.textContent = msg; err.hidden = !msg;
      if (ctl) { if (msg) ctl.setAttribute('aria-invalid', 'true'); else ctl.removeAttribute('aria-invalid'); }
      return !msg;
    };
    Object.keys(RULES).forEach(function (name) {
      var box = $('[data-field="' + name + '"]', form);
      // New errors only appear on submit. A shown error clears as soon as the answer is good, while typing,
      // so the layout never shifts under the pointer between two clicks.
      var recheck = function () { if (!$('.err', box).hidden) mark(name, RULES[name](val(name))); };
      box.addEventListener('input', recheck); box.addEventListener('change', recheck);
    });

    var summary = function () {
      var lines = [
        'Listing Creative Director request',
        'Request: ' + labelOf(planSel.value),
        'ASIN: ' + asinOf(val('asin')),
        'Link or ASIN as typed: ' + val('asin').trim(),
        'Email: ' + val('email').trim(),
        'Products: ' + val('products'),
        'Monthly Amazon sales: ' + val('sales'),
        'Images designed by: ' + val('designer'),
        'Planned update: ' + val('timing'),
        'Monthly listing alerts: ' + (form.elements.alerts.checked ? 'Yes' : 'No')
      ];
      if (val('notes').trim()) lines.push('Notes: ' + val('notes').trim());
      if (/^[1-7]$/.test(q.get('pain') || '')) lines.push('Came from: pain ' + q.get('pain'));
      return lines.join('\n');
    };
    var payload = function () {
      return { request: planSel.value, asin: asinOf(val('asin')), listing: val('asin').trim(), email: val('email').trim(), products: val('products'), sales: val('sales'), designer: val('designer'), timing: val('timing'), alerts: form.elements.alerts.checked ? 'yes' : 'no', notes: val('notes').trim(), pain: q.get('pain') || '' };
    };
    var finish = function (sent) {
      var p = C.plans[planSel.value], text = summary();
      $('[data-summary]').textContent = text;
      $('[data-done-kicker]').textContent = sent ? 'Sent' : 'Ready to send';
      $('[data-done-title]').textContent = sent ? 'We have your request.' : 'Your request is ready.';
      $('[data-done-text]').textContent = sent
        ? (p ? 'We will reply with a payment link and the short intake list. Keep a copy if you like.' : 'We will reply by email, usually within one working day. Keep a copy if you like.')
        : (C.email ? 'Copy it and email it to ' + C.email + ', or open it in your email app.' : 'Copy it and send it to us by replying to the message that brought you here.') + (p ? ' We reply with a payment link and the short intake list.' : '');
      var mail = $('[data-mail]'), pay = $('[data-pay]');
      if (!sent && C.email) { mail.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(labelOf(planSel.value)) + '&body=' + encodeURIComponent(text); mail.hidden = false; } else mail.hidden = true;
      if (p && p.pay) { pay.href = p.pay; pay.hidden = false; } else pay.hidden = true;
      $('[data-copied]').textContent = '';
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
      done.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    };

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var bad = Object.keys(RULES).filter(function (name) { return !mark(name, RULES[name](val(name))); });
      if (bad.length) {
        var box = $('[data-field="' + bad[0] + '"]', form), first = $('input,select', box);
        first.focus({ preventScroll: true }); box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      if (!C.endpoint) return finish(false);
      submit.disabled = true; submit.textContent = 'Sending';
      fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload()) })
        .then(function (r) { finish(r.ok); })
        .catch(function () { finish(false); })
        .then(function () { submit.disabled = false; showPlan(); });
    });

    $('[data-copy]').addEventListener('click', function () {
      var text = $('[data-summary]').textContent, say = $('[data-copied]');
      var ok = function () { say.textContent = 'Copied.'; };
      var fallback = function () {
        var r = document.createRange(); r.selectNodeContents($('[data-summary]'));
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
        try { if (document.execCommand('copy')) return ok(); } catch (e) { /* fall through */ }
        say.textContent = 'The text is selected. Press Ctrl or Cmd and C to copy.';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
    });
    $('[data-edit]').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.asin.focus(); });
  }
})();
