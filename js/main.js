/* ═══════════════════════════════════════════
   ELENA VASQUEZ — Dancer Website
   js/main.js
═══════════════════════════════════════════ */
'use strict';

gsap.registerPlugin(ScrollTrigger);

/* ════════════════════════════════════════
   LOADER
════════════════════════════════════════ */
(function initLoader() {
  const loader  = document.getElementById('loader');
  const bar     = document.getElementById('loaderBar');
  let  pct      = 0;

  const tick = setInterval(() => {
    pct += Math.random() * 14 + 4;
    if (pct >= 100) {
      pct = 100;
      clearInterval(tick);
      bar.style.width = '100%';
      setTimeout(hideLoader, 350);
    } else {
      bar.style.width = pct + '%';
    }
  }, 55);

  function hideLoader() {
    gsap.to(loader, {
      yPercent: -100, duration: 1, ease: 'power3.inOut',
      onComplete() {
        loader.style.display = 'none';
        bootAll();
      }
    });
  }
})();

/* ════════════════════════════════════════
   BOOT — runs after loader exits
════════════════════════════════════════ */
function bootAll() {
  cursor();
  navbar();
  heroCanvas();
  heroAnimate();
  scrollAnimations();
  vanillaTiltInit();
  countdowns();
  counters();
  classTabs();
  gallery();
  testiSlider();
  reelVideo();
  bookingModal();
  contactForm();
  parallax();
  backTop();
}

/* ════════════════════════════════════════
   CUSTOM CURSOR
════════════════════════════════════════ */
function cursor() {
  const dot = document.getElementById('cursor');
  const ring = document.getElementById('cursorFollower');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  }, { passive: true });

  (function followRing() {
    rx += (mx - rx) * 0.11;
    ry += (my - ry) * 0.11;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(followRing);
  })();

  document.querySelectorAll('a, button, [data-tilt], .gal-item, .class-card, .event-card, .blog-card, .team-card').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('big');  ring.classList.add('big'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('big'); ring.classList.remove('big'); });
  });
}

/* ════════════════════════════════════════
   NAVBAR
════════════════════════════════════════ */
function navbar() {
  const nav  = document.getElementById('navbar');
  const ham  = document.getElementById('hamburger');
  const mob  = document.getElementById('mobileOverlay');
  const cls  = document.getElementById('mobClose');
  const links = document.querySelectorAll('.m-link');

  const toggle = (force) => {
    const open = force !== undefined ? !force : mob.classList.contains('open');
    ham.classList.toggle('open', !open);
    mob.classList.toggle('open', !open);
  };

  ham.addEventListener('click', () => toggle());
  cls.addEventListener('click', () => toggle(false));
  links.forEach(l => l.addEventListener('click', () => toggle(false)));

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ════════════════════════════════════════
   THREE.JS HERO PARTICLE CANVAS
════════════════════════════════════════ */
function heroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 6;

  /* — Large glowing particles — */
  const COUNT = 900;
  const pos   = new Float32Array(COUNT * 3);
  const sizes = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i*3]   = (Math.random() - 0.5) * 24;
    pos[i*3+1] = (Math.random() - 0.5) * 22;
    pos[i*3+2] = (Math.random() - 0.5) * 12;
    sizes[i]   = Math.random() * 2.5 + 0.5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos,   3));
  geo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    color: 0xc9a84c,
    size: 0.045,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.5,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const pts = new THREE.Points(geo, mat);
  scene.add(pts);

  /* — Connecting lines geometry — */
  const lineMat = new THREE.LineBasicMaterial({ color: 0xc9a84c, transparent: true, opacity: 0.07 });
  const lineGeo = new THREE.BufferGeometry();
  const linePos = [];
  for (let i = 0; i < 80; i++) {
    const a = Math.floor(Math.random() * COUNT) * 3;
    const b = Math.floor(Math.random() * COUNT) * 3;
    linePos.push(pos[a], pos[a+1], pos[a+2], pos[b], pos[b+1], pos[b+2]);
  }
  lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePos), 3));
  scene.add(new THREE.LineSegments(lineGeo, lineMat));

  /* — Mouse parallax — */
  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* — Animate — */
  let frameId;
  function animate() {
    frameId = requestAnimationFrame(animate);
    pts.rotation.y += 0.0007;
    pts.rotation.x += 0.0003;
    camera.position.x += (mx * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (-my * 0.4 - camera.position.y) * 0.04;
    renderer.render(scene, camera);
  }
  animate();

  /* — Resize — */
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* — Stop when hero off-screen — */
  ScrollTrigger.create({
    trigger: '#hero',
    onLeave:      () => cancelAnimationFrame(frameId),
    onEnterBack:  () => animate(),
  });
}

/* ════════════════════════════════════════
   HERO GSAP ENTRANCE
════════════════════════════════════════ */
function heroAnimate() {
  const tl = gsap.timeline({ delay: 0.3 });
  tl.from('.hero-eyebrow', { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out' })
    .from('.hw',            { y: 90, opacity: 0, duration: 1.1, stagger: 0.18, ease: 'power3.out' }, '-=0.5')
    .from('.hero-sub',      { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.55')
    .from('.hero-actions > *', { y: 20, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '-=0.5')
    .from('.hero-scroll',   { opacity: 0, y: 12, duration: 0.6, ease: 'power2.out' }, '-=0.2')
    .from('.hero-side-socials a', { x: 18, opacity: 0, stagger: 0.1, duration: 0.5, ease: 'power2.out' }, '-=0.4');
}

/* ════════════════════════════════════════
   SCROLL ANIMATIONS (GSAP ScrollTrigger)
════════════════════════════════════════ */
function scrollAnimations() {
  const defaults = { ease: 'power3.out', duration: 0.9 };

  /* — Marquee already CSS animated — */

  /* — About — */
  gsap.from('.about-img-main', { ...defaults, x: -70, opacity: 0,
    scrollTrigger: { trigger: '#about', start: 'top 75%' } });
  gsap.from('.about-img-float', { ...defaults, x: 40, opacity: 0, delay: 0.25,
    scrollTrigger: { trigger: '#about', start: 'top 70%' } });
  gsap.from('.about-badge-ring', { scale: 0, opacity: 0, duration: 0.8, delay: 0.5, ease: 'back.out(1.7)',
    scrollTrigger: { trigger: '#about', start: 'top 70%' } });
  gsap.from('.about-text > *', { y: 44, opacity: 0, stagger: 0.12, ...defaults,
    scrollTrigger: { trigger: '.about-text', start: 'top 78%' } });

  /* — Section headers (generic) — */
  gsap.utils.toArray('.sec-head').forEach(el => {
    gsap.from(el.children, { y: 36, opacity: 0, stagger: 0.12, ...defaults,
      scrollTrigger: { trigger: el, start: 'top 82%' } });
  });

  /* — Classes — */
  gsap.from('.class-tabs button', { y: 20, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power2.out',
    scrollTrigger: { trigger: '.class-tabs', start: 'top 82%' } });
  gsap.from('.class-card', { y: 60, opacity: 0, stagger: 0.12, ...defaults,
    scrollTrigger: { trigger: '.classes-grid', start: 'top 78%' } });

  /* — Events — */
  gsap.from('.event-card', { y: 60, opacity: 0, stagger: 0.1, ...defaults,
    scrollTrigger: { trigger: '.events-grid', start: 'top 78%' } });

  /* — Gallery — */
  gsap.from('.gal-item', { scale: 0.85, opacity: 0, stagger: 0.07, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: '.gal-grid', start: 'top 78%' } });

  /* — Reel — */
  gsap.from('.reel-wrap', { y: 60, opacity: 0, ...defaults,
    scrollTrigger: { trigger: '#reel', start: 'top 78%' } });

  /* — Team — */
  gsap.from('.team-card', { y: 50, opacity: 0, stagger: 0.12, rotateY: 12, transformOrigin: 'left center', ...defaults,
    scrollTrigger: { trigger: '.team-grid', start: 'top 78%' } });

  /* — Stats — */
  gsap.from('.stat-box', { y: 40, opacity: 0, stagger: 0.14, duration: 0.8, ease: 'power2.out',
    scrollTrigger: { trigger: '#stats', start: 'top 75%' } });

  /* — CTA banner — */
  gsap.from('.ctab-content > *', { y: 44, opacity: 0, stagger: 0.13, ...defaults,
    scrollTrigger: { trigger: '#cta-banner', start: 'top 75%' } });

  /* — Blog — */
  gsap.from('.blog-card', { y: 60, opacity: 0, stagger: 0.14, ...defaults,
    scrollTrigger: { trigger: '.blog-grid', start: 'top 78%' } });

  /* — Testimonials — */
  gsap.from('.testi-track-outer', { y: 50, opacity: 0, ...defaults,
    scrollTrigger: { trigger: '#testimonials', start: 'top 78%' } });

  /* — Partners — */
  gsap.from('.plogo', { y: 24, opacity: 0, stagger: 0.08, duration: 0.6, ease: 'power2.out',
    scrollTrigger: { trigger: '.partners-row', start: 'top 82%' } });

  /* — Contact — */
  gsap.from('.contact-info', { x: -50, opacity: 0, ...defaults,
    scrollTrigger: { trigger: '#contact', start: 'top 75%' } });
  gsap.from('.contact-form', { x: 50, opacity: 0, ...defaults, delay: 0.15,
    scrollTrigger: { trigger: '#contact', start: 'top 75%' } });

  /* — Footer — */
  gsap.from('.footer-grid > *', { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power2.out',
    scrollTrigger: { trigger: '#footer', start: 'top 82%' } });

  /* — 3D text effect on large quote headings — */
  gsap.utils.toArray('.sec-title em').forEach(el => {
    gsap.fromTo(el,
      { rotateX: -20, opacity: 0, transformOrigin: 'top center', transformPerspective: 800 },
      { rotateX: 0,   opacity: 1, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 85%' } }
    );
  });
}

/* ════════════════════════════════════════
   VANILLA TILT — 3D card hover
════════════════════════════════════════ */
function vanillaTiltInit() {
  if (typeof VanillaTilt === 'undefined') return;
  VanillaTilt.init(document.querySelectorAll('[data-tilt]'));
}

/* ════════════════════════════════════════
   COUNTDOWN TIMERS
════════════════════════════════════════ */
function countdowns() {
  const blocks = document.querySelectorAll('.ev-countdown');

  function pad(n) { return String(n).padStart(2, '0'); }

  function update(block) {
    const target  = new Date(block.dataset.date).getTime();
    const now     = Date.now();
    const diff    = target - now;
    const vals    = block.querySelectorAll('.cdv');
    if (diff <= 0) {
      vals.forEach(v => v.textContent = '00');
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);
    if (vals[0]) vals[0].textContent = pad(d);
    if (vals[1]) vals[1].textContent = pad(h);
    if (vals[2]) vals[2].textContent = pad(m);
    if (vals[3]) vals[3].textContent = pad(s);
  }

  blocks.forEach(b => {
    update(b);
    setInterval(() => update(b), 1000);
  });
}

/* ════════════════════════════════════════
   ANIMATED COUNTERS
════════════════════════════════════════ */
function counters() {
  document.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      once: true,
      onEnter() {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 2.4,
          ease: 'power2.out',
          onUpdate() {
            el.textContent = Math.round(this.targets()[0].val).toLocaleString();
          }
        });
      }
    });
  });
}

/* ════════════════════════════════════════
   CLASS FILTER TABS
════════════════════════════════════════ */
function classTabs() {
  const tabs  = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.class-card');

  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const match = filter === 'all' || card.dataset.cat === filter;
        if (match) {
          card.classList.remove('hidden');
          gsap.fromTo(card, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ════════════════════════════════════════
   GALLERY LIGHTBOX
════════════════════════════════════════ */
function gallery() {
  const lb      = document.getElementById('lightbox');
  const lbImg   = document.getElementById('lbImg');
  const lbClose = document.getElementById('lbClose');
  const lbPrev  = document.getElementById('lbPrev');
  const lbNext  = document.getElementById('lbNext');
  const lbCount = document.getElementById('lbCounter');
  const lbBg    = document.getElementById('lbBg');
  if (!lb) return;

  const imgs  = Array.from(document.querySelectorAll('.gal-item img'));
  let current = 0;

  function show(idx) {
    current = (idx + imgs.length) % imgs.length;
    lbImg.src = imgs[current].src;
    if (lbCount) lbCount.textContent = `${current + 1} / ${imgs.length}`;
    gsap.fromTo(lbImg, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
  }

  function open(idx) {
    show(idx);
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    gsap.to(lbImg, { opacity: 0, scale: 0.9, duration: 0.25, ease: 'power2.in', onComplete() { lb.classList.remove('open'); document.body.style.overflow = ''; } });
  }

  imgs.forEach((img, i) => img.closest('.gal-item').addEventListener('click', () => open(i)));
  lbClose.addEventListener('click', close);
  lbBg.addEventListener('click', close);
  lbPrev.addEventListener('click', e => { e.stopPropagation(); show(current - 1); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); show(current + 1); });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
}

/* ════════════════════════════════════════
   TESTIMONIAL SLIDER
════════════════════════════════════════ */
function testiSlider() {
  const track  = document.getElementById('testiTrack');
  const dotsEl = document.getElementById('testiDots');
  const prev   = document.getElementById('tPrev');
  const next   = document.getElementById('tNext');
  if (!track) return;

  const cards     = Array.from(track.querySelectorAll('.testi-card'));
  const total     = cards.length;
  let   current   = 0;
  let   autoTimer;

  /* How many cards visible? */
  function perView() {
    if (window.innerWidth < 600)  return 1;
    if (window.innerWidth < 900)  return 2;
    return 3;
  }

  /* Build dots */
  function buildDots() {
    dotsEl.innerHTML = '';
    const maxSlide = total - perView();
    for (let i = 0; i <= maxSlide; i++) {
      const d = document.createElement('button');
      d.className = 'tdot' + (i === 0 ? ' active' : '');
      d.addEventListener('click', () => go(i));
      dotsEl.appendChild(d);
    }
  }

  function go(idx) {
    const max = total - perView();
    current   = Math.max(0, Math.min(idx, max));
    const cardW  = cards[0].offsetWidth + 28; // gap = 28px
    track.style.transform = `translateX(-${current * cardW}px)`;
    dotsEl.querySelectorAll('.tdot').forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function autoPlay() {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      go(current >= total - perView() ? 0 : current + 1);
      autoPlay();
    }, 5000);
  }

  prev.addEventListener('click', () => { go(current - 1); autoPlay(); });
  next.addEventListener('click', () => { go(current + 1); autoPlay(); });

  /* Touch/swipe */
  let tx = 0;
  track.addEventListener('touchstart', e => { tx = e.changedTouches[0].pageX; }, { passive: true });
  track.addEventListener('touchend',   e => {
    const dx = e.changedTouches[0].pageX - tx;
    if (Math.abs(dx) > 40) go(dx < 0 ? current + 1 : current - 1);
    autoPlay();
  });

  buildDots();
  go(0);
  autoPlay();
  window.addEventListener('resize', () => { buildDots(); go(current); });
}

/* ════════════════════════════════════════
   VIDEO REEL
════════════════════════════════════════ */
function reelVideo() {
  const btn    = document.getElementById('reelPlayBtn');
  const thumb  = document.getElementById('reelThumb');
  const dimmer = document.querySelector('.reel-dimmer');
  const iWrap  = document.getElementById('reelIframe');
  const iEl    = document.getElementById('reelIframeEl');
  if (!btn) return;

  btn.addEventListener('click', () => {
    iEl.src = 'https://www.youtube.com/embed/91sd4Jnwgjs?autoplay=1&rel=0&modestbranding=1';
    gsap.to([btn, thumb, dimmer], { opacity: 0, duration: 0.4, onComplete() {
      btn.style.display  = 'none';
      thumb.style.display = 'none';
      if (dimmer) dimmer.style.display = 'none';
      iWrap.style.display = 'block';
    }});
  });
}

/* ════════════════════════════════════════
   BOOKING MODAL — multi-step form
════════════════════════════════════════ */
function bookingModal() {
  const modal      = document.getElementById('bookingModal');
  const bg         = document.getElementById('modalBg');
  const closeBtn   = document.getElementById('modalClose');
  const eventSel   = document.getElementById('modalEventSelect');
  const dateInput  = document.getElementById('modalDate');
  const qtyInput   = document.getElementById('ticketQty');
  const tcMinus    = document.getElementById('tcMinus');
  const tcPlus     = document.getElementById('tcPlus');
  const priceSumm  = document.getElementById('priceSummary');
  const psUnit     = document.getElementById('psUnit');
  const psQty      = document.getElementById('psQty');
  const psTotal    = document.getElementById('psTotal');
  const step1Next  = document.getElementById('step1Next');
  const step2Back  = document.getElementById('step2Back');
  const step2Next  = document.getElementById('step2Next');
  const step3Back  = document.getElementById('step3Back');
  const successDiv = document.getElementById('modalSuccess');
  const successRef = document.getElementById('successRef');
  const successClose = document.getElementById('successClose');
  const navBookBtn = document.getElementById('navBookBtn');
  if (!modal) return;

  /* ── Set min date to today ── */
  const today = new Date().toISOString().split('T')[0];
  if (dateInput) dateInput.min = today;

  /* ── Step management ── */
  let currentStep = 1;
  const panels = [null,
    document.getElementById('mPanel1'),
    document.getElementById('mPanel2'),
    document.getElementById('mPanel3')
  ];
  const stepEls = document.querySelectorAll('.mstep');

  function goToStep(n) {
    panels.forEach((p, i) => { if (p) p.classList.toggle('active', i === n); });
    stepEls.forEach((s, i) => {
      s.classList.toggle('active', i + 1 === n);
      s.classList.toggle('done',   i + 1 < n);
    });
    currentStep = n;
    /* scroll modal to top */
    modal.querySelector('.modal-box').scrollTop = 0;
  }

  /* ── Price logic ── */
  function getPrice() {
    const sel = eventSel.options[eventSel.selectedIndex];
    return sel ? parseInt(sel.dataset.price || 0, 10) : 0;
  }

  function updatePrice() {
    const price = getPrice();
    const qty   = parseInt(qtyInput.value, 10) || 1;
    if (price > 0) {
      psUnit.textContent  = '$' + price;
      psQty.textContent   = '× ' + qty;
      psTotal.textContent = '$' + (price * qty);
      priceSumm.style.display = 'flex';
    } else {
      priceSumm.style.display = 'none';
    }
  }

  eventSel.addEventListener('change', updatePrice);
  qtyInput.addEventListener('change', updatePrice);

  /* Ticket +/- */
  tcMinus.addEventListener('click', () => {
    const v = Math.max(1, parseInt(qtyInput.value) - 1);
    qtyInput.value = v;
    updatePrice();
  });
  tcPlus.addEventListener('click', () => {
    const v = Math.min(20, parseInt(qtyInput.value) + 1);
    qtyInput.value = v;
    updatePrice();
  });

  /* ── Open modal ── */
  function openModal(preselect) {
    /* reset to step 1 */
    goToStep(1);
    document.getElementById('bookingForm').querySelectorAll('input, select, textarea')
      .forEach(f => { if (f.type !== 'number') f.value = ''; });
    qtyInput.value = 1;
    priceSumm.style.display = 'none';
    document.getElementById('bookingForm').style.display = 'flex';
    successDiv.style.display = 'none';

    /* pre-select event if triggered from event card */
    if (preselect) {
      Array.from(eventSel.options).forEach(o => {
        if (o.value === preselect) o.selected = true;
      });
      updatePrice();
    }

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    gsap.fromTo(modal.querySelector('.modal-box'),
      { y: 50, opacity: 0, scale: 0.93 },
      { y: 0,  opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' }
    );
  }

  /* ── Close modal ── */
  function closeModal() {
    gsap.to(modal.querySelector('.modal-box'), {
      y: 32, opacity: 0, scale: 0.93, duration: 0.3, ease: 'power2.in',
      onComplete() { modal.classList.remove('open'); document.body.style.overflow = ''; }
    });
  }

  /* ── Step 1 validation ── */
  function validateStep1() {
    let ok = true;
    [eventSel, dateInput].forEach(f => {
      if (!f.value) { f.classList.add('error'); ok = false; }
      else f.classList.remove('error');
    });
    if (!ok) {
      gsap.fromTo(step1Next,
        { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' }
      );
    }
    return ok;
  }

  /* ── Step 2 validation ── */
  function validateStep2() {
    const fname = document.getElementById('mFname');
    const lname = document.getElementById('mLname');
    const email = document.getElementById('mEmail');
    let ok = true;
    [fname, lname, email].forEach(f => {
      if (!f.value.trim()) { f.classList.add('error'); ok = false; }
      else f.classList.remove('error');
    });
    if (email.value && !/\S+@\S+\.\S+/.test(email.value)) {
      email.classList.add('error'); ok = false;
    }
    return ok;
  }

  /* ── Fill confirm summary ── */
  function fillConfirm() {
    const fname = document.getElementById('mFname').value;
    const lname = document.getElementById('mLname').value;
    const email = document.getElementById('mEmail').value;
    const phone = document.getElementById('mPhone').value;
    const qty   = parseInt(qtyInput.value);
    const price = getPrice();
    const date  = dateInput.value ? new Date(dateInput.value).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' }) : '—';

    document.getElementById('ccEvent').textContent = eventSel.value || '—';
    document.getElementById('ccDate').textContent  = date;
    document.getElementById('ccName').textContent  = [fname, lname].filter(Boolean).join(' ') || '—';
    document.getElementById('ccEmail').textContent = email || '—';
    document.getElementById('ccPhone').textContent = phone || '—';
    document.getElementById('ccQty').textContent   = qty + ' ticket' + (qty > 1 ? 's' : '');
    document.getElementById('ccTotal').textContent = price ? '$' + (price * qty) : '—';
  }

  /* ── Wire nav buttons ── */
  step1Next.addEventListener('click', () => { if (validateStep1()) goToStep(2); });
  step2Back.addEventListener('click', () => goToStep(1));
  step2Next.addEventListener('click', () => { if (validateStep2()) { fillConfirm(); goToStep(3); } });
  step3Back.addEventListener('click', () => goToStep(2));

  /* ── Event card "Book Now" buttons ── */
  document.querySelectorAll('.btn-book-ev').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.event || ''));
  });

  /* ── Nav "Book Now" button ── */
  if (navBookBtn) {
    navBookBtn.addEventListener('click', () => openModal(''));
  }

  /* ── Close triggers ── */
  closeBtn.addEventListener('click', closeModal);
  bg.addEventListener('click', closeModal);
  if (successClose) successClose.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
}

/* ════════════════════════════════════════
   CONTACT FORM
════════════════════════════════════════ */
function contactForm() {
  const form = document.getElementById('contactForm');
  const btn  = document.getElementById('submitBtn');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    btn.innerHTML = 'Message Sent ✓';
    btn.style.background = '#4a9e6e';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = 'Send Message <span class="btn-arr">→</span>';
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 4000);
  });
}

/* ════════════════════════════════════════
   BOOKING FORM SUBMIT (step 3)
════════════════════════════════════════ */
function handleBooking(e) {
  e.preventDefault();
  const form    = e.target;
  const btn     = document.getElementById('confirmBtn');
  const success = document.getElementById('modalSuccess');
  const refEl   = document.getElementById('successRef');

  /* Loading state */
  btn.classList.add('loading');
  btn.disabled = true;
  document.querySelector('.cb-text').textContent = 'Processing…';

  /* Simulate server call */
  setTimeout(() => {
    /* Generate reference number */
    refEl.textContent = 'EV-' + Date.now().toString(36).toUpperCase().slice(-6);

    /* Hide form, show success */
    gsap.to(form, {
      opacity: 0, y: -20, duration: 0.3, ease: 'power2.in',
      onComplete() {
        form.style.display = 'none';
        success.style.display = 'block';
        gsap.fromTo(success,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
        );
      }
    });

    /* Reset for next open */
    btn.classList.remove('loading');
    btn.disabled = false;
    document.querySelector('.cb-text').textContent = 'Confirm Booking';
    form.reset();
  }, 1800);

  return false;
}

/* ════════════════════════════════════════
   PARALLAX — stats bg + CTA bg
════════════════════════════════════════ */
function parallax() {
  /* Stats background parallax */
  const statsBg = document.getElementById('statsBg');
  if (statsBg) {
    gsap.to(statsBg, {
      yPercent: 25,
      ease: 'none',
      scrollTrigger: { trigger: '#stats', scrub: 1 }
    });
  }

  /* CTA background parallax */
  const ctaBg = document.querySelector('.ctab-bg');
  if (ctaBg) {
    gsap.to(ctaBg, {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: { trigger: '#cta-banner', scrub: 1 }
    });
  }

  /* Hero parallax on scroll */
  const heroBg = document.querySelector('.hero-video-wrap');
  if (heroBg) {
    gsap.to(heroBg, {
      yPercent: 22,
      ease: 'none',
      scrollTrigger: { trigger: '#hero', scrub: true }
    });
  }
}

/* ════════════════════════════════════════
   BACK TO TOP
════════════════════════════════════════ */
function backTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ════════════════════════════════════════
   HOVER — 3D perspective on nav links
════════════════════════════════════════ */
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('mouseenter', () => {
    gsap.to(link, { rotateX: -8, duration: 0.3, ease: 'power2.out', transformPerspective: 400 });
  });
  link.addEventListener('mouseleave', () => {
    gsap.to(link, { rotateX: 0, duration: 0.4, ease: 'power2.out' });
  });
});
