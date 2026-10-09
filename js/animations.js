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

  if ('IntersectionObserver' in window) {
    const scrollObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            scrollObserver.unobserve(entry.target);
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
  if (typingTarget) {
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

  /* ---- 5. CARD TILT (subtle, desktop only) ---- */

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var tiltCards = document.querySelectorAll('.service-card, .project-card');

    tiltCards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect   = card.getBoundingClientRect();
        var x      = e.clientX - rect.left;
        var y      = e.clientY - rect.top;
        var cx     = rect.width / 2;
        var cy     = rect.height / 2;
        var rotateY = ((x - cx) / cx) * 4;   // max 4deg
        var rotateX = -((y - cy) / cy) * 3;  // max 3deg

        card.style.transform =
          'translateY(-6px) perspective(800px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  /* ---- 6. LAZY LOAD images (if any added later) ---- */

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
