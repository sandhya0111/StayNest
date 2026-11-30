(() => {
  'use strict';

  // Bootstrap form validation
  const forms = document.querySelectorAll('.needs-validation');
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      'submit',
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add('was-validated');
      },
      false
    );
  });

  // Navbar scroll elevation
  const navbar = document.querySelector('.spatial-navbar');
  if (navbar) {
    const syncScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
  }

  // Amicro / ThreeUI-inspired lightweight 3D spatial tilt & specular highlight
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  if (!prefersReducedMotion) {
    document.querySelectorAll('.spatial-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        if (!isTouch) {
          const rx = (0.5 - py) * 5;
          const ry = (px - 0.5) * 6;
          card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
          card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        }
      });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    // Staggered intersection reveal
    const revealEls = document.querySelectorAll('.reveal-up');
    if ('IntersectionObserver' in window && revealEls.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
      revealEls.forEach((el, idx) => {
        el.style.transitionDelay = `${Math.min((idx % 6) * 55, 275)}ms`;
        io.observe(el);
      });
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  } else {
    document.querySelectorAll('.reveal-up').forEach((el) => el.classList.add('is-visible'));
  }

  // Wishlist favorite persistence (localStorage)
  const STORAGE_KEY = 'staynest_wishlist_v1';
  let likedSet;
  try {
    likedSet = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  } catch (_) {
    likedSet = new Set();
  }

  document.querySelectorAll('.wishlist-btn[data-listing-id]').forEach((btn) => {
    const id = btn.dataset.listingId;
    const icon = btn.querySelector('i');
    const syncState = (liked) => {
      btn.classList.toggle('is-liked', liked);
      btn.setAttribute('aria-pressed', String(liked));
      if (icon) {
        icon.className = liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      }
    };

    syncState(likedSet.has(id));

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (likedSet.has(id)) {
        likedSet.delete(id);
      } else {
        likedSet.add(id);
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...likedSet]));
      } catch (_) {}
      syncState(likedSet.has(id));
    });
  });

  // 21st.dev command search shortcut ('/' or Ctrl+K)
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      const searchInput = document.querySelector('.spatial-navbar .spatial-search-input');
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Amicro animated KPI counters
  document.querySelectorAll('[data-count-to]').forEach((el) => {
    const target = Number(el.dataset.countTo || 0);
    if (!target || prefersReducedMotion) return;
    let current = 0;
    const steps = 18;
    const stepVal = target / steps;
    const timer = setInterval(() => {
      current += stepVal;
      if (current >= target) {
        el.textContent = String(target);
        clearInterval(timer);
      } else {
        el.textContent = String(Math.floor(current));
      }
    }, 24);
  });
})();
