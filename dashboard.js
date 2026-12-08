/* DARK DEMON X - dashboard, bests, quick presets and app startup */
(() => {
  const DD = window.DD;
  const $ = s => document.querySelector(s);

  DD.refreshDash = () => {
    const b = DD.state.best;
    $('#b-score').textContent = b.score;
    $('#b-acc').textContent = b.acc + '%';
    $('#b-react').textContent = b.react ? b.react + ' ms' : '—';
    $('#b-favs').textContent = DD.state.favs.length;
  };

  DD.renderAll = () => {
    DD.crosshair.render();
    DD.sensitivity.render();
    DD.refreshDash();
  };

  $('#dash-presets').innerHTML = Object.keys(DD.presets).map(n =>
    `<button class="chip" data-preset="${n}">${n}</button>`
  ).join('');

  // Double-tap confirmation so a stray tap cannot wipe everything
  const resetBtn = $('#reset-all');
  const LABEL = 'Reset all settings';
  resetBtn.addEventListener('click', () => {
    if (!resetBtn.dataset.armed) {
      resetBtn.dataset.armed = '1';
      resetBtn.textContent = 'Tap again to confirm';
      setTimeout(() => {
        delete resetBtn.dataset.armed;
        resetBtn.textContent = LABEL;
      }, 3000);
      return;
    }
    delete resetBtn.dataset.armed;
    resetBtn.textContent = LABEL;
    DD.reset();
    DD.renderAll();
    DD.toast('All settings reset');
  });

  DD.renderAll();
  DD.go('dashboard');
})();
