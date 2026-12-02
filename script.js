// GreenHouse Landing Page Interactions

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-ready');

  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  // Sticky header shadow
  const onScroll = () => {
    if (window.scrollY > 12) {
      header?.classList.add('scrolled');
    } else {
      header?.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile drawer toggle
  menuToggle?.addEventListener('click', () => {
    const isHidden = mobileDrawer?.hasAttribute('hidden');
    if (isHidden) {
      mobileDrawer?.removeAttribute('hidden');
      menuToggle.setAttribute('aria-expanded', 'true');
    } else {
      mobileDrawer?.setAttribute('hidden', '');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  mobileDrawer?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileDrawer.setAttribute('hidden', '');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll reveal (immediately reveal elements already in or above viewport)
  const reveals = document.querySelectorAll('.reveal');
  const revealInView = () => {
    const vh = window.innerHeight || 900;
    reveals.forEach(el => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        el.classList.add('is-visible');
      }
    });
  };
  revealInView();

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach(el => {
      if (!el.classList.contains('is-visible')) revealObs.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  window.addEventListener('scroll', revealInView, { passive: true });
  window.addEventListener('hashchange', revealInView);

  // Count-up numbers
  const counters = document.querySelectorAll('.counter');
  const animateCounter = el => {
    if (el.dataset.animated) return;
    el.dataset.animated = '1';
    const target = Number(el.getAttribute('data-target') || 0);
    if (!target) return;
    const duration = 700;
    const start = performance.now();
    const step = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const counterObs = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    counters.forEach(c => counterObs.observe(c));
  }

  // Subtle hero parallax on desktop
  const parallaxEl = document.querySelector('[data-parallax]');
  if (parallaxEl && window.matchMedia('(min-width: 1025px)').matches) {
    window.addEventListener(
      'scroll',
      () => {
        const y = window.scrollY * 0.05;
        parallaxEl.style.transform = `translateY(${Math.min(y, 24)}px)`;
      },
      { passive: true }
    );
  }

  // Service category filter tabs
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.service-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-category');
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      serviceCards.forEach(card => {
        const cardCat = card.getAttribute('data-cat');
        if (cat === 'all' || cardCat === cat) {
          card.classList.remove('hidden-card');
          card.classList.add('is-visible');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });
});
