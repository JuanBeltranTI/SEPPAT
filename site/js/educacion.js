(function () {
    const section = document.getElementById('seppat-stats');
    if (!section) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cards = Array.from(section.querySelectorAll('.stat-card'));

    // escalonado visual
    cards.forEach((card, i) => {
      card.style.transitionDelay = `calc(${i} * var(--stagger))`;
    });

    function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }

    function animateCount(el){
      if (!el) return;
      if (el.dataset.animating === 'true') return;
      el.dataset.animating = 'true';

      const target = Number(el.getAttribute('data-target')) || 0;
      const suffix = el.getAttribute('data-suffix') || '';
      const dur = 1400;
      const start = performance.now();

      if (prefersReduced) {
        el.textContent = target.toLocaleString('es-CO') + suffix;
        el.dataset.animating = 'false';
        el.dataset.counted = 'true';
        return;
      }

      function frame(now){
        const t = Math.min(1, (now - start) / dur);
        const eased = easeOutCubic(t);
        const value = Math.round(eased * target);
        el.textContent = value.toLocaleString('es-CO') + (t >= 1 ? suffix : '');
        if (t < 1) requestAnimationFrame(frame);
        else {
          el.dataset.animating = 'false';
          el.dataset.counted = 'true';
        }
      }
      requestAnimationFrame(frame);
    }

    function resetCard(card){
      card.classList.remove('in-view');
      const num = card.querySelector('.stat-number');
      if (!num) return;
      // reset del contador
      num.dataset.counted = 'false';
      num.dataset.animating = 'false';
      num.textContent = '0';
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const card = entry.target;
        const visibleEnough = entry.intersectionRatio >= 0.35;

        if (entry.isIntersecting && visibleEnough) {
          card.classList.add('in-view');
          const num = card.querySelector('.stat-number');
          if (num && num.dataset.counted !== 'true') animateCount(num);
        } else if (!entry.isIntersecting || entry.intersectionRatio < 0.2) {
          // cuando sale suficientemente, reseteamos para que pueda re-animar
          resetCard(card);
        }
      });
    }, { threshold: [0, 0.2, 0.35, 1], rootMargin: '0px 0px -10% 0px' });

    cards.forEach(card => io.observe(card));
  })();
