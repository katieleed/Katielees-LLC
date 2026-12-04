document.getElementById('year').textContent = new Date().getFullYear();

const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('primary-nav');

toggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(isOpen));
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

const navDropdown = document.querySelector('.nav-dropdown');
const navDropdownToggle = document.querySelector('.nav-dropdown-toggle');

navDropdownToggle.addEventListener('click', (event) => {
  event.stopPropagation();
  const isOpen = navDropdown.classList.toggle('open');
  navDropdownToggle.setAttribute('aria-expanded', String(isOpen));
});

document.addEventListener('click', (event) => {
  if (!navDropdown.contains(event.target)) {
    navDropdown.classList.remove('open');
    navDropdownToggle.setAttribute('aria-expanded', 'false');
  }
});

navDropdown.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navDropdown.classList.remove('open');
    navDropdownToggle.setAttribute('aria-expanded', 'false');
  });
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const heroHeadline = document.getElementById('hero-headline');
if (heroHeadline && !prefersReducedMotion) {
  const fullText = heroHeadline.textContent;
  heroHeadline.textContent = '';
  const cursor = document.createElement('span');
  cursor.className = 'typewriter-cursor';
  heroHeadline.appendChild(cursor);

  let charIndex = 0;
  function typeNextChar() {
    if (charIndex < fullText.length) {
      cursor.insertAdjacentText('beforebegin', fullText[charIndex]);
      charIndex++;
      setTimeout(typeNextChar, 22);
    } else {
      heroHeadline.normalize();
      const mark = markPhrase(heroHeadline, 'Editorial leadership', 'underline');
      if (mark) setTimeout(() => mark.classList.add('is-drawn'), 250);
      setTimeout(() => cursor.remove(), 1200);
    }
  }
  typeNextChar();
} else if (heroHeadline) {
  const mark = markPhrase(heroHeadline, 'Editorial leadership', 'underline');
  if (mark) mark.classList.add('is-drawn');
}

const servicesStageWrap = document.querySelector('.services-stage-wrap');
const serviceCards = servicesStageWrap ? [...servicesStageWrap.querySelectorAll('.card')] : [];

if (servicesStageWrap && serviceCards.length) {
  if (prefersReducedMotion) {
    serviceCards.forEach((card) => card.classList.add('revealed'));
  } else {
    const typewriterIcon = document.querySelector('.typewriter-icon');
    function updateFlyOffsets() {
      if (!typewriterIcon) return;
      // The roller sits across the top of the icon (y=28 of its 100-unit viewBox).
      const iconRect = typewriterIcon.getBoundingClientRect();
      const unit = Math.min(iconRect.width, iconRect.height) / 100;
      const padY = (iconRect.height - unit * 100) / 2;
      const rollerX = iconRect.left + iconRect.width / 2;
      const rollerY = iconRect.top + padY + 29 * unit;
      const paperWidth = 58 * unit;
      serviceCards.forEach((card) => {
        const cardRect = card.getBoundingClientRect();
        const cardX = cardRect.left + cardRect.width / 2;
        card.style.setProperty('--fly-x', `${rollerX - cardX}px`);
        card.style.setProperty('--fly-y', `${rollerY - cardRect.bottom}px`);
        card.style.setProperty('--paper-s', (paperWidth / cardRect.width).toFixed(3));
      });
    }

    let ticking = false;
    function updateServicesReveal() {
      const rect = servicesStageWrap.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const hasEntered = rect.top <= 0;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 0));
      const progress = total > 0 ? scrolled / total : 1;
      const revealCount = !hasEntered
        ? 0
        : Math.min(serviceCards.length, 1 + Math.floor(progress * (serviceCards.length - 1)));
      serviceCards.forEach((card, i) => {
        const show = i < revealCount;
        if (show && !card.classList.contains('revealed') && typewriterIcon) {
          typewriterIcon.classList.remove('clack');
          void typewriterIcon.getBoundingClientRect();
          typewriterIcon.classList.add('clack');
        }
        card.classList.toggle('revealed', show);
      });
      ticking = false;
    }
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(updateServicesReveal);
        ticking = true;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      updateFlyOffsets();
      updateServicesReveal();
    });
    updateFlyOffsets();
    updateServicesReveal();
  }
}

document.querySelectorAll('.service-toggle').forEach((btn) => {
  const label = btn.querySelector('span');
  const openLabel = label.textContent;
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    label.textContent = expanded ? openLabel : 'Hide details';
  });
});

const carousel = document.querySelector('.testimonial-carousel');

if (carousel) {
  const track = carousel.querySelector('.testimonial-track');
  const slides = [...track.querySelectorAll('.testimonial-slide')];
  const dotsWrap = carousel.querySelector('.carousel-dots');
  const prevBtn = carousel.querySelector('.carousel-prev');
  const nextBtn = carousel.querySelector('.carousel-next');
  let current = 0;
  let autoplayId = null;
  let userPaused = false;

  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `Show testimonial ${i + 1} of ${slides.length}`);
    dot.addEventListener('click', () => {
      goTo(i);
      userPaused = true;
      stopAutoplay();
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const isActive = i === current;
      slide.classList.toggle('active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-current', i === current ? 'true' : 'false');
    });
  }

  function next() {
    goTo(current + 1);
  }
  function prev() {
    goTo(current - 1);
  }

  prevBtn.addEventListener('click', () => {
    prev();
    userPaused = true;
    stopAutoplay();
  });
  nextBtn.addEventListener('click', () => {
    next();
    userPaused = true;
    stopAutoplay();
  });

  function startAutoplay() {
    if (prefersReducedMotion || userPaused || autoplayId) return;
    autoplayId = setInterval(next, 7000);
  }
  function stopAutoplay() {
    if (autoplayId) {
      clearInterval(autoplayId);
      autoplayId = null;
    }
  }

  carousel.addEventListener('mouseenter', stopAutoplay);
  carousel.addEventListener('focusin', stopAutoplay);
  carousel.addEventListener('mouseleave', startAutoplay);
  carousel.addEventListener('focusout', startAutoplay);

  goTo(0);
  startAutoplay();
}

const form = document.querySelector('.contact-form');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending…';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      form.hidden = true;
      form.insertAdjacentHTML(
        'afterend',
        '<p class="form-success">Thanks — your message is in! I\'ll get back to you within a couple of days.</p>'
      );
    } else {
      throw new Error('Form submission failed');
    }
  } catch (err) {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send message';
    let errorEl = form.querySelector('.form-error');
    if (!errorEl) {
      errorEl = document.createElement('p');
      errorEl.className = 'form-error';
      form.appendChild(errorEl);
    }
    errorEl.textContent = 'Something went wrong — please email katieleesllc@gmail.com directly.';
  }
});

/* ---------- Editor's marks: hand-drawn red-pen marks that sketch themselves ---------- */
function markPhrase(root, phrase, kind) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const i = node.nodeValue.indexOf(phrase);
    if (i === -1) continue;
    const target = node.splitText(i);
    target.splitText(phrase.length);
    const span = document.createElement('span');
    span.className = `ed-mark ed-mark--${kind}`;
    target.parentNode.insertBefore(span, target);
    span.appendChild(target);
    const paths = {
      underline: { box: '0 0 200 24', d: 'M3 15 C 38 8, 82 18, 124 11 S 182 9, 197 14' },
      circle: { box: '0 0 200 70', d: 'M118 6 C 60 2, 10 14, 8 36 C 6 58, 70 66, 120 63 C 170 60, 196 46, 192 28 C 188 10, 140 4, 92 9' },
    };
    const { box, d } = paths[kind];
    span.insertAdjacentHTML(
      'beforeend',
      `<svg class="ed-mark-svg" viewBox="${box}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}" pathLength="1"/></svg>`
    );
    return span;
  }
  return null;
}

const markTargets = [
  { selector: '#about .about-copy p:nth-of-type(2)', phrase: 'true Xennial', kind: 'circle', pencil: true },
  { selector: '#contact .section-heading', phrase: 'together', kind: 'underline', pencil: true },
];
const pageMarks = markTargets
  .map(({ selector, phrase, kind, pencil }) => {
    const el = document.querySelector(selector);
    const mark = el ? markPhrase(el, phrase, kind) : null;
    if (mark && pencil) mark.dataset.pencil = 'true';
    return mark;
  })
  .filter(Boolean);

const PEN_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <polygon points="1,31 3,25 7,29" fill="#D9D4CE"/>
  <polygon points="1,31 1.9,28.6 3.4,30.1" fill="#E35336"/>
  <polygon points="3,25 6,22 10,26 7,29" fill="#5C1C09"/>
  <polygon points="6,22 23,5 27,9 10,26" fill="#E35336"/>
  <polygon points="8.5,24.5 25,8 27,9 10,26" fill="#BE4225"/>
  <polygon points="23,5 26,2 30,6 27,9" fill="#5C1C09"/>
  <path d="M24.5 6.5 L13 18" stroke="#F3C9A0" stroke-width="1.3" stroke-linecap="round"/>
</svg>`;

function drawWithPencil(mark) {
  const svg = mark.querySelector('.ed-mark-svg');
  const path = svg.querySelector('path');
  const box = svg.viewBox.baseVal;
  const total = path.getTotalLength();
  const pencil = document.createElement('span');
  pencil.className = 'ed-pencil';
  pencil.innerHTML = PEN_SVG;
  mark.appendChild(pencil);
  path.style.transition = 'none';
  const duration = 1100;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let start = null;
  function frame(now) {
    if (start === null) start = now;
    const t = Math.min((now - start) / duration, 1);
    const e = ease(t);
    path.style.strokeDashoffset = String(1 - e);
    const pt = path.getPointAtLength(e * total);
    const s = svg.getBoundingClientRect();
    const m = mark.getBoundingClientRect();
    const x = s.left - m.left + ((pt.x - box.x) / box.width) * s.width;
    const y = s.top - m.top + ((pt.y - box.y) / box.height) * s.height;
    pencil.style.transform = `translate(${x}px, ${y - pencil.offsetHeight}px)`;
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      mark.classList.add('is-drawn');
      setTimeout(() => pencil.classList.add('lift'), 150);
      setTimeout(() => pencil.remove(), 900);
    }
  }
  requestAnimationFrame(frame);
}

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  pageMarks.forEach((m) => m.classList.add('is-drawn'));
} else {
  const markObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const mark = entry.target;
          setTimeout(() => {
            if (mark.dataset.pencil) drawWithPencil(mark);
            else mark.classList.add('is-drawn');
          }, 300);
          markObserver.unobserve(mark);
        }
      });
    },
    { threshold: 1, rootMargin: '0px 0px -15% 0px' }
  );
  pageMarks.forEach((m) => markObserver.observe(m));
}

/* ---------- Scroll reveals ---------- */
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const revealSelectors = [
    'main .section-heading',
    'main .section-intro',
    '.about-photo',
    '.about-copy',
    '.stat',
    '.timeline .role',
    'main .card:not(.services-stage-wrap .card)',
    '.social-embed',
    '.testimonial-carousel',
    '.contact-form',
    '.article-header',
    '.article-body',
  ];
  const revealEls = [...document.querySelectorAll(revealSelectors.join(','))];
  revealEls.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => revealEls.includes(c));
    const order = Math.min(siblings.indexOf(el), 5);
    el.style.setProperty('--reveal-delay', `${order * 80}ms`);
    el.classList.add('reveal');
  });
  document.documentElement.classList.add('reveal-ready');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* ---------- Handwritten words: the red pen writes them out ---------- */
const PEN_WORDS = {
  // Cursive "said..." drawn as pen strokes: the word, the dot over the i, then three dots.
  said: {
    box: '0 0 108 46',
    strokes: [
      'M3 37 C 7 32, 11 26, 14 20 C 9 23, 8 27, 13 30 C 18 33, 16 39, 9 38 C 16 39, 26 30, 36 25 C 29 21, 23 30, 26 36 C 29 41, 35 34, 37 26 C 36 32, 37 37, 42 37 C 45 36, 47 30, 49 24 C 48 30, 48 36, 52 37 C 56 36, 60 30, 65 26 C 57 21, 51 31, 55 36 C 58 40, 64 34, 66 26 C 67 18, 68 10, 69 4 C 68 14, 67 26, 68 34 C 69 38, 73 38, 76 36',
      'M49.6 15.2 L 50.8 14.4',
      'M83 36.2 L 83.6 36',
      'M91 36.2 L 91.6 36',
      'M99 36.2 L 99.6 36',
    ],
  },
};

function buildPenWord(host) {
  const def = PEN_WORDS[host.dataset.penWord];
  if (!def) return null;
  host.insertAdjacentHTML(
    'beforeend',
    `<svg class="pen-word-svg" viewBox="${def.box}" aria-hidden="true" focusable="false">${def.strokes
      .map((d) => `<path d="${d}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1"/>`)
      .join('')}</svg>`
  );
  return host.querySelector('.pen-word-svg');
}

function writePenWord(host, svg) {
  const paths = [...svg.querySelectorAll('path')];
  const box = svg.viewBox.baseVal;
  const lengths = paths.map((p) => p.getTotalLength());
  const pen = document.createElement('span');
  pen.className = 'ed-pencil';
  pen.innerHTML = PEN_SVG;
  host.appendChild(pen);
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  let i = 0;
  function placePen(path, dist) {
    const pt = path.getPointAtLength(dist);
    const s = svg.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    const x = s.left - h.left + ((pt.x - box.x) / box.width) * s.width;
    const y = s.top - h.top + ((pt.y - box.y) / box.height) * s.height;
    pen.style.transform = `translate(${x}px, ${y - pen.offsetHeight}px)`;
  }
  function strokeNext() {
    if (i >= paths.length) {
      setTimeout(() => pen.classList.add('lift'), 150);
      setTimeout(() => pen.remove(), 900);
      return;
    }
    const path = paths[i];
    const len = lengths[i];
    const duration = len > 20 ? 1500 : 140;
    let start = null;
    function frame(now) {
      if (start === null) start = now;
      const t = Math.min((now - start) / duration, 1);
      const e = len > 20 ? ease(t) : t;
      path.style.strokeDashoffset = String(1 - e);
      placePen(path, e * len);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        i += 1;
        setTimeout(strokeNext, i === 1 ? 120 : 90);
      }
    }
    requestAnimationFrame(frame);
  }
  strokeNext();
}

document.querySelectorAll('.pen-word').forEach((host) => {
  const svg = buildPenWord(host);
  if (!svg) return;
  const showAll = () => svg.querySelectorAll('path').forEach((p) => (p.style.strokeDashoffset = '0'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.disconnect();
          setTimeout(() => writePenWord(host, svg), 350);
        }
      });
    },
    { threshold: 1, rootMargin: '0px 0px -15% 0px' }
  );
  io.observe(host);
});
