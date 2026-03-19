/**
 * Story Banners — Intuitive Boutique
 * - Syncs progress dots as user scrolls through mobile stories
 * - Fallback hover for desktop cards (CSS :has() not supported)
 * - Clickable card / story area
 * - Keyboard navigation
 */

(function () {
  'use strict';

  // ────────────────────────────────────────────────────────────────
  // Mobile: sync progress dots on scroll
  // ────────────────────────────────────────────────────────────────
  function initMobileStories(section) {
    const track = section.querySelector('.story-banners__mobile-track');
    if (!track) return;

    const stories = Array.from(track.querySelectorAll('.story-banners__story'));
    if (!stories.length) return;

    function getActiveIndex() {
      const scrollTop = track.scrollTop;
      const height = track.clientHeight;
      return Math.round(scrollTop / height);
    }

    function updateDots(activeIdx) {
      stories.forEach((story, i) => {
        const dots = story.querySelectorAll('.story-banners__story-dot');
        dots.forEach((dot, j) => {
          dot.classList.toggle('is-active', j === i);

          // Filled state — dots before active are "seen"
          dot.style.background =
            j < activeIdx
              ? 'rgba(255,255,255,0.75)'
              : j === activeIdx
              ? '#ffffff'
              : 'rgba(255,255,255,0.35)';
        });
      });
    }

    // Init
    updateDots(0);

    // Scroll listener (passive for performance)
    let ticking = false;
    track.addEventListener(
      'scroll',
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          updateDots(getActiveIndex());
          ticking = false;
        });
      },
      { passive: true }
    );

    // Clickable story → follow link
    stories.forEach(function (story) {
      const href = story.dataset.href;
      if (!href) return;

      story.addEventListener('click', function (e) {
        if (e.target.closest('a')) return; // don't double-fire on real <a>
        window.location.href = href;
      });

      story.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.href = href;
        }
      });
    });

    // Hide scroll cue after user starts scrolling
    const cue = track.querySelector('.story-banners__scroll-cue');
    if (cue) {
      track.addEventListener(
        'scroll',
        function hideCue() {
          cue.style.opacity = '0';
          cue.style.pointerEvents = 'none';
          track.removeEventListener('scroll', hideCue);
        },
        { passive: true, once: true }
      );
    }
  }

  // ────────────────────────────────────────────────────────────────
  // Desktop: hover expand fallback (for browsers without CSS :has())
  // ────────────────────────────────────────────────────────────────
  function initDesktopCards(section) {
    const container = section.querySelector('.story-banners__cards-container');
    if (!container) return;

    // Check if :has() is supported — CSS handles it natively
    const hasSupport = CSS.supports('selector(:has(*))');
    if (hasSupport) {
      // Still set up click + keyboard — CSS handles the expand
      setupCardInteractivity(section, container);
      return;
    }

    const cards = Array.from(container.querySelectorAll('.story-banners__card'));
    if (!cards.length) return;

    cards.forEach(function (card) {
      card.addEventListener('mouseenter', function () {
        container.classList.add('has-active');
        cards.forEach(function (c) { c.classList.remove('is-active'); });
        card.classList.add('is-active');
      });
    });

    container.addEventListener('mouseleave', function () {
      cards.forEach(function (c) { c.classList.remove('is-active'); });
      container.classList.remove('has-active');
    });

    cards.forEach(function (card) {
      card.addEventListener('focus', function () {
        container.classList.add('has-active');
        cards.forEach(function (c) { c.classList.remove('is-active'); });
        card.classList.add('is-active');
      });
      card.addEventListener('blur', function () {
        card.classList.remove('is-active');
        setTimeout(function () {
          if (!container.querySelector('.story-banners__card:focus')) {
            container.classList.remove('has-active');
          }
        }, 80);
      });
    });

    setupCardInteractivity(section, container);
  }

  function setupCardInteractivity(section, container) {
    const cards = container.querySelectorAll('.story-banners__card');
    cards.forEach(function (card) {
      const href = card.dataset.href;
      if (!href) return;

      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        window.location.href = href;
      });

      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          window.location.href = href;
        }
      });
    });
  }

  // ────────────────────────────────────────────────────────────────
  // Init
  // ────────────────────────────────────────────────────────────────
  function init() {
    document.querySelectorAll('.story-banners-section').forEach(function (section) {
      initMobileStories(section);
      initDesktopCards(section);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Re-init on Shopify theme editor live preview
  document.addEventListener('shopify:section:load', function (e) {
    var section = e.target.querySelector('.story-banners-section');
    if (section) {
      initMobileStories(section);
      initDesktopCards(section);
    }
  });
})();
