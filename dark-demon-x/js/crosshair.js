/* DARK DEMON X - crosshair customizer */
(() => {
  const DD = window.DD;
  const $ = s => document.querySelector(s);

  // Drawing helpers (48x48 viewBox, centre at 24,24)
  const ln = (a, b, c, d, k) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${k}" stroke-width="2.5" stroke-linecap="round"/>`;
  const ci = (r, k, filled) => `<circle cx="24" cy="24" r="${r}" fill="${filled ? k : 'none'}" stroke="${k}" stroke-width="2"/>`;
  const pa = (d, k) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="2.2" stroke-linejoin="round"/>`;
  const X = k => ln(14, 14, 34, 34, k) + ln(34, 14, 14, 34, k);
  const PLUS = k => ln(24, 8, 24, 20, k) + ln(24, 28, 24, 40, k) + ln(8, 24, 20, 24, k) + ln(28, 24, 40, 24, k);

  const DESIGNS = [
    ['dot', 'Dot', k => ci(3, k, 1)],
    ['circle', 'Circle', k => ci(10, k, 0)],
    ['ring', 'Ring', k => ci(14, k, 0) + ci(2, k, 1)],
    ['plus', 'Plus', PLUS],
    ['gap', 'Gap plus', k => ln(24, 4, 24, 18, k) + ln(24, 30, 24, 44, k) + ln(4, 24, 18, 24, k) + ln(30, 24, 44, 24, k) + ci(1.5, k, 1)],
    ['x', 'X', X],
    ['xdot', 'X dot', k => X(k) + ci(2.5, k, 1)],
    ['diamond', 'Diamond', k => pa('M24 6L42 24L24 42L6 24Z', k) + ci(2, k, 1)],
    ['square', 'Square', k => pa('M12 12H36V36H12Z', k) + ci(1.5, k, 1)],
    ['tri', 'Triangle', k => pa('M24 8L40 36H8Z', k)],
    ['chevron', 'Chevron', k => pa('M10 16L24 28L38 16', k) + pa('M10 30L24 42L38 30', k)],
    ['bracket', 'Bracket', k => pa('M14 8H8V14M34 8H40V14M14 40H8V34M34 40H40V34', k) + ci(1.5, k, 1)],
    ['target', 'Target', k => ci(16, k, 0) + ci(8, k, 0) + ci(1.5, k, 1)],
    ['double', 'Double ring', k => ci(17, k, 0) + ci(9, k, 0)],
    ['split', 'Split', k => ln(24, 4, 24, 20, k) + ln(24, 28, 24, 44, k) + ci(2, k, 1)],
    ['reticle', 'Reticle', k => ci(12, k, 0) + ln(24, 4, 24, 12, k) + ln(24, 36, 24, 44, k) + ln(4, 24, 12, 24, k) + ln(36, 24, 44, 24, k)],
    ['hex', 'Hexagon', k => pa('M24 6L39 15V33L24 42L9 33V15Z', k) + ci(2, k, 1)],
    ['star', 'Star', k => pa('M24 6L28 19H42L31 27L35 41L24 33L13 41L17 27L6 19H20Z', k)],
    ['arrow', 'Arrow', k => `<path d="M24 4L32 18H16Z" fill="${k}"/>` + ci(2, k, 1)],
    ['neon', 'Neon plus', PLUS],
    ['pentagon', 'Pentagon', k => pa('M24 6L41 18L34.5 38H13.5L7 18Z', k) + ci(2, k, 1)],
    ['frame', 'Frame', k => `<rect x="8" y="8" width="32" height="32" rx="9" fill="none" stroke="${k}" stroke-width="2"/>` + ci(2, k, 1)]
  ];

  const COLORS = ['#00f0ff', '#a855f7', '#ff2e5b', '#39ff88', '#ffffff', '#ffd60a'];
  const cfg = () => DD.state.cross;
  const find = k => DESIGNS.find(d => d[0] === k) || DESIGNS[3];
  const label = k => find(k)[1];

  function svg(k, color, size) {
    return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" style="filter:drop-shadow(0 0 3px ${color})">${find(k)[2](color)}</svg>`;
  }

  function render() {
    const c = cfg();
    $('#preview').innerHTML = svg(c.design, c.color, c.size + 'px');
    $('#size-out').textContent = c.size + ' px';
    $('#cross-size').value = c.size;
    $('#design-grid').innerHTML = DESIGNS.map(([k, l]) =>
      `<button class="design${k === c.design ? ' on' : ''}" data-d="${k}" title="${l}" aria-label="${l}">${svg(k, c.color, '70%')}</button>`
    ).join('');
    $('#swatches').innerHTML = COLORS.map(col =>
      `<button class="sw${col === c.color ? ' on' : ''}" data-c="${col}" style="background:${col};color:${col}" aria-label="Color ${col}"></button>`
    ).join('');
    $('#custom-color').value = c.color;
    $('#fav-list').innerHTML = DD.state.favs.length
      ? DD.state.favs.map((f, i) =>
          `<div class="fav"><span>${svg(f.design, f.color, '34px')}</span>` +
          `<span class="fav-name">${label(f.design)} · ${f.size}px</span>` +
          `<button class="btn small" data-apply="${i}">Use</button>` +
          `<button class="btn small danger" data-del="${i}">Remove</button></div>`
        ).join('')
      : '<p class="muted">No favorites yet. Tap "Save favorite" to keep a design.</p>';
  }

  document.addEventListener('click', e => {
    const t = e.target;
    const d = t.closest('[data-d]');
    const sw = t.closest('[data-c]');
    const ap = t.closest('[data-apply]');
    const dl = t.closest('[data-del]');
    if (d) cfg().design = d.dataset.d;
    else if (sw) cfg().color = sw.dataset.c;
    else if (ap) {
      const f = DD.state.favs[+ap.dataset.apply];
      if (f) Object.assign(cfg(), { design: f.design, size: f.size, color: f.color });
      DD.toast('Crosshair applied');
    }
    else if (dl) DD.state.favs.splice(+dl.dataset.del, 1);
    else return;
    DD.save();
    render();
    document.dispatchEvent(new Event("ddx-crosshair-change"));
  });

  $('#cross-size').addEventListener('input', e => {
    cfg().size = +e.target.value;
    DD.save();
    render();
    document.dispatchEvent(new Event("ddx-crosshair-change"));
  });
  $('#custom-color').addEventListener('input', e => {
    cfg().color = e.target.value;
    DD.save();
    render();
    document.dispatchEvent(new Event("ddx-crosshair-change"));
  });
  $('#save-fav').addEventListener('click', () => {
    if (DD.state.favs.length >= 12) return DD.toast('Favorites are full (12 max)');
    const c = cfg();
    DD.state.favs.push({ design: c.design, size: c.size, color: c.color });
    DD.save();
    render();
    document.dispatchEvent(new Event("ddx-crosshair-change"));
    DD.toast('Saved to favorites');
  });
  $('#reset-cross').addEventListener('click', () => {
    DD.state.cross = { ...DD.DEF.cross };
    DD.save();
    render();
    document.dispatchEvent(new Event("ddx-crosshair-change"));
    DD.toast('Crosshair reset');
  });

  DD.crosshair = { render };
  render();
})();
