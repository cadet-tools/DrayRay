/* DRY RAY — izvēlnes mijiedarbība.
   1) HUB šūnas: uzraksts mierā; uzejot / uzklikšķinot atveras iestatījumu lodziņš.
   2) Treniņa ekrāna iestatījumu panelis: aizveras, klikšķinot ārpusē vai ar Esc.
   Neskar šaušanas/detektēšanas loģiku — tikai UI uzvedība. */
(function () {
  "use strict";

  /* ---------- HUB šūnu uznirstošie lodziņi ---------- */
  function initCells() {
    var cells = Array.prototype.slice.call(document.querySelectorAll('.cell[data-cell]'));
    if (!cells.length) return;
    var openCell = null, closeTimer = null;

    function place(cell) {
      var pop = cell.querySelector('.cell-pop');
      if (!pop) return;
      pop.style.left = '0px'; pop.style.right = 'auto';
      pop.style.top = 'calc(100% + 10px)'; pop.style.bottom = 'auto';
      var cr = cell.getBoundingClientRect();
      var pr = pop.getBoundingClientRect();
      var vw = window.innerWidth, vh = window.innerHeight, m = 10;
      var left = 0;
      if (cr.left + pr.width > vw - m) left = (vw - m - pr.width) - cr.left;
      if (cr.left + left < m) left = m - cr.left;
      pop.style.left = Math.round(left) + 'px';
      if (cr.bottom + 10 + pr.height > vh - m && cr.top - 10 - pr.height > m) {
        pop.style.top = 'auto'; pop.style.bottom = 'calc(100% + 10px)';
      }
    }

    function open(cell) {
      clearTimeout(closeTimer);
      if (openCell && openCell !== cell) close(openCell);
      openCell = cell;
      cell.classList.add('open');
      cell.setAttribute('aria-expanded', 'true');
      place(cell);
    }
    function close(cell) {
      if (!cell) return;
      cell.classList.remove('open', 'pinned');
      cell.setAttribute('aria-expanded', 'false');
      if (openCell === cell) openCell = null;
    }
    function closeAll() { cells.forEach(close); }

    cells.forEach(function (cell) {
      var pop = cell.querySelector('.cell-pop');

      cell.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        open(cell);
      });
      cell.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'touch') return;
        if (cell.classList.contains('pinned')) return;
        clearTimeout(closeTimer);
        closeTimer = setTimeout(function () {
          if (!cell.matches(':hover')) close(cell);
        }, 170);
      });

      cell.addEventListener('focusin', function () { open(cell); });
      cell.addEventListener('focusout', function (e) {
        if (!cell.contains(e.relatedTarget)) {
          if (!cell.classList.contains('pinned')) close(cell);
        }
      });

      cell.addEventListener('click', function (e) {
        if (pop && pop.contains(e.target)) {
          // klikšķis uz vadīklas lodziņā — turam atvērtu un piespraužam
          cell.classList.add('pinned'); open(cell); return;
        }
        // klikšķis uz šūnas sejas — pārslēdz
        if (cell.classList.contains('open') && cell.classList.contains('pinned')) {
          close(cell);
        } else {
          cell.classList.add('pinned'); open(cell);
        }
      });

      cell.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target === cell) { e.preventDefault(); cell.classList.add('pinned'); open(cell); }
        }
      });

      // Atspoguļo izvēlēto vērtību šūnas sejā (skaidrībai)
      var cur = cell.querySelector('.cell-cur');
      if (cur && pop) {
        var sync = function () {
          var on = pop.querySelector('.chooser .on, .seg .on');
          cur.textContent = on ? on.textContent.trim() : '';
        };
        sync();
        new MutationObserver(sync).observe(pop, {
          subtree: true, childList: true, characterData: true,
          attributes: true, attributeFilter: ['class']
        });
      }
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.cell[data-cell]')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
    window.addEventListener('resize', function () { if (openCell) place(openCell); });
    window.addEventListener('scroll', function () { if (openCell) place(openCell); }, true);
  }

  /* ---------- Iestatījumu panelis: aizvērt, klikšķinot ārpusē ---------- */
  function initSettings() {
    var panel = document.getElementById('settingsPanel');
    var toggle = document.getElementById('settingsToggle');
    if (!panel || !toggle) return;

    document.addEventListener('click', function (e) {
      if (panel.classList.contains('hidden')) return;
      if (panel.contains(e.target) || toggle.contains(e.target)) return;
      panel.classList.add('hidden');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.classList.contains('hidden')) {
        panel.classList.add('hidden');
      }
    });
  }

  function init() { initCells(); initSettings(); }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
