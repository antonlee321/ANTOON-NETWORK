import { t } from './i18n.js';

export function startBackgroundMusic(audio, { hold = false } = {}) {
  let pausedByListener = false;
  const preference='ton.archive.bgm', timestamp='ton.archive.bgm.time';
  try { pausedByListener=sessionStorage.getItem(preference)==='off'; } catch {}
  const remember = () => {try { sessionStorage.setItem(preference,pausedByListener?'off':'on'); sessionStorage.setItem(timestamp,String(audio.currentTime||0)); } catch{}};
  audio.addEventListener('loadedmetadata',()=>{try{const time=Number(sessionStorage.getItem(timestamp));if(time>0&&time<audio.duration)audio.currentTime=time}catch{}},{once:true});
  window.addEventListener('pagehide',()=>{remember();audio.pause()});
  window.addEventListener('pageshow',e=>{if(e.persisted){try{pausedByListener=sessionStorage.getItem(preference)==='off'}catch{};pausedForContent=false;play();updateButtons();}});

  let mediaHolds = 0;
  let pausedForContent = false;
  let resumeAfterMedia = false;
  audio.volume = 0.30;

  function updateButtons() {
    const playing = !audio.paused;
    document.querySelectorAll('.bgm-toggle').forEach((button) => {
      button.setAttribute('aria-pressed', String(playing));
      button.classList.toggle('on',playing);
      const label = t(playing ? '暂停 BGM' : '播放 BGM');
      if (button.classList.contains('bgm-fixed') || button.hasAttribute('data-bgm-icon')) button.setAttribute('aria-label', label);
      else button.textContent = label;
    });
  }

  function play() {
    if (!hold && !mediaHolds && !pausedByListener && !pausedForContent && audio.paused) audio.play().catch(updateButtons);
  }

  function afterInteraction(event) {
    if (!event.isTrusted || event.target.closest?.('.bgm-toggle')) return;
    if (event.type === 'keydown' && (event.key === 'Escape' || event.metaKey || event.ctrlKey || event.altKey)) return;
    play();
  }

  function pause() {
    pausedForContent = true;
    audio.pause();
  }

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.bgm-toggle')) return;
    if (mediaHolds) {
      resumeAfterMedia = !resumeAfterMedia;
      pausedByListener = !resumeAfterMedia;
      remember();
      return;
    }
    if (!audio.paused) { pausedByListener=true; remember(); audio.pause(); }
    else {
      pausedByListener = false;
      pausedForContent = false;
      remember();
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
    silence(){audio.pause();},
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
