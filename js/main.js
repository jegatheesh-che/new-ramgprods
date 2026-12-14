/* ================================================
   RAMG PRODUCTION — main.js (Performance Optimized)
   Native smooth interaction + preloader + slider + cursor
   ================================================ */

// -----------------------------------------------
// THEME SWITCHER (Apply immediately before paint)
// -----------------------------------------------
(function applySavedThemeImmediately() {
  try {
    if (localStorage.getItem('ramg_theme') === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (e) {}
})();

// -----------------------------------------------
// NAV: scroll state & active link highlight
// -----------------------------------------------
const nav = document.querySelector('.nav');
if (nav) {
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
      scrollTicking = false;
    });
  }, { passive: true });

  const rawPath = window.location.pathname.replace(/\/$/, '') || '/';
  const cleanPath = rawPath.endsWith('.html') ? rawPath.slice(0, -5) || '/' : rawPath;
  document.querySelectorAll('.nav__desktop-link, .nav__overlay-link, .nav__link').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const cleanHref = href === 'index.html' ? '/' : href.replace('.html', '');
    if (cleanHref === cleanPath || (cleanPath === '/' && (cleanHref === '/' || cleanHref === ''))) {
      link.classList.add('active');
    }
  });
}

// -----------------------------------------------
// PREMIUM HAMBURGER OVERLAY MENU
// -----------------------------------------------
const burger = document.querySelector('.nav__burger');
const closeBtn = document.querySelector('.nav__overlay-close');
const overlayMenu = document.querySelector('.nav__overlay');

function toggleOverlayMenu(open) {
  if (!overlayMenu || !burger) return;
  const isOpening = open !== undefined ? open : !overlayMenu.classList.contains('open');
  if (isOpening) {
    overlayMenu.classList.add('open');
    burger.classList.add('open');
    burger.setAttribute('aria-expanded', 'true');
    overlayMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  } else {
    overlayMenu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    overlayMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

if (burger) burger.addEventListener('click', () => toggleOverlayMenu());
if (closeBtn) closeBtn.addEventListener('click', () => toggleOverlayMenu(false));
if (overlayMenu) {
  overlayMenu.querySelectorAll('.nav__overlay-link').forEach(link => {
    link.addEventListener('click', () => toggleOverlayMenu(false));
  });
}

// -----------------------------------------------
// GOLDEN ARROW CURSOR (desktop & fine pointer, rAF batched)
// -----------------------------------------------
(function initCustomCursor() {
  if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 768) return;

  const ARROW_SVG = `<svg class="custom-cursor__arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 17 22" fill="none">
    <defs>
      <linearGradient id="arrowGold" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0%"   stop-color="#f7e28b"/>
        <stop offset="45%"  stop-color="#dfb142"/>
        <stop offset="100%" stop-color="#a87820"/>
      </linearGradient>
    </defs>
    <path d="M1 1 L1 20 L6 14 L15 14 Z"
          fill="url(#arrowGold)"
          stroke="#5c3d0a"
          stroke-width="1.2"
          stroke-linejoin="round"
          stroke-linecap="round"/>
  </svg>`;

  function setupCursor() {
    document.documentElement.classList.add('has-custom-cursor');

    let cursorContainer = document.querySelector('.custom-cursor');
    if (!cursorContainer) {
      cursorContainer = document.createElement('div');
      cursorContainer.className = 'custom-cursor is-hidden';
      cursorContainer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cursorContainer);
    }
    if (!cursorContainer.querySelector('.custom-cursor__arrow')) {
      cursorContainer.innerHTML = ARROW_SVG;
    }

    let mouseX = -200, mouseY = -200;
    let isInitialized = false;
    let rafPending = false;

    window.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        if (!isInitialized) {
          isInitialized = true;
          cursorContainer.classList.remove('is-hidden');
        }
        cursorContainer.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        rafPending = false;
      });
    }, { passive: true });

    const interactiveTargets = 'a, button, input, select, textarea, [role="button"], .gallery-item, .hero__arrow, .eshoot-item, .story-item, .home-featured__item, .form-submit, .nav__brand-logo, .hero__slide-overlay';

    document.addEventListener('mouseover', e => {
      if (e.target && e.target.closest && e.target.closest(interactiveTargets)) {
        cursorContainer.classList.add('is-hovered');
      }
    }, { passive: true });

    document.addEventListener('mouseout', e => {
      if (e.target && e.target.closest && e.target.closest(interactiveTargets)) {
        if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest(interactiveTargets)) {
          cursorContainer.classList.remove('is-hovered');
        }
      }
    }, { passive: true });

    document.addEventListener('mousedown', () => cursorContainer.classList.add('is-clicked'), { passive: true });
    document.addEventListener('mouseup', () => cursorContainer.classList.remove('is-clicked'), { passive: true });
    document.addEventListener('mouseleave', () => cursorContainer.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => {
      if (isInitialized) cursorContainer.classList.remove('is-hidden');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupCursor);
  } else {
    setupCursor();
  }
})();

// -----------------------------------------------
// SCROLL REVEAL (Shared IntersectionObserver)
// -----------------------------------------------
let sharedRevealObserver = null;
window.initScrollReveal = function() {
  const revealEls = document.querySelectorAll('.reveal:not(.in-view)');
  if (!revealEls.length) return;

  if (!sharedRevealObserver) {
    sharedRevealObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          sharedRevealObserver.unobserve(e.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '120px 0px 60px 0px' });
  }

  const vh = window.innerHeight;
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.95) {
      el.classList.add('in-view');
    } else {
      sharedRevealObserver.observe(el);
    }
  });
};
window.initScrollReveal();

// -----------------------------------------------
// HERO SLIDER (Pauses when offscreen or tab hidden)
// -----------------------------------------------
const slides = document.querySelectorAll('.hero__slide');
const dots   = document.querySelectorAll('.hero__dot');
const prevBtn = document.querySelector('.hero__arrow--prev');
const nextBtn = document.querySelector('.hero__arrow--next');

window.sliderPaused = !!document.querySelector('.split-hero-pin');
window.startHeroAuto = null;

if (slides.length) {
  let current = 0, timer = null, heroInView = true;

  function goTo(idx) {
    const prevSlide = slides[current];
    const prevDot = dots[current];

    prevSlide.classList.remove('active');
    prevSlide.classList.add('exit');
    setTimeout(() => prevSlide.classList.remove('exit'), 1200);

    if (prevDot) prevDot.classList.remove('active');

    const oldVideo = prevSlide.querySelector('video');
    if (oldVideo) oldVideo.pause();

    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function startAuto() {
    clearTimeout(timer);
    if (window.sliderPaused || document.hidden || !heroInView) return;

    const currentSlide = slides[current];
    const video = currentSlide.querySelector('video');

    if (video) {
      video.onended = () => {
        goTo(current + 1);
        startAuto();
      };
      if (video.paused) video.play().catch(() => {});
    } else {
      timer = setTimeout(() => {
        goTo(current + 1);
        startAuto();
      }, 3000);
    }
  }

  window.startHeroAuto = startAuto;

  goTo(0);
  startAuto();

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startAuto(); }));

  document.addEventListener('keydown', e => {
    if (!heroInView) return;
    if (e.key === 'ArrowLeft')  { goTo(current - 1); startAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer);
    else startAuto();
  });

  const heroEl = document.querySelector('.hero');
  if (heroEl) {
    let touchStartX = 0;
    heroEl.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) { dx < 0 ? goTo(current + 1) : goTo(current - 1); startAuto(); }
    }, { passive: true });

    if ('IntersectionObserver' in window) {
      const heroObs = new IntersectionObserver((entries) => {
        heroInView = entries[0].isIntersecting;
        if (!heroInView) {
          clearTimeout(timer);
          const v = slides[current].querySelector('video');
          if (v && !v.paused) v.pause();
        } else {
          startAuto();
        }
      }, { threshold: 0.05 });
      heroObs.observe(heroEl);
    }
  }
}

// -----------------------------------------------
// STORY THUMBNAILS (Native fade, zero GSAP)
// -----------------------------------------------
document.querySelectorAll('.story-item').forEach(item => {
  const mainImg = item.querySelector('.story-item__image-main');
  const thumbs  = item.querySelectorAll('.story-item__thumb');
  if (!mainImg || !thumbs.length) return;
  mainImg.style.transition = 'opacity 0.3s ease';
  thumbs[0].classList.add('active');
  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const newSrc = thumb.dataset.full || thumb.src;
      mainImg.style.opacity = '0';
      setTimeout(() => {
        mainImg.src = newSrc;
        mainImg.style.opacity = '1';
      }, 250);
    });
  });
});

// -----------------------------------------------
// FAST LUXURY PRELOADER (Non-blocking, skipped on repeat session pages)
// -----------------------------------------------
(function initLuxuryPreloader() {
  const preloader = document.querySelector('.global-preloader');
  if (!preloader) return;

  let alreadyVisited = false;
  try {
    alreadyVisited = sessionStorage.getItem('ramg_preloaded') === '1';
  } catch (e) {}

  function revealHeroContent() {
    const heroVideo = document.getElementById('hero-reveal-video');
    if (heroVideo) {
      const playVideo = () => heroVideo.play().catch(() => {});
      playVideo();
      document.addEventListener('touchstart', playVideo, { once: true, passive: true });
    }

    const heroTitle = document.querySelector('.hero__title');
    if (heroTitle && heroTitle.animate) {
      heroTitle.animate(
        [{ transform: 'translateY(32px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 700, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
      );
    }
    const heroSubtitle = document.querySelector('.hero__subtitle, .section-header__title');
    if (heroSubtitle && heroSubtitle.animate) {
      heroSubtitle.animate(
        [{ transform: 'translateY(22px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 600, delay: 120, easing: 'ease-out', fill: 'both' }
      );
    }
  }

  // Instant dismiss on subsequent page clicks inside the same session
  if (alreadyVisited) {
    preloader.remove();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', revealHeroContent, { once: true });
    } else {
      revealHeroContent();
    }
    return;
  }

  const bar = document.getElementById('preloaderBar');
  const glow = document.querySelector('.preloader-bar-glow');
  const numEl = document.getElementById('preloaderNum');
  const statusEl = document.getElementById('preloaderStatus');

  let currentProgress = 30;
  let targetProgress = 75;
  let preloaderFinished = false;

  function finishPreloader() {
    if (preloaderFinished) return;
    preloaderFinished = true;
    try { sessionStorage.setItem('ramg_preloaded', '1'); } catch (e) {}
    preloader.classList.add('is-hidden');
    revealHeroContent();
    setTimeout(() => { preloader.remove(); }, 350);
  }

  function updateProgress() {
    if (preloaderFinished) return;
    if (currentProgress < targetProgress) {
      currentProgress += Math.max(4, (targetProgress - currentProgress) * 0.28);
      if (currentProgress > targetProgress) currentProgress = targetProgress;
    }

    const roundedVal = Math.floor(currentProgress);
    if (bar) bar.style.width = currentProgress + '%';
    if (glow) glow.style.left = currentProgress + '%';
    if (numEl) numEl.textContent = roundedVal;
    if (statusEl) {
      statusEl.textContent = roundedVal < 80 ? 'LOADING ASSETS...' : 'WELCOME';
    }

    if (currentProgress >= 100) {
      setTimeout(finishPreloader, 120);
      return;
    }
    requestAnimationFrame(updateProgress);
  }

  requestAnimationFrame(updateProgress);

  const completeNow = () => { targetProgress = 100; };
  if (document.readyState !== 'loading') {
    setTimeout(completeNow, 80);
  } else {
    document.addEventListener('DOMContentLoaded', () => setTimeout(completeNow, 80), { once: true });
  }
  setTimeout(completeNow, 450);
})();

// --- ROUND BADGE IMAGE CROSSFADE ---
document.addEventListener('DOMContentLoaded', () => {
  const badgeImages = document.querySelectorAll('.round-badge .fade-img');
  if (badgeImages.length > 0) {
    let currentIdx = 0;
    setInterval(() => {
      badgeImages[currentIdx].classList.remove('active');
      currentIdx = (currentIdx + 1) % badgeImages.length;
      badgeImages[currentIdx].classList.add('active');
    }, 2500);
  }
});

// --- SECTION 5 (ABOUT) LAZY VIDEO PLAY/PAUSE OBSERVER ---
document.addEventListener('DOMContentLoaded', () => {
  const aboutVideo = document.getElementById('about-section-video');
  const aboutSection = document.querySelector('.home-about');
  if (aboutVideo && aboutSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          aboutVideo.play().catch(() => {});
        } else {
          aboutVideo.pause();
        }
      });
    }, { threshold: 0.15 });
    observer.observe(aboutSection);
  }
});

// --- FOOTER QUOTE ROTATION ---
document.addEventListener('DOMContentLoaded', () => {
  const quoteText = document.getElementById('quote-text');
  const quoteAuthor = document.getElementById('quote-author');
  const quoteBox = document.querySelector('.footer__quote');

  if (quoteText && quoteAuthor && quoteBox) {
    const quotes = [
      { text: '"I think... if it is true that there are as many minds as there are heads, then there are as many kinds of love as there are hearts."', author: '— Leo Tolstoy' },
      { text: '"Photography takes an instant out of time, altering life by holding it still."', author: '— Dorothea Lange' },
      { text: '"To me, photography is an art of observation. It’s about finding something interesting in an ordinary place."', author: '— Elliott Erwitt' }
    ];

    let currentIdx = 0;
    setInterval(() => {
      quoteBox.classList.add('fade-out');
      setTimeout(() => {
        currentIdx = (currentIdx + 1) % quotes.length;
        quoteText.textContent = quotes[currentIdx].text;
        quoteAuthor.textContent = quotes[currentIdx].author;
        quoteBox.classList.remove('fade-out');
      }, 800);
    }, 3500);
  }
});

// -----------------------------------------------
// GALLERY PAGE FILTERING & LIGHTBOX MODAL
// -----------------------------------------------
let lightboxKeyBound = false;

window.initGalleryInteractions = function() {
  const filterBtns = document.querySelectorAll('.gallery-filters .filter-btn');
  const galleryCards = document.querySelectorAll('.gallery-masonry .gallery-card');

  if (filterBtns.length > 0 && galleryCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        galleryCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');
          if (filterValue === 'all' || cardCategory === filterValue) {
            card.style.display = 'block';
            requestAnimationFrame(() => {
              card.classList.remove('is-filtered-out');
            });
          } else {
            card.classList.add('is-filtered-out');
            setTimeout(() => {
              if (card.classList.contains('is-filtered-out')) {
                card.style.display = 'none';
              }
            }, 220);
          }
        });
      };
    });
  }

  const lightbox = document.getElementById('galleryLightbox');
  if (lightbox) {
    const lightboxImg = lightbox.querySelector('.lightbox-img');
    const lightboxVideoContainer = lightbox.querySelector('.lightbox-video-container');
    const lightboxTitle = lightbox.querySelector('.lightbox-title');
    const lightboxSub = lightbox.querySelector('.lightbox-sub');
    const closeBtnEl = lightbox.querySelector('.lightbox-close');
    const prevArrow = lightbox.querySelector('.lightbox-nav--prev');
    const nextArrow = lightbox.querySelector('.lightbox-nav--next');

    let activeCardsArray = [];
    let currentIndex = 0;

    function destroyLightboxPlayer() {
      const playerDiv = document.getElementById('lightboxYoutubePlayer');
      if (playerDiv) playerDiv.innerHTML = '';
    }

    function updateLightboxContent(idx) {
      if (idx < 0 || idx >= activeCardsArray.length) return;
      currentIndex = idx;
      const card = activeCardsArray[currentIndex];
      const img = card.querySelector('img');
      const rawCat = card.getAttribute('data-category') || 'Portfolio';
      const cat = rawCat.charAt(0).toUpperCase() + rawCat.slice(1);
      const title = card.getAttribute('data-title') || (img ? img.alt : '') || 'RamG Production';
      const rawYoutubeId = card.getAttribute('data-youtube-id');
      const youtubeId = (function extractYt(input) {
        if (!input) return '';
        input = String(input).trim();
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = input.match(regExp);
        if (match && match[2] && match[2].length === 11) return match[2];
        const clean = input.split(/[?&#]/)[0].replace(/^.*[\\\/]/, '');
        return clean.length === 11 ? clean : input;
      })(rawYoutubeId);

      destroyLightboxPlayer();

      if (youtubeId && lightboxVideoContainer) {
        if (lightboxImg) lightboxImg.style.display = 'none';
        lightboxVideoContainer.style.display = 'block';
        const playerDiv = document.getElementById('lightboxYoutubePlayer');
        if (playerDiv) {
          playerDiv.innerHTML = `<iframe src="https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=0&rel=0&playsinline=1&controls=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="width:100%; height:100%; border:0;"></iframe>`;
        }
      } else {
        if (lightboxVideoContainer) lightboxVideoContainer.style.display = 'none';
        if (lightboxImg) {
          lightboxImg.style.display = 'block';
          lightboxImg.src = card.getAttribute('data-full-url') || card.getAttribute('data-image-url') || (img ? img.src : '');
          lightboxImg.alt = title;
        }
      }

      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxSub) lightboxSub.textContent = cat;
    }

    function openLightbox(card) {
      const visibleCards = Array.from(document.querySelectorAll('.gallery-masonry .gallery-card')).filter(
        c => c.style.display !== 'none'
      );
      activeCardsArray = visibleCards.length > 0 ? visibleCards : Array.from(document.querySelectorAll('.gallery-masonry .gallery-card'));

      currentIndex = activeCardsArray.indexOf(card);
      if (currentIndex === -1) currentIndex = 0;

      updateLightboxContent(currentIndex);
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
      document.documentElement.classList.remove('has-custom-cursor');
    }

    function closeLightbox() {
      destroyLightboxPlayer();
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
      if (!window.matchMedia('(pointer: coarse)').matches && window.innerWidth > 768) {
        document.documentElement.classList.add('has-custom-cursor');
      }
    }

    document.querySelectorAll('.gallery-card, .collage-item').forEach(card => {
      card.onclick = () => openLightbox(card);
    });

    if (closeBtnEl) closeBtnEl.onclick = closeLightbox;
    if (prevArrow) {
      prevArrow.onclick = (e) => {
        e.stopPropagation();
        updateLightboxContent((currentIndex - 1 + activeCardsArray.length) % activeCardsArray.length);
      };
    }
    if (nextArrow) {
      nextArrow.onclick = (e) => {
        e.stopPropagation();
        updateLightboxContent((currentIndex + 1) % activeCardsArray.length);
      };
    }
    lightbox.onclick = (e) => {
      if (e.target === lightbox) closeLightbox();
    };

    if (!lightboxKeyBound) {
      lightboxKeyBound = true;
      document.addEventListener('keydown', (e) => {
        const lb = document.getElementById('galleryLightbox');
        if (!lb || !lb.classList.contains('active')) return;
        if (e.key === 'Escape') lb.querySelector('.lightbox-close')?.click();
        if (e.key === 'ArrowLeft') lb.querySelector('.lightbox-nav--prev')?.click();
        if (e.key === 'ArrowRight') lb.querySelector('.lightbox-nav--next')?.click();
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.initGalleryInteractions();
});

// -----------------------------------------------
// CLICK TO COPY CONTACT INTERACTIVITY
// -----------------------------------------------
document.querySelectorAll('.js-copy-card').forEach(card => {
  card.addEventListener('click', () => {
    const textToCopy = card.getAttribute('data-copy');
    const typeLabel = card.getAttribute('data-type') || 'Contact';

    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        const toast = document.getElementById('copyToast');
        if (toast) {
          toast.textContent = `Copied ${typeLabel} to Clipboard!`;
          toast.classList.add('show');
          setTimeout(() => toast.classList.remove('show'), 2500);
        }
      }).catch(() => {
        const toast = document.getElementById('copyToast');
        if (toast) {
          toast.textContent = `${textToCopy}`;
          toast.classList.add('show');
          setTimeout(() => toast.classList.remove('show'), 2500);
        }
      });
    }
  });
});

// -----------------------------------------------
// REVIEWS CATEGORY FILTER INTERACTIVITY (Native CSS transition)
// -----------------------------------------------
window.initReviewFilters = function() {
  const reviewFilterBtns = document.querySelectorAll('.review-filter-btn');
  const reviewCards = document.querySelectorAll('.review-card');

  if (reviewFilterBtns.length && reviewCards.length) {
    reviewFilterBtns.forEach(btn => {
      btn.onclick = () => {
        reviewFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        reviewCards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.style.display = 'flex';
            requestAnimationFrame(() => {
              card.classList.remove('is-filtered-out');
            });
          } else {
            card.classList.add('is-filtered-out');
            setTimeout(() => {
              if (card.classList.contains('is-filtered-out')) {
                card.style.display = 'none';
              }
            }, 220);
          }
        });
      };
    });
  }
};

// -----------------------------------------------
// THEME TOGGLE BUTTON
// -----------------------------------------------
function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggleBtn');
  if (!toggleBtn) return;

  function updateToggleUI() {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const label = isLight ? 'Switch to Dark Theme' : 'Switch to Bright Theme';
    toggleBtn.setAttribute('title', label);
    toggleBtn.setAttribute('aria-label', label);
  }

  updateToggleUI();

  toggleBtn.addEventListener('click', () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (isLight) {
      document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('ramg_theme', 'dark'); } catch (e) {}
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      try { localStorage.setItem('ramg_theme', 'light'); } catch (e) {}
    }
    updateToggleUI();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThemeToggle);
} else {
  initThemeToggle();
}

// ===============================================
// CINEMA SHOWCASE (LAZY ON-VIEWPORT YOUTUBE PLAYER)
// ===============================================
(function initCinemaShowcase() {
  const cards = document.querySelectorAll('.simple-video-card');
  if (!cards.length) return;

  cards.forEach(card => {
    const mediaWrap = card.querySelector('.home-cinema__card-media');
    if (mediaWrap) card.dataset.originalHtml = mediaWrap.innerHTML;
  });

  const playVideo = (card, isMuted = false) => {
    if (card.classList.contains('is-playing')) return;

    cards.forEach(otherCard => {
      if (otherCard !== card && otherCard.classList.contains('is-playing')) {
        otherCard.classList.remove('is-playing');
        const otherMediaWrap = otherCard.querySelector('.home-cinema__card-media');
        if (otherMediaWrap && otherCard.dataset.originalHtml) {
          otherMediaWrap.innerHTML = otherCard.dataset.originalHtml;
        }
      }
    });

    const yid = card.getAttribute('data-youtube-id');
    const mediaWrap = card.querySelector('.home-cinema__card-media');

    if (yid && mediaWrap) {
      card.classList.add('is-playing');
      const muteParam = isMuted ? 1 : 0;
      mediaWrap.innerHTML = `<iframe width="100%" height="100%" src="https://www.youtube.com/embed/${yid}?autoplay=1&mute=${muteParam}&rel=0&playsinline=1&controls=1" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="position: absolute; top:0; left:0; width:100%; height:100%; border:0;"></iframe>`;
    }
  };

  cards.forEach(card => {
    card.addEventListener('click', () => playVideo(card, false));
  });

  // Boot the muted first video ONLY when Cinema Showcase nears the viewport
  const cinemaSection = document.querySelector('.home-cinema');
  if (cinemaSection && 'IntersectionObserver' in window) {
    const cinemaObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        cinemaObs.disconnect();
        playVideo(cards[0], true);
      }
    }, { rootMargin: '250px 0px' });
    cinemaObs.observe(cinemaSection);
  } else {
    setTimeout(() => playVideo(cards[0], true), 800);
  }

  const carousel = document.getElementById('cinemaCarousel');
  const prevArrow = document.getElementById('carouselPrev');
  const nextArrow = document.getElementById('carouselNext');

  if (carousel && prevArrow && nextArrow) {
    prevArrow.addEventListener('click', () => {
      carousel.scrollBy({ left: -(cards[0].offsetWidth + 20), behavior: 'smooth' });
    });
    nextArrow.addEventListener('click', () => {
      carousel.scrollBy({ left: cards[0].offsetWidth + 20, behavior: 'smooth' });
    });

    let isDown = false, startX = 0, scrollLeft = 0;

    carousel.addEventListener('mousedown', (e) => {
      isDown = true;
      carousel.style.cursor = 'grabbing';
      carousel.style.scrollBehavior = 'auto';
      startX = e.pageX - carousel.offsetLeft;
      scrollLeft = carousel.scrollLeft;
    });
    const endDrag = () => {
      if (!isDown) return;
      isDown = false;
      carousel.style.cursor = '';
      carousel.style.scrollBehavior = 'smooth';
    };
    carousel.addEventListener('mouseleave', endDrag);
    carousel.addEventListener('mouseup', endDrag);
    carousel.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - carousel.offsetLeft;
      carousel.scrollLeft = scrollLeft - (x - startX) * 2;
    });
  }
})();
