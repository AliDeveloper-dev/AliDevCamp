/* =============================================
   ALIDEVCAMP — NAVBAR.JS
   Sticky navbar, active section highlighting,
   mobile hamburger menu
============================================= */

(function () {
  'use strict';

  const header       = document.getElementById('navbar');
  const hamburger    = document.getElementById('hamburger');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const navLinks     = document.querySelectorAll('.nav-link');
  const mobileLinks  = document.querySelectorAll('.mobile-nav-link');

  /* ---- Sticky / scroll class ---- */
  let lastScroll = 0;

  function onScroll() {
    const currentScroll = window.pageYOffset;

    if (currentScroll > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Hide navbar on fast scroll down, show on scroll up
    if (currentScroll > lastScroll + 8 && currentScroll > 200) {
      header.classList.add('nav-hidden');
    } else if (currentScroll < lastScroll - 4) {
      header.classList.remove('nav-hidden');
    }

    lastScroll = currentScroll <= 0 ? 0 : currentScroll;
    highlightActiveSection();
  }

  /* ---- Active section highlighting ---- */
  const sections = document.querySelectorAll('section[id], header[id]');

  function highlightActiveSection() {
    let current = '';
    sections.forEach(function (sec) {
      const top = sec.offsetTop - 100;
      if (window.pageYOffset >= top) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(function (link) {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href && href === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  /* ---- Mobile hamburger ---- */
  function openDrawer() {
    mobileDrawer.style.maxHeight = mobileDrawer.scrollHeight + 'px';
    mobileDrawer.style.opacity = '1';
    mobileDrawer.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    mobileDrawer.style.maxHeight = '0';
    mobileDrawer.style.opacity = '0';
    mobileDrawer.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    if (hamburger.classList.contains('open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  // Close drawer when a mobile link is clicked
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeDrawer();
    });
  });

  // Close drawer on outside click
  document.addEventListener('click', function (e) {
    if (
      hamburger.classList.contains('open') &&
      !header.contains(e.target)
    ) {
      closeDrawer();
    }
  });

  // Close drawer on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && hamburger.classList.contains('open')) {
      closeDrawer();
      hamburger.focus();
    }
  });

  /* ---- Smooth scroll for all anchor links ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = header.offsetHeight + 8;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ---- Bind scroll ---- */
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load

})();
