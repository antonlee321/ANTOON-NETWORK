import { t } from './i18n.js';

const trailerId = '3NhlxWS77bI';
const exitDuration = 270;

export function showOpening(opening, { onEnter, onClose }) {
  const sound = opening.querySelector('.intro-sound');
  const enter = opening.querySelector('.intro-enter');
  const screen = opening.querySelector('.intro-screen');
  const frame = document.createElement('iframe');
  const options = new URLSearchParams({
    autoplay: '1', mute: '1', loop: '1', playlist: trailerId, playsinline: '1',
    enablejsapi: '1', origin: location.origin, rel: '0'
  });

  frame.title = 'RIIZE II Trailer: Still Dreaming';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = `https://www.youtube-nocookie.com/embed/${trailerId}?${options}`;

  let leaving = false;
  let keyboardExit = false;
  let player;
  let apiScript;
  function connectPlayer() {
    if (leaving || !window.YT?.Player) return;
    player = new window.YT.Player(frame, {
      events: {
        onReady({ target }) {
          if (leaving) return;
          target.mute();
          target.playVideo();
          sound.disabled = false;
        },
        onError() {
          sound.disabled = true;
        }
      }
    });
  }

  function leave(byKeyboard = false) {
    if (leaving) return;
    leaving = true;
    keyboardExit = byKeyboard;
    opening.dataset.phase = 'leaving';
    // Remove the player immediately, including its audio, before fading into the homepage.
    try {
      player?.destroy();
    } catch {
      // Removing the iframe also stops playback if the player API has failed.
    }
    screen.replaceChildren();
    apiScript?.remove();
    if (window.onYouTubeIframeAPIReady === connectPlayer) delete window.onYouTubeIframeAPIReady;
    onEnter();
    window.setTimeout(() => opening.close(), exitDuration);
  }

  sound.addEventListener('click', () => {
    if (!player || leaving || sound.disabled) return;
    const enable = player.isMuted();
    if (enable) {
      player.unMute();
      player.playVideo();
    } else {
      player.mute();
    }
    sound.setAttribute('aria-pressed', String(enable));
    sound.textContent = t(enable ? '关闭声音' : '开启声音');
  });
  opening.addEventListener('click', (event) => {
    if (!event.target.closest('.intro-sound, .intro-screen iframe')) {
      leave(event.detail === 0 && enter.contains(event.target));
    }
  });
  opening.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing || event.target === sound || event.target === frame) return;
    event.preventDefault();
    leave(true);
  });
  opening.addEventListener('cancel', (event) => {
    event.preventDefault();
    leave(true);
  });
  opening.addEventListener('close', () => {
    document.documentElement.classList.remove('intro-open');
    onClose(keyboardExit);
  }, { once: true });

  screen.append(frame);
  if (window.YT?.Player) connectPlayer();
  else {
    window.onYouTubeIframeAPIReady = connectPlayer;
    apiScript = document.createElement('script');
    apiScript.src = 'https://www.youtube.com/iframe_api';
    apiScript.async = true;
    document.head.append(apiScript);
  }

  document.documentElement.classList.add('intro-open');
  opening.showModal();
  document.documentElement.classList.remove('opening-pending');
  enter.focus({preventScroll: true});
}
