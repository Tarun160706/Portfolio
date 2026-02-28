/* ╔══════════════════════════════════════════════════╗
   ║  HackStreet Boys — main.js  (hardened v2)        ║
   ╚══════════════════════════════════════════════════╝ */

'use strict';

/* ─── 1. NAVBAR ─── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  if (!navbar || !hamburger || !navLinks) return;

  /* Scroll → add .scrolled class */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });

  /* Hamburger toggle */
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));

    /* Trap focus inside menu when open */
    if (isOpen) {
      const firstLink = navLinks.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  });

  /* Close menu when a link is clicked */
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  /* Close menu on Escape key */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  });
})();


/* ─── 2. PARTICLE CANVAS ─── */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const COUNT = 90;
  const MAX_DIST = 130;
  const COLORS = ['#6366f1', '#06b6d4', '#a855f7', '#818cf8'];

  let W, H, particles;
  let rafId = null;
  let isRunning = false;

  /* ── Helpers ── */
  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 0.5,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.2,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, createParticle);
  }

  /* ── Draw loop ── */
  function draw() {
    if (!isRunning) return;
    ctx.clearRect(0, 0, W, H);

    /* Update & draw dots */
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
    }

    /* Draw connecting lines */
    ctx.globalAlpha = 1;
    const len = particles.length;
    for (let i = 0; i < len; i++) {
      for (let j = i + 1; j < len; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = particles[i].color;
          ctx.globalAlpha = (1 - dist / MAX_DIST) * 0.15;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    rafId = requestAnimationFrame(draw);
  }

  /* Pause animation when tab is hidden (saves CPU/GPU) */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isRunning = false;
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    } else {
      isRunning = true;
      rafId = requestAnimationFrame(draw);
    }
  });

  /* Debounced resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      particles = Array.from({ length: COUNT }, createParticle);
    }, 150);
  }, { passive: true });

  /* Start */
  init();
  isRunning = true;
  rafId = requestAnimationFrame(draw);
})();


/* ─── 3. SCROLL REVEAL (vision cards) ─── */
(function initReveal() {
  const cards = Array.from(document.querySelectorAll('.vision-card'));
  if (!cards.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = cards.indexOf(entry.target) * 130;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  cards.forEach(card => observer.observe(card));
})();


/* ─── 4. MEMBER CARD TILT ─── */
(function initTilt() {
  /* Skip tilt on touch-primary devices (no hover) */
  if (window.matchMedia('(hover: none)').matches) return;

  const cards = document.querySelectorAll('.member-card');
  const MAX_TILT = 6; // degrees

  cards.forEach(card => {
    function onMouseMove(e) {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotateX = -dy * MAX_TILT;
      const rotateY = dx * MAX_TILT;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
    }

    function onMouseLeave() {
      card.style.transform = '';
    }

    function onFocus() { card.style.transform = 'translateY(-10px)'; }
    function onBlur() { card.style.transform = ''; }

    card.addEventListener('mousemove', onMouseMove);
    card.addEventListener('mouseleave', onMouseLeave);
    card.addEventListener('focus', onFocus);
    card.addEventListener('blur', onBlur);
  });
})();


/* ─── 5. ACTIVE NAV LINK (IntersectionObserver) ─── */
(function initActiveLink() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.nav-links a');
  if (!sections.length || !links.length) return;

  /* Build a fast lookup map: section#id → anchor element */
  const linkMap = new Map();
  links.forEach(link => {
    const hash = link.getAttribute('href');
    if (hash && hash.startsWith('#')) linkMap.set(hash.slice(1), link);
  });

  function setActive(id) {
    links.forEach(link => link.classList.remove('active'));
    const active = linkMap.get(id);
    if (active) active.classList.add('active');
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(s => observer.observe(s));
})();
