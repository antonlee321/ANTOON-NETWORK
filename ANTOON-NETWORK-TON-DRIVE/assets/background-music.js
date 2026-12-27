import { t } from './i18n.js';

export function startBackgroundMusic(audio, { hold = false } = {}) {
  let pausedByListener = false;
  let mediaHolds = 0;
  let resumeAfterMedia = false;
  audio.volume = 0.85;

  function updateButtons() {
    const playing = !audio.paused;
    document.querySelectorAll('.bgm-toggle').forEach((button) => {
      button.setAttribute('aria-pressed', String(playing));
      const label = t(playing ? '暂停 BGM' : '播放 BGM');
      if (button.classList.contains('bgm-fixed') || button.hasAttribute('data-bgm-icon')) button.setAttribute('aria-label', label);
      else button.textContent = label;
    });
  }

  function play() {
    if (!hold && !mediaHolds && !pausedByListener && audio.paused) audio.play().catch(updateButtons);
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
    if (mediaHolds) {
      resumeAfterMedia = !resumeAfterMedia;
      pausedByListener = !resumeAfterMedia;
      return;
    }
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
    suspend() {
      if (!mediaHolds) resumeAfterMedia = !audio.paused;
      mediaHolds++;
      audio.pause();
      let released = false;
      return () => {
        if (released) return;
        released = true;
        mediaHolds--;
        if (!mediaHolds && resumeAfterMedia) play();
      };
    },
    release() {
      hold = false;
      play();
    }
  };
}
