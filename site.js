/* Republic of Nomashae: shared site script.
   Served from https://www.nomashae.org/site.js and loaded in the <head> of every government page
   (main site, ministries, eServices), before Nomad UI.

   It does three things:
   1. Fixes the addresses Nomad UI uses in every footer (site map, Twitter, contact).
   2. Builds the sidebar menu. The menu lives ONLY here: edit NAV / ESERVICES below and every page follows.
      Pages keep their own "On this page" section; the shared menu goes above it.
   3. Fills any element with data-nm-decrees="N" with the latest N notices from the NMG Gazette. */
(function () {
  'use strict';

  var MAIN = 'https://www.nomashae.org';
  var ES = 'https://eservices.nomashae.org';
  var MIN = 'https://ministries.nomashae.org';
  var GAZETTE = 'https://nnm.nomashae.org/nmg/';

  // 1. Footer addresses for Nomad UI (a page can still override these with its own window.NOMAD)
  window.NOMAD = Object.assign({
    sitemap: MAIN + '/sitemap.html',
    twitter: 'https://twitter.com/RepublicOfhnha',
    contact: ES + '/contact.html',
    decrees: GAZETTE + 'data/decrees.json'
  }, window.NOMAD || {});

  // 2. The menu. "sub" makes a fold-out sub-menu, which opens by itself on the pages inside it.
  var NAV = [
    { label: 'Main', href: MAIN + '/' },
    { label: 'Ministries', href: MIN + '/', sub: [
      { label: 'Technology & Development', href: 'https://technology.nomashae.org/' },
      { label: 'Defence', href: 'https://defence.nomashae.org/' },
      { label: 'Internal Affairs', href: 'https://mia.nomashae.org/', sub: [
        { label: 'Document archive', href: 'https://mia.nomashae.org/documents.html' }
      ] },
      { label: 'Justice', href: 'https://justice.nomashae.org/' },
      { label: 'Intelligence & Investigation (NIaI)', href: 'https://niai.nomashae.org/' },
      { label: 'Infrastructure & Public Works', href: 'https://ipw.nomashae.org/' },
      { label: 'Orbital & Space Agency (NOSA)', href: 'https://nosa.nomashae.org/' },
      { label: 'Finance & Treasury', href: 'https://finance.nomashae.org/' },
      { label: 'Culture & Heritage', href: 'https://heritage.nomashae.org/' },
      { label: 'Education & Knowledge', href: 'https://knowledge.nomashae.org/' },
      { label: 'Tourism', href: 'https://tourism.nomashae.org/' },
      { label: 'External Affairs', href: 'https://mea.nomashae.org/' },
      { label: 'Communications', href: 'https://communication.nomashae.org/' },
      { label: 'Environment & Natural Resources', href: 'https://environment.nomashae.org/' },
      { label: 'Health & Digital Wellbeing', href: 'https://health.nomashae.org/' },
      { label: 'Gaming & Sport', href: 'https://sport.nomashae.org/' }
    ] },
    { label: 'Decrees', href: GAZETTE },
    { label: 'Culture', href: MAIN + '/culture.html' },
    { label: 'Government Structure', href: MAIN + '/gov.html' },
    { label: 'National Media', href: 'https://nnm.nomashae.org/', sub: [
      { label: 'NMG Gazette', href: GAZETTE },
      { label: 'Immediate Alert System', href: 'https://ias.nomashae.org/' }
    ] },
    { label: 'Contact', href: MAIN + '/contact.html' },
    { label: 'Site Map', href: MAIN + '/sitemap.html' }
  ];

  var ESERVICES = [
    { label: 'Become a citizen', href: MAIN + '/join.html' },
    { label: 'eServices', href: ES + '/', sub: [
      { label: 'Account', href: ES + '/signup.html' },
      { label: 'Voting', href: ES + '/vote/' },
      { label: 'Passport', href: ES + '/passport.html' },
      { label: 'Contact & support', href: ES + '/contact.html' }
    ] }
  ];

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  // "https://www.nomashae.org/index.html" and "nomashae.org/" are the same page
  var key = function (u) {
    return String(u).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '')
      .replace(/[?#].*$/, '').replace(/index\.html$/, '').replace(/\/$/, '');
  };
  var here = function () { return key(window.NOMAD_HERE || location.href); };

  var contains = function (item, h) {
    if (key(item.href) === h) return true;
    return (item.sub || []).some(function (s) { return contains(s, h); });
  };

  var list = function (items, h) {
    return '<ul>' + items.map(function (it) {
      var cur = key(it.href) === h ? ' aria-current="page"' : '';
      var a = '<a href="' + esc(it.href) + '"' + cur + '>' + esc(it.label) + '</a>';
      if (!it.sub) return '<li>' + a + '</li>';
      return '<li class="nm-sub"><details' + (contains(it, h) ? ' open' : '') + '><summary>' + a
        + '<span class="nm-chev" aria-hidden="true"></span></summary>' + list(it.sub, h) + '</details></li>';
    }).join('') + '</ul>';
  };

  // Finished sidebar HTML (the same markup Nomad UI renders), so it works with or without Nomad's script
  var html = function () {
    var h = here();
    return '<h4>Navigation</h4>' + list(NAV, h)
      + '<h4><img src="https://assets.nomashae.org/e-services_dark.png" alt="eServices" class="sidebar-h4-img" data-nm-logo></h4>'
      + list(ESERVICES, h);
  };

  var css = '.sidebar .nm-sub summary{list-style:none;display:flex;align-items:center;gap:6px;cursor:pointer}'
    + '.sidebar .nm-sub summary::-webkit-details-marker{display:none}'
    + '.sidebar .nm-sub summary a{flex:1}'
    + '.sidebar .nm-chev{width:22px;height:22px;flex:none;display:grid;place-items:center;border-radius:4px;color:var(--text-dim)}'
    + '.sidebar .nm-chev::before{content:"";width:6px;height:6px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .32s cubic-bezier(.34,1.56,.64,1)}'
    + '.sidebar .nm-chev{transition:background .15s,color .15s}'
    + '.sidebar details[open]>summary .nm-chev{color:var(--primary,#2347c9)}'
    + '.sidebar details[open]>summary .nm-chev::before{transform:rotate(45deg)}'
    + '.sidebar .nm-sub summary:hover .nm-chev{background:var(--note,rgba(0,0,0,.06))}'
    + '.sidebar .nm-sub ul{margin:2px 0 8px 2px;padding-left:12px;border-left:2px solid color-mix(in srgb,var(--text-dim) 30%,transparent)}'
    + '.sidebar .nm-sub li{font-size:13.5px}'
    + '@media (prefers-reduced-motion:reduce){.sidebar .nm-chev::before{transition:none}}';

  // Sub-menus fold out and back in: the list grows to its height while its links drop in one after another.
  // Clicking the link text still opens that page; clicking anywhere else on the row (or the arrow) folds the menu
  var calm = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var fold = function (d, open) {
    var ul = d.querySelector(':scope > ul');
    if (!ul || !ul.animate || calm()) { d.open = open; d._nmWant = undefined; return; }
    if (d._nmAnim) d._nmAnim.cancel();
    if (open) d.open = true;
    var cs = getComputedStyle(ul), h = ul.scrollHeight;
    var full = { height: h + 'px', opacity: 1, marginTop: cs.marginTop, marginBottom: cs.marginBottom };
    var none = { height: '0px', opacity: 0, marginTop: '0px', marginBottom: '0px' };
    ul.style.overflow = 'hidden';
    var a = d._nmAnim = ul.animate(open ? [none, full] : [full, none],
      { duration: open ? 300 : 220, easing: open ? 'cubic-bezier(.2,.8,.2,1)' : 'cubic-bezier(.4,0,.8,.4)' });
    if (open) {
      [].forEach.call(ul.children, function (li, i) {
        li.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
          { duration: 260, delay: 40 + i * 28, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
    }
    a.onfinish = function () { ul.style.overflow = ''; d._nmAnim = null; d._nmWant = undefined; if (!open) d.open = false; };
    a.oncancel = function () { ul.style.overflow = ''; };
  };
  document.addEventListener('click', function (e) {
    var sum = e.target.closest && e.target.closest('.nm-sub > details > summary');
    if (!sum || e.target.closest('a')) return;
    e.preventDefault();
    var d = sum.parentNode;
    // While a fold is still running, a second click turns it around
    var want = !(d._nmWant === undefined ? d.open : d._nmWant);
    d._nmWant = want;
    fold(d, want);
  });

  var fill = function () {
    if (!document.getElementById('nm-site-css')) {
      var st = document.createElement('style'); st.id = 'nm-site-css'; st.textContent = css;
      document.head.appendChild(st);
    }
    // Nomad pages: <side-bar> (before Nomad renders it). Pages without Nomad's script: <aside data-nm-nav>.
    var bars = document.querySelectorAll('side-bar, aside[data-nm-nav]');
    for (var i = 0; i < bars.length; i++) {
      if (bars[i].querySelector('.nm-nav')) continue;
      var box = document.createElement('div');
      box.className = 'nm-nav';
      box.innerHTML = html();
      bars[i].insertBefore(box, bars[i].firstChild);
    }
    // Match the eServices logo to the current theme (Nomad and the portal pages also update it when toggled)
    var dark = document.body && document.body.getAttribute('data-theme') === 'dark';
    [].forEach.call(document.querySelectorAll('.nm-nav img[data-nm-logo]'), function (img) {
      img.src = 'https://assets.nomashae.org/e-services_' + (dark ? 'grey' : 'dark') + '.png';
    });
    decrees();
  };

  // 3. Latest notices from the NMG Gazette
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var date = function (iso) {
    var p = String(iso || '').slice(0, 10).split('-').map(Number);
    return p[2] ? p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0] : '';
  };
  var excerpt = function (md) {
    var t = String(md || '').split('\n')
      .filter(function (l) { return !/original\s+(time|closing|signing|signage)/i.test(l) && !/^\s*-{3,}\s*$/.test(l); })
      .join(' ').replace(/<[^>]+>/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[#*_>`]+/g, '').replace(/(^|\s)-\s+/g, '$1').replace(/\s+/g, ' ').trim();
    return t.length > 180 ? t.slice(0, 180).replace(/\s+\S*$/, '') + '…' : t;
  };
  var decrees = function () {
    if (!document.querySelector('[data-nm-decrees]') || decrees.started) return;
    decrees.started = true;
    // Look the boxes up again when the data arrives: Nomad UI re-renders cards after this script runs
    var put = function (make) {
      [].forEach.call(document.querySelectorAll('[data-nm-decrees]'), function (b) { b.innerHTML = make(+b.getAttribute('data-nm-decrees') || 3); });
    };
    fetch(window.NOMAD.decrees, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        var all = (j.decrees || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
        put(function (n) {
          return all.length ? all.slice(0, n).map(function (d) {
            var title = String(d.title || '').replace(/^archive:\s*/i, '');
            var link = GAZETTE + 'decree.html?id=' + encodeURIComponent(d.id || '');
            return '<div class="notice"><span class="tag">' + esc((d.category || 'Notice') + ' · ' + date(d.date)) + '</span>'
              + '<p class="notice-title"><a href="' + esc(link) + '">' + esc(title) + '</a></p>'
              + '<p class="desc">' + esc(excerpt(d.body)) + '</p></div>';
          }).join('') : '<div class="notice"><p>No decrees yet</p></div>';
        });
      })
      .catch(function () {
        put(function () { return '<div class="notice"><p>The latest decrees could not be loaded. They are always in the <a href="' + GAZETTE + '">NMG Gazette</a></p></div>'; });
      });
  };

  // 4. Phone layout: instead of one long column, the page is a row of cards you swipe between.
  //    Menu on the left, the page in the middle (where it opens), weather on the right when the page has it.
  var PHONE = window.matchMedia ? window.matchMedia('(max-width: 720px)') : null;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phoneCss = ''
    + '.nm-tabs{position:sticky;top:var(--bar-h,0px);z-index:20;display:flex;justify-content:center;padding:10px 14px 8px;background:color-mix(in srgb,var(--bg,#f4f4f1) 88%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'
    + '.nm-tabs-in{position:relative;display:flex;padding:3px;border-radius:999px;background:var(--card,#fff);box-shadow:0 1px 2px rgba(0,0,0,.08),0 0 0 1px color-mix(in srgb,var(--text-dim,#888) 18%,transparent)}'
    + '.nm-tabs button{position:relative;z-index:1;border:0;background:none;font:inherit;font-size:13.5px;font-weight:600;color:var(--text-dim,#666);padding:6px 16px;border-radius:999px;cursor:pointer;transition:color .2s}'
    + '.nm-tabs button[aria-selected=true]{color:#fff}'
    + '.nm-tabs button:focus-visible{outline:2px solid var(--link,#2347c9);outline-offset:2px}'
    + '.nm-tabs-dot{position:absolute;top:3px;bottom:3px;left:0;border-radius:999px;background:var(--link,#2347c9);will-change:transform,width}'
    + '.layout.nm-swiper{display:flex!important;width:100%!important;max-width:none!important;margin:6px 0 32px!important;padding:0!important;background:none!important;border-radius:0!important;box-shadow:none!important;'
    + 'overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;align-items:flex-start;-webkit-overflow-scrolling:touch}'
    + '.layout.nm-swiper::-webkit-scrollbar{display:none}'
    + '.nm-slide{flex:0 0 100%;min-width:0;box-sizing:border-box;padding:0 14px;scroll-snap-align:center;scroll-snap-stop:always}'
    + '.nm-card-in{background:var(--card,#fff);border-radius:12px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08);transform-origin:50% 0}'
    + '.nm-slide .sidebar,.nm-slide .weather-panel{background:var(--card,#fff)!important;position:static!important;height:auto!important;max-height:none!important;width:auto!important;padding:20px 20px 24px!important}'
    + '.nm-slide .main{width:auto!important}';

  var sw = null; // the active phone layout, if any

  var phoneOn = function () {
    if (sw) return;
    var lay = document.querySelector('.layout');
    if (!lay) return;
    var parts = [].filter.call(lay.children, function (c) { return c.matches('.sidebar, .main, .weather-panel'); });
    var main = lay.querySelector(':scope > .main');
    if (!main || parts.length < 2) return; // nothing to swipe between
    if (!document.getElementById('nm-phone-css')) {
      var st = document.createElement('style'); st.id = 'nm-phone-css'; st.textContent = phoneCss; document.head.appendChild(st);
    }
    var names = parts.map(function (c) { return c.classList.contains('sidebar') ? 'Menu' : c.classList.contains('main') ? 'Page' : 'Weather'; });
    var slides = parts.map(function (c) {
      var slide = document.createElement('div'); slide.className = 'nm-slide';
      var card = document.createElement('div'); card.className = 'nm-card-in';
      lay.insertBefore(slide, c); card.appendChild(c); slide.appendChild(card);
      return slide;
    });
    lay.classList.add('nm-swiper');

    var tabs = document.createElement('div'); tabs.className = 'nm-tabs';
    tabs.innerHTML = '<div class="nm-tabs-in" role="tablist" aria-label="Page sections"><span class="nm-tabs-dot" aria-hidden="true"></span>'
      + names.map(function (n, i) { return '<button type="button" role="tab" data-i="' + i + '">' + n + '</button>'; }).join('') + '</div>';
    lay.parentNode.insertBefore(tabs, lay);
    var btns = [].slice.call(tabs.querySelectorAll('button')), dot = tabs.querySelector('.nm-tabs-dot');

    var W = function () { return lay.clientWidth || 1; };
    var at = function () { return lay.scrollLeft / W(); };
    var user = false;
    var cur = -1, raf = 0, mi = parts.indexOf(main), want = mi; // want = the card we should be on
    var go = function (i, smooth) { want = i; lay.scrollTo({ left: i * W(), behavior: smooth && !still ? 'smooth' : 'auto' }); };

    var paint = function () {
      raf = 0;
      var pos = Math.max(0, Math.min(slides.length - 1, at()));
      var a = Math.floor(pos), b = Math.min(a + 1, slides.length - 1), f = pos - a;
      // height follows the card in view, blending while you swipe
      var ha = slides[a].offsetHeight, hb = slides[b].offsetHeight;
      lay.style.height = Math.round(ha + (hb - ha) * f) + 'px';
      // parallax: cards shrink and fade as they leave, their content trails behind
      slides.forEach(function (sl, i) {
        var off = i - pos, k = Math.min(1, Math.abs(off)), card = sl.firstChild;
        if (still) { card.style.transform = ''; card.firstChild.style.transform = ''; return; }
        card.style.transform = 'scale(' + (1 - 0.06 * k).toFixed(4) + ')';
        card.style.opacity = (1 - 0.35 * k).toFixed(3);
        card.firstChild.style.transform = 'translateX(' + (-off * W() * 0.16).toFixed(1) + 'px)';
      });
      // the switch's highlight slides with your finger
      var ba = btns[a], bb = btns[b];
      dot.style.width = (ba.offsetWidth + (bb.offsetWidth - ba.offsetWidth) * f) + 'px';
      dot.style.transform = 'translateX(' + (ba.offsetLeft + (bb.offsetLeft - ba.offsetLeft) * f) + 'px)';
      var now = Math.round(pos);
      if (now !== cur) {
        cur = now;
        btns.forEach(function (bt, i) { bt.setAttribute('aria-selected', i === now ? 'true' : 'false'); bt.tabIndex = i === now ? 0 : -1; });
        slides.forEach(function (sl, i) { if (i === now) sl.removeAttribute('inert'); else sl.setAttribute('inert', ''); });
      }
    };
    var ask = function () { if (!raf) raf = requestAnimationFrame(paint); };

    // after a swipe ends, bring the top of the new card into view if you had scrolled far down
    var settle;
    var onScroll = function () {
      ask(); clearTimeout(settle);
      settle = setTimeout(function () {
        if (user) { want = Math.round(at()); user = false; }
        var top = tabs.getBoundingClientRect().top, bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--bar-h')) || 0;
        if (top < bar - 1) window.scrollBy({ top: lay.getBoundingClientRect().top - tabs.offsetHeight - bar - 6, behavior: still ? 'auto' : 'smooth' });
      }, 140);
    };
    lay.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', ask);
    var ro = window.ResizeObserver ? new ResizeObserver(ask) : null;
    if (ro) slides.forEach(function (sl) { ro.observe(sl); });
    // if the width changes (late stylesheet, rotation), stay on the same card
    // stylesheets that load late, or rotating the phone, can knock the row off its card: put it back
    var mark = function () { user = true; };
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { lay.addEventListener(ev, mark, { passive: true }); });
    var fix = function () { if (!user && Math.abs(lay.scrollLeft - want * W()) > 2) go(want, false); ask(); };
    var ro2 = window.ResizeObserver ? new ResizeObserver(fix) : null;
    if (ro2) slides.forEach(function (sl) { ro2.observe(sl); });
    window.addEventListener('load', fix);

    btns.forEach(function (bt, i) { bt.addEventListener('click', function () { go(i, true); }); });
    tabs.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var n = Math.max(0, Math.min(btns.length - 1, cur + d)); go(n, true); btns[n].focus(); e.preventDefault();
    });

    // "On this page" links in the menu: go to the page card, then to the section
    var onClick = function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || slides[mi].contains(a)) return; // links inside the page card work as usual
      var t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (!t || !main.contains(t)) return;
      e.preventDefault(); go(mi, true);
      setTimeout(function () { history.replaceState(null, '', a.getAttribute('href')); t.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); if (t.tagName === 'DETAILS') t.open = true; }, still ? 0 : 380);
    };
    lay.addEventListener('click', onClick);

    go(mi, false); paint();
    sw = { lay: lay, parts: parts, slides: slides, tabs: tabs, ro: ro, ro2: ro2, onScroll: onScroll, onClick: onClick, ask: ask };
  };

  // back to the normal layout when the screen gets wider (rotating a tablet, resizing a window)
  var phoneOff = function () {
    if (!sw) return;
    var lay = sw.lay;
    sw.parts.forEach(function (c, i) { c.style.transform = ''; lay.insertBefore(c, sw.slides[i]); sw.slides[i].remove(); });
    sw.tabs.remove(); if (sw.ro) sw.ro.disconnect(); if (sw.ro2) sw.ro2.disconnect();
    lay.removeEventListener('scroll', sw.onScroll); lay.removeEventListener('click', sw.onClick);
    window.removeEventListener('resize', sw.ask);
    lay.classList.remove('nm-swiper'); lay.style.height = ''; lay.scrollLeft = 0;
    sw = null;
  };

  var phone = function () { if (PHONE && PHONE.matches) phoneOn(); else phoneOff(); };
  if (PHONE) {
    if (PHONE.addEventListener) PHONE.addEventListener('change', phone); else PHONE.addListener(phone);
    // wait until Nomad UI (or the eServices shell) has built the page
    var later = function () { setTimeout(phone, 0); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
    window.addEventListener('load', phone);
  }

  window.NomashaeNav = { html: html, fill: fill, NAV: NAV, ESERVICES: ESERVICES };

  // Runs before Nomad UI renders (this script is in <head>, so its listener is registered first)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
})();
