(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* mobile menu */
  var mb = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) { menu.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.firstElementChild.textContent = open ? 'Close' : 'Menu'; }
  mb.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mb.focus(); } });
  document.addEventListener('click', function (e) { if (menu.classList.contains('open') && !e.target.closest('header.site')) setMenu(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  /* image viewer */
  $$('[data-viewer]').forEach(function (v) {
    var btns = $$('.thumbs button', v), shots = $$('.shot', v);
    function show(i, focus) {
      i = (i + btns.length) % btns.length;
      btns.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); });
      shots.forEach(function (s, j) { s.toggleAttribute('data-on', j === i); });
      var b = btns[i], t = b.parentNode;
      if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: b.offsetLeft - t.clientWidth / 2, behavior: 'smooth' });
      if (focus) b.focus({ preventScroll: true });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); });
      b.addEventListener('keydown', function (e) {
        var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); show(i + d, true); }
      });
    });
    var m = location.hash.match(/-image-(\d)$/); if (m && $(location.hash, v)) show(m[1] - 1);
  });

  /* copy one image card as plain text */
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.closest('.notes'), t = [$('.count', n).textContent + ', ' + $('.ask', n).textContent, 'Headline: ' + $('h3', n).textContent]
        .concat($$('dl>div', n).map(function (d) { return $('dt', d).textContent + ': ' + $('dd', d).innerText.replace(/\n/g, ', '); })).join('\n');
      function done(ok) { b.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy'; setTimeout(function () { b.textContent = 'Copy this card'; }, 1800); }
      function old() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); var ok = document.execCommand('copy'); a.remove(); done(ok); }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { done(true); }, old); else old();
    });
  });

  /* seven pains: side panel on desktop, accordion on small screens */
  var pl = $('[data-pains]');
  if (pl) {
    var pb = $$('button[aria-controls]', pl), small = matchMedia('(max-width:1020px)');
    pb.forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true', close = open && small.matches;
        if (open && !close) return;
        pb.forEach(function (x) { var on = x === b && !close; x.setAttribute('aria-expanded', on); $('#' + x.getAttribute('aria-controls')).toggleAttribute('data-on', on); });
        if (small.matches && !close) { var y = b.getBoundingClientRect().top; if (y < 70) scrollBy({ top: y - 84 }); }
      });
    });
    function openHash() { var h = location.hash.match(/^#pain-[1-7]$/); if (h) { var b = $(h[0]); if (b.getAttribute('aria-expanded') !== 'true') b.click(); b.scrollIntoView({ block: 'center' }); } }
    small.addEventListener('change', function () { if (!small.matches && !pb.some(function (b) { return b.getAttribute('aria-expanded') === 'true'; })) pb[0].click(); });
    addEventListener('hashchange', openHash); openHash();
  }

  /* listing check demo */
  var af = $('[data-asin-form]');
  if (af) {
    var input = $('#asin'), msg = $('.msg', af), picks = $$('.pick button'), reps = $$('.report');
    function pick(k, jump) {
      picks.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); });
      reps.forEach(function (r) { r.toggleAttribute('data-on', r.id === 'report-' + k); });
      var r = $('#report-' + k); input.value = r.dataset.asin; msg.textContent = 'Showing a sample check, below.';
      if (jump) { r.scrollIntoView({ block: 'start' }); $('h2', r).focus({ preventScroll: true }); }
    }
    picks.forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.k); }); });
    af.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = input.value.toUpperCase().match(/\bB0[A-Z0-9]{8}\b/);
      if (!m) { msg.textContent = 'That doesn’t look like an ASIN. It has 10 characters and starts with B0. You’ll find it in the product page link.'; input.focus(); return; }
      var hit = reps.filter(function (r) { return r.dataset.asin === m[0]; })[0];
      if (hit) { pick(hit.id.replace('report-', ''), true); return; }
      $('#free input[name=asin]').value = m[0];
      msg.innerHTML = m[0] + ' isn’t one of our samples. <a href="#free">Add your email and we’ll check it, free.</a>';
      $('#free').scrollIntoView(); $('#free input[name=email]').focus({ preventScroll: true });
    });
  }

  /* section nav in a sample brief */
  var toc = $('[data-toc]');
  if (toc && 'IntersectionObserver' in window) {
    var links = $$('a', toc), row = $('.wrap', toc);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { if (a.hash === '#' + en.target.id) { a.setAttribute('aria-current', 'true'); row.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' }); } else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    links.forEach(function (a) { io.observe($(a.hash)); });
  }
})();
