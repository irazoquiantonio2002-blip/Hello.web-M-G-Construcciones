/* =============================================================
   M&G CONSTRUCCIONES — main.js
   Big Tech Level: Animaciones 100% JS Nativo
   Sin GSAP · Sin Anime.js · Sin librerías externas
============================================================= */

/* ============================================================
   UTILIDADES
============================================================= */

/** Interpola linealmente entre a y b con t en [0,1] */
const lerp = (a, b, t) => a + (b - a) * t;

/** Genera un número aleatorio entre min y max */
const rand = (min, max) => Math.random() * (max - min) + min;

/** Clampa un valor entre min y max */
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/** Detecta preferencia de movimiento reducido */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   1. LOADER PREMIUM
   Simula progreso real y desaparece con transición elegante
============================================================= */
(function initLoader() {
  const loader    = document.getElementById('siteLoader');
  const bar       = document.getElementById('loaderBar');
  const percent   = document.getElementById('loaderPercent');

  if (!loader) return;

  let progress = 0;
  let raf;

  // Velocidad variable: rápido al inicio, lento al final
  function tick() {
    const speed = progress < 70 ? rand(1.5, 3.5) : rand(0.3, 1.0);
    progress = Math.min(progress + speed, 98);

    if (bar)     bar.style.width = progress + '%';
    if (percent) percent.textContent = Math.floor(progress) + '%';

    if (progress < 98) {
      raf = requestAnimationFrame(tick);
    }
  }
  raf = requestAnimationFrame(tick);

  // Al cargar la página completa → completar y salir
  function finishLoader() {
    cancelAnimationFrame(raf);

    // Salta a 100%
    progress = 100;
    if (bar)     bar.style.width = '100%';
    if (percent) percent.textContent = '100%';

    // Espera 400ms y dispara la animación de salida
    setTimeout(() => {
      loader.classList.add('loader-exit');

      // Tras la transición: ocultar y arrancar hero
      setTimeout(() => {
        loader.style.display = 'none';
        document.body.style.overflow = '';
        startHeroSequence();
      }, 820);
    }, 400);
  }

  // Bloquea scroll mientras carga
  document.body.style.overflow = 'hidden';

  if (document.readyState === 'complete') {
    // Ya cargado (cache)
    setTimeout(finishLoader, 600);
  } else {
    window.addEventListener('load', finishLoader, { once: true });
    // Fallback de seguridad: máx 4s
    setTimeout(finishLoader, 4000);
  }
})();

/* ============================================================
   2. SECUENCIA DE ENTRADA DEL HERO
   Activa animaciones CSS en cascada con JS
============================================================= */
function startHeroSequence() {
  // Activar imagen de fondo
  const bg = document.querySelector('.hero-bg-img');
  if (bg) bg.classList.add('is-visible');

  // Activar partículas
  const canvas = document.getElementById('heroCanvas');
  if (canvas) canvas.classList.add('is-visible');

  // Definir la secuencia de entrada con delays (ms)
  const sequence = [
    { selector: '.anim-badge',   delay: 80  },
    { selector: '.anim-title-1', delay: 200 },
    { selector: '.anim-title-2', delay: 320 },
    { selector: '.anim-title-3', delay: 430 },
    { selector: '.anim-sub',     delay: 560 },
    { selector: '.anim-ctas',    delay: 700 },
    { selector: '.anim-trust',   delay: 840 },
    { selector: '.anim-stat',    delay: 980 }, // cada una tiene su propio --delay CSS
  ];

  sequence.forEach(({ selector, delay }) => {
    const els = document.querySelectorAll(selector);
    els.forEach(el => {
      setTimeout(() => el.classList.add('is-in'), delay);
    });
  });

  // Mostrar scroll hint al final
  setTimeout(() => {
    const hint = document.getElementById('scrollHint');
    if (hint) hint.style.opacity = '0.6';
  }, 1400);
}

/* ============================================================
   INICIALIZACIÓN PRINCIPAL
============================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ----------------------------------------------------------
     3. CANVAS PARTÍCULAS — hero background
  ---------------------------------------------------------- */
  (function initParticles() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], animId;

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      createParticles();
    }

    function createParticles() {
      particles = [];
      const count = prefersReducedMotion ? 20 : Math.min(70, Math.floor(W / 18));
      for (let i = 0; i < count; i++) {
        particles.push({
          x:     rand(0, W),
          y:     rand(0, H),
          r:     rand(0.4, 1.8),
          vx:    (Math.random() - 0.5) * 0.22,
          vy:    (Math.random() - 0.5) * 0.22,
          alpha: rand(0.1, 0.45),
        });
      }
    }

    function drawParticles() {
      ctx.clearRect(0, 0, W, H);

      // Dibujar partículas
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245,184,0,${p.alpha})`;
        ctx.fill();
      });

      // Conexiones entre partículas cercanas
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(245,184,0,${0.07 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(drawParticles);
    }

    resize();
    drawParticles();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }, { passive: true });
  })();

  /* ----------------------------------------------------------
     4. NAVBAR — sticky scroll
  ---------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const menuBtn    = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobLinks   = document.querySelectorAll('.mob-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  // Mobile hamburger
  let menuOpen = false;
  menuBtn && menuBtn.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('hidden', !menuOpen);
    const lines = menuBtn.querySelectorAll('.ham');

    if (menuOpen) {
      lines[0].style.transform = 'rotate(45deg) translate(5px,5px)';
      lines[1].style.opacity   = '0';
      lines[2].style.transform = 'rotate(-45deg) translate(5px,-5px)';
    } else {
      lines[0].style.transform = '';
      lines[1].style.opacity   = '';
      lines[2].style.transform = '';
    }
  });

  mobLinks.forEach(link => link.addEventListener('click', () => {
    menuOpen = false;
    mobileMenu.classList.add('hidden');
    const lines = menuBtn.querySelectorAll('.ham');
    lines[0].style.transform = '';
    lines[1].style.opacity   = '';
    lines[2].style.transform = '';
  }));

  /* ----------------------------------------------------------
     5. PARALLAX + CURSOR GLOW en hero
  ---------------------------------------------------------- */
  const heroBg    = document.querySelector('.hero-bg-img');
  const cursorGlow = document.getElementById('cursorGlow');
  const heroSection = document.getElementById('inicio');

  // Mouse tracker con lerp para suavidad
  let mouseX = 0, mouseY = 0;
  let currentX = 0, currentY = 0;
  let tiltRafId;

  function lerpMouse() {
    currentX = lerp(currentX, mouseX, 0.06);
    currentY = lerp(currentY, mouseY, 0.06);
    tiltRafId = requestAnimationFrame(lerpMouse);
  }

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Cursor glow
    if (cursorGlow) {
      cursorGlow.style.left    = e.clientX + 'px';
      cursorGlow.style.top     = e.clientY + 'px';
      cursorGlow.style.opacity = '1';
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    if (cursorGlow) cursorGlow.style.opacity = '0';
  });

  lerpMouse();

  // Parallax suave en imagen de fondo
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (heroBg && sy < window.innerHeight * 1.2) {
      heroBg.style.transform = `scale(1.08) translateY(${sy * 0.18}px)`;
    }
  }, { passive: true });

  /* ----------------------------------------------------------
     6. TILT 3D en stat cards (mouse hover)
  ---------------------------------------------------------- */
  document.querySelectorAll('.stat-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      if (prefersReducedMotion) return;
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      const rotX = clamp(-dy * 8, -8, 8);
      const rotY = clamp( dx * 8, -8, 8);
      card.style.transform = `perspective(400px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.04)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ----------------------------------------------------------
     7. PARALLAX HERO — formas geométricas reaccionan al mouse
  ---------------------------------------------------------- */
  const geoEls = document.querySelectorAll('.geo:not(.geo-spin)');

  if (!prefersReducedMotion && heroSection) {
    heroSection.addEventListener('mousemove', e => {
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left)  / rect.width  - 0.5;  // -0.5 a 0.5
      const ny = (e.clientY - rect.top )  / rect.height - 0.5;

      geoEls.forEach((el, i) => {
        const factor = (i + 1) * 6;
        const ox = nx * factor;
        const oy = ny * factor;
        el.style.transform += ` translate(${ox}px, ${oy}px)`;
      });
    }, { passive: true });
  }

  /* ----------------------------------------------------------
     8. SCROLL REVEAL — secciones bajo el hero
  ---------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  revealEls.forEach(el => io.observe(el));

  /* ----------------------------------------------------------
     9. SMOOTH SCROLL — anclas
  ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 78;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------
     10. FORMULARIO DE CONTACTO → WhatsApp
  ---------------------------------------------------------- */
  const form = document.getElementById('contactForm');
  if (form) {
    // Efecto focus en inputs: borde amarillo con transición
    form.querySelectorAll('input, textarea, select').forEach(el => {
      el.addEventListener('focus', () => {
        el.style.borderColor = 'rgba(245,184,0,0.55)';
        el.style.boxShadow   = '0 0 0 3px rgba(245,184,0,0.08)';
      });
      el.addEventListener('blur', () => {
        el.style.borderColor = '';
        el.style.boxShadow   = '';
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const nombre   = form.nombre.value.trim();
      const telefono = form.telefono.value.trim();
      const mensaje  = form.mensaje.value.trim();

      if (!nombre || !telefono || !mensaje) {
        // Shake en campos vacíos
        form.querySelectorAll('input[required], textarea[required]').forEach(el => {
          if (!el.value.trim()) {
            shakeEl(el);
            el.style.borderColor = 'rgba(239,68,68,0.5)';
            setTimeout(() => el.style.borderColor = '', 1500);
          }
        });
        return;
      }

      const serviceMap = {
        albanileria: 'Albañilería',
        'tabla-roca': 'Tabla Roca',
        construccion: 'Construcción General',
        reparacion: 'Reparaciones',
        adecuacion: 'Adecuaciones / Remodelación',
        otro: 'Otro',
      };
      const servicio = serviceMap[form.servicio.value] || 'No especificado';

      const text = `Hola, me llegó su página web y quisiera cotizar un proyecto.

*Nombre:* ${nombre}
*Teléfono:* ${telefono}
*Servicio:* ${servicio}
*Descripción:* ${mensaje}

¿Me pueden dar más información?`;

      window.open(`https://wa.me/524625286952?text=${encodeURIComponent(text)}`, '_blank');

      // Feedback visual en botón
      const btn = form.querySelector('button[type="submit"]');
      const prev = btn.innerHTML;
      btn.innerHTML = `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg> ¡Mensaje enviado!`;
      btn.style.background = '#16a34a';
      btn.style.transform  = 'scale(1.02)';
      setTimeout(() => {
        btn.innerHTML = prev;
        btn.style.background = '';
        btn.style.transform  = '';
        form.reset();
      }, 3000);
    });
  }

  /* ----------------------------------------------------------
     11. ANIMACIÓN CONTADOR en stat cards (+200, etc.)
  ---------------------------------------------------------- */
  function animateCount(el, end, prefix = '', suffix = '', duration = 1400) {
    const start     = performance.now();
    const startVal  = 0;
    const easeOut   = t => 1 - Math.pow(1 - t, 3);

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const val = Math.round(startVal + (end - startVal) * easeOut(t));
      el.textContent = prefix + val + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Observar los números de stat cards
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el   = entry.target;
      const text = el.textContent;

      if (text.includes('200'))  animateCount(el, 200, '+', '');
      if (text.includes('años')) animateCount(el, 5,   '+', ' años');

      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });

  document.querySelectorAll('.stat-card p.font-bebas').forEach(p => {
    if (p.textContent.includes('200') || p.textContent.includes('años')) {
      countObs.observe(p);
    }
  });

  /* ----------------------------------------------------------
     12. HOVER EFFECT en service cards — glow on mouse position
  ---------------------------------------------------------- */
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
      card.style.backgroundImage = `radial-gradient(circle at var(--mx) var(--my), rgba(245,184,0,0.04) 0%, transparent 60%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.backgroundImage = '';
    });
  });

  /* ----------------------------------------------------------
     HELPER: shake animation nativa
  ---------------------------------------------------------- */
  function shakeEl(el) {
    const keyframes = [
      { transform: 'translateX(0)'   },
      { transform: 'translateX(-7px)' },
      { transform: 'translateX(7px)'  },
      { transform: 'translateX(-5px)' },
      { transform: 'translateX(5px)'  },
      { transform: 'translateX(0)'   },
    ];
    if (el.animate) {
      el.animate(keyframes, { duration: 380, easing: 'ease-in-out' });
    }
  }

});
