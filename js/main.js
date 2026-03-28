/* ============================================================
   Serenity Head Spa — main.js
   Hamburger nav, sticky scroll, FAQ accordion, scroll reveal,
   nav active state tracking, mobile menu link close
   ============================================================ */

(function () {
  'use strict';

  /* ── Helpers ─────────────────────────────────────────────── */

  function qs(selector, context) {
    return (context || document).querySelector(selector);
  }

  function qsa(selector, context) {
    return Array.from((context || document).querySelectorAll(selector));
  }

  /* ── DOM references ──────────────────────────────────────── */

  const nav          = qs('.nav');
  const hamburger    = qs('.nav__hamburger');
  const mobileMenu   = qs('.nav__mobile');
  const mobileLinks  = qsa('.nav__mobile .nav__link, .nav__mobile .btn');
  const navLinks     = qsa('.nav__link');
  const faqItems     = qsa('.faq-item');
  const revealEls    = qsa('.reveal');
  const sections     = qsa('section[id]');

  /* ── 1. Sticky Nav (shadow + class on scroll) ────────────── */

  function handleNavScroll() {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // run once on load

  /* ── 2. Hamburger / Mobile Nav Toggle ────────────────────── */

  function openMenu() {
    mobileMenu.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  }

  if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-controls', 'mobile-menu');
    hamburger.setAttribute('aria-label', 'Toggle navigation');
  }

  /* ── 3. Close mobile menu when a link is clicked ─────────── */

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  /* ── 4. FAQ Accordion ────────────────────────────────────── */

  faqItems.forEach(function (item) {
    const trigger = qs('.faq-item__trigger', item);
    const body    = qs('.faq-item__body',    item);
    const answer  = qs('.faq-item__answer',  item);

    if (!trigger || !body) return;

    // Set initial aria attributes
    trigger.setAttribute('aria-expanded', 'false');

    function openItem() {
      item.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      // Use scrollHeight so the CSS height transition works smoothly
      body.style.maxHeight = body.scrollHeight + 'px';
    }

    function closeItem() {
      item.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      body.style.maxHeight = '0px';
    }

    trigger.addEventListener('click', function () {
      const isOpen = item.classList.contains('open');

      // Close ALL other open items first
      faqItems.forEach(function (otherItem) {
        if (otherItem !== item && otherItem.classList.contains('open')) {
          const otherBody    = qs('.faq-item__body',    otherItem);
          const otherTrigger = qs('.faq-item__trigger', otherItem);
          otherItem.classList.remove('open');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherBody)    otherBody.style.maxHeight = '0px';
        }
      });

      // Toggle current item
      isOpen ? closeItem() : openItem();
    });

    // Keyboard accessibility
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger.click();
      }
    });
  });

  /* ── 5. Scroll Reveal (IntersectionObserver) ─────────────── */

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold:  0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback for browsers without IntersectionObserver
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ── 6. Nav Active State on Scroll ──────────────────────────
     Highlights the nav link corresponding to the section
     currently in view.                                          */

  function updateActiveNav() {
    var scrollPos = window.scrollY + 120; // offset for fixed nav height
    var current = '';

    sections.forEach(function (section) {
      var sectionTop    = section.offsetTop;
      var sectionHeight = section.offsetHeight;

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      var href = link.getAttribute('href');
      if (href && href === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav(); // run once on load

  /* ── 7. Smooth scroll for all anchor links ────────────────── */

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      var navHeight = nav ? nav.offsetHeight : 72;
      var targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({
        top:      targetTop,
        behavior: 'smooth'
      });
    });
  });

  /* ── 8. Hero scroll indicator arrow ─────────────────────── */

  var heroScroll = qs('.hero__scroll');
  if (heroScroll) {
    heroScroll.addEventListener('click', function () {
      var services = qs('#services');
      if (services) {
        var navHeight = nav ? nav.offsetHeight : 72;
        window.scrollTo({
          top:      services.offsetTop - navHeight,
          behavior: 'smooth'
        });
      }
    });
  }

})();
