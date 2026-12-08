/* DARK DEMON X - core: shared state, storage, toast and navigation */
(() => {
  const KEY = 'darkdemonx-v1';

  const DEF = {
    cross: { design: 'plus', size: 24, color: '#00f0ff' },
    sens: { general: 50, red: 50, x2: 50, x4: 50, sniper: 50, free: 50 },
    favs: [],
    best: { score: 0, acc: 0, react: 0 }
  };
  const clone = o => JSON.parse(JSON.stringify(o));

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY)) || {};
      return {
        cross: { ...DEF.cross, ...s.cross },
        sens: { ...DEF.sens, ...s.sens },
        favs: Array.isArray(s.favs) ? s.favs : [],
        best: { ...DEF.best, ...s.best }
      };
    } catch (e) {
      return clone(DEF);
    }
  }

  const DD = (window.DD = {
    DEF: clone(DEF),
    state: load(),

    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { /* storage unavailable */ }
    },

    reset() {
      this.state = clone(DEF);
      this.save();
    },

    toast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(this._t);
      this._t = setTimeout(() => t.classList.remove('show'), 1600);
    },

    go(view) {
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === view));
      document.querySelectorAll('.tabbar [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === view));
      if (view === 'dashboard' && this.refreshDash) this.refreshDash();
      window.scrollTo(0, 0);
    }
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (b) DD.go(b.dataset.go);
  });
})();
