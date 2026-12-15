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
    function updateFlyOffsets(cards = serviceCards) {
      if (!typewriterIcon) return;
      // The roller sits across the top of the icon (y=28 of its 100-unit viewBox).
      const iconRect = typewriterIcon.getBoundingClientRect();
      const unit = Math.min(iconRect.width, iconRect.height) / 100;
      const padY = (iconRect.height - unit * 100) / 2;
      const rollerX = iconRect.left + iconRect.width / 2;
      const rollerY = iconRect.top + padY + 29 * unit;
      const paperWidth = 58 * unit;
      cards.forEach((card) => {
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
          // Measure right before launch so late font loads or layout shifts can't knock the aim off.
          typewriterIcon.classList.remove('clack');
          updateFlyOffsets([card]);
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
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => updateFlyOffsets());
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

if (form) form.addEventListener('submit', async (event) => {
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
      circle: { box: '0 0 200 70', d: 'M104 4 C 40 2, 2 6, 1.5 33 C 1 61, 46 66, 102 66 C 162 66, 199 61, 198.5 34 C 198 7, 154 3, 86 8' },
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
  { selector: '#about .about-copy p:nth-of-type(1)', phrase: 'built content ecosystems for B2B and SaaS brands', kind: 'circle', pencil: true },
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
            const svgShown = mark.querySelector('.ed-mark-svg').getClientRects().length > 0;
            if (mark.dataset.pencil && svgShown) drawWithPencil(mark);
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
  // Headlines: split into words so they rise in line by line.
  revealEls
    .filter((el) => el.matches('.section-heading') && !el.classList.contains('pen-type'))
    .forEach((h) => {
      const units = [];
      [...h.childNodes].forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          node.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'hw';
            w.textContent = part;
            frag.appendChild(w);
            units.push(w);
          });
          node.replaceWith(frag);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          node.classList.add('hw');
          units.push(node);
        }
      });
      h.classList.add('split');
      const setLines = () => {
        let line = -1, lastTop = null, word = 0;
        units.forEach((u) => {
          const top = u.offsetTop;
          if (lastTop === null || Math.abs(top - lastTop) > 4) { line += 1; word = 0; lastTop = top; }
          u.style.setProperty('--line', line);
          u.style.setProperty('--word', word++);
        });
      };
      setLines();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(setLines);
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

/* ---------- Heading written out letter by letter by the red pen ---------- */
document.querySelectorAll('.pen-type').forEach((heading) => {
  if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
  const text = heading.textContent;
  heading.setAttribute('aria-label', text);
  heading.textContent = '';
  const inner = document.createElement('span');
  inner.setAttribute('aria-hidden', 'true');
  const chars = [...text].map((ch) => {
    const span = document.createElement('span');
    span.className = 'pt-char';
    span.textContent = ch;
    inner.appendChild(span);
    return span;
  });
  heading.appendChild(inner);

  function write() {
    const pen = document.createElement('span');
    pen.className = 'ed-pencil';
    pen.innerHTML = PEN_SVG;
    heading.appendChild(pen);
    let i = 0;
    function placePen(span) {
      const h = heading.getBoundingClientRect();
      const r = span.getBoundingClientRect();
      const x = r.right - h.left;
      const y = r.bottom - h.top - r.height * 0.22;
      pen.style.transform = `translate(${x}px, ${y - pen.offsetHeight}px)`;
    }
    function next() {
      if (i >= chars.length) {
        setTimeout(() => pen.classList.add('lift'), 200);
        setTimeout(() => pen.remove(), 950);
        return;
      }
      const span = chars[i];
      span.classList.add('on');
      placePen(span);
      i += 1;
      const ch = span.textContent;
      const pause = ch === ' ' ? 90 : ch === '.' ? 160 : 55 + Math.random() * 35;
      setTimeout(next, pause);
    }
    next();
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          io.disconnect();
          setTimeout(write, 300);
        }
      });
    },
    { threshold: 1, rootMargin: '0px 0px -12% 0px' }
  );
  io.observe(heading);
});

/* ---------- Services bar: glide through the typewriter, then spotlight the right card(s) ---------- */
document.querySelectorAll('.index-strip a[data-svc]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const cards = link.dataset.svc.split(' ').map((id) => document.getElementById(id)).filter(Boolean);
    const wrap = document.querySelector('.services-stage-wrap');
    if (!cards.length || !wrap) return;
    event.preventDefault();
    const stage = wrap.querySelector('.services-stage');
    const pinned = stage && getComputedStyle(stage).position === 'sticky';
    let targetY;
    if (pinned) {
      // Glide far enough into the pinned typewriter section that the target card has flown out
      // and sits in view: top-row cards stop early, bottom-row cards stop at the end.
      const all = [...wrap.querySelectorAll('.card')];
      const maxIndex = Math.max(...cards.map((c) => all.indexOf(c)));
      const perRow = 3;
      const progress = maxIndex < perRow ? (perRow - 1) / (all.length - 1) + 0.02 : 1;
      const wrapTop = wrap.getBoundingClientRect().top + window.scrollY;
      const total = wrap.offsetHeight - window.innerHeight;
      targetY = wrapTop + Math.min(progress, 1) * total - (progress >= 1 ? 4 : 0);
    } else {
      const r = cards[0].getBoundingClientRect();
      targetY = window.scrollY + r.top - (window.innerHeight - r.height) / 2;
    }
    window.scrollTo({ top: Math.max(targetY, 0), behavior: prefersReducedMotion ? 'auto' : 'smooth' });

    let lastY = -1;
    let still = 0;
    const settle = setInterval(() => {
      if (Math.abs(window.scrollY - lastY) < 1) still += 1;
      else still = 0;
      lastY = window.scrollY;
      if (still >= 3) {
        clearInterval(settle);
        cards.forEach((card, i) => {
          const toggle = card.querySelector('.service-toggle');
          if (i === 0 && toggle && toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
          card.classList.add('spotlight');
          setTimeout(() => card.classList.remove('spotlight'), 2600);
        });
        const first = cards[0].querySelector('.service-toggle') || cards[0];
        first.focus({ preventScroll: true });
      }
    }, 80);
  });
});
