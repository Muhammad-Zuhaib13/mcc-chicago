/**
 * MCC Chicago – Premium JavaScript v2
 * Scroll reveal · Counter animation · Navbar · Prayer times · Parallax
 */

/* ═══════════════════════════════════════════════════
   1. Navbar scroll state
   ═══════════════════════════════════════════════════ */
(function initNavbarScroll() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ═══════════════════════════════════════════════════
   2. Mobile Navigation
   ═══════════════════════════════════════════════════ */
(function initMobileNav() {
  const toggle = document.getElementById('mobileToggle');
  const nav    = document.getElementById('mobileNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';

    // Animate hamburger → X
    const spans = toggle.querySelectorAll('span');
    if (open) {
      spans[0].style.cssText = 'transform:translateY(7px) rotate(45deg)';
      spans[1].style.cssText = 'opacity:0; transform:scaleX(0)';
      spans[2].style.cssText = 'transform:translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => s.style.cssText = '');
    }
  });

  nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle.querySelectorAll('span').forEach(s => s.style.cssText = '');
    });
  });
})();

/* ═══════════════════════════════════════════════════
   3. Scroll Reveal (Intersection Observer)
   ═══════════════════════════════════════════════════ */
(function initScrollReveal() {
  const items = document.querySelectorAll('.reveal, .reveal-left, .reveal-scale');
  if (!items.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach(el => observer.observe(el));
})();

/* ═══════════════════════════════════════════════════
   4. Animated number counters
   ═══════════════════════════════════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  function animateCount(el) {
    const target   = parseInt(el.dataset.count, 10);
    const suffix   = target >= 1000 ? '+' : (el.dataset.suffix || '+');
    const duration = 1800;
    const start    = performance.now();

    function step(now) {
      const elapsed  = Math.min(now - start, duration);
      const progress = 1 - Math.pow(1 - elapsed / duration, 3); // ease-out cubic
      const value    = Math.round(progress * target);
      const display  = target >= 1000 ? (value >= 1000 ? '1,000' : value) : value;
      el.textContent = display + suffix;
      if (elapsed < duration) requestAnimationFrame(step);
      else el.textContent = (target >= 1000 ? '1,000' : target) + suffix;
    }

    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();

/* ═══════════════════════════════════════════════════
   5. Hero date display
   ═══════════════════════════════════════════════════ */
(function setHeroDate() {
  const el = document.getElementById('heroDate');
  if (!el) return;
  el.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
})();

/* ═══════════════════════════════════════════════════
   6. Prayer Time Countdown
   Replace the static times below with real API data
   from aladhan.com or islamicfinder.org
   ═══════════════════════════════════════════════════ */
(function initPrayerCountdown() {
  const prayers = [
    { name: 'Fajr',    hour: 5,  min: 48 },
    { name: 'Dhuhr',   hour: 12, min: 30 },
    { name: 'Asr',     hour: 16, min: 32 },
    { name: 'Maghrib', hour: 18, min: 15 },
    { name: 'Isha',    hour: 19, min: 45 },
  ];

  function getNextPrayer() {
    const now     = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    for (const p of prayers) {
      const pMins = p.hour * 60 + p.min;
      if (pMins > nowMins) return { prayer: p, minsUntil: pMins - nowMins };
    }
    const fajr    = prayers[0];
    const fajrM   = fajr.hour * 60 + fajr.min;
    const nowTotal = now.getHours() * 60 + now.getMinutes();
    return { prayer: fajr, minsUntil: 1440 - nowTotal + fajrM };
  }

  function fmt12(h, m) {
    const ampm = h >= 12 ? 'PM' : 'AM';
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function fmtCountdown(mins) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2,'0')}h ${String(m).padStart(2,'0')}m`;
  }

  function update() {
    const { prayer, minsUntil } = getNextPrayer();
    const timeStr = fmt12(prayer.hour, prayer.min);

    const countdown = document.getElementById('countdown');
    const nextName  = document.getElementById('nextPrayerName');
    const navChip   = document.getElementById('navNextPrayer');

    if (countdown) countdown.textContent = fmtCountdown(minsUntil);
    if (nextName)  nextName.textContent  = `Next: ${prayer.name} at ${timeStr}`;
    if (navChip)   navChip.textContent   = `Next: ${prayer.name} at ${timeStr}`;
  }

  update();
  setInterval(update, 60_000);
})();

/* ═══════════════════════════════════════════════════
   7. Smooth scroll for in-page anchors
   ═══════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id     = a.getAttribute('href');
    const target = id !== '#' && document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const offset = 140;
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
  });
});

/* ═══════════════════════════════════════════════════
   8. Subtle hero parallax on scroll
   ═══════════════════════════════════════════════════ */
(function initParallax() {
  const bg = document.querySelector('.hero__bg');
  const mosque = document.querySelector('.hero__mosque');
  if (!bg) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y < window.innerHeight) {
      bg.style.transform = `translateY(${y * 0.25}px)`;
      if (mosque) mosque.style.transform = `translateY(${y * 0.08}px)`;
    }
  }, { passive: true });
})();

/* ═══════════════════════════════════════════════════
   9. Prayer page: location tab switch
   ═══════════════════════════════════════════════════ */
window.switchLocation = function(loc, btn) {
  document.querySelectorAll('.location-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('mcc-times').style.display = loc === 'mcc' ? '' : 'none';
  document.getElementById('mec-times').style.display = loc === 'mec' ? '' : 'none';

  const j = document.getElementById('jumuaTimes');
  if (!j) return;
  j.innerHTML = loc === 'mcc'
    ? `<div class="jumu-slot"><div class="time">12:00 PM</div><div class="label">1st Jumu'ah<br/>MCC Elston</div></div>
       <div class="jumu-slot"><div class="time">1:30 PM</div><div class="label">2nd Jumu'ah<br/>MCC Elston</div></div>`
    : `<div class="jumu-slot"><div class="time">12:30 PM</div><div class="label">1st Jumu'ah<br/>MEC Morton Grove</div></div>
       <div class="jumu-slot"><div class="time">2:00 PM</div><div class="label">2nd Jumu'ah<br/>MEC Morton Grove</div></div>`;
};

/* Prayer times page date */
(function() {
  const el = document.getElementById('todayDate');
  if (el) el.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
})();

/* ═══════════════════════════════════════════════════
   10. Events page: filter chips
   ═══════════════════════════════════════════════════ */
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', function() {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    this.classList.add('active');
  });
});

/* ═══════════════════════════════════════════════════
   11. Service sub-nav scroll spy
   ═══════════════════════════════════════════════════ */
(function initScrollSpy() {
  const links = document.querySelectorAll('[href^="#"]');
  if (!links.length) return;

  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      links.forEach(l => {
        const match = l.getAttribute('href') === `#${id}`;
        l.style.borderBottomColor = match ? 'var(--color-primary)' : 'transparent';
        l.style.color = match ? 'var(--color-primary)' : '';
      });
    });
  }, { rootMargin: '-120px 0px -60% 0px' });

  document.querySelectorAll('[id]').forEach(el => spy.observe(el));
})();
