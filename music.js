'use strict';
(() => {
  const el = id => document.getElementById(id);
  const audio = el('soundtrack'), toggle = el('musicToggle'), note = el('musicNote');
  let localUrl = null, autoPending = true, attempted = false, missing = false;
  audio.volume = 0.35;
  function update() {
    const playing = !audio.paused && !audio.ended;
    el('musicPanel').classList.toggle('playing', playing);
    toggle.textContent = playing ? 'Ⅱ PAUSE' : '▶ PLAY';
    el('musicState').textContent = playing ? 'PLAYING' : 'STANDBY';
  }
  function unavailable() {
    missing = true; autoPending = false;
    note.textContent = 'Audio unavailable. Add assets/zirve.mp3 or select a local audio file.';
    update();
  }
  async function play() {
    if (missing) { note.textContent = 'Select a local audio file or add assets/zirve.mp3 and reload.'; return; }
    try { await audio.play(); autoPending = false; note.textContent = 'Playing locally · loop enabled.'; }
    catch (error) {
      if (error.name === 'NotAllowedError') { note.textContent = 'Autoplay blocked. Click PLAY to start the soundtrack.'; }
      else if (error.name !== 'AbortError') unavailable();
    }
    update();
  }
  audio.addEventListener('play', update); audio.addEventListener('pause', update);
  audio.addEventListener('error', unavailable);
  toggle.addEventListener('click', () => { autoPending = false; if (audio.paused) play(); else audio.pause(); });
  el('volume').addEventListener('input', e => { audio.volume = Number(e.target.value) / 100; el('volumeValue').textContent = e.target.value + '%'; });
  el('musicFile').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    audio.pause(); if (localUrl) URL.revokeObjectURL(localUrl);
    localUrl = URL.createObjectURL(file); missing = false; autoPending = false; audio.src = localUrl; play();
  });
  // Try on opening, then once on a suitable first interaction if autoplay is blocked.
  window.addEventListener('DOMContentLoaded', () => { attempted = true; play(); }, { once: true });
  document.addEventListener('click', e => {
    if (attempted && autoPending && audio.paused && !e.target.closest('#musicPanel')) { autoPending = false; play(); }
  });
})();
