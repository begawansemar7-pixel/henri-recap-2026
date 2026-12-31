(() => {
  const audio = document.getElementById('background-music');
  const toggle = document.getElementById('music-toggle');
  const label = document.getElementById('music-label');
  let explicitChoice = false;
  let attempted = false;
  audio.volume = 0.65;
  function sync() {
    const playing = !audio.paused && !audio.ended;
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? 'Matikan musik latar' : 'Nyalakan musik latar');
    toggle.title = playing ? 'Matikan musik latar' : 'Nyalakan musik latar';
    label.textContent = playing ? 'Music On' : 'Music Off';
  }
  function start() {
    attempted = true;
    return audio.play().catch(() => {
      sync();
      if (explicitChoice && typeof toast === 'function') toast('Musik belum dapat diputar. Coba tombol musik kembali.');
    });
  }
  toggle.addEventListener('click', () => {
    explicitChoice = true;
    if (audio.paused) start();
    else audio.pause();
  });
  // A deliberate navigation gesture enables audio; never force autoplay on page load.
  document.addEventListener('click', event => {
    if (!explicitChoice && !attempted && event.target.closest('#start, #next, #progress button, #chapter-list button, #autoplay-toggle, #replay')) start();
  }, { capture: true });
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  audio.addEventListener('ended', sync);
  audio.addEventListener('error', sync);
  sync();
})();
