/* DARK DEMON X - sensitivity notes with sliders and presets */
(() => {
  const DD = window.DD;
  const $ = s => document.querySelector(s);

  const ROWS = [
    ['general', 'General'],
    ['red', 'Red dot'],
    ['x2', '2x scope'],
    ['x4', '4x scope'],
    ['sniper', 'Sniper scope'],
    ['free', 'Free look']
  ];

  DD.presets = {
    'Balanced': { general: 50, red: 50, x2: 50, x4: 50, sniper: 50, free: 50 },
    'Smooth tracking': { general: 60, red: 58, x2: 52, x4: 44, sniper: 36, free: 62 },
    'Close quarters': { general: 75, red: 72, x2: 64, x4: 52, sniper: 42, free: 70 },
    'Long range': { general: 42, red: 40, x2: 34, x4: 28, sniper: 22, free: 45 }
  };

  DD.applyPreset = name => {
    if (!DD.presets[name]) return;
    Object.assign(DD.state.sens, DD.presets[name]);
    DD.save();
    render();
    DD.toast(name + ' preset applied');
  };

  function render() {
    const s = DD.state.sens;
    $('#sens-rows').innerHTML = ROWS.map(([k, l]) =>
      `<div class="row"><div class="row-head"><label for="s-${k}">${l}</label><output id="o-${k}">${s[k]}%</output></div>` +
      `<input type="range" id="s-${k}" data-k="${k}" min="0" max="100" value="${s[k]}"></div>`
    ).join('');
    $('#sens-presets').innerHTML = Object.keys(DD.presets).map(n =>
      `<button class="chip" data-preset="${n}">${n}</button>`
    ).join('');
  }

  $('#sens-rows').addEventListener('input', e => {
    const k = e.target.dataset.k;
    if (!k) return;
    DD.state.sens[k] = +e.target.value;
    $('#o-' + k).textContent = e.target.value + '%';
    DD.save();
  });

  document.addEventListener('click', e => {
    const p = e.target.closest('[data-preset]');
    if (p) DD.applyPreset(p.dataset.preset);
  });

  $('#save-sens').addEventListener('click', () => {
    DD.save();
    DD.toast('Sensitivity saved');
  });
  $('#reset-sens').addEventListener('click', () => {
    DD.state.sens = { ...DD.DEF.sens };
    DD.save();
    render();
    DD.toast('Sensitivity reset');
  });

  DD.sensitivity = { render };
  render();
})();
