(() => {
  'use strict';
  const root = document.documentElement;
  const toggle = document.getElementById('landing-theme-toggle');

  function applyTheme(t) {
    const mode = t === 'light' ? 'light' : 'dark';
    root.dataset.theme = mode;
    if (toggle) {
      toggle.textContent = mode === 'dark' ? 'Modo claro' : 'Modo oscuro';
      toggle.setAttribute('aria-pressed', String(mode === 'light'));
    }
  }

  try {
    const saved = localStorage.getItem('refactor-theme');
    if (saved === 'light' || saved === 'dark') applyTheme(saved);
  } catch {}

  if (toggle) {
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('refactor-theme', next); } catch {}
    });
  }

  const input = document.getElementById('help-filter');
  const clearBtn = document.getElementById('help-clear');
  const countEl = document.getElementById('help-count');
  const emptyEl = document.getElementById('help-empty');
  const items = Array.from(document.querySelectorAll('[data-help-item]'));

  function update() {
    if (!input || !items.length) return;
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    items.forEach((item) => {
      const ok = !q || item.textContent.toLowerCase().includes(q);
      item.hidden = !ok;
      if (ok) visible += 1;
      if (q && ok) item.open = true;
    });
    if (countEl) {
      countEl.textContent = visible === 1 ? '1 solución disponible' : `${visible} soluciones disponibles`;
    }
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  if (input && items.length) {
    input.addEventListener('input', update);
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        update();
        input.focus();
      });
    }
  }
})();
