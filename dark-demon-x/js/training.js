/* DARK DEMON X - aim training: target rounds and reaction timer */
(() => {
  const DD = window.DD;
  const $ = s => document.querySelector(s);
  const arena = $('#arena');
  const hint = $('#arena-hint');
  const reac = $('#reac');
  const ROUND = 30;

  let mode = 'head';
  let run = null;               // current round
  const rx = { state: 'idle', t0: 0, to: 0, times: [] };

  const acc = r => (r.hits + r.misses ? Math.round(r.hits / (r.hits + r.misses) * 100) : 0);
  const pts = r => Math.max(0, r.hits * 100 - r.misses * 25);

  function showHint(text) {
    hint.textContent = text;
    hint.hidden = false;
  }

  function resetHud() {
    $('#tr-time').textContent = ROUND + 's';
    $('#tr-score').textContent = '0';
    $('#tr-hits').textContent = '0';
    $('#tr-acc').textContent = '0%';
  }

  function hud() {
    $('#tr-time').textContent = run.left + 's';
    $('#tr-score').textContent = pts(run);
    $('#tr-hits').textContent = run.hits;
    $('#tr-acc').textContent = acc(run) + '%';
  }

  function clearTargets() {
    arena.querySelectorAll('.tgt').forEach(t => t.remove());
  }

  function stopTimers() {
    if (run) { clearInterval(run.iv); clearInterval(run.mv); }
  }

  function spawn() {
    clearTargets();
    const t = document.createElement('button');
    t.className = 'tgt';
    t.setAttribute('aria-label', 'Target');
    run.x = 12 + Math.random() * 76;
    run.dir = Math.random() < 0.5 ? -1 : 1;
    t.style.left = run.x + '%';
    t.style.top = (16 + Math.random() * 68) + '%';
    arena.appendChild(t);
    run.t = t;
  }

  function end() {
    stopTimers();
    run.over = true;
    clearTargets();
    const s = pts(run);
    const a = acc(run);
    const b = DD.state.best;
    if (s > b.score) b.score = s;
    if (run.hits + run.misses >= 5 && a > b.acc) b.acc = a;
    DD.save();
    $('#tr-start').textContent = 'Start again';
    showHint(`Round over: ${s} pts, ${a}% accuracy`);
  }

  function start() {
    stopTimers();
    run = { hits: 0, misses: 0, left: ROUND, over: false };
    $('#tr-start').textContent = 'Restart';
    hint.hidden = true;
    spawn();
    hud();
    run.iv = setInterval(() => {
      run.left--;
      hud();
      if (run.left <= 0) end();
    }, 1000);
    if (mode === 'move') {
      run.mv = setInterval(() => {
        run.x += run.dir * 0.5;
        if (run.x > 88 || run.x < 12) run.dir *= -1;
        if (run.t) run.t.style.left = run.x + '%';
      }, 40);
    }
  }

  arena.addEventListener('pointerdown', e => {
    if (!run || run.over) return;
    if (e.target.classList.contains('tgt')) {
      run.hits++;
      spawn();
    } else {
      run.misses++;
    }
    hud();
  });

  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
    stopTimers();
    run = null;
    clearTargets();
    resetHud();
    $('#tr-start').textContent = 'Start round';
    showHint(mode === 'head'
      ? 'Headshot practice: tap each target. Misses cost points.'
      : 'Moving target: track the target and tap it.');
  }));

  $('#tr-start').addEventListener('click', start);

  // Reaction timer
  const say = (text, cls) => {
    reac.textContent = text;
    reac.className = 'reac' + (cls ? ' ' + cls : '');
  };

  reac.addEventListener('click', () => {
    if (rx.state === 'wait') {
      clearTimeout(rx.to);
      rx.state = 'idle';
      return say('Too early! Tap to retry', 'early');
    }
    if (rx.state === 'go') {
      const ms = Math.round(performance.now() - rx.t0);
      rx.state = 'idle';
      rx.times.push(ms);
      if (rx.times.length > 5) rx.times.shift();
      const b = DD.state.best;
      if (!b.react || ms < b.react) b.react = ms;
      DD.save();
      const avg = Math.round(rx.times.reduce((a, c) => a + c, 0) / rx.times.length);
      $('#rx-avg').textContent = avg + ' ms';
      return say(`${ms} ms. Tap to go again`);
    }
    rx.state = 'wait';
    say('Wait for green…');
    rx.to = setTimeout(() => {
      rx.state = 'go';
      rx.t0 = performance.now();
      say('TAP!', 'go');
    }, 1200 + Math.random() * 3000);
  });

  resetHud();
  showHint('Press start to begin a 30 second round.');
  say('Tap to start');
  DD.training = {};
})();
