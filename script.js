/**
 * script.js — Mangalam HDPE Pipes
 *
 * Interactive features:
 *  1. Sticky header — appears when scrolling down past the hero, hides on scroll up
 *  2. Image carousel — thumbnail navigation, prev/next arrows, keyboard support
 *  3. Zoom on hover — lens overlay + magnified preview panel beside the carousel
 *  4. FAQ accordion — single-open enforcement with native <details>
 *  5. Horizontal carousel — prev/next for industry application cards
 *  6. Manufacturing process tabs — step-by-step content switching
 *  7. Mobile menu drawer — hamburger toggle with body scroll lock
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initImageCarousel();
  initFaqAccordion();
  initHorizontalCarousel();
  initProcessTabs();
  initMobileMenu();
});

/* -------------------------------------------------------
   1. STICKY HEADER
   Uses scroll direction detection to show/hide the header.
   The header slides in from the top when scrolling DOWN
   past the hero, and slides out when scrolling back UP.
   ------------------------------------------------------- */
function initStickyHeader() {
  const header = document.getElementById('stickyHeader');
  const hero = document.getElementById('hero');
  if (!header || !hero) return;

  let lastScrollY = window.scrollY;
  let ticking = false;

  function getHeroBottom() {
    return hero.offsetTop + hero.offsetHeight;
  }

  function onScroll() {
    const currentScrollY = window.scrollY;
    const isScrollingDown = currentScrollY > lastScrollY;
    const pastHero = currentScrollY > getHeroBottom();

    if (isScrollingDown && pastHero) {
      header.classList.add('show');
      header.setAttribute('aria-hidden', 'false');
    } else if (!isScrollingDown) {
      header.classList.remove('show');
      header.setAttribute('aria-hidden', 'true');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
}

/* -------------------------------------------------------
   2. IMAGE CAROUSEL WITH ZOOM
   Provides thumbnail navigation, arrow buttons, keyboard
   nav, and a magnified preview panel on desktop hover.
   ------------------------------------------------------- */
function initImageCarousel() {
  const wrap = document.getElementById('carousel');
  const img = document.getElementById('carouselImg');
  const lens = document.getElementById('carouselLens');
  const zoom = document.getElementById('carouselZoom');
  const thumbs = document.querySelectorAll('.carousel__thumb');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  if (!wrap || !img) return;

  const sources = [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900&h=900&fit=crop',
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=900&h=900&fit=crop',
    'https://images.unsplash.com/photo-1590479773265-7464e5d48118?w=900&h=900&fit=crop',
    'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=900&h=900&fit=crop',
    'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=900&h=900&fit=crop',
    'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=900&h=900&fit=crop',
  ];

  let currentIndex = 0;

  function showSlide(index) {
    currentIndex = ((index % sources.length) + sources.length) % sources.length;
    img.src = sources[currentIndex];
    img.alt = `HDPE Pipe product image ${currentIndex + 1} of ${sources.length}`;

    thumbs.forEach((thumb, i) => {
      const isActive = i === currentIndex;
      thumb.classList.toggle('active', isActive);
      thumb.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => showSlide(+thumb.dataset.i));
  });

  prevBtn?.addEventListener('click', () => showSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => showSlide(currentIndex + 1));

  /* Keyboard navigation (left/right arrows) */
  wrap.setAttribute('tabindex', '0');
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { showSlide(currentIndex - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { showSlide(currentIndex + 1); e.preventDefault(); }
  });

  /* --- Zoom-on-hover (desktop only, ≥ 1025px) --- */
  const ZOOM_FACTOR = 2.5;
  const LENS_SIZE = 140;

  function isDesktop() {
    return window.innerWidth >= 1025;
  }

  wrap.addEventListener('mouseenter', () => {
    if (!isDesktop() || !lens || !zoom) return;
    lens.style.display = 'block';
    zoom.style.display = 'block';
    zoom.style.backgroundImage = `url(${sources[currentIndex]})`;
  });

  wrap.addEventListener('mouseleave', () => {
    if (!lens || !zoom) return;
    lens.style.display = 'none';
    zoom.style.display = 'none';
  });

  wrap.addEventListener('mousemove', (e) => {
    if (!isDesktop() || !lens || !zoom) return;

    const rect = wrap.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    /* Clamp lens position to stay within the image boundaries */
    const lensX = Math.max(0, Math.min(mouseX - LENS_SIZE / 2, rect.width - LENS_SIZE));
    const lensY = Math.max(0, Math.min(mouseY - LENS_SIZE / 2, rect.height - LENS_SIZE));
    lens.style.left = lensX + 'px';
    lens.style.top = lensY + 'px';

    /* Calculate and apply background position for the zoomed preview */
    const bgWidth = rect.width * ZOOM_FACTOR;
    const bgHeight = rect.height * ZOOM_FACTOR;
    zoom.style.backgroundSize = `${bgWidth}px ${bgHeight}px`;
    zoom.style.backgroundPosition = `${-lensX * ZOOM_FACTOR}px ${-lensY * ZOOM_FACTOR}px`;
  });
}

/* -------------------------------------------------------
   3. FAQ ACCORDION
   Enforces single-open behavior: opening one question
   automatically closes all others.
   ------------------------------------------------------- */
function initFaqAccordion() {
  const items = document.querySelectorAll('.accordion__item');

  items.forEach(item => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach(other => {
        if (other !== item) other.open = false;
      });
    });
  });
}

/* -------------------------------------------------------
   4. HORIZONTAL CAROUSEL (Industry applications)
   Translate-based scrolling with prev/next arrow buttons.
   ------------------------------------------------------- */
function initHorizontalCarousel() {
  const track = document.getElementById('appTrack');
  const prevBtn = document.getElementById('appPrev');
  const nextBtn = document.getElementById('appNext');
  if (!track || !prevBtn || !nextBtn) return;

  let position = 0;
  const CARD_WIDTH_GAP = 440;

  function getMaxScroll() {
    return Math.max(0, track.scrollWidth - track.parentElement.offsetWidth);
  }

  prevBtn.addEventListener('click', () => {
    position = Math.max(0, position - CARD_WIDTH_GAP);
    track.style.transform = `translateX(-${position}px)`;
  });

  nextBtn.addEventListener('click', () => {
    position = Math.min(getMaxScroll(), position + CARD_WIDTH_GAP);
    track.style.transform = `translateX(-${position}px)`;
  });
}

/* -------------------------------------------------------
   5. MANUFACTURING PROCESS TABS
   Switches content panel based on the selected process
   step tab. Updates ARIA attributes for accessibility.
   ------------------------------------------------------- */
function initProcessTabs() {
  const tabs = document.querySelectorAll('.process-tab');
  const infoPanel = document.getElementById('processInfo');
  if (!tabs.length || !infoPanel) return;

  const steps = [
    {
      title: 'High-Grade Raw Material Selection',
      desc: 'Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains perfect roundness and wall thickness uniformity.',
      checks: ['PE100 grade material', 'Optimal molecular weight distribution']
    },
    {
      title: 'Precision Extrusion Process',
      desc: 'Advanced single or twin-screw extruders melt and homogenize the raw material, pushing it through calibrated dies to form continuous pipe profiles.',
      checks: ['Temperature-controlled zones', 'Consistent melt pressure']
    },
    {
      title: 'Controlled Cooling System',
      desc: 'Multi-stage cooling with vacuum calibration ensures dimensional stability and prevents internal stresses in the pipe wall.',
      checks: ['Vacuum calibration tanks', 'Spray cooling chambers']
    },
    {
      title: 'Precision Sizing & Calibration',
      desc: 'Automated sizing systems maintain exact outer diameter and wall thickness tolerances throughout the production run.',
      checks: ['Ultrasonic wall measurement', 'Automated diameter control']
    },
    {
      title: 'Comprehensive Quality Control',
      desc: 'Every batch undergoes rigorous testing including hydrostatic pressure tests, dimensional checks, and material property verification.',
      checks: ['Hydrostatic pressure testing', 'MFI and density verification']
    },
    {
      title: 'Permanent Marking & Identification',
      desc: 'Continuous inkjet or laser marking applies essential product information including size, pressure rating, and batch codes.',
      checks: ['IS 4984 compliant marking', 'Batch traceability codes']
    },
    {
      title: 'Precision Cutting & Finishing',
      desc: 'Automated planetary saws deliver clean, burr-free cuts at pre-programmed lengths with minimal material waste.',
      checks: ['Programmable cut lengths', 'Burr-free finish']
    },
    {
      title: 'Protective Packaging & Storage',
      desc: 'Pipes are bundled, capped, and wrapped for protection during transport, with coils wound on reels for easy handling.',
      checks: ['End-cap protection', 'Weather-resistant wrapping']
    },
  ];

  const checkIcon = '<svg class="checks__icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="#2B3990" stroke-width="1.6"/><path d="M5.2 8.2l1.8 1.8 3.6-3.6" fill="none" stroke="#2B3990" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderStep(index) {
    const step = steps[index];
    const checkItems = step.checks
      .map(text => `<li class="checks__item">${checkIcon}${text}</li>`)
      .join('');

    infoPanel.innerHTML =
      `<h3>${step.title}</h3>` +
      `<p>${step.desc}</p>` +
      `<ul class="checks checks--sm">${checkItems}</ul>`;
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderStep(+tab.dataset.step);
    });
  });
}

/* -------------------------------------------------------
   6. MOBILE MENU DRAWER
   Toggles the mobile navigation drawer and hamburger
   icon animation. Locks body scroll when open.
   ------------------------------------------------------- */
function initMobileMenu() {
  const hamburgers = document.querySelectorAll('.hamburger');
  const drawer = document.getElementById('mobileDrawer');
  if (!drawer) return;

  function toggleMenu() {
    const isOpen = drawer.classList.toggle('open');
    drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    hamburgers.forEach(btn => {
      btn.classList.toggle('open', isOpen);
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  hamburgers.forEach(btn => btn.addEventListener('click', toggleMenu));

  /* Close drawer when a nav link is clicked */
  drawer.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      hamburgers.forEach(btn => {
        btn.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      });
      document.body.style.overflow = '';
    });
  });
}
