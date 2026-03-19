/**
 * Interactive Banners — Intuitive Boutique
 * Fallback JS for browsers that don't support CSS :has()
 * Also handles keyboard navigation and touch support
 */

class InteractiveBanners extends HTMLElement {
  constructor() {
    super();
    this.container = this.querySelector('.interactive-banners__container');
    this.items = this.querySelectorAll('.interactive-banners__item');
  }

  connectedCallback() {
    if (!this.container || !this.items.length) return;

    this.setupHoverFallback();
    this.setupKeyboard();
    this.setupLinks();
    this.setupHeight();
    window.addEventListener('resize', this.setupHeight.bind(this), { passive: true });
  }

  disconnectedCallback() {
    window.removeEventListener('resize', this.setupHeight.bind(this));
  }

  /**
   * Fallback for browsers without CSS :has() support
   */
  setupHoverFallback() {
    // Check if :has() is supported — if so, CSS handles everything
    try {
      document.querySelector(':has(*)');
      return; // :has() supported, CSS handles hover
    } catch (e) {
      // :has() not supported, use JS fallback
    }

    this.items.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        this.container.classList.add('has-hovered');
        this.items.forEach((el) => el.classList.remove('is-expanded'));
        item.classList.add('is-expanded');
      });

      item.addEventListener('mouseleave', () => {
        item.classList.remove('is-expanded');
        // Small delay before removing container class to allow smooth exit
        setTimeout(() => {
          const stillHovering = this.container.querySelector('.interactive-banners__item:hover');
          if (!stillHovering) {
            this.container.classList.remove('has-hovered');
          }
        }, 50);
      });
    });

    this.container.addEventListener('mouseleave', () => {
      this.items.forEach((el) => el.classList.remove('is-expanded'));
      this.container.classList.remove('has-hovered');
    });
  }

  /**
   * Keyboard navigation (Enter/Space to follow link, Tab between banners)
   */
  setupKeyboard() {
    this.items.forEach((item) => {
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const href = item.dataset.href;
          if (href) window.location.href = href;
        }
      });

      // Show content on focus (keyboard navigation)
      item.addEventListener('focus', () => {
        this.container.classList.add('has-hovered');
        this.items.forEach((el) => el.classList.remove('is-expanded'));
        item.classList.add('is-expanded');
        item.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      });

      item.addEventListener('blur', () => {
        item.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
      });
    });
  }

  /**
   * Make the entire banner card clickable
   */
  setupLinks() {
    this.items.forEach((item) => {
      const href = item.dataset.href;
      if (!href) return;

      item.addEventListener('click', (e) => {
        // Don't double-trigger if clicking the actual <a> tag
        if (e.target.closest('a')) return;
        window.location.href = href;
      });
    });
  }

  /**
   * Set banner height from CSS custom property or attribute
   */
  setupHeight() {
    const section = this.closest('.interactive-banners-section');
    if (!section) return;

    // Get the height from Liquid inline style or default
    const style = window.getComputedStyle(section);
    const bannerHeight = section.style.getPropertyValue('--banner-height');

    if (window.innerWidth <= 989) {
      // On mobile/tablet, height is fixed in CSS — no JS needed
      return;
    }

    if (bannerHeight) {
      this.container.style.height = bannerHeight;
    }
  }
}

// Register custom element for section-level initialization
if (!customElements.get('interactive-banners')) {
  customElements.define('interactive-banners', InteractiveBanners);
}

// Also init on DOMContentLoaded for non-custom-element usage
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.interactive-banners-section').forEach((section) => {
    // Wrap in custom element if not already done
    const container = section.querySelector('.interactive-banners__container');
    if (container && !section.closest('interactive-banners')) {
      const banners = new InteractiveBanners();
      // Manual init
      banners.container = container;
      banners.items = section.querySelectorAll('.interactive-banners__item');
      banners.setupHoverFallback.call({
        container,
        items: banners.items,
      });
    }
  });
});
