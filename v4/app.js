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

  /* ---------- intake form: free check and orders of any quantity ---------- */
  var form = $('[data-intake]');
  if (form) {
    var C = window.LCD || { plans: {}, pack: { min: 5, each: 85 } };
    var done = $('[data-done]'), planSel = form.elements.plan, qtyIn = form.elements.qty, asinIn = form.elements.asin, submit = $('[data-submit]', form);
    var q = new URLSearchParams(location.search);
    var money = function (n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    var qty = function () { var n = parseInt(qtyIn.value, 10); return C.plans[planSel.value] ? Math.min(999, Math.max(1, isNaN(n) ? 1 : n)) : 1; };
    // Full Listing Briefs drop to the pack rate from five products up. Everything else is price x quantity.
    var each = function () { var p = C.plans[planSel.value]; return !p ? 0 : (planSel.value === 'bundle' && qty() >= C.pack.min ? C.pack.each : p.price); };
    var sum = function () { return qty() + ' x ' + money(each()) + ' = ' + money(qty() * each()); };
    var packRate = function () { return planSel.value === 'bundle' && qty() >= C.pack.min; };

    var show = function () {
      var p = C.plans[planSel.value], n = qty(), many = !!p && n > 1;
      $('[data-paid]', form).hidden = !p;
      $('[data-total]', form).textContent = p ? sum() : '';
      $('[data-rate]', form).textContent = p ? (packRate() ? 'Pack rate' : planSel.value === 'bundle' ? C.pack.min + ' or more: ' + money(C.pack.each) + ' each' : '') : '';
      $('[data-asin-label]', form).textContent = many ? 'ASINs or Amazon URLs, one per line' : 'ASIN or Amazon URL';
      asinIn.rows = many ? Math.min(8, Math.max(3, n)) : 1;
      asinIn.placeholder = many ? 'B0XXXXXXXX\nB0XXXXXXXX' : 'B0XXXXXXXX';
      $('[data-asin-hint]', form).hidden = !many;
      $('[data-plan-name]').textContent = p ? p.name : 'Free listing check';
      $('[data-plan-text]').textContent = p ? sum() + '. Pay securely on the next page.' : 'The top problem and one finished image card. By email.';
      submit.textContent = p ? 'Continue to payment' : 'Request my free check';
    };
    var setQty = function (n) { qtyIn.value = Math.min(999, Math.max(1, n)); show(); };
    // links from the pricing cards: ?plan=bundle, ?plan=aplus&qty=10. The old pack link means five full briefs.
    var want = q.get('plan'), wantQty = parseInt(q.get('qty'), 10);
    if (want === 'pack5') { want = 'bundle'; if (isNaN(wantQty)) wantQty = C.pack.min; }
    if (want && (C.plans[want] || want === 'check')) planSel.value = want;
    qtyIn.value = isNaN(wantQty) ? 1 : Math.min(999, Math.max(1, wantQty));
    planSel.addEventListener('change', show);
    qtyIn.addEventListener('input', show);
    qtyIn.addEventListener('blur', function () { setQty(qty()); });
    $('[data-less]', form).addEventListener('click', function () { setQty(qty() - 1); });
    $('[data-more]', form).addEventListener('click', function () { setQty(qty() + 1); });
    show();

    var asinOf = function (v) {
      v = v.trim();
      if (/^[A-Za-z0-9]{10}$/.test(v)) return v.toUpperCase();
      var m = /amazon\.[a-z.]+\/.*?(?:dp|gp\/product|gp\/aw\/d)\/([A-Za-z0-9]{10})/i.exec(v) || /(?:^|\/)(?:dp|product)\/([A-Za-z0-9]{10})(?:[/?]|$)/i.exec(v);
      return m ? m[1].toUpperCase() : '';
    };
    // one product per line; commas and spaces also split, so a pasted list works
    var entries = function () { return asinIn.value.split(/[\s,;]+/).filter(Boolean); };
    var asins = function () { var out = []; entries().forEach(function (x) { var a = asinOf(x); if (a && out.indexOf(a) < 0) out.push(a); }); return out; };
    var RULES = {
      asin: function () {
        var all = entries(), wrong = all.filter(function (x) { return !asinOf(x); });
        if (!all.length) return 'Enter a 10-character ASIN, or paste the Amazon link.';
        return wrong.length ? '“' + wrong[0].slice(0, 40) + '” is not an ASIN or Amazon link.' : '';
      },
      email: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.elements.email.value.trim()) ? '' : 'Enter an email address we can reply to.'; }
    };
    var mark = function (name, msg) {
      var box = $('[data-field="' + name + '"]', form), err = $('.err', box), ctl = $('input,textarea', box);
      err.textContent = msg; err.hidden = !msg;
      if (msg) ctl.setAttribute('aria-invalid', 'true'); else ctl.removeAttribute('aria-invalid');
      return !msg;
    };
    Object.keys(RULES).forEach(function (name) {
      var box = $('[data-field="' + name + '"]', form);
      // New errors only appear on submit. A shown error clears as soon as the answer is good, while typing,
      // so the layout never shifts under the pointer between two clicks.
      var recheck = function () { if (!$('.err', box).hidden) mark(name, RULES[name]()); };
      box.addEventListener('input', recheck); box.addEventListener('change', recheck);
    });

    // The backend: free checks go to /api/check, paid orders go to /api/order and on to the payment page.
    var API = String(C.api || '').replace(/\/+$/, '');
    var errBox = $('[data-form-err]', form);
    var showErr = function (msg) { errBox.textContent = msg; errBox.hidden = !msg; };
    var post = function (path, body) {
      return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d || {} }; }); });
    };
    var showDone = function (kicker, title, text, payUrl) {
      $('[data-done-kicker]').textContent = kicker;
      $('[data-done-title]').textContent = title;
      $('[data-done-text]').textContent = text;
      var pay = $('[data-pay]');
      if (payUrl) { pay.href = payUrl; pay.hidden = false; } else pay.hidden = true;
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
      done.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    };
    var NET = 'We could not reach our server. Please check your connection and try again.';

    // Returning from the payment page.
    if (q.get('paid') === '1') showDone('Payment', 'Thank you. Your payment went through.', 'We will email you about your brief.', '');

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      setQty(qty());
      showErr('');
      var bad = Object.keys(RULES).filter(function (name) { return !mark(name, RULES[name]()); });
      if (bad.length) {
        var box = $('[data-field="' + bad[0] + '"]', form), first = $('input,textarea', box);
        first.focus({ preventScroll: true }); box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      var p = C.plans[planSel.value], email = form.elements.email.value.trim();
      submit.disabled = true; submit.textContent = p ? 'Starting payment' : 'Sending';
      var restore = function () { submit.disabled = false; show(); };
      if (!p) {
        post('/api/check', { asin: asinIn.value.trim().slice(0, 500), email: email })
          .then(function (r) {
            if (r.ok && r.data.ok !== false) showDone('Sent', 'We have your request.', 'Your free listing check will come by email.', '');
            else showErr(r.data.error || 'We could not send your request. Please try again.');
          })
          .catch(function () { showErr(NET); })
          .then(restore);
        return;
      }
      post('/api/order', { plan: planSel.value, qty: qty(), asins: asinIn.value.trim().slice(0, 5000), email: email })
        .then(function (r) {
          if (r.ok && r.data.checkoutUrl) {
            var total = typeof r.data.amountUsd === 'number' ? ' Total: ' + money(r.data.amountUsd) + '.' : '';
            showDone('Order', 'Taking you to payment.', 'If the payment page does not open, use the button below.' + total, r.data.checkoutUrl);
            location.assign(r.data.checkoutUrl);
          } else showErr(r.data.error || 'Checkout could not be started. Please try again later.');
        })
        .catch(function () { showErr(NET); })
        .then(restore);
    });

    $('[data-edit]').addEventListener('click', function () { done.hidden = true; form.hidden = false; form.elements.asin.focus(); });
  }
})();
