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

  // Navbar scroll shadow
  const navWrap = document.querySelector('.ed-nav-wrap');
  if (navWrap) {
    const syncScroll = () => {
      navWrap.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
  }

  // Amicro staggered reveal
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = document.querySelectorAll('.reveal-up');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min((idx % 6) * 50, 250)}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Wishlist heart toggle persistence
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
      if (icon) icon.className = liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    };

    syncState(likedSet.has(id));

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (likedSet.has(id)) likedSet.delete(id);
      else likedSet.add(id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([...likedSet]));
      } catch (_) {}
      syncState(likedSet.has(id));
    });
  });

  // Search focus shortcut ('/' or Ctrl+K)
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      const searchInput = document.querySelector('.ed-nav-wrap .ed-search-input');
      if (searchInput) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    }
  });

  // Animated KPI counters
  document.querySelectorAll('[data-count-to]').forEach((el) => {
    const target = Number(el.dataset.countTo || 0);
    if (!target || prefersReducedMotion) return;
    let current = 0;
    const stepVal = target / 16;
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
