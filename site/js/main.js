/* RxMen — "The root line"
   1. Original page behaviour (lead form, sheet, sticky bar, media, tracking): unchanged logic.
   2. Interface (header, menu, rail, systems state, fan of roots, counters).
   3. Motion (GSAP + ScrollTrigger + SplitText + Lenis), only when allowed. */
(function(){
  var C = window.RX_CONFIG;
  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var motion = !reduced && hasGsap;
  if (!motion) root.classList.remove('motion');
  window.__rxReady = true;
  window.dataLayer = window.dataLayer || [];
  var lenis = null;
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* =======================================================================
     1. ORIGINAL BEHAVIOUR
     ======================================================================= */

  /* ---- capture attribution params once (no PII) ---- */
  var KEYS = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','gbraid','wbraid','gad_source','campaignid','adgroupid','creative'];
  var attrib = {};
  try {
    var q = new URLSearchParams(location.search);
    var stored = JSON.parse(sessionStorage.getItem('rx_attrib') || '{}');
    KEYS.forEach(function(k){ var v = q.get(k) || stored[k]; if (v) attrib[k] = v; });
    sessionStorage.setItem('rx_attrib', JSON.stringify(attrib));
  } catch(e){}

  /* ---- phone helpers ---- */
  function clean(v){
    var d = (v || '').replace(/\D/g,'');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  function valid(d){ return /^[6-9]\d{9}$/.test(d); }

  /* ---- lead submit (wire leadEndpoint in RX_CONFIG) ---- */
  function submitLead(phone, location_){
    var payload = Object.assign({
      phone: phone, country_code: '+91',
      source: C.source, page: C.page, form_location: location_, variant: window.RX_VARIANT || 'default',
      price: C.price, page_url: location.origin + location.pathname
    }, attrib);

    if (!C.leadEndpoint){
      console.warn('[RxMen] RX_CONFIG.leadEndpoint is empty. Lead not sent.', payload);
      return Promise.resolve(C.fallbackRedirect || null);
    }
    return fetch(C.leadEndpoint, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload),
      credentials: 'include'
    }).then(function(r){
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json().catch(function(){ return {}; });
    }).then(function(j){
      return (j && (j.redirect_url || j.payment_url || j.url)) || C.fallbackRedirect || null;
    });
  }

  /* ---- forms: button is never disabled; empty/invalid taps focus the field ---- */
  $$('.lead-form').forEach(function(form){
    var input = form.querySelector('input[name="phone"]');
    var hint = form.querySelector('.hint');
    var btn = form.querySelector('button[type="submit"]');
    var loc = form.getAttribute('data-form-location');
    var started = false;

    input.addEventListener('input', function(){
      input.value = input.value.replace(/[^\d+\s]/g,'');
      if (form.classList.contains('has-error') && valid(clean(input.value))){
        form.classList.remove('has-error'); hint.textContent = '';
      }
      if (!started){ started = true; dataLayer.push({event:'rx_form_start', form_location: loc, variant: window.RX_VARIANT || 'default'}); }
    });

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var d = clean(input.value);
      if (!d){ hint.textContent = 'Enter your 10-digit WhatsApp number to continue.'; form.classList.add('has-error'); input.focus(); return; }
      if (!valid(d)){ hint.textContent = 'Please check the number. It should be 10 digits, starting with 6, 7, 8 or 9.'; form.classList.add('has-error'); input.focus(); return; }
      form.classList.remove('has-error'); hint.textContent = '';
      btn.setAttribute('aria-busy','true');
      dataLayer.push({event:'rx_lead_submit', form_location: loc, variant: window.RX_VARIANT || 'default', value: C.price, currency: 'INR'});

      submitLead(d, loc).then(function(url){
        form.classList.add('is-done');
        if (url) setTimeout(function(){ location.href = url; }, 400);
      }).catch(function(err){
        btn.removeAttribute('aria-busy');
        hint.textContent = 'We could not send your number. Check your connection and try again.';
        form.classList.add('has-error');
        dataLayer.push({event:'rx_lead_error', form_location: loc, error: String(err && err.message || err)});
      });
    });
  });

  /* ---- bottom sheet (dialog on desktop) ---- */
  var sheet = document.getElementById('sheet');
  var lastFocus = null;
  function openSheet(src){
    lastFocus = document.activeElement;
    document.body.classList.add('sheet-open');
    sheet.setAttribute('aria-hidden','false');
    if (lenis) lenis.stop();
    dataLayer.push({event:'rx_sheet_open', cta_location: src});
    setTimeout(function(){ sheet.querySelector('input').focus(); }, 260);
  }
  function closeSheet(){
    document.body.classList.remove('sheet-open');
    sheet.setAttribute('aria-hidden','true');
    if (lenis) lenis.start();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-open-sheet]').forEach(function(b){
    b.addEventListener('click', function(){ openSheet(b.getAttribute('data-open-sheet')); });
  });
  $$('[data-close-sheet]').forEach(function(b){ b.addEventListener('click', closeSheet); });
  document.addEventListener('keydown', function(e){
    if (!document.body.classList.contains('sheet-open')) return;
    if (e.key === 'Escape') closeSheet();
    if (e.key === 'Tab'){ // keep focus inside the dialog
      var f = $$('button, input, a[href]', sheet).filter(function(el){ return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });

  /* ---- sticky bar: show when no form is on screen ---- */
  var sticky = document.getElementById('sticky');
  var stickyBtn = sticky.querySelector('button');
  var forms = $$('main .lead-form');
  var visible = new Set();
  var heroOffer = document.getElementById('offer-hero');
  var pastHero = false;
  function updateSticky(){
    var show = pastHero && visible.size === 0;
    sticky.classList.toggle('show', show);
    sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    stickyBtn.tabIndex = show ? 0 : -1;
  }
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      updateSticky();
    }, {threshold: 0.15});
    forms.forEach(function(f){ io.observe(f); });
    var foot = document.querySelector('.foot'); if (foot) io.observe(foot);
    var ho = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ pastHero = !en.isIntersecting && en.boundingClientRect.top < 0; });
      updateSticky();
    });
    ho.observe(heroOffer);
  }

  /* ---- click-to-load videos ---- */
  $$('.video-box').forEach(function(box){
    var btn = box.querySelector('.play'); var v = box.querySelector('video'); var surface = box.querySelector('.vsurface');
    if (!btn || !v) return;
    btn.addEventListener('click', function(){
      var s = v.querySelector('source'); s.src = s.getAttribute('data-src');
      v.hidden = false; v.load(); v.play(); btn.remove(); if (surface) surface.remove();
      v.focus();
      dataLayer.push({event:'rx_video_play', video: btn.getAttribute('data-video') || 'video'});
    });
  });

  /* ---- audio story ---- */
  $$('.audio-card').forEach(function(card){
    var wave = card.querySelector('.wave'), a = card.querySelector('audio'), b = card.querySelector('.aplay');
    var H = [38,62,80,55,90,70,42,30,58,84,66,48,92,74,36,52,68,88,60,40,76,94,57,34,64,82,50,72,46,86,62,38,70,90,54,44];
    H.forEach(function(h){ var i = document.createElement('i'); i.style.height = h + '%'; wave.appendChild(i); });
    var bars = wave.children, started = false;
    b.addEventListener('click', function(){
      if (a.paused){ a.play(); } else { a.pause(); }
      if (!started){ started = true; dataLayer.push({event:'rx_audio_play', audio:'patient_investor'}); }
    });
    a.addEventListener('play', function(){ b.classList.add('on'); b.setAttribute('aria-label','Pause audio story'); });
    a.addEventListener('pause', function(){ b.classList.remove('on'); b.setAttribute('aria-label','Play audio story'); });
    a.addEventListener('timeupdate', function(){
      var n = a.duration ? Math.round(bars.length * a.currentTime / a.duration) : 0;
      for (var k = 0; k < bars.length; k++) bars[k].classList.toggle('done', k < n);
    });
  });

  /* ---- FAQ tracking ---- */
  $$('.faq details').forEach(function(d, i){
    d.addEventListener('toggle', function(){ if (d.open) dataLayer.push({event:'rx_faq_open', faq_index: i + 1, faq: d.querySelector('summary').textContent.trim()}); });
  });

  /* =======================================================================
     2. INTERFACE
     ======================================================================= */

  /* ---- mobile menu ---- */
  var menuBtn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open){
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    if (lenis){ open ? lenis.stop() : lenis.start(); }
    if (open) menu.querySelector('a').focus();
  }
  menuBtn.addEventListener('click', function(){ setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function(e){ if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !menu.hidden){ setMenu(false); menuBtn.focus(); } });

  /* ---- header: steps aside on scroll down, returns on scroll up ---- */
  var lastY = 0;
  function onY(y){
    root.classList.toggle('scrolled', y > 8);
    if (Math.abs(y - lastY) > 6){
      root.classList.toggle('hdr-away', y > 420 && y > lastY && menu.hidden);
      lastY = y;
    }
    var max = document.documentElement.scrollHeight - innerHeight;
    railLine && railLine.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
  }
  var railLine = $('.rail-line i');

  /* ---- rail + nav: current section; tone for fixed UI over dark chapters ---- */
  var DARK = { systems:1, team:1, promise:1, book:1 };
  var NAVMAP = { systems:'#systems', causes:'#systems', programme:'#programme', stories:'#stories', faq:'#faq' };
  if ('IntersectionObserver' in window){
    var secIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var id = en.target.getAttribute('data-sec');
        $$('.rail a').forEach(function(a){ a.setAttribute('aria-current', a.getAttribute('data-rail') === id ? 'true' : 'false'); });
        $$('.nav a').forEach(function(a){ a.setAttribute('aria-current', NAVMAP[id] === a.getAttribute('href') ? 'true' : 'false'); });
        root.classList.toggle('tone-dark', !!DARK[id]);
      });
    }, { rootMargin: '-50% 0px -49% 0px' });
    $$('[data-sec]').forEach(function(s){ secIO.observe(s); });
    var hdrIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) root.classList.toggle('hdr-dark', !!DARK[en.target.getAttribute('data-sec')] || en.target.classList.contains('foot')); });
    }, { rootMargin: '-36px 0px -95% 0px' });
    $$('[data-sec]').forEach(function(s){ hdrIO.observe(s); });
    var footEl = $('.foot'); if (footEl) hdrIO.observe(footEl);

    /* live zones: idle pulses run only while on screen */
    var liveIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ en.target.classList.toggle('is-live', en.isIntersecting && !reduced); });
    });
    $$('.live-zone').forEach(function(z){ liveIO.observe(z); });

    /* systems: chapters set the state of the root map */
    var map = $('#map');
    var chapIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        en.target.classList.toggle('on', en.isIntersecting);
        if (en.isIntersecting) map.setAttribute('data-active', en.target.getAttribute('data-sys'));
      });
    }, { rootMargin: '-42% 0px -42% 0px' });
    $$('.chap').forEach(function(c){ chapIO.observe(c); });

    /* programme: steps reached + counter */
    var track = $('[data-counter]'), phase = $('[data-phase]');
    var stepIO = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var n = +en.target.getAttribute('data-step');
        $$('.step').forEach(function(s){ s.classList.toggle('reached', +s.getAttribute('data-step') <= n); });
        if (track) track.style.translate = '0 ' + (-(n - 1)) + 'em';
        if (phase) phase.textContent = n <= 2 ? 'On your ₹49 assessment call' : 'After you start your plan';
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.step').forEach(function(s){ stepIO.observe(s); });
  }

  /* ---- "You're not alone": a field of men, one of them you ---- */
  var dots = $('[data-dots]');
  if (dots){
    var N = 16 * 9, frag = document.createDocumentFragment();
    for (var i = 0; i < N; i++){ var d = document.createElement('i'); frag.appendChild(d); }
    dots.appendChild(frag);
    var me = dots.children[Math.floor(N * 0.58) + 5]; me.classList.add('me');
    if (!motion) $$('i', dots).forEach(function(d){ if (!d.classList.contains('me')) d.classList.add('on'); });
  }

  /* ---- root causes: roots fan from the surface to each cause ---- */
  var fan = $('[data-fan]'), fanSvg = fan && fan.querySelector('.fan-svg'), fanPaths = [];
  function buildFan(){
    if (!fan) return;
    var r = fan.getBoundingClientRect(), s = fan.querySelector('.fan-surface i').getBoundingClientRect();
    var W = r.width, H = r.height, mobile = innerWidth < 760;
    var oy = s.top - r.top + 0.5, ox = mobile ? 14 : W / 2;
    var items = $$('.fan-list li', fan), html = '';
    var NS = 'http://www.w3.org/2000/svg';
    fanSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    if (mobile){
      var lastLi = items[items.length - 1].querySelector('.fi').getBoundingClientRect();
      var endY = lastLi.top - r.top + lastLi.height / 2 - 16;
      html += '<path class="trunk" pathLength="1" d="M' + ox + ' ' + oy + 'V' + endY.toFixed(1) + '"/>';
      items.forEach(function(li, k){
        var b = li.querySelector('.fi').getBoundingClientRect(), ty = b.top - r.top + b.height / 2;
        html += '<path data-i="' + k + '" pathLength="1" d="M' + ox + ' ' + (ty - 22).toFixed(1) + 'C' + ox + ' ' + (ty - 6).toFixed(1) + ' ' + (ox + 8) + ' ' + ty.toFixed(1) + ' ' + (ox + 24) + ' ' + ty.toFixed(1) + '"/>';
        html += '<circle data-c="' + k + '" cx="' + (ox + 26) + '" cy="' + ty.toFixed(1) + '" r="2.5"/>';
      });
    } else {
      /* three main roots, one per column, each running down beside its causes */
      var cols = {};
      items.forEach(function(li, k){
        var b = li.getBoundingClientRect(), key = Math.round(b.left - r.left);
        var fi = li.querySelector('.fi').getBoundingClientRect();
        (cols[key] = cols[key] || []).push({ k: k, y: fi.top - r.top + fi.height / 2 });
      });
      var branches = '';
      Object.keys(cols).sort(function(a, b){ return a - b; }).forEach(function(key){
        var list = cols[key], cx = +key + 8, first = list[0].y, last = list[list.length - 1].y;
        var h = first - 40 - oy;
        html += '<path class="trunk" pathLength="1" d="M' + ox.toFixed(1) + ' ' + oy.toFixed(1) +
          'C' + ox.toFixed(1) + ' ' + (oy + h * 0.55).toFixed(1) + ' ' + cx.toFixed(1) + ' ' + (oy + h * 0.25).toFixed(1) + ' ' + cx.toFixed(1) + ' ' + (oy + h).toFixed(1) +
          'V' + (last - 16).toFixed(1) + '"/>';
        list.forEach(function(it){
          branches += '<path data-i="' + it.k + '" pathLength="1" d="M' + cx + ' ' + (it.y - 26).toFixed(1) + 'C' + cx + ' ' + (it.y - 6).toFixed(1) + ' ' + (cx + 6) + ' ' + it.y.toFixed(1) + ' ' + (cx + 18) + ' ' + it.y.toFixed(1) + '"/>';
          branches += '<circle data-c="' + it.k + '" cx="' + (cx + 19) + '" cy="' + it.y.toFixed(1) + '" r="3"/>';
        });
      });
      html += branches;
    }
    fanSvg.innerHTML = html;
    fanPaths = $$('path', fanSvg);
    applyFan(fanProgress);
  }
  var fanProgress = motion ? 0 : 1;
  function applyFan(p){
    fanProgress = p;
    if (!motion) return;
    var n = fanPaths.length;
    fanPaths.forEach(function(path, k){
      var start = (k / (n + 1)) * 0.75, local = Math.max(0, Math.min(1, (p - start) / 0.3));
      path.style.strokeDashoffset = (1 - local).toFixed(3);
      var i = path.getAttribute('data-i');
      if (i !== null){
        var c = fanSvg.querySelector('[data-c="' + i + '"]');
        if (c) c.style.opacity = local > 0.98 ? 1 : 0;
      }
    });
  }
  if (fan){
    $$('.fan-list li', fan).forEach(function(li, k){
      li.addEventListener('mouseenter', function(){ var p = fanSvg.querySelector('[data-i="' + k + '"]'); if (p) p.classList.add('hot'); });
      li.addEventListener('mouseleave', function(){ var p = fanSvg.querySelector('[data-i="' + k + '"]'); if (p) p.classList.remove('hot'); });
    });
    var rz; window.addEventListener('resize', function(){ clearTimeout(rz); rz = setTimeout(buildFan, 150); });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(buildFan);
  }

  /* ---- static fallbacks when motion is off ---- */
  if (!motion){
    $$('.tick').forEach(function(t){ t.classList.add('lit'); });
    $$('.cmp tbody tr').forEach(function(t){ t.classList.add('in'); });
    $$('.tried').forEach(function(t){ t.classList.add('in'); });
    window.addEventListener('scroll', function(){ onY(window.scrollY); }, { passive: true });
    onY(window.scrollY);
    return;
  }

  /* =======================================================================
     3. MOTION
     ======================================================================= */
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  if (window.SplitText) gsap.registerPlugin(window.SplitText);
  var EO = 'expo.out', P3 = 'power3.out';

  /* ---- smooth scroll on the one clock ---- */
  if (window.Lenis){
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', function(e){ ST.update(); onY(e.scroll); });
    gsap.ticker.add(function(t){ lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', function(e){
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      var target = id === '#top' ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: id === '#top' ? 0 : -72, duration: 1.4 });
      if (id !== '#top' && target.focus){ target.setAttribute('tabindex', '-1'); setTimeout(function(){ target.focus({ preventScroll: true }); }, 1400); }
    });
  } else {
    window.addEventListener('scroll', function(){ onY(window.scrollY); }, { passive: true });
  }

  /* ---- primary buttons: ink floods from the pointer's entry point ---- */
  if (finePointer){
    $$('[data-fill]').forEach(function(btn){
      var fill = btn.querySelector('.btn-fill'); if (!fill) return;
      var closed = true;
      function at(e){ var r = btn.getBoundingClientRect(); return (e.clientX - r.left) + 'px ' + (e.clientY - r.top) + 'px'; }
      function open(p){ if (closed) gsap.set(fill, { clipPath: 'circle(0% at ' + p + ')' }); closed = false; gsap.to(fill, { clipPath: 'circle(150% at ' + p + ')', duration: 0.6, ease: P3, overwrite: true }); }
      function close(p){ gsap.to(fill, { clipPath: 'circle(0% at ' + p + ')', duration: 0.5, ease: P3, overwrite: true, onComplete: function(){ closed = true; } }); }
      btn.addEventListener('pointerenter', function(e){ open(at(e)); });
      btn.addEventListener('pointerleave', function(e){ close(at(e)); });
      btn.addEventListener('focus', function(){ if (btn.matches(':focus-visible')) open('50% 50%'); });
      btn.addEventListener('blur', function(){ close('50% 50%'); });
    });

    /* covers lean toward the pointer */
    $$('.cover-in[data-tilt]').forEach(function(el){
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 14).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function(){ el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
    });
  }

  /* ---- FAQ: smooth height ---- */
  $$('.faq details').forEach(function(d){
    var s = d.querySelector('summary'), a = d.querySelector('.ans'), anim = null;
    s.addEventListener('click', function(e){
      e.preventDefault();
      if (anim) anim.kill();
      if (d.open){
        anim = gsap.to(a, { height: 0, duration: 0.5, ease: 'power3.inOut', onComplete: function(){ d.open = false; gsap.set(a, { clearProps: 'height' }); } });
      } else {
        d.open = true;
        anim = gsap.fromTo(a, { height: 0 }, { height: a.scrollHeight, duration: 0.6, ease: EO, onComplete: function(){ gsap.set(a, { clearProps: 'height' }); } });
      }
    });
  });

  /* never hold the first frame hostage to fonts: start after 700 ms at most */
  var fontsReady = Promise.race([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise(function(r){ setTimeout(r, 700); })]);
  fontsReady.then(function(){

    /* ---- headings: lines rise from their baseline ---- */
    function splitLines(el, vars){
      if (!window.SplitText){ gsap.set(el, { visibility: 'visible' }); return gsap.from(el, Object.assign({ y: 30, opacity: 0, duration: 1.1, ease: EO }, vars)); }
      var tween;
      window.SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: function(self){
        gsap.set(el, { visibility: 'visible' });
        tween = gsap.from(self.lines, Object.assign({ yPercent: 108, duration: 1.15, stagger: 0.085, ease: EO }, vars));
        return tween;
      }});
      return tween;
    }

    /* ---- HERO intro: the moment is written, then the roots grow ---- */
    var h1 = $('[data-hero-h1]');
    var tl = gsap.timeline({ delay: 0.05 });
    if (window.SplitText){
      window.SplitText.create(h1, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function(self){
        gsap.set(h1, { visibility: 'visible' });
        return gsap.from(self.lines, { yPercent: 108, duration: 1.25, stagger: 0.09, ease: EO, delay: 0.1 });
      }});
    } else { gsap.set(h1, { visibility: 'visible' }); }
    tl.fromTo('.kicker', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EO }, 0)
      .fromTo('.hero .lede', { y: 18 }, { y: 0, duration: 1.1, ease: EO }, 0.4)
      .fromTo('.hero [data-hero]:not(.kicker):not(.lede)', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.1, ease: EO }, 0.45)
      .fromTo('[data-hero-pass]', { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, ease: EO }, 0.35)
      .to('.hero .surface-line i', { scaleX: 1, duration: 1.6, ease: 'expo.inOut' }, 0.5)
      .to('.surface-labels span', { opacity: 1, duration: 0.8, stagger: 0.15 }, 1.2)
      .to('.hero .rt-0', { strokeDashoffset: 0, duration: 2, stagger: 0.12, ease: 'power2.inOut' }, 1.05)
      .to('.hero .rt-1', { strokeDashoffset: 0, duration: 1.4, stagger: { each: 0.012, from: 'random' }, ease: 'power2.out' }, 1.6)
      .to('.hero .rt-2', { strokeDashoffset: 0, duration: 1.1, stagger: { each: 0.008, from: 'random' }, ease: 'power2.out' }, 2.0)
      .to('.hero .rt-tip, .hero .rl', { opacity: 1, duration: 0.6, stagger: 0.08 }, 2.6)
      .to('.hero-next .next', { opacity: 1, duration: 0.8 }, 1.4);

    /* ---- compare opener: the surface line traces under the headline ---- */
    var ch = $('.compare-head');
    if (ch) gsap.fromTo(ch, { '--sl': 0 }, { '--sl': 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: ch, start: 'top 70%', once: true } });

    /* ---- section headings and reveals ---- */
    $$('[data-split]').forEach(function(el){
      splitLines(el, { scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
    });
    ST.batch('[data-reveal]', {
      start: 'top 90%', once: true,
      onEnter: function(els){ gsap.fromTo(els, { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.07, ease: EO, overwrite: true }); }
    });

    /* ---- ledger: the one count that is a real number ---- */
    $$('[data-count]').forEach(function(el){
      var end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function(){ el.textContent = Math.round(o.v).toLocaleString('en-IN') + suf; } });
    });

    /* ---- story: the pull quote drifts; the turn is lit word by word ---- */
    gsap.fromTo('[data-pull]', { xPercent: 10 }, { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '[data-pull]', start: 'top bottom', end: 'bottom top', scrub: true } });
    var turn = $('[data-words]');
    if (turn){
      gsap.set(turn, { visibility: 'visible' });
      if (window.SplitText){
        var sw = window.SplitText.create(turn, { type: 'words', wordsClass: 'word' });
        gsap.fromTo(sw.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: turn, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 } });
      }
    }
    if (dots){
      var dl = $$('i:not(.me)', dots);
      var order = dl.map(function(_, k){ return k; }).sort(function(){ return Math.random() - 0.5; });
      ST.create({ trigger: dots, start: 'top 85%', end: 'bottom 40%', scrub: true, onUpdate: function(self){
        var n = Math.round(self.progress * order.length);
        order.forEach(function(idx, k){ dl[idx].classList.toggle('on', k < n); });
      }});
    }

    /* ---- systems: the stage settles in ---- */
    gsap.from('.map .m-in', { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', duration: 1.2, stagger: 0.1, ease: EO, scrollTrigger: { trigger: '.map', start: 'top 80%', once: true } });
    gsap.from('.map .m-links, .map .m-core', { opacity: 0, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: '.map', start: 'top 75%', once: true } });

    /* ---- when one breaks: the chain draws, one link snaps, three outcomes fall ---- */
    var br = gsap.timeline({ scrollTrigger: { trigger: '[data-breaks] .chain', start: 'top 78%', once: true } });
    br.to('.ch-1, .ch-2a', { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut', stagger: 0.15 })
      .to('.ch-2b, .ch-3', { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut', stagger: 0.15 })
      .fromTo('.ch-2a', { x: 0 }, { x: -10, duration: 0.5, ease: 'back.out(3)' }, '+=0.15')
      .fromTo('.ch-2b', { x: 0 }, { x: 10, duration: 0.5, ease: 'back.out(3)' }, '<')
      .to('.ch-snap', { opacity: 1, duration: 0.3 }, '<')
      .fromTo('.ch-broken', { rotation: 0 }, { rotation: 10, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(4)' }, '<')
      .to('.fall .g-line', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.15 }, '<0.1')
      .from('.fall .g-bar', { scaleY: function(i){ return [1, 1.27, 2, 5.4][i % 4]; }, transformOrigin: '50% 100%', duration: 1.1, ease: 'power3.inOut', stagger: 0.08 }, '<0.2')
      .from('.fall .g-dot', { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(3)', stagger: 0.18 }, '-=0.6');

    /* ---- root causes: roots grow down to each cause as you read ---- */
    if (fan) ST.create({ trigger: fan, start: 'top 75%', end: 'bottom 70%', scrub: 0.4, onUpdate: function(self){ applyFan(self.progress); } });

    /* explainer art drifts with scroll */
    gsap.fromTo('.vs-art svg', { yPercent: function(i){ return i % 2 ? 14 : -14; } }, { yPercent: function(i){ return i % 2 ? -14 : 14; }, ease: 'none', scrollTrigger: { trigger: '.explainer', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* ---- comparison: quick fixes are crossed out, the cause is ticked ---- */
    ST.batch('.cmp tbody tr', { start: 'top 85%', once: true, onEnter: function(rows){ rows.forEach(function(r, k){ setTimeout(function(){ r.classList.add('in'); }, k * 140); }); } });
    gsap.fromTo('.formula .fx', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: EO, scrollTrigger: { trigger: '[data-formula]', start: 'top 85%', once: true } });

    /* ---- programme: the line fills as the steps pass ---- */
    gsap.fromTo('.tl-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-timeline]', start: 'top 55%', end: 'bottom 55%', scrub: 0.4 } });
    gsap.from('.gate-node', { rotation: 0, scale: 0.3, duration: 0.9, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.gate', start: 'top 70%', once: true } });

    /* ---- Arjun: tried things are struck out; the tangle untangles ---- */
    ST.create({ trigger: '.tried', start: 'top 78%', once: true, onEnter: function(){ $('.tried').classList.add('in'); } });
    gsap.to('.tg', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.tangle', start: 'top 85%', end: 'bottom 45%', scrub: 0.5 } });

    /* ---- bonuses: the three volumes fan out of one stack ---- */
    var cv = $$('.cover');
    gsap.from(cv, { x: function(i){ return [1, 0, -1][i] * (cv[0].offsetWidth * (innerWidth < 760 ? 0.58 : 0.92)); }, y: function(i){ return [-14, 6, -20][i]; }, rotation: function(i){ return [9, 0, -8][i]; }, ease: 'none',
      scrollTrigger: { trigger: '[data-covers]', start: 'top 90%', end: 'center 52%', scrub: 0.6 } });

    /* ---- voices: a quiet parallax between columns ---- */
    $$('[data-speed]').forEach(function(el){
      var s = parseFloat(el.getAttribute('data-speed'));
      gsap.fromTo(el, { yPercent: -s * 100 }, { yPercent: s * 100, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ---- promise: 45 days tick by as you read ---- */
    var ticks = $$('.tick');
    ST.create({ trigger: '[data-dial]', start: 'top 80%', end: 'bottom 45%', scrub: true, onUpdate: function(self){
      var n = Math.round(self.progress * ticks.length);
      ticks.forEach(function(t, k){ t.classList.toggle('lit', k < n); });
    }});
    gsap.from('.dial-n', { scale: 0.86, opacity: 0, duration: 1.4, ease: EO, scrollTrigger: { trigger: '[data-dial]', start: 'top 75%', once: true } });

    /* ---- final: the roots grow back in, under the last surface ---- */
    gsap.fromTo('.final-roots .surface-line i', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.final-roots', start: 'top 92%', once: true } });
    gsap.fromTo('.final-roots svg', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: '.final-roots', start: 'top 92%', end: 'bottom bottom', scrub: 0.6 } });
    gsap.from('.foot-mark', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    ST.refresh();
  });
})();
