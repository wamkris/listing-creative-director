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
      $('[data-plan-text]').textContent = p ? sum() + '. No payment on this page.' : 'The top problem and one finished image card. By email.';
      submit.textContent = p ? 'Send my order request' : 'Request my free check';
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

    var summary = function () {
      var p = C.plans[planSel.value], list = asins(), n = qty();
      var lines = ['Listing Creative Director request', 'Request: ' + (p ? p.name : 'Free listing check')];
      if (p) {
        lines.push('Products: ' + n, 'Total: ' + sum() + (packRate() ? ' (pack rate)' : ''));
        lines.push((list.length === 1 ? 'ASIN' : 'ASINs') + (list.length !== n ? ' (' + list.length + ' of ' + n + (list.length < n ? ', rest to follow' : '') + ')' : '') + ': ' + list.join(', '));
      } else lines.push('ASIN: ' + list.join(', '));
      lines.push('Email: ' + form.elements.email.value.trim());
      if (/^[1-7]$/.test(q.get('pain') || '')) lines.push('Came from: pain ' + q.get('pain'));
      return lines.join('\n');
    };
    var payload = function () {
      var p = C.plans[planSel.value];
      return { request: planSel.value, products: qty(), each: each(), total: qty() * each(), asins: asins().join(', '), email: form.elements.email.value.trim(), pain: q.get('pain') || '', summary: p ? sum() : '' };
    };
    // A payment link is for one brief, or the five-brief pack. Any other quantity gets a link by reply.
    var payLink = function () {
      var p = C.plans[planSel.value];
      return !p ? '' : qty() === 1 ? p.pay : (planSel.value === 'bundle' && qty() === C.pack.min ? C.pack.pay : '');
    };
    var finish = function (sent) {
      var p = C.plans[planSel.value], text = summary();
      $('[data-summary]').textContent = text;
      $('[data-done-kicker]').textContent = sent ? 'Sent' : 'Ready to send';
      $('[data-done-title]').textContent = sent ? 'We have your request.' : 'Your request is ready.';
      $('[data-done-text]').textContent = sent
        ? (p ? 'We will reply with a payment link.' : 'We will reply by email.')
        : (C.email ? 'Copy it and email it to ' + C.email + '.' : 'Copy it and reply to the message that brought you here.');
      var mail = $('[data-mail]'), pay = $('[data-pay]');
      if (!sent && C.email) { mail.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent(p ? p.name + ', ' + sum() : 'Free listing check') + '&body=' + encodeURIComponent(text); mail.hidden = false; } else mail.hidden = true;
      if (payLink()) { pay.href = payLink(); pay.hidden = false; } else pay.hidden = true;
      $('[data-copied]').textContent = '';
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
      done.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    };

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      setQty(qty());
      var bad = Object.keys(RULES).filter(function (name) { return !mark(name, RULES[name]()); });
      if (bad.length) {
        var box = $('[data-field="' + bad[0] + '"]', form), first = $('input,textarea', box);
        first.focus({ preventScroll: true }); box.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      if (!C.endpoint) return finish(false);
      submit.disabled = true; submit.textContent = 'Sending';
      fetch(C.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload()) })
        .then(function (r) { finish(r.ok); })
        .catch(function () { finish(false); })
        .then(function () { submit.disabled = false; show(); });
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
