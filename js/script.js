/* ============================================================
   Angel Dale — site behaviour. Single init, null-guarded modules:
   header, mobile menu, scroll reveal, counters, gallery filter,
   lightbox, contact form (mailto handoff — no fake submissions).
   ============================================================ */
'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Shared scroll lock (menu + lightbox must not unlock each other). */
let scrollLocks = 0;
function lockScroll() { scrollLocks++; document.body.classList.add('no-scroll'); }
function unlockScroll() {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.body.classList.remove('no-scroll');
}

/* ---------------- header shadow ---------------- */
function initHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;
  let ticking = false;
  const update = () => { header.classList.toggle('scrolled', window.scrollY > 8); ticking = false; };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/* ---------------- mobile menu ---------------- */
function initMenu() {
  const burger = document.getElementById('hamburger');
  const menu = document.getElementById('nav-menu');
  if (!burger || !menu) return;
  let open = false;

  function setOpen(next, focusBurger = false) {
    if (next === open) return;
    open = next;
    menu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) lockScroll(); else unlockScroll();
    if (!open && focusBurger) burger.focus();
  }

  burger.addEventListener('click', () => setOpen(!open));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', (e) => {
    if (open && !e.target.closest('.site-header')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (open && e.key === 'Escape') setOpen(false, true);
  });
  window.matchMedia('(min-width: 861px)').addEventListener?.('change', (e) => {
    if (e.matches) setOpen(false);
  });
}

/* ---------------- scroll reveal ---------------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => io.observe(el));
}

/* ---------------- counters ---------------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const finals = new Map();
  counters.forEach((el) => finals.set(el, `${el.dataset.count}${el.dataset.suffix || ''}`));
  const render = (el, value) => { el.textContent = `${Math.round(value)}${el.dataset.suffix || ''}`; };

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    counters.forEach((el) => { el.textContent = finals.get(el); });
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      const el = entry.target;
      const target = Number(el.dataset.count);
      const start = performance.now();
      const duration = 1100;
      (function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        render(el, target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = finals.get(el);
      })(start);
    }
  }, { threshold: 0.5 });
  counters.forEach((el) => io.observe(el));
}

/* ---------------- gallery filter ---------------- */
function initGalleryFilter() {
  const buttons = document.querySelectorAll('.filter-btn[data-filter]');
  const items = document.querySelectorAll('.gallery-item[data-category]');
  const status = document.getElementById('filter-status');
  if (!buttons.length || !items.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      let visible = 0;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      items.forEach((item) => {
        const show = filter === 'all' || item.dataset.category === filter;
        item.hidden = !show;
        if (show) visible++;
      });
      if (status) {
        status.textContent = filter === 'all'
          ? `Showing all ${visible} photos`
          : `Showing ${btn.textContent.trim()} photos (${visible})`;
      }
    });
  });
}

/* ---------------- lightbox ---------------- */
function initLightbox() {
  const root = document.getElementById('lightbox');
  const triggers = [...document.querySelectorAll('[data-lightbox]')];
  if (!root || !triggers.length) return;
  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const counter = document.getElementById('lightbox-counter');
  const btnClose = document.getElementById('lightbox-close');
  const btnPrev = document.getElementById('lightbox-prev');
  const btnNext = document.getElementById('lightbox-next');
  if (!img || !btnClose || !btnPrev || !btnNext) return;

  let visible = [];
  let index = 0;
  let lastTrigger = null;

  const collectVisible = () => triggers.filter((t) => !t.hidden);

  function preload(i) {
    const item = visible[i];
    if (!item) return;
    const pre = new Image();
    pre.src = item.dataset.full || '';
  }

  function show(i) {
    index = (i + visible.length) % visible.length;
    const item = visible[index];
    const thumbImg = item.querySelector('img');
    root.classList.add('is-loading');
    img.alt = thumbImg ? thumbImg.alt : '';
    if (caption) caption.textContent = item.dataset.caption || img.alt;
    if (counter) counter.textContent = `${index + 1} / ${visible.length}`;
    const full = item.dataset.full;
    const fallback = thumbImg ? thumbImg.currentSrc || thumbImg.src : '';
    img.onerror = () => { if (fallback && img.src !== fallback) img.src = fallback; };
    img.onload = () => root.classList.remove('is-loading');
    img.src = full || fallback;
    preload((index + 1) % visible.length);
    preload((index - 1 + visible.length) % visible.length);
  }

  function open(trigger) {
    visible = collectVisible();
    const i = visible.indexOf(trigger);
    if (i < 0) return;
    lastTrigger = trigger;
    root.hidden = false;
    lockScroll();
    show(i);
    btnClose.focus();
  }

  function close() {
    root.hidden = true;
    img.removeAttribute('src');
    unlockScroll();
    if (lastTrigger) lastTrigger.focus();
  }

  triggers.forEach((t) => {
    t.addEventListener('click', () => open(t));
  });
  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', () => show(index - 1));
  btnNext.addEventListener('click', () => show(index + 1));
  root.querySelector('[data-lightbox-close]')?.addEventListener('click', close);

  root.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowLeft') { show(index - 1); return; }
    if (e.key === 'ArrowRight') { show(index + 1); return; }
    if (e.key === 'Tab') {
      const focusables = [btnClose, btnPrev, btnNext];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

/* ---------------- contact form (mailto handoff) ---------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const SCHOOL_EMAIL = 'angeldaleschool@gmail.com';
  const CC_EMAIL = 'hello@angeldalepreschool.com';

  // Preselect program when arriving from a program card (contact.html?program=…)
  const params = new URLSearchParams(window.location.search);
  const preselect = params.get('program');
  const programSelect = document.getElementById('program');
  if (preselect && programSelect) {
    const match = [...programSelect.options].find((o) => o.value === preselect);
    if (match) programSelect.value = match.value;
  }

  const fields = {
    parentName: document.getElementById('parent-name'),
    phone: document.getElementById('phone'),
    email: document.getElementById('email'),
    message: document.getElementById('message'),
  };
  const errors = {
    parentName: document.getElementById('error-parent-name'),
    phone: document.getElementById('error-phone'),
    email: document.getElementById('error-email'),
    message: document.getElementById('error-message'),
  };

  function setStatus(kind, msg) {
    if (!status) return;
    status.className = `form-status show is-${kind}`;
    status.textContent = msg;
  }

  function validateField(key, value) {
    switch (key) {
      case 'parentName': return value.trim().length >= 2;
      case 'phone': {
        const digits = value.replace(/[^\d]/g, '');
        return digits.length >= 10 && digits.length <= 13;
      }
      case 'email': return value.trim() === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
      case 'message': return value.trim().length >= 5;
      default: return true;
    }
  }

  function markField(key, valid) {
    const input = fields[key];
    const error = errors[key];
    if (!input) return;
    input.setAttribute('aria-invalid', String(!valid));
    if (error) {
      error.hidden = valid;
      if (!valid) input.setAttribute('aria-describedby', error.id);
      else input.removeAttribute('aria-describedby');
    }
  }

  Object.keys(fields).forEach((key) => {
    fields[key]?.addEventListener('blur', (e) => markField(key, validateField(key, e.target.value)));
    fields[key]?.addEventListener('input', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true') markField(key, validateField(key, e.target.value));
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const values = {
      parentName: fields.parentName?.value || '',
      phone: fields.phone?.value || '',
      childName: document.getElementById('child-name')?.value || '',
      childAge: document.getElementById('child-age')?.value || '',
      program: programSelect?.value || '',
      email: fields.email?.value || '',
      message: fields.message?.value || '',
    };
    const checks = Object.keys(fields).map((key) => [key, validateField(key, values[key])]);
    checks.forEach(([key, valid]) => markField(key, valid));
    const firstInvalid = checks.find(([, valid]) => !valid)?.[0];

    if (firstInvalid) {
      setStatus('error', 'Please fix the highlighted fields and try again. You can also call us at +91 79807 37442.');
      fields[firstInvalid]?.focus();
      return;
    }

    const subject = `Admission Enquiry${values.program ? ` — ${values.program}` : ''} — ${values.parentName.trim()}`;
    const lines = [
      `Parent / Guardian Name: ${values.parentName.trim()}`,
      `Phone: ${values.phone.trim()}`,
      values.email.trim() ? `Email: ${values.email.trim()}` : null,
      values.childName.trim() ? `Child's Name: ${values.childName.trim()}` : null,
      values.childAge ? `Child's Age: ${values.childAge}` : null,
      values.program ? `Interested Program: ${values.program}` : null,
      '',
      values.message.trim(),
    ].filter((l) => l !== null);
    const mailto = `mailto:${SCHOOL_EMAIL}?cc=${CC_EMAIL}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;

    setStatus('success', 'Opening your email app with your enquiry addressed to the school — just press Send there and we will reply within 24 hours on working days.');
    window.location.href = mailto;
  });
}

/* ---------------- init (once) ---------------- */
function init() {
  initHeader();
  initMenu();
  initReveal();
  initCounters();
  initGalleryFilter();
  initLightbox();
  initContactForm();
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
