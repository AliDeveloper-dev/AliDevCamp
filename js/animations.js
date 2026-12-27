/* =============================================
   ALIDEVCAMP — ANIMATIONS.JS
   Intersection Observer scroll animations,
   typing effect for hero headline
============================================= */

(function () {
  'use strict';

  /* ---- 1. SCROLL ANIMATIONS via IntersectionObserver ---- */

  const animatedEls = document.querySelectorAll(
    '.animate-slide-up, .animate-slide-left, .animate-slide-right'
  );

  // Once an element is revealed, drop the reveal class so its transition and
  // stagger delay no longer affect hover effects.
  function clearRevealClass(el) {
    setTimeout(function () {
      el.classList.remove('animate-slide-up', 'animate-slide-left', 'animate-slide-right');
    }, 1400);
  }

  if ('IntersectionObserver' in window) {
    const scrollObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            scrollObserver.unobserve(entry.target);
            clearRevealClass(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    animatedEls.forEach(function (el) {
      scrollObserver.observe(el);
    });
  } else {
    // Fallback: show all immediately
    animatedEls.forEach(function (el) {
      el.classList.add('in-view');
    });
  }

  /* ---- 2. TYPING EFFECT for hero headline ---- */

  var typingTarget = document.getElementById('typingTarget');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typingTarget && !reduceMotion) {
    var phrases = [
      'Build. Automate. Grow.',
      'Websites That Work.',
      'AI That Understands.',
      'Automation That Scales.'
    ];
    var phraseIndex  = 0;
    var charIndex    = phrases[0].length;
    var isDeleting   = true;
    var typeDelay    = 85;
    var deleteDelay  = 45;
    var pauseDelay   = 2400;

    function type() {
      var current = phrases[phraseIndex];

      if (isDeleting) {
        typingTarget.textContent = current.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typingTarget.textContent = current.substring(0, charIndex + 1);
        charIndex++;
      }

      var delay = isDeleting ? deleteDelay : typeDelay;

      if (!isDeleting && charIndex === current.length) {
        // Pause at end
        delay = pauseDelay;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 450;
      }

      setTimeout(type, delay);
    }

    // Start deleting after allowing the initial headline to be read
    setTimeout(type, 2400);
  }

  /* ---- 3. RAG FLOW STEP HIGHLIGHTS ---- */

  var ragSteps = document.querySelectorAll('.rag-step');
  if (ragSteps.length > 0) {
    var ragObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateRagSteps();
            ragObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    ragObserver.observe(ragSteps[0]);
  }

  function animateRagSteps() {
    ragSteps.forEach(function (step, i) {
      setTimeout(function () {
        step.classList.add('rag-step-active');
      }, i * 200);
    });
  }

  /* ---- 4. PROCESS STEPS SEQUENTIAL HIGHLIGHT ---- */

  var processSteps = document.querySelectorAll('.process-step');
  if (processSteps.length > 0 && 'IntersectionObserver' in window) {
    var processObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
          }
        });
      },
      { threshold: 0.2 }
    );
    processSteps.forEach(function (step) {
      processObserver.observe(step);
    });
  }

  /* ---- 5. LAZY LOAD images (if any added later) ---- */

  if ('loading' in HTMLImageElement.prototype) {
    // Native lazy loading supported — nothing extra needed
  } else if ('IntersectionObserver' in window) {
    var lazyImages = document.querySelectorAll('img[data-src]');
    var imgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imgObserver.unobserve(img);
        }
      });
    });
    lazyImages.forEach(function (img) {
      imgObserver.observe(img);
    });
  }

})();
