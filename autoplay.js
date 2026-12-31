(() => {
  const SLIDE_MS = 10000;
  const button = document.getElementById('autoplay-toggle');
  const icon = document.getElementById('autoplay-icon');
  const status = document.getElementById('autoplay-status');
  let playing = false;
  let elapsed = 0;
  let lastTick = null;
  let frame = null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const activeSegment = () => progress.querySelector('.active');
  const resetClock = () => { elapsed = 0; lastTick = null; paint(); };
  function paint() {
    activeSegment()?.style.setProperty('--chapter-fill', (elapsed / SLIDE_MS * 100).toFixed(2) + '%');
    status.textContent = playing ? 'AUTO · ' + Math.max(1, Math.ceil((SLIDE_MS - elapsed) / 1000)) + 's' : 'Mode manual';
  }
  function sync() {
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Jeda putar otomatis' : 'Putar otomatis');
    button.title = playing ? 'Jeda putar otomatis' : 'Putar otomatis';
    icon.textContent = playing ? 'Ⅱ' : '▶';
    document.documentElement.classList.toggle('autoplay-active', playing);
    stage.setAttribute('aria-live', playing ? 'off' : 'polite');
    paint();
  }
  function stop() {
    playing = false;
    if(frame !== null) cancelAnimationFrame(frame);
    frame = null; lastTick = null; sync();
  }
  function tick(now) {
    frame = null;
    if (!playing) return;
    if (document.hidden || modal.open) {
      lastTick = null;
    } else {
      if (lastTick !== null) elapsed += Math.max(0, now - lastTick);
      lastTick = now;
      if (elapsed >= SLIDE_MS) {
        if (index >= chapters.length - 1) { stop(); return; }
        go(index + 1);
      }
      paint();
    }
    if (playing) frame = requestAnimationFrame(tick);
  }
  function play() {
    if (playing) return;
    if (index === chapters.length - 1) go(0);
    playing = true;
    lastTick = null;
    sync();
    frame = requestAnimationFrame(tick);
  }
  document.addEventListener('recap:chapter', () => {
    resetClock();
    if (index === chapters.length - 1 && playing) stop();
  });
  button.addEventListener('click', () => playing ? stop() : play());
  document.addEventListener('click', event => {
    // Start and replay are deliberate gestures; manual browsing before starting is retained.
    if (event.target.closest('#start, #replay')) {
      if (!playing) play();
      else resetClock();
    }
  }, {capture:true});
  document.addEventListener('visibilitychange', () => { lastTick = null; });
  modal.addEventListener('close', () => { lastTick = null; });
  // Autoplay is user-initiated, including for reduced-motion visitors.
  reducedMotion.addEventListener?.('change', () => { if (reducedMotion.matches) stop(); });
  sync();
})();
