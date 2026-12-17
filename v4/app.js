(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* mobile menu */
  var mb = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) { menu.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.firstElementChild.textContent = open ? 'Close' : 'Menu'; }
  mb.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mb.focus(); } });
  document.addEventListener('click', function (e) { if (menu.classList.contains('open') && !e.target.closest('header.site')) setMenu(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, EASE = 'cubic-bezier(.16,1,.3,1)';

  /* storyboard wall: frames keep their job. A frame that changes place glides there while its old picture fades out */
  function rebuild(ol, htmls) {
    var box = {}, pics = {};
    $$('li', ol).forEach(function (li) { box[li.dataset.job] = li.getBoundingClientRect(); pics[li.dataset.job] = $('.pic', li).firstElementChild; });
    ol.innerHTML = htmls.join('');
    if (calm || !ol.animate) return;
    $$('li', ol).forEach(function (li, i) {
      var b = box[li.dataset.job], n = li.getBoundingClientRect(), wait = i * 28;
      if (!b) { li.animate([{ opacity: 0, transform: 'translateY(18px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 140 + wait, easing: EASE, fill: 'backwards' }); return; }
      if (b.left !== n.left || b.top !== n.top) {
        li.style.zIndex = 2;
        li.animate([{ transform: 'translate(' + (b.left - n.left) + 'px,' + (b.top - n.top) + 'px)' }, { transform: 'none' }], { duration: 850, delay: wait, easing: EASE, fill: 'backwards' }).onfinish = function () { li.style.zIndex = ''; };
      }
      var g = pics[li.dataset.job], now = $('.pic', li).firstElementChild;
      if (g && g.outerHTML !== now.outerHTML) {
        g.classList.add('ghost'); $('.pic', li).appendChild(g);
        g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: wait, easing: EASE, fill: 'both' }).onfinish = function () { g.remove(); };
      }
    });
  }

  /* one pill that slides under the active option */
  function pill(box) {
    var on = $('[aria-pressed=true]', box); if (!on || !on.offsetWidth) return;
    box.style.setProperty('--x', on.offsetLeft + 'px'); box.style.setProperty('--w', on.offsetWidth + 'px'); box.classList.add('slid');
  }
  var pills = $$('.switch3').filter(function (x) { return $('[aria-pressed]', x); });
  function pillAll() { pills.forEach(pill); }
  pillAll(); addEventListener('resize', pillAll); if (document.fonts) document.fonts.ready.then(pillAll);

  /* home hero: three sample products */
  var hw = $('[data-hero-wall]');
  if (hw) {
    var data = JSON.parse($('#wall-data').textContent), stage = $('.stage'), sw = $$('.switch3 button', stage), note = $('[data-note]');
    function heroTo(k) {
      sw.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); }); pillAll();
      rebuild(hw, data[k].html); note.innerHTML = data[k].note;
      if (!calm && note.animate) note.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: EASE });
    }
    sw.forEach(function (b) { b.addEventListener('click', function () { note.setAttribute('aria-live', 'polite'); if (b.getAttribute('aria-pressed') !== 'true') heroTo(b.dataset.k); }); });
    /* show the idea once: one lap through the products, and stop for good at the first touch, hover or key */
    var used = false; ['pointerdown', 'keydown', 'mouseover', 'focusin'].forEach(function (t) { stage.addEventListener(t, function () { used = true; }); });
    var lap = ['towel', 'board', 'dog'];
    function next() {
      if (used || !lap.length) return;
      var r = hw.getBoundingClientRect(); if (!document.hidden && r.bottom > 200 && r.top < innerHeight - 200) heroTo(lap.shift());
      setTimeout(next, 3800);
    }
    addEventListener('load', function () {
      if (!calm && !location.hash) setTimeout(next, 3200);
      /* fetch the other two sets once the page is quiet, so the switch is instant */
      setTimeout(function () { Object.keys(data).forEach(function (k) { data[k].html.join('').replace(/src="([^"]+)"/g, function (m, u) { new Image().src = u; }); }); }, 600);
    });
  }

  /* home planner: your product */
  var pw = $('[data-plan-wall]');
  if (pw && window.LCD) {
    var L = window.LCD, sec = $('#yours'), st = { kind: $('.shelf [aria-pressed=true]').dataset.kind, w: '', on: [] }, wbox = $('[data-worries]'), touched = false;
    var esc = function (t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    function lower(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
    function code() { return [st.kind].concat(st.w ? 'w-' + st.w : [], st.on).join(','); }
    function drawWorries() {
      wbox.innerHTML = [['', 'Not sure']].concat(L.KINDS[st.kind].frames.filter(function (f) { return f[1]; })).map(function (f) { return '<button type="button" data-w="' + f[0] + '" aria-pressed="' + (f[0] === st.w) + '">' + esc(f[1]) + '</button>'; }).join('');
    }
    function draw() {
      var K = L.KINDS[st.kind], p = L.plan(L.KINDS, L.TRAITS, st.kind, st.w, st.on);
      rebuild(pw, p.frames.map(function (x) { return '<li data-job="' + x.job + '" data-show="' + esc(x.show) + '"' + (x.tag ? ' class="marked"' : '') + '><div class="pic">' + L.frame(st.kind, x.sketch) + (x.tag ? '<span class="tag">' + x.tag + '</span>' : '') + '</div><p class="q">' + esc(x.q) + '</p></li>'; }));
      $$('.shelf button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kind === st.kind); });
      $$('.toggles input').forEach(function (c) { c.checked = st.on.indexOf(c.value) > -1; });
      var row = $('.shelf'), pick = $('.shelf [aria-pressed=true]'); if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: pick.offsetLeft - row.clientWidth / 2 + 52, behavior: touched ? 'smooth' : 'auto' });
      if (!touched) return;
      $('[data-say]').textContent = 'New plan for ' + K.noun + '. ' + p.frames.map(function (x, i) { return (i + 1) + ', ' + x.q; }).join(' ');
      var bits = [K.name].concat(p.worry ? lower(p.worry) : [], $$('.toggles input:checked').map(function (c) { return lower(c.nextElementSibling.textContent); }));
      $('#free input[name=outline]').value = bits.join('; ') + ' | ' + p.frames.map(function (x, i) { return (i + 1) + ' ' + x.q; }).join(' ');
      var at = $('.attached'); at.hidden = false; at.innerHTML = '<b>Your plan goes with this.</b> ' + esc(bits.join(', ')) + '.';
    }
    $$('.shelf button').forEach(function (b) { b.addEventListener('click', function () { touched = true; st.kind = b.dataset.kind; st.w = ''; drawWorries(); draw(); }); });
    wbox.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; touched = true; st.w = b.dataset.w; $$('button', wbox).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); draw(); });
    $$('.toggles input').forEach(function (c) { c.addEventListener('change', function () { touched = true; st.on = $$('.toggles input:checked').map(function (x) { return x.value; }); draw(); }); });
    $('[data-link]').addEventListener('click', function () { copyText(location.href.split('#')[0] + '#yours:' + code(), this); });
    draw();
    var fromHash = function () {
      var m = location.hash.match(/^#yours:(.+)$/); if (!m) return;
      var t = decodeURIComponent(m[1]).split(','); if (!Object.prototype.hasOwnProperty.call(L.KINDS, t[0])) return;
      var keys = L.TRAITS.map(function (x) { return x[0]; }); touched = true; st.kind = t[0]; st.w = '';
      t.slice(1).forEach(function (x) { if (/^w-/.test(x) && L.KINDS[st.kind].frames.some(function (f) { return f[0] === x.slice(2) && f[1]; })) st.w = x.slice(2); });
      st.on = keys.filter(function (x) { return t.indexOf(x) > 0; }); drawWorries(); draw(); sec.scrollIntoView();
    };
    addEventListener('hashchange', fromHash); fromHash();
  }

  function copyText(t, b) {
    var was = b.textContent;
    function done(ok) { b.textContent = ok ? 'Copied' : 'Couldn’t copy'; setTimeout(function () { b.textContent = was; }, 1800); }
    function old() { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); var ok = document.execCommand('copy'); a.remove(); done(ok); }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { done(true); }, old); else old();
  }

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
    function fromHash() { var m = location.hash.match(/-image-(\d)$/); if (m && $(location.hash, v)) { show(m[1] - 1); var t = $(location.hash); requestAnimationFrame(function () { t.scrollIntoView(); }); } }
    addEventListener('hashchange', fromHash); fromHash();
  });

  /* copy one image card as plain text */
  $$('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.closest('.notes');
      copyText([$('.count', n).textContent + ': ' + $('.ask', n).textContent, 'Headline: ' + $('h3', n).textContent, 'Why it’s here: ' + $('.because', n).lastChild.textContent.trim()]
        .concat($$('dl>div', n).map(function (d) { return $('dt', d).textContent + ': ' + $('dd', d).innerText.replace(/\n/g, ', '); })).join('\n'), b);
    });
  });

  /* seven pains: side panel on desktop, accordion on small screens */
  var pl = $('[data-pains]');
  if (pl) {
    var pb = $$('button[aria-controls]', pl), small = matchMedia('(max-width:1020px)');
    function mark() { var on = $('button[aria-expanded=true]', pl); if (!on || small.matches) return; pl.style.setProperty('--y', on.offsetTop + 'px'); pl.style.setProperty('--h', on.offsetHeight + 'px'); pl.style.setProperty('--w', on.offsetWidth + 'px'); pl.classList.add('ready'); }
    mark(); addEventListener('resize', mark); addEventListener('load', mark);
    pb.forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true', close = open && small.matches;
        if (open && !close) return;
        pb.forEach(function (x) { var on = x === b && !close; x.setAttribute('aria-expanded', on); $('#' + x.getAttribute('aria-controls')).toggleAttribute('data-on', on); }); mark();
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
      picks.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); }); pillAll();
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

  /* scroll fade-ups. Armed by the first scroll, and only for blocks still below the screen */
  if (!calm && 'IntersectionObserver' in window) {
    addEventListener('scroll', function () {
      var up = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); up.unobserve(en.target); setTimeout(function () { en.target.classList.remove('rv', 'in'); en.target.style.transitionDelay = ''; }, 1300); } }); }, { rootMargin: '0px 0px -6% 0px' });
      $$('.sec-head,.sec>.wrap>h2,.pains h2,.pain-list,.shelf,.planner>*,.three>*,.plans>*,.steps>*,.gates>*,.holds>*,.module,.free-grid>*,.closer .wrap,.result-fig,.forks>div').forEach(function (x) {
        if (x.getBoundingClientRect().top < innerHeight) return;
        x.classList.add('rv'); var n = $$('*', x.parentNode).filter(function (y) { return y.parentNode === x.parentNode; }).indexOf(x);
        if (x.matches('.three>*,.plans>*,.steps>*,.gates>*,.holds>*')) x.style.transitionDelay = n % 4 * 70 + 'ms'; up.observe(x);
      });
    }, { once: true, passive: true });
  }
})();
