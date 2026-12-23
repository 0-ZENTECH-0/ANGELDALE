'use strict';

const rootEl = document.documentElement;
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reducedMotionQuery.matches;
const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

let scrollLockCount = 0;

function lockScroll() {
  if (scrollLockCount === 0) {
    const gap = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
    rootEl.style.setProperty('--scrollbar-w', `${gap}px`);
    document.body.classList.add('is-locked');
  }
  scrollLockCount += 1;
}

function unlockScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.classList.remove('is-locked');
    rootEl.style.removeProperty('--scrollbar-w');
  }
}

const scrollWatchers = [];
let scrollFrameQueued = false;

function runScrollWatchers() {
  scrollFrameQueued = false;
  const y = window.scrollY || document.documentElement.scrollTop || 0;
  for (const watcher of scrollWatchers) watcher(y);
}

function queueScrollWatchers() {
  if (scrollFrameQueued) return;
  scrollFrameQueued = true;
  requestAnimationFrame(runScrollWatchers);
}

function onScroll(watcher) {
  scrollWatchers.push(watcher);
  watcher(window.scrollY || 0);
  window.addEventListener('scroll', queueScrollWatchers, { passive: true });
  window.addEventListener('resize', queueScrollWatchers, { passive: true });
}

function headerOffset() {
  const value = parseFloat(getComputedStyle(rootEl).getPropertyValue('--header-h'));
  return Number.isFinite(value) ? value : 84;
}

function setBackgroundInert(elements, inert) {
  for (const el of elements) {
    if (!el) continue;
    if (inert) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }
}

function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  const apply = (theme, persist) => {
    const next = theme === 'dark' ? 'dark' : 'light';
    rootEl.dataset.theme = next;
    toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    if (persist) {
      try {
        localStorage.setItem('ad-theme', next);
      } catch (error) {
        // Storage can be unavailable in private browsing; the theme still applies.
      }
    }
  };

  apply(rootEl.dataset.theme, false);

  toggle.addEventListener('click', () => {
    apply(rootEl.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'ad-theme' && (event.newValue === 'light' || event.newValue === 'dark')) {
      apply(event.newValue, false);
    }
  });
}

function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  onScroll((y) => {
    header.classList.toggle('scrolled', y > 12);
  });
}

function initPageProgress() {
  const bar = document.querySelector('[data-page-progress]');
  if (!bar) return;
  onScroll((y) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  });
}

function initMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const closeButton = document.getElementById('menu-close');
  if (!toggle || !menu || !closeButton) return;

  const background = [
    document.querySelector('.skip-link'),
    document.querySelector('#main'),
    document.querySelector('.site-header'),
    document.querySelector('.site-footer'),
    document.querySelector('.whatsapp-float'),
  ];

  let isOpen = false;
  let previousFocus = null;

  const focusableInMenu = () => [...menu.querySelectorAll(focusableSelector)]
    .filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);

  function setOpen(next, restoreFocus = false) {
    if (next === isOpen) return;
    isOpen = next;

    if (isOpen) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : toggle;
      menu.removeAttribute('inert');
      menu.setAttribute('aria-hidden', 'false');
      menu.classList.add('is-open');
      menu.scrollTop = 0;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      setBackgroundInert(background, true);
      lockScroll();
      closeButton.focus({ preventScroll: true });
      return;
    }

    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menu.setAttribute('inert', '');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    setBackgroundInert(background, false);
    unlockScroll();

    if (restoreFocus) {
      const target = previousFocus && document.contains(previousFocus) ? previousFocus : toggle;
      target.focus({ preventScroll: true });
    }
    previousFocus = null;
  }

  toggle.addEventListener('click', () => setOpen(!isOpen, true));
  closeButton.addEventListener('click', () => setOpen(false, true));

  menu.addEventListener('click', (event) => {
    if (event.target === menu) {
      setOpen(false, true);
      return;
    }
    if (event.target.closest('a[href]')) setOpen(false, false);
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false, true);
      return;
    }

    if (event.key !== 'Tab') return;
    const items = focusableInMenu();
    if (!items.length) {
      event.preventDefault();
      return;
    }

    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !menu.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !menu.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  });

  const desktopQuery = window.matchMedia('(min-width: 981px)');
  const onBreakpoint = (event) => {
    if (event.matches && isOpen) setOpen(false, false);
  };
  if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onBreakpoint);
  else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpoint);
}

function initReveal() {
  const elements = [...document.querySelectorAll('.reveal')];
  if (!elements.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    for (const el of elements) el.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });

  for (const el of elements) observer.observe(el);
}

function initCounters() {
  const counters = [...document.querySelectorAll('[data-count]')];
  if (!counters.length) return;

  const render = (el, value) => {
    el.textContent = `${Math.round(value)}${el.dataset.suffix || ''}`;
  };

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    for (const el of counters) {
      const target = Number(el.dataset.count);
      if (Number.isFinite(target)) render(el, target);
    }
    return;
  }

  const animate = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    const from = el.dataset.from !== undefined && Number.isFinite(Number(el.dataset.from))
      ? Number(el.dataset.from)
      : 0;
    const duration = 1300;
    const started = performance.now();
    const suffix = el.dataset.suffix || '';

    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(from + (target - from) * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = `${target}${suffix}`;
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      animate(entry.target);
    }
  }, { threshold: 0.5 });

  for (const el of counters) observer.observe(el);
}

function initExplorer() {
  const roots = [...document.querySelectorAll('[data-explorer]')];
  if (!roots.length) return;

  for (const explorer of roots) {
    const tabs = [...explorer.querySelectorAll('.explorer__tab')];
    const tablist = explorer.querySelector('.explorer__tabs');
    const panels = [...explorer.querySelectorAll('.explorer__panel')];
    if (!tabs.length || !panels.length) return;

    const activate = (name) => {
      const activePanel = panels.find((panel) => panel.dataset.panel === name);
      if (!activePanel) return;

      for (const tab of tabs) {
        const active = tab.dataset.tab === name;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      }
      for (const panel of panels) {
        const active = panel === activePanel;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      }
    };

    const revealTab = (tab) => {
      if (!tablist || tablist.scrollWidth <= tablist.clientWidth + 1) return;
      const listRect = tablist.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const left = tablist.scrollLeft + (tabRect.left - listRect.left) - (tablist.clientWidth - tabRect.width) / 2;
      tablist.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activate(tab.dataset.tab);
        revealTab(tab);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;
        if (nextIndex === null) return;

        event.preventDefault();
        const next = tabs[nextIndex];
        next.focus();
        activate(next.dataset.tab);
        revealTab(next);
      });
    });

    const initial = tabs.find((tab) => tab.classList.contains('is-active')) || tabs[0];
    activate(initial.dataset.tab);
  }
}

function initSectionSpy() {
  const run = (entries, options = {}) => {
    if (!entries.length) return;
    let active = null;

    const scrollLinkIntoView = (link) => {
      if (!options.horizontalSelector) return;
      const container = link.closest(options.horizontalSelector);
      if (!container || container.scrollWidth <= container.clientWidth + 1) return;
      const containerRect = container.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const left = container.scrollLeft + (linkRect.left - containerRect.left) - (container.clientWidth - linkRect.width) / 2;
      container.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    };

    const setActive = (entry) => {
      if (active === entry) return;
      active = entry;
      for (const item of entries) {
        const isActive = item === entry;
        item.link.classList.toggle('is-active', isActive);
        if (isActive) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      }
      if (options.scrollActive) scrollLinkIntoView(entry.link);
    };

    onScroll(() => {
      const line = headerOffset() + window.innerHeight * (options.lineRatio || 0.32);
      let current = entries[0];
      for (const entry of entries) {
        if (entry.target.getBoundingClientRect().top <= line) current = entry;
        else break;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3;
      if (atBottom) current = entries[entries.length - 1];
      setActive(current);
    });
  };

  const programLinks = [...document.querySelectorAll('.program-rail__link[data-spy-link]')];
  if (programLinks.length) {
    const programEntries = programLinks
      .map((link) => ({ link, target: document.getElementById(link.dataset.spyLink) }))
      .filter((entry) => entry.target);
    run(programEntries, { horizontalSelector: '.program-rail__list', scrollActive: true, lineRatio: 0.34 });
  }

  const tocLinks = [...document.querySelectorAll('.legal-toc a[href^="#"]')];
  if (tocLinks.length) {
    const tocEntries = tocLinks
      .map((link) => ({ link, target: document.getElementById(link.getAttribute('href').slice(1)) }))
      .filter((entry) => entry.target);
    run(tocEntries, { lineRatio: 0.26 });
  }
}

function initScrolly() {
  const roots = [...document.querySelectorAll('[data-scrolly]')];
  if (!roots.length) return;

  for (const scrolly of roots) {
    const steps = [...scrolly.querySelectorAll('[data-scrolly-step]')];
    const frames = [...scrolly.querySelectorAll('[data-scrolly-frame]')];
    const stage = scrolly.querySelector('[data-scrolly-stage]');
    const tag = scrolly.querySelector('[data-scrolly-tag]');
    const counter = scrolly.querySelector('[data-scrolly-count]');
    if (!steps.length || !frames.length || !stage) return;

    let activeIndex = -1;

    const activate = (index) => {
      if (index === activeIndex) return;
      activeIndex = index;
      const step = steps[index];
      if (!step) return;
      const key = step.dataset.scrollyStep;
      const tone = step.dataset.tone;

      steps.forEach((item, i) => item.classList.toggle('is-active', i === index));
      frames.forEach((frame) => frame.classList.toggle('is-active', frame.dataset.scrollyFrame === key));

      if (tone) stage.dataset.tone = tone;
      if (counter) counter.textContent = String(index + 1).padStart(2, '0');

      if (tag) {
        const label = tag.querySelector('span');
        const iconUse = step.querySelector('.scrolly__icon use');
        const tagUse = tag.querySelector('use');
        const heading = step.querySelector('h3');
        if (label && heading) label.textContent = heading.textContent.trim();
        if (iconUse && tagUse) {
          const href = iconUse.getAttribute('href') || iconUse.getAttribute('xlink:href');
          if (href) {
            tagUse.setAttribute('href', href);
            tagUse.removeAttribute('xlink:href');
          }
        }
      }
    };

    activate(0);

    onScroll(() => {
      const line = window.innerHeight * 0.54;
      let next = 0;
      for (let i = 0; i < steps.length; i += 1) {
        if (steps[i].getBoundingClientRect().top <= line) next = i;
        else break;
      }
      activate(next);
    });
  }
}

function initGalleryFilter() {
  const buttons = [...document.querySelectorAll('.filter-pill[data-filter]')];
  const items = [...document.querySelectorAll('[data-gallery-item][data-cat]')];
  const status = document.getElementById('filter-status');
  const empty = document.getElementById('gallery-empty');
  const grid = document.getElementById('gallery-grid');
  if (!buttons.length || !items.length) return;

  const labelFor = (button) => {
    const copy = button.cloneNode(true);
    copy.querySelector('.filter-pill__count')?.remove();
    return copy.textContent.trim();
  };

  const applyFilter = (button) => {
    const filter = button.dataset.filter || 'all';
    const label = labelFor(button);
    let visible = 0;

    for (const other of buttons) {
      const active = other === button;
      other.classList.toggle('is-active', active);
      other.setAttribute('aria-pressed', String(active));
    }

    for (const item of items) {
      const show = filter === 'all' || item.dataset.cat === filter;
      item.hidden = !show;
      if (show) visible += 1;
    }

    if (grid) grid.hidden = visible === 0;
    if (empty) empty.hidden = visible !== 0;
    if (!status) return;

    if (visible === 0) status.textContent = 'No photos in this celebration yet.';
    else if (filter === 'all') status.textContent = `Showing all ${visible} photos`;
    else status.textContent = `Showing ${visible} ${label} photo${visible === 1 ? '' : 's'}`;
  };

  for (const button of buttons) {
    button.addEventListener('click', () => applyFilter(button));
  }
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const triggers = [...document.querySelectorAll('[data-lightbox]')];
  if (!lightbox || !triggers.length) return;

  const image = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const tag = document.getElementById('lightbox-tag');
  const counter = document.getElementById('lightbox-counter');
  const closeButton = document.getElementById('lightbox-close');
  const prevButton = document.getElementById('lightbox-prev');
  const nextButton = document.getElementById('lightbox-next');
  if (!image || !closeButton || !prevButton || !nextButton) return;

  const backdrop = lightbox.querySelector('[data-lightbox-close]');
  const background = [
    document.querySelector('.skip-link'),
    document.querySelector('#main'),
    document.querySelector('.site-header'),
    document.querySelector('.site-footer'),
    document.querySelector('.whatsapp-float'),
  ];

  let visibleItems = [];
  let currentIndex = 0;
  let lastTrigger = null;
  let isOpen = false;
  let loadToken = 0;
  let swipeStart = null;

  const collectVisible = () => triggers.filter((trigger) => !trigger.hidden && !trigger.closest('[hidden]') && trigger.getClientRects().length > 0);

  const preload = (index) => {
    const item = visibleItems[index];
    if (!item || !item.dataset.full) return;
    const preloadImage = new Image();
    preloadImage.src = item.dataset.full;
  };

  const show = (index) => {
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const thumb = item.querySelector('img');
    const full = item.dataset.full || '';
    const fallback = thumb ? (thumb.currentSrc || thumb.src) : '';
    const token = ++loadToken;

    image.alt = thumb ? thumb.alt : '';
    if (tag) tag.textContent = item.dataset.tag || '';
    if (caption) caption.textContent = item.dataset.caption || image.alt;
    if (counter) counter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;

    lightbox.classList.add('is-loading');
    image.onload = () => {
      if (token === loadToken) lightbox.classList.remove('is-loading');
    };
    image.onerror = () => {
      if (token === loadToken && fallback && image.getAttribute('src') !== fallback) image.src = fallback;
    };
    image.src = full || fallback;

    preload(currentIndex + 1);
    preload(currentIndex - 1);
  };

  const open = (trigger) => {
    visibleItems = collectVisible();
    const startIndex = visibleItems.indexOf(trigger);
    if (startIndex < 0) return;
    lastTrigger = trigger;
    isOpen = true;
    lightbox.hidden = false;
    lightbox.classList.add('is-open');
    setBackgroundInert(background, true);
    lockScroll();
    show(startIndex);
    closeButton.focus({ preventScroll: true });
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    loadToken += 1;
    lightbox.hidden = true;
    lightbox.classList.remove('is-open', 'is-loading');
    image.onload = null;
    image.onerror = null;
    image.removeAttribute('src');
    image.alt = '';
    if (caption) caption.textContent = '';
    if (tag) tag.textContent = '';
    if (counter) counter.textContent = '';
    setBackgroundInert(background, false);
    unlockScroll();

    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
  };

  for (const trigger of triggers) {
    trigger.addEventListener('click', () => open(trigger));
  }

  closeButton.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
  prevButton.addEventListener('click', () => show(currentIndex - 1));
  nextButton.addEventListener('click', () => show(currentIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      show(currentIndex - 1);
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      show(currentIndex + 1);
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = [...lightbox.querySelectorAll(focusableSelector)]
      .filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0);
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !lightbox.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !lightbox.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  });

  lightbox.addEventListener('touchstart', (event) => {
    if (event.touches.length !== 1) return;
    swipeStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }, { passive: true });

  lightbox.addEventListener('touchend', (event) => {
    if (!swipeStart || !event.changedTouches.length) return;
    const dx = event.changedTouches[0].clientX - swipeStart.x;
    const dy = event.changedTouches[0].clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    show(currentIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

function initContactForm() {
  const form = document.getElementById('enquiry-form');
  if (!form) return;

  const schoolEmail = form.dataset.email || 'angeldaleschool@gmail.com';
  const ccEmail = form.dataset.emailCc || 'hello@angeldalepreschool.com';
  const whatsappNumber = (form.dataset.whatsapp || '917980737442').replace(/\D/g, '');
  const status = document.getElementById('form-status');
  const summary = document.getElementById('form-errors');
  const whatsappButton = document.getElementById('enquiry-whatsapp');
  const programSelect = document.getElementById('f-program');
  const messageInput = document.getElementById('f-message');
  const params = new URLSearchParams(window.location.search);
  const intent = (params.get('intent') || '').trim().toLowerCase();
  const requestedProgram = (params.get('program') || '').trim();

  if (programSelect && requestedProgram) {
    const wanted = requestedProgram.toLowerCase();
    const options = [...programSelect.options];
    const match = options.find((option) => option.value.toLowerCase() === wanted)
      || options.find((option) => option.value.toLowerCase().startsWith(wanted));
    if (match) programSelect.value = match.value;
  }

  if (messageInput && intent === 'visit') {
    messageInput.placeholder = 'Tell us when you would like to visit, and anything you would like to see.';
  } else if (messageInput && intent === 'admission') {
    messageInput.placeholder = 'Ask about admissions, age groups, timings or anything else on your mind.';
  }

  const fields = [
    {
      el: document.getElementById('f-name'),
      error: document.getElementById('f-name-error'),
      title: 'Parent or guardian name',
      message: 'Please enter your name.',
      valid: (value) => value.trim().length >= 2,
    },
    {
      el: document.getElementById('f-phone'),
      error: document.getElementById('f-phone-error'),
      title: 'Phone number',
      message: 'Enter a phone number with 10 to 13 digits.',
      valid: (value) => {
        const digits = value.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 13;
      },
    },
    {
      el: document.getElementById('f-email'),
      error: document.getElementById('f-email-error'),
      title: 'Email address',
      message: 'Enter a valid email address, or leave this field blank.',
      valid: (value) => value.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()),
    },
    {
      el: document.getElementById('f-message'),
      error: document.getElementById('f-message-error'),
      title: 'Your message',
      message: 'Tell us a little about your question (at least 5 characters).',
      valid: (value) => value.trim().length >= 5,
    },
  ].filter((field) => field.el).map((field) => ({ ...field, wrap: field.el.closest('.field') }));

  const fieldById = (id) => document.getElementById(id)?.value.trim() || '';

  const setStatus = (kind, text) => {
    if (!status) return;
    status.className = `form-status${kind ? ` is-${kind}` : ''}`;
    status.textContent = text || '';
  };

  const clearSummary = () => {
    if (!summary) return;
    summary.hidden = true;
    summary.textContent = '';
  };

  const renderSummary = (invalidFields) => {
    if (!summary) return;
    summary.textContent = '';
    const intro = document.createElement('p');
    intro.textContent = `Please check ${invalidFields.length === 1 ? 'this field' : 'these fields'} before sending:`;
    const list = document.createElement('ul');
    for (const field of invalidFields) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${field.el.id}`;
      link.textContent = field.title;
      link.addEventListener('click', (event) => {
        event.preventDefault();
        field.el.focus();
      });
      li.append(link);
      list.append(li);
    }
    summary.append(intro, list);
    summary.hidden = false;
  };

  const validateField = (field) => {
    const isValid = field.valid(field.el.value);
    if (isValid) {
      field.el.removeAttribute('aria-invalid');
      field.wrap?.classList.remove('is-invalid');
      if (field.error) field.error.textContent = '';
    } else {
      field.el.setAttribute('aria-invalid', 'true');
      field.wrap?.classList.add('is-invalid');
      if (field.error) field.error.textContent = field.message;
    }
    return isValid;
  };

  const refreshAfterEdit = (field) => {
    if (field.el.getAttribute('aria-invalid') === 'true') validateField(field);
    const stillInvalid = fields.some((item) => item.el.getAttribute('aria-invalid') === 'true');
    if (!stillInvalid) {
      clearSummary();
      if (status?.classList.contains('is-error')) setStatus('', '');
    }
    if (status?.classList.contains('is-success')) setStatus('', '');
  };

  for (const field of fields) {
    field.el.addEventListener('blur', () => validateField(field));
    field.el.addEventListener('input', () => refreshAfterEdit(field));
  }
  form.addEventListener('change', () => {
    if (status?.classList.contains('is-success')) setStatus('', '');
  });

  const validateAll = () => {
    const invalidFields = fields.filter((field) => !validateField(field));
    if (invalidFields.length) {
      renderSummary(invalidFields);
      setStatus('error', 'Please fix the highlighted fields above before sending your enquiry.');
      invalidFields[0].el.focus();
      return false;
    }
    clearSummary();
    return true;
  };

  const values = () => ({
    name: fieldById('f-name'),
    phone: fieldById('f-phone'),
    email: fieldById('f-email'),
    child: fieldById('f-child'),
    age: fieldById('f-age'),
    program: programSelect?.value || '',
    message: fieldById('f-message'),
  });

  const enquiryLines = (data) => {
    const lines = [
      'Hello Angel Dale,',
      '',
      `Parent / guardian: ${data.name}`,
      `Phone: ${data.phone}`,
      data.email ? `Email: ${data.email}` : null,
      data.child ? `Child's name: ${data.child}` : null,
      data.age ? `Child's age group: ${data.age}` : null,
      data.program ? `Program of interest: ${data.program}` : null,
    ];
    if (intent === 'visit') lines.push('I would like to plan a campus visit.');
    else if (intent === 'admission') lines.push('I would like to know more about admissions.');
    lines.push('', 'Message:', data.message, '', 'Sent from the Angel Dale website enquiry form.');
    return lines.filter((line) => line !== null);
  };

  const buildSubject = (data) => {
    let label = 'Website Enquiry';
    if (intent === 'visit') label = 'Campus Visit Enquiry';
    else if (intent === 'admission' || data.program) label = 'Admission Enquiry';
    const parts = [label];
    if (data.program) parts.push(data.program);
    parts.push(data.name);
    return parts.join(' — ');
  };

  const launch = (url, newTab = false) => {
    const link = document.createElement('a');
    link.href = url;
    if (newTab) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  };

  const sendEmail = () => {
    if (!validateAll()) return;
    const data = values();
    const subject = buildSubject(data);
    const body = enquiryLines(data).join('\r\n');
    const query = [];
    if (ccEmail) query.push(`cc=${encodeURIComponent(ccEmail)}`);
    query.push(`subject=${encodeURIComponent(subject)}`);
    query.push(`body=${encodeURIComponent(body)}`);
    launch(`mailto:${schoolEmail}?${query.join('&')}`);
    setStatus('success', `Opening your email app with your enquiry ready to review. Nothing is sent until you press Send. If nothing opens, email ${ccEmail || schoolEmail}.`);
  };

  const sendWhatsApp = () => {
    if (!validateAll()) return;
    const data = values();
    const text = enquiryLines(data).join('\n');
    launch(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`, true);
    setStatus('success', 'Opening WhatsApp with your message ready to review. Nothing is sent until you tap Send. If nothing opens, use the WhatsApp link on this page.');
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    sendEmail();
  });
  whatsappButton?.addEventListener('click', () => sendWhatsApp());
}

function initBackToTop() {
  const buttons = [...document.querySelectorAll('[data-back-top]')];
  if (!buttons.length) return;

  for (const button of buttons) {
    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  }
}

function init() {
  initTheme();
  initHeader();
  initPageProgress();
  initMenu();
  initReveal();
  initCounters();
  initExplorer();
  initSectionSpy();
  initScrolly();
  initGalleryFilter();
  initLightbox();
  initContactForm();
  initBackToTop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
