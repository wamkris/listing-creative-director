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

  /* storyboard wall: frames keep their job. A frame that changes place glides there (FLIP), its old picture fades out over the new one,
     new frames rise in, and the frame that just became the highlighted one gets the ring. All in one short stagger */
  function rebuild(ol, htmls, always) {
    var was = {};
    $$('li', ol).forEach(function (li) { var t = $('.tag', li); was[li.dataset.job] = { box: li.getBoundingClientRect(), pic: $('.pic', li).firstElementChild, q: $('.q', li).textContent, sig: (li.classList.contains('marked') ? 'm' : '') + (t ? t.textContent : '') }; });
    ol.innerHTML = htmls.join('');
    if (calm || !ol.animate) return;
    $$('li', ol).forEach(function (li, i) {
      var o = was[li.dataset.job], n = li.getBoundingClientRect(), wait = i * 35, t = $('.tag', li), q = $('.q', li), pic = $('.pic', li), now = pic.firstElementChild;
      var fresh = !o || o.sig !== (li.classList.contains('marked') ? 'm' : '') + (t ? t.textContent : '');
      if (li.classList.contains('marked') && (always || fresh)) { li.classList.add('ring'); li.style.setProperty('--d', wait + 280 + 'ms'); }
      if (t && fresh) { t.classList.add('pop'); t.style.animationDelay = wait + 340 + 'ms'; }
      if (!o) { li.animate([{ opacity: 0, transform: 'translateY(20px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 120 + wait, easing: EASE, fill: 'backwards' }); return; }
      var dx = o.box.left - n.left, dy = o.box.top - n.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        li.style.zIndex = 2;
        li.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 750, delay: wait, easing: EASE, fill: 'backwards' }).onfinish = function () { li.style.zIndex = ''; };
      }
      if (o.pic && o.pic.outerHTML !== now.outerHTML) {
        o.pic.classList.add('ghost'); pic.appendChild(o.pic);
        o.pic.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: wait, easing: EASE, fill: 'both' }).onfinish = function () { o.pic.remove(); };
        now.animate([{ transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 800, delay: wait, easing: EASE, fill: 'backwards' });
      }
      if (o.q !== q.textContent) q.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: wait + 90, easing: EASE, fill: 'backwards' });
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

  /* home hero: three sample products. The board keeps cycling through them, with a thin bar on the active tab showing when the next one comes */
  var hw = $('[data-hero-wall]');
  if (hw) {
    var data = JSON.parse($('#wall-data').textContent), stage = $('.stage'), sw = $$('.switch3 button', stage), note = $('[data-note]');
    var order = sw.map(function (b) { return b.dataset.k; }), cur = $('.switch3 [aria-pressed=true]', stage).dataset.k;
    var EVERY = 4500, stopped = calm || !stage.animate, over = false, inside = false, seen = true, ticker = null;
    function setNote(html) {
      var now = $('.note-now', note), old = now ? now.innerHTML : note.innerHTML;
      if (calm || !note.animate) { note.innerHTML = html; return; }
      note.innerHTML = '<span class="note-now">' + html + '</span><span class="note-old" aria-hidden="true" inert>' + old + '</span>';
      var o = $('.note-old', note);
      o.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 240, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { o.remove(); };
      $('.note-now', note).animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 140, easing: EASE, fill: 'backwards' });
    }
    function heroTo(k) {
      cur = k; stage.classList.add('live');
      sw.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); }); pillAll();
      rebuild(hw, data[k].html, true); setNote(data[k].note);
    }
    /* the bar is the clock: when it fills, the next product comes in. It waits while the pointer or focus is on the board, the tab is hidden or the board is off screen */
    function hold() {
      if (!ticker) return;
      var wait = over || inside || document.hidden || !seen; stage.classList.toggle('held', wait);
      if (wait) ticker.pause(); else if (ticker.playState === 'paused') ticker.play();
    }
    function tick() {
      if (ticker) { ticker.onfinish = null; ticker.cancel(); ticker = null; }
      stage.classList.toggle('cycling', !stopped); if (stopped) { stage.classList.remove('held'); return; }
      ticker = $('[aria-pressed=true] .prog i', stage).animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: EVERY, easing: 'linear', fill: 'forwards' });
      ticker.onfinish = function () { heroTo(order[(order.indexOf(cur) + 1) % order.length]); tick(); };
      hold();
    }
    function stop() { if (!stopped) { stopped = true; tick(); } }
    sw.forEach(function (b) { b.addEventListener('click', function () { note.setAttribute('aria-live', 'polite'); stop(); if (b.getAttribute('aria-pressed') !== 'true') heroTo(b.dataset.k); }); });
    if (!stopped) {
      sw.forEach(function (b) { b.insertAdjacentHTML('beforeend', '<i class="prog" aria-hidden="true"><i></i></i>'); });
      /* hover or keyboard focus pauses; a click, tap or key press hands the board to the visitor for good */
      stage.addEventListener('mouseenter', function () { over = true; hold(); }); stage.addEventListener('mouseleave', function () { over = false; hold(); });
      stage.addEventListener('focusin', function () { inside = true; hold(); }); stage.addEventListener('focusout', function () { inside = false; hold(); });
      stage.addEventListener('click', stop); stage.addEventListener('keydown', function (e) { if (e.key !== 'Tab' && e.key !== 'Shift') stop(); });
      document.addEventListener('visibilitychange', hold);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; hold(); }, { threshold: .3 }).observe(stage);
      setTimeout(function () { stage.classList.add('live'); tick(); }, 1000);
    }
    /* fetch the other two sets once the page is quiet, so the switch is instant */
    var warm = function () { setTimeout(function () { Object.keys(data).forEach(function (k) { data[k].html.join('').replace(/src="([^"]+)"/g, function (m, u) { new Image().src = u; }); }); }, 300); };
    if (document.readyState === 'complete') warm(); else addEventListener('load', warm);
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

  /* seven pains: side panel on desktop, accordion on small screens. Opening a panel replays its entrance: parts rise, bars fill, numbers count up */
  function play(fix) {
    fix.classList.remove('play'); void fix.offsetWidth; fix.classList.add('play');
    if (calm) return;
    $$('.bars b,.reads b', fix).forEach(function (el) {
      var txt = el.dataset.v || (el.dataset.v = el.textContent), m = txt.match(/^([\d,]+)(.*)$/), to = m && +m[1].replace(/,/g, ''), t0 = performance.now();
      if (!to) return;
      cancelAnimationFrame(el.raf); var li = el.parentNode; li.style.minWidth = ''; li.style.minWidth = li.offsetWidth + 'px';
      (function step(t) {
        var p = Math.min(1, Math.max(0, (t - t0 - 150) / 900)), v = Math.round(to * (1 - Math.pow(1 - p, 4)));
        el.textContent = (m[1].indexOf(',') > -1 ? v.toLocaleString('en-US') : v) + m[2];
        if (p < 1) el.raf = requestAnimationFrame(step); else { el.textContent = txt; li.style.minWidth = ''; }
      })(t0);
    });
  }
  var pl = $('[data-pains]');
  if (pl) {
    var pb = $$('button[aria-controls]', pl), small = matchMedia('(max-width:1020px)');
    function mark() { var on = $('button[aria-expanded=true]', pl); if (!on || small.matches) return; pl.style.setProperty('--y', on.offsetTop + 'px'); pl.style.setProperty('--h', on.offsetHeight + 'px'); pl.style.setProperty('--w', on.offsetWidth + 'px'); pl.classList.add('ready'); }
    mark(); addEventListener('resize', mark); addEventListener('load', mark);
    pb.forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') === 'true', close = open && small.matches;
        if (open && !close) return;
        /* on small screens the panel above folds away as this one opens, so work out where this row will end up */
        var y = b.getBoundingClientRect().top, was = $('.fix[data-on]', pl);
        if (was && pb.indexOf($('#' + was.getAttribute('aria-labelledby'))) < pb.indexOf(b)) y -= was.offsetHeight;
        pb.forEach(function (x) { var on = x === b && !close, f = $('#' + x.getAttribute('aria-controls')); x.setAttribute('aria-expanded', on); f.toggleAttribute('data-on', on); if (on) play(f); }); mark();
        if (small.matches && !close && y < 70) scrollBy({ top: y - 84 });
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

  /* scroll reveals. Every block starts hidden only once this script is running, and comes in the moment it is on screen: at load if it already is,
     on scroll otherwise. Siblings that arrive together are staggered. Anything the visitor has jumped past is shown at once, so nothing can stay hidden */
  if (!calm && 'IntersectionObserver' in window) {
    var shelf = $('.shelf'), STEP = 70;
    var blocks = $$('.pains h2,.pain-list button,.fix[data-on],.sec-head,.sec>.wrap>h2,.controls fieldset,.result .wall li,.plan-foot,.three>*,.plans>*,.compare,.steps>*,.gates>*,.holds>*,.module,.free-grid>*,.closer .wrap,.result-fig,.forks>div')
      .concat(shelf ? (shelf.scrollWidth > shelf.clientWidth + 1 ? [shelf] : $$('button', shelf)) : []);
    var done = function (x) { x.classList.remove('rv', 'in'); x.style.transitionDelay = ''; };
    var up = new IntersectionObserver(function (es) {
      var seenBy = new Map();
      es.forEach(function (en) {
        var x = en.target;
        if (!en.isIntersecting) { if (en.boundingClientRect.top < 0) { up.unobserve(x); done(x); if (pl) pl.classList.remove('wait'); } return; }
        up.unobserve(x);
        var g = x.closest('.pain-list,.wall,.shelf,.controls,.three,.plans,.steps,.gates,.holds,.forks,.free-grid') || x.parentNode, n = seenBy.get(g) || 0, d = Math.min(n, 8) * (g === pl ? 60 : STEP);
        seenBy.set(g, n + 1);
        if (x.matches('.fix')) { d = 120; setTimeout(function () { play(x); }, d); }
        if (g === pl) pl.classList.remove('wait');
        x.style.transitionDelay = d + 'ms'; x.classList.add('in');
        setTimeout(function () { done(x); }, d + 700);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    if (pl) pl.classList.add('wait');
    blocks.forEach(function (x) { if (!x.getClientRects().length) return; x.classList.add('rv'); up.observe(x); });
  }
})();
