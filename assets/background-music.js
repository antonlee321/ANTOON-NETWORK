import { t } from './i18n.js';

export function startBackgroundMusic(audio, { hold = false } = {}) {
  let pausedByListener = false;
  audio.volume = 0.85;

  function updateButtons() {
    const playing = !audio.paused;
    document.querySelectorAll('.bgm-toggle').forEach((button) => {
      button.setAttribute('aria-pressed', String(playing));
      const label = t(playing ? '暂停 BGM' : '播放 BGM');
      if (button.classList.contains('bgm-fixed')) button.setAttribute('aria-label', label);
      else button.textContent = label;
    });
  }

  function play() {
    if (!hold && !pausedByListener && audio.paused) audio.play().catch(updateButtons);
  }

  function afterInteraction(event) {
    if (!event.isTrusted) return;
    if (event.type === 'keydown' && (event.key === 'Escape' || event.metaKey || event.ctrlKey || event.altKey)) return;
    play();
  }

  function pause() {
    pausedByListener = true;
    audio.pause();
  }

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.bgm-toggle')) return;
    if (!audio.paused) pause();
    else {
      pausedByListener = false;
      play();
    }
  });
  document.addEventListener('click', afterInteraction);
  document.addEventListener('keydown', afterInteraction);

  audio.addEventListener('playing', () => {
    document.removeEventListener('click', afterInteraction);
    document.removeEventListener('keydown', afterInteraction);
  }, {once: true});
  audio.addEventListener('play', updateButtons);
  audio.addEventListener('pause', updateButtons);
  play();
  return {
    updateButtons,
    pause,
    release() {
      hold = false;
      play();
    }
  };
}
