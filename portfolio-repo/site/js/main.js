/* ============================================================
   Анна Левина — интерактив лендинга
   Без зависимостей. Состояния формы формируются в браузере.
   ============================================================ */

(function () {
  'use strict';

  var header = document.getElementById('site-header');
  var nav = document.getElementById('site-nav');
  var menuToggle = document.querySelector('.menu-toggle');
  var config = window.SITE_CONFIG || {};

  /* ---------- Ссылки из настроек ---------- */
  function configuredUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return '';
    try {
      var url = new URL(value.trim());
      if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
    } catch (e) {}
    return '';
  }

  function openExternal(url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  var hintTimer;
  function showLinkHint() {
    var hint = document.getElementById('link-hint');
    if (!hint) {
      hint = document.createElement('div');
      hint.id = 'link-hint';
      hint.className = 'link-hint';
      hint.setAttribute('role', 'status');
      document.body.appendChild(hint);
    }
    hint.textContent = 'Ссылка появится после подключения.';
    hint.classList.add('is-visible');
    window.clearTimeout(hintTimer);
    hintTimer = window.setTimeout(function () {
      hint.classList.remove('is-visible');
    }, 2600);
  }

  /* ---------- Шапка при прокрутке ---------- */
  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- Полоса прогресса и лёгкий параллакс ---------- */
  var progressBar = document.querySelector('.scroll-progress span');
  var heroVisual = document.querySelector('.hero__visual');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ticking = false;

  function paintScrollEffects() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? window.scrollY / max : 0;
    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, progress)) + ')';
    }
    if (heroVisual && !reduceMotion) {
      var shift = Math.min(window.scrollY, 900) * 0.055;
      heroVisual.style.setProperty('--parallax', shift.toFixed(1) + 'px');
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(paintScrollEffects);
    }
  }, { passive: true });
  paintScrollEffects();

  /* ---------- Мобильное меню ---------- */
  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      var open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', function (event) {
      if (nav.classList.contains('is-open') && !header.contains(event.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ---------- Подсветка активного раздела ---------- */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.filter(function (entry) { return entry.isIntersecting; })
        .forEach(function (entry, index) {
          entry.target.style.animationDelay = Math.min(index, 4) * 70 + 'ms';
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  /* ---------- Частые вопросы (закрытие предыдущего) ---------- */
  var details = Array.prototype.slice.call(document.querySelectorAll('.faq-list details'));
  details.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      details.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Форма обращения ---------- */
  var modal = document.getElementById('booking-modal');
  var form = document.getElementById('booking-form');
  var success = document.getElementById('form-success');
  var formError = document.getElementById('form-error');
  var formatHint = document.getElementById('form-format-hint');
  var panel = modal.querySelector('.modal__panel');
  var nameInput = document.getElementById('field-name');
  var contactInput = document.getElementById('field-contact');
  var questionInput = document.getElementById('field-question');
  var resetButton = document.getElementById('form-reset');
  var submitButton = form.querySelector('button[type="submit"]');
  var submitHtml = submitButton.innerHTML;
  var formErrorDefault = formError.textContent;
  var lastFocused = null;

  var fields = [
    { input: nameInput, key: 'name' },
    { input: contactInput, key: 'contact' },
    { input: questionInput, key: 'question' }
  ];

  function resetForm() {
    form.reset();
    form.hidden = false;
    success.hidden = true;
    formError.hidden = true;
    formError.textContent = formErrorDefault;
    submitButton.disabled = false;
    submitButton.innerHTML = submitHtml;
    fields.forEach(function (field) {
      field.input.closest('.field').classList.remove('is-invalid');
      field.input.removeAttribute('aria-invalid');
      var error = form.querySelector('[data-error-for="' + field.key + '"]');
      if (error) error.hidden = true;
    });
  }

  function openModal(trigger) {
    lastFocused = trigger || document.activeElement;
    resetForm();

    var format = trigger ? trigger.getAttribute('data-format') : '';
    if (format) {
      formatHint.textContent = 'Выбранный формат: ' + format;
      formatHint.hidden = false;
    } else {
      formatHint.hidden = true;
    }

    modal.hidden = false;
    document.body.classList.add('is-locked');
    window.requestAnimationFrame(function () { nameInput.focus(); });
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  document.querySelectorAll('.js-book').forEach(function (button) {
    button.addEventListener('click', function () { openModal(button); });
  });

  var messengerConfig = { telegram: 'telegramUrl', max: 'maxUrl', vk: 'vkUrl' };
  document.querySelectorAll('[data-messenger]').forEach(function (button) {
    button.addEventListener('click', function () {
      var key = messengerConfig[button.getAttribute('data-messenger')];
      var url = key ? configuredUrl(config[key]) : '';
      if (key === 'telegramUrl' && !url) url = configuredUrl(config.bookingUrl);
      if (url) openExternal(url);
      else showLinkHint();
    });
  });

  modal.querySelectorAll('[data-close-modal]').forEach(function (element) {
    element.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', function (event) {
    if (modal.hidden) return;

    if (event.key === 'Escape') {
      closeModal();
      return;
    }

    if (event.key !== 'Tab') return;

    var focusable = Array.prototype.slice.call(
      panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(function (element) { return element.offsetParent !== null; });

    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  fields.forEach(function (field) {
    field.input.addEventListener('input', function () {
      if (!field.input.value.trim()) return;
      field.input.closest('.field').classList.remove('is-invalid');
      field.input.removeAttribute('aria-invalid');
      var error = form.querySelector('[data-error-for="' + field.key + '"]');
      if (error) error.hidden = true;
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var firstInvalid = null;
    fields.forEach(function (field) {
      var empty = !field.input.value.trim();
      var wrapper = field.input.closest('.field');
      var error = form.querySelector('[data-error-for="' + field.key + '"]');

      wrapper.classList.toggle('is-invalid', empty);
      if (error) error.hidden = !empty;
      if (empty) {
        field.input.setAttribute('aria-invalid', 'true');
        if (!firstInvalid) firstInvalid = field.input;
      } else {
        field.input.removeAttribute('aria-invalid');
      }
    });

    if (firstInvalid) {
      formError.hidden = false;
      firstInvalid.focus();
      return;
    }

    formError.hidden = true;

    var name = nameInput.value.trim();
    var contact = contactInput.value.trim();
    var question = questionInput.value.trim();
    var format = formatHint.hidden
      ? 'не выбран'
      : formatHint.textContent.replace('Выбранный формат: ', '');

    function finish(sent) {
      document.getElementById('summary-name').textContent = name;
      document.getElementById('summary-contact').textContent = contact;
      document.getElementById('summary-question').textContent = question;
      document.getElementById('summary-format').textContent = format;
      document.querySelector('.form-success__lead').textContent = sent
        ? 'Спасибо! Мы получили заявку и свяжемся с вами, чтобы подтвердить запись.'
        : 'Спасибо! Мы свяжемся с вами, чтобы подтвердить запись и уточнить детали.';
      submitButton.disabled = false;
      submitButton.innerHTML = submitHtml;
      form.hidden = true;
      success.hidden = false;
      resetButton.focus();
    }

    var rawUrl = String(config.sheetUrl || '').trim();
    var isProxy = rawUrl.charAt(0) === '/';
    var sheetUrl = isProxy ? rawUrl : configuredUrl(rawUrl);
    if (!sheetUrl) {
      finish(false);
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Отправляем...';
    var payload = {
      name: name,
      contact: contact,
      question: question,
      format: format,
      source: 'лендинг'
    };

    var options = isProxy
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      : {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: new URLSearchParams(Object.assign({}, payload, { secret: config.sheetSecret || '' })).toString()
        };

    fetch(sheetUrl, options).then(function (response) {
      if (!isProxy) return;
      return response.text().then(function (text) {
        if (!response.ok || text.trim() !== 'ok') throw new Error('bad response');
      });
    }).then(function () {
      finish(true);
    }).catch(function () {
      submitButton.disabled = false;
      submitButton.innerHTML = submitHtml;
      formError.textContent = 'Не удалось отправить заявку. Напишите, пожалуйста, нам по телефону или e-mail.';
      formError.hidden = false;
    });
  });

  resetButton.addEventListener('click', function () {
    resetForm();
    nameInput.focus();
  });
})();
