/**
 * Przytulaki — lekki moduł interakcji dla animowanych SVG (zero zależności).
 * Działa z czystym HTML i ze stroną w Astro (w tym po astro:page-load).
 *
 * Obsługuje:
 *  - Kliknięcie / tapnięcie (i Enter/Space) -> większa radosna reakcja (.is-excited)
 *    (samo najechanie kursorem ma własną, subtelniejszą reakcję w CSS :hover)
 *  - [data-przytulak-scroll="rise|peek-left|peek-right|peek-bottom"] -> wejście przy scrollu
 *  - [data-przytulak-parallax="14"] -> subtelne unoszenie podczas przewijania (w px)
 *  - [data-przytulak-tabs] -> przełączanie zakładek z wysuwającym się przytulakiem (peek-a-boo)
 *  - [data-przytulak-totop] -> dyskretny przycisk „Na górę” pojawiający się po przewinięciu
 *  - Pełny szacunek dla prefers-reduced-motion
 */

(function (global) {
  const prefersReduced = () =>
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function triggerExcited(svg, durationMs = 1450) {
    if (!svg || prefersReduced() || document.documentElement.classList.contains('reduced-motion')) {
      return;
    }
    svg.classList.add('is-excited');
    clearTimeout(svg._przytulakTimer);
    svg._przytulakTimer = setTimeout(() => {
      svg.classList.remove('is-excited');
    }, durationMs);
  }

  function initPrzytulaki(root = document) {
    // 1. Interakcja klik / tap / klawiatura
    const svgs = root.querySelectorAll('svg.przytulak');
    svgs.forEach((svg) => {
      if (svg.dataset.przytulakBound) return;
      svg.dataset.przytulakBound = '1';

      const wrapper = svg.closest('.przytulak-wrap') || svg;
      if (!wrapper.hasAttribute('tabindex') && !wrapper.closest('button')) {
        wrapper.setAttribute('tabindex', '0');
      }

      wrapper.addEventListener('click', () => triggerExcited(svg));
      wrapper.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerExcited(svg);
        }
      });
    });

    // 2. Scroll reveal / peek (IntersectionObserver)
    const scrollEls = root.querySelectorAll('[data-przytulak-scroll]');
    if (scrollEls.length) {
      if (prefersReduced() || !('IntersectionObserver' in window)) {
        scrollEls.forEach((el) => el.classList.add('is-inview'));
      } else {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-inview');
                if (entry.target.dataset.przytulakGreet !== undefined) {
                  const svg = entry.target.querySelector('svg.przytulak');
                  if (svg && !entry.target.dataset.przytulakGreeted) {
                    entry.target.dataset.przytulakGreeted = '1';
                    setTimeout(() => triggerExcited(svg, 950), 320);
                  }
                }
              }
            });
          },
          { threshold: 0.22, rootMargin: '0px 0px -40px 0px' }
        );
        scrollEls.forEach((el) => io.observe(el));
      }
    }

    // 3. Subtelna paralaksa przy przewijaniu
    const parallaxEls = Array.from(root.querySelectorAll('[data-przytulak-parallax]'));
    if (parallaxEls.length && !prefersReduced()) {
      let ticking = false;
      const updateParallax = () => {
        ticking = false;
        if (document.documentElement.classList.contains('reduced-motion')) return;
        const vh = window.innerHeight || 800;
        parallaxEls.forEach((el) => {
          const amp = parseFloat(el.dataset.przytulakParallax) || 14;
          const rect = el.getBoundingClientRect();
          const center = rect.top + rect.height / 2;
          const norm = Math.max(-1, Math.min(1, (center - vh / 2) / (vh / 2)));
          el.style.setProperty('--p-shift', `${(norm * amp).toFixed(1)}px`);
        });
      };
      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateParallax);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      updateParallax();
    }

    // 4. Zakładki z wysuwającym się przytulakiem (peek-a-boo)
    root.querySelectorAll('[data-przytulak-tabs]').forEach((tabsRoot) => {
      if (tabsRoot.dataset.tabsBound) return;
      tabsRoot.dataset.tabsBound = '1';

      const buttons = tabsRoot.querySelectorAll('[data-tab-target]');
      const panels = tabsRoot.querySelectorAll('[data-tab-panel]');
      const peekers = tabsRoot.querySelectorAll('[data-tab-peeker]');

      function activate(key, greet = true) {
        buttons.forEach((btn) => {
          const on = btn.dataset.tabTarget === key;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-selected', String(on));
        });
        panels.forEach((p) => {
          p.hidden = p.dataset.tabPanel !== key;
        });
        peekers.forEach((pk) => {
          const on = pk.dataset.tabPeeker === key;
          pk.hidden = !on;
          if (on && greet) {
            const svg = pk.querySelector('svg.przytulak');
            if (svg) setTimeout(() => triggerExcited(svg, 900), 180);
          }
        });
      }

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => activate(btn.dataset.tabTarget, true));
      });
    });

    // 5. Rozwijane <details> — krótkie przywitanie po otwarciu
    root.querySelectorAll('details.przytulak-details').forEach((det) => {
      if (det.dataset.detailsBound) return;
      det.dataset.detailsBound = '1';
      det.addEventListener('toggle', () => {
        if (det.open) {
          const svg = det.querySelector('svg.przytulak');
          if (svg) setTimeout(() => triggerExcited(svg, 850), 220);
        }
      });
    });

    // 6. Menu główne z podglądającymi przytulakami (Oferta, Plan dnia, Galeria, O nas, Kontakt)
    root.querySelectorAll('[data-przytulak-nav]').forEach((navRoot) => {
      if (navRoot.dataset.navBound) return;
      navRoot.dataset.navBound = '1';

      const items = navRoot.querySelectorAll('.przytulak-nav-item');
      const drawers = navRoot.querySelectorAll('[data-nav-panel]');

      items.forEach((item) => {
        const btn = item.querySelector('[data-nav-target]');
        if (!btn) return;
        btn.addEventListener('click', () => {
          const key = btn.dataset.navTarget;
          const alreadyOpen = item.classList.contains('is-open');

          items.forEach((it) => {
            it.classList.remove('is-open');
            const b = it.querySelector('[data-nav-target]');
            if (b) b.setAttribute('aria-expanded', 'false');
          });
          drawers.forEach((d) => {
            d.hidden = true;
          });

          if (!alreadyOpen) {
            item.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
            const panel = navRoot.querySelector(`[data-nav-panel="${key}"]`);
            if (panel) {
              panel.hidden = false;
              const panelSvg = panel.querySelector('svg.przytulak');
              if (panelSvg) setTimeout(() => triggerExcited(panelSvg, 950), 160);
            }
            const peekSvg = item.querySelector('.przytulak-nav-peek svg.przytulak');
            if (peekSvg) triggerExcited(peekSvg, 950);
          }
        });
      });
    });

    // 7. Przycisk „Na górę” z wychylającym się przytulakiem
    const toTop = root.querySelector('[data-przytulak-totop]');
    if (toTop && !toTop.dataset.totopBound) {
      toTop.dataset.totopBound = '1';
      const threshold = parseInt(toTop.dataset.przytulakTotop, 10) || 360;
      const toggleVis = () => {
        toTop.classList.toggle('is-visible', window.scrollY > threshold);
      };
      window.addEventListener('scroll', toggleVis, { passive: true });
      toggleVis();

      toTop.addEventListener('click', () => {
        const svg = toTop.querySelector('svg.przytulak');
        if (svg) triggerExcited(svg, 900);
        window.scrollTo({
          top: 0,
          behavior: prefersReduced() ? 'auto' : 'smooth',
        });
      });
    }
  }

  global.Przytulaki = { init: initPrzytulaki, trigger: triggerExcited };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initPrzytulaki());
  } else {
    initPrzytulaki();
  }
  document.addEventListener('astro:page-load', () => initPrzytulaki());
})(window);
