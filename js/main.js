/* =============================================
   ALIDEVCAMP — MAIN.JS
   Contact form, smooth scrolling utilities,
   general interactions
============================================= */

(function () {
  'use strict';

  /* ================================================
     CONTACT FORM — Frontend only, no backend
  ================================================ */

  var contactForm    = document.getElementById('contactForm');
  var formSuccess    = document.getElementById('formSuccess');
  var submitBtn      = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Basic validation
      var nameField    = contactForm.querySelector('#fullName');
      var businessName = contactForm.querySelector('#businessName');
      var email        = contactForm.querySelector('#email');
      var phone        = contactForm.querySelector('#phone');
      var businessType = contactForm.querySelector('#businessType');
      var service      = contactForm.querySelector('#service');
      var budget       = contactForm.querySelector('#budget');
      var contactMethod= contactForm.querySelector('#contactMethod');
      var desc         = contactForm.querySelector('#description');

      if (!nameField || !nameField.value.trim()) {
        showFieldError(nameField, 'Please enter your full name.');
        return;
      }
      if (!isValidEmail(email.value)) {
        showFieldError(email, 'Please enter a valid email address.');
        return;
      }
      if (!service.value) {
        showFieldError(service, 'Please select a service.');
        return;
      }
      if (!desc.value.trim() || desc.value.trim().length < 10) {
        showFieldError(desc, 'Please describe your project (at least 10 characters).');
        return;
      }

      // Collect payload
      var payload = {
        fullName: nameField.value.trim(),
        businessName: businessName ? businessName.value.trim() : 'N/A',
        email: email.value.trim(),
        phone: phone ? phone.value.trim() : 'N/A',
        businessType: businessType ? businessType.value.trim() : 'N/A',
        service: service.value,
        budget: budget ? budget.value : 'Not specified',
        contactMethod: contactMethod ? contactMethod.value : 'Any',
        description: desc.value.trim()
      };

      // Prepare WhatsApp pre-filled link
      var waMsg = "🚀 *New Project Quote Request — AliDevCamp*\n\n" +
                  "👤 *Name:* " + payload.fullName + "\n" +
                  "🏢 *Business:* " + payload.businessName + " (" + payload.businessType + ")\n" +
                  "🛠️ *Service:* " + payload.service + "\n" +
                  "💰 *Budget:* " + payload.budget + "\n" +
                  "✉️ *Email:* " + payload.email + "\n" +
                  "📱 *Phone:* " + payload.phone + "\n" +
                  "📞 *Preferred Contact:* " + payload.contactMethod + "\n\n" +
                  "📝 *Project Brief:*\n" + payload.description;

      var waUrl = "https://wa.me/923014774748?text=" + encodeURIComponent(waMsg);
      var waDirectBtn = document.getElementById('waDirectBtn');
      if (waDirectBtn) {
        waDirectBtn.setAttribute('href', waUrl);
      }

      // UI loading state
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending to Mail & WhatsApp…';

      // Function to render success state and prompt instant WhatsApp dispatch
      function renderSuccessState() {
        contactForm.style.display = 'none';
        if (formSuccess) {
          formSuccess.removeAttribute('hidden');
          formSuccess.style.display = 'flex';
          formSuccess.classList.add('form-success');
        }
        submitBtn.disabled = false;
        submitBtn.textContent = 'Request a Quote';
        contactForm.reset();
      }

      // 1. Send to Formspree free endpoint (delivered to the inbox set in the Formspree dashboard)
      fetch('https://formspree.io/f/xoevgqlr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: payload.fullName,
          business: payload.businessName + ' (' + payload.businessType + ')',
          email: payload.email,
          phone: payload.phone,
          service: payload.service,
          budget: payload.budget,
          contactMethod: payload.contactMethod,
          message: payload.description,
          _subject: '🚀 New Project Quote Request: ' + payload.service + ' from ' + payload.fullName
        })
      })
      .then(function (res) {
        renderSuccessState();
      })
      .catch(function (err) {
        // If network error, still reveal success & allow direct WhatsApp transmission
        renderSuccessState();
      });
    });

    // Clear errors on input
    contactForm.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        clearFieldError(field);
      });
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function showFieldError(field, message) {
    clearFieldError(field);
    field.classList.add('field-error');
    var err = document.createElement('span');
    err.className = 'field-error-msg';
    err.textContent = message;
    err.setAttribute('role', 'alert');
    field.parentNode.appendChild(err);
    field.focus();
  }

  function clearFieldError(field) {
    field.classList.remove('field-error');
    var prev = field.parentNode.querySelector('.field-error-msg');
    if (prev) prev.remove();
  }

  /* ================================================
     PRICING — "Request a Quote" buttons scroll to contact
  ================================================ */

  document.querySelectorAll('[data-scroll-to]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var targetId = btn.getAttribute('data-scroll-to');
      var target   = document.getElementById(targetId);
      if (target) {
        var navbar = document.getElementById('navbar');
        var offset = navbar ? navbar.offsetHeight + 8 : 80;
        var top    = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });

        // Pre-fill service dropdown if specified
        var serviceVal = btn.getAttribute('data-service');
        if (serviceVal) {
          var svcSelect = document.getElementById('service');
          if (svcSelect) {
            svcSelect.value = serviceVal;
          }
        }
      }
    });
  });

  /* ================================================
     BACK TO TOP button (optional, activated on scroll)
  ================================================ */

  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      if (window.pageYOffset > 600) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    }, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ================================================
     INDUSTRY CARDS — CTA links open contact with
     business type pre-filled in description
  ================================================ */

  document.querySelectorAll('[data-industry]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var industry = btn.getAttribute('data-industry');
      var contactSection = document.getElementById('contact');
      if (contactSection) {
        var navbar = document.getElementById('navbar');
        var offset = navbar ? navbar.offsetHeight + 8 : 80;
        var top    = contactSection.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });

        // Pre-fill business type
        setTimeout(function () {
          var businessType = document.getElementById('businessType');
          if (businessType && industry) {
            businessType.value = industry;
          }
          var descField = document.getElementById('description');
          if (descField && !descField.value) {
            descField.value = "I'm interested in digital solutions for my " + industry + ' business.';
          }
        }, 600);
      }
    });
  });

  /* ================================================
     WHATSAPP FLOATING BUTTON visibility
  ================================================ */

  var waFloat = document.getElementById('waFloat');
  if (waFloat) {
    setTimeout(function () {
      waFloat.classList.add('wa-visible');
    }, 3000);
  }

  /* ================================================
     COPY EMAIL on click (optional UX nicety)
  ================================================ */

  var emailLinks = document.querySelectorAll('[data-copy-email]');
  emailLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var email = link.getAttribute('data-copy-email');
      if (email && navigator.clipboard) {
        e.preventDefault();
        navigator.clipboard.writeText(email).then(function () {
          var orig = link.textContent;
          link.textContent = 'Copied!';
          setTimeout(function () {
            link.textContent = orig;
          }, 1800);
        });
      }
    });
  });

  /* ================================================
     ACCESSIBILITY: skip to main content link
  ================================================ */

  var skipLink = document.querySelector('.skip-link');
  if (skipLink) {
    skipLink.addEventListener('click', function (e) {
      e.preventDefault();
      var main = document.querySelector('main');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus();
      }
    });
  }

  /* ================================================
     SERVICE CARD CTAs — open contact with service
     pre-selected in dropdown
  ================================================ */

  document.querySelectorAll('[data-service-cta]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var serviceValue = btn.getAttribute('data-service-cta');
      var navbar = document.getElementById('navbar');
      var offset = navbar ? navbar.offsetHeight + 8 : 80;
      var contactSection = document.getElementById('contact');
      if (contactSection) {
        var top = contactSection.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });

        setTimeout(function () {
          var svcSelect = document.getElementById('service');
          if (svcSelect && serviceValue) {
            svcSelect.value = serviceValue;
          }
        }, 700);
      }
    });
  });

})();
