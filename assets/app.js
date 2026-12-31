import { flightMarkup, mountFlight } from './home-flight.js';
import { mountStageRadio } from './stage-radio.js';
import { animateHome } from './home-motion.js';
import { startBackgroundMusic } from './background-music.js';
import { showOpening } from './opening.js';
import { setupMobileNav } from './mobile-nav.js';
import { site, routeOf, mediaPath } from './paths.js';
import { isEnglish, t, toggleLanguage, translateTree, updateLanguageChrome } from './i18n.js';

function driveDestination(url) {
  if (url.origin !== location.origin) return url;
  const route = routeOf(url.pathname);
  if (route === 'photos') {
    const hash = url.hash;
    if (!hash) url.hash = '#photos';
    else if (hash !== '#photos' && !hash.startsWith('#photos/')) url.hash = '#photos/item/' + hash.slice(1);
  }
  if (route === 'photos' || route === 'ton-drive') url.pathname = site('ton-drive/');
  return url;
}

const main = document.querySelector('#main');
const initialUrl = driveDestination(new URL(location.href));
if (initialUrl.href !== location.href) history.replaceState(history.state, '', initialUrl);
// Resolve the shell once, before client-side navigation changes the document URL.
for (const link of document.querySelectorAll('.header a[href], .footer a[href]')) {
  link.setAttribute('href', link.href);
}
const audio = document.querySelector('#opening-bgm');
audio.src = site('assets/opening-bgm.mp3');
const titles = {'ton-drive': 'TON DRIVE', stage: 'TON.CAM', 'ton-air': 'TON-AIR', music: 'Music', 'ton-pool': 'TON POOL', about: 'About', interviews: 'Interviews'};
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const star = '<span class="small-star" aria-hidden="true">✦</span>';
const external = 'target="_blank" rel="noopener noreferrer"';
const field = (item, key) => (isEnglish() && item[key + '_en']) || item[key];
const prettyDate = (date) => date.replaceAll('-', '.');
const stamp = (date) => `<time datetime="${escape(date)}">${prettyDate(date)}</time>`;
const label = (item) => `${escape(item.source.author)} <span aria-hidden="true">·</span> ${escape(item.source.name)}`;
const tags = (item) => `<ul class="tags" aria-label="标签">${field(item, 'tags').map((tag) => `<li>${escape(tag)}</li>`).join('')}</ul>`;
const sourceLink = (item, text = '查看原链接') => `<a class="source-link" href="${escape(item.url)}" ${external}>${t(text)}</a>`;

function youtubeId(url) {
  const source = new URL(url);
  const host = source.hostname;
  const id = host === 'youtu.be' ? source.pathname.slice(1) :
    ['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(host)
      ? source.searchParams.get('v') || source.pathname.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1] : '';
  return /^[\w-]{11}$/.test(id ?? '') ? id : null;
}

async function getData(file) {
  const response = await fetch(site(file === 'config' ? 'assets/config.json' : `data/${file}.json`));
  if (!response.ok) throw new Error(`Unable to load ${file}`);
  return response.json();
}

function pageHead(title, subtitle, description) {
  return `<section class="page-head"><div class="shell"><p class="eyebrow">${star}<span lang="en">${subtitle}</span></p>
    <h1 lang="en">${title}</h1><p>${description}</p></div></section>`;
}

function home() {
  return `<section class="hero">
    <div class="shell hero-inner">
      <div class="intro">
        <p class="eyebrow">${star}<span lang="en">THE ANTON ARCHIVE</span></p>
        <h1 lang="fr"><span class="title-line"><span>Ton Petit</span></span> <span class="title-line"><span><em>Monde.</em></span></span></h1>
        <p class="hero-cn" lang="en">ANTOOON NETWORK :P</p>
        <p class="hero-description" lang="en">The story from ‘antinitonny’ to ‘ANTON LEE’</p>
        <div class="hero-actions">
          <a class="pill" href="#collection">翻开收藏册</a>
          <button class="bgm-toggle" type="button" aria-controls="opening-bgm" aria-pressed="false">播放 BGM</button>
        </div>
      </div>
      <div class="cover">
        <span class="orbit orbit-one" aria-hidden="true"><i class="orbit-planet"></i></span><span class="orbit orbit-two" aria-hidden="true"></span>
        <span class="cover-star one" aria-hidden="true">✧</span><span class="cover-star two" aria-hidden="true">✦</span><span class="cover-star three" aria-hidden="true">✧</span>
        <div class="print-drop"><div class="print-tilt">
          <button class="print" type="button" aria-label="翻转拍立得" aria-pressed="false">
            <span class="print-face print-front">
              <span class="tape" aria-hidden="true"></span>
              <img src="${site('assets/cover.webp')}" alt="坐在海边弹键盘、仰头望向海浪的人" width="1200" height="900" fetchpriority="high" draggable="false">
              <span class="print-caption"><span lang="en">Young still Learning</span><time datetime="2004-03-21">2004.03.21</time></span>
            </span>
            <span class="print-face print-back">
              <span class="print-back-star" aria-hidden="true">✦</span>
              <span class="print-message" lang="en">Young still Learning</span>
              <time datetime="2004-03-21">2004.03.21</time>
            </span>
          </button>
        </div></div>
      </div>
    </div>
  </section>
  ${flightMarkup((route) => site(route + '/'))}`;
}

function tonAirHead() {
  return `<section class="ton-air-head">
    <div class="shell ton-air-header">
      <div>
        <h1><img src="${site('assets/ton-air/wordmark.svg')}" alt="TON-AIR" width="905" height="204"></h1>
        <p class="ton-air-motto" lang="en">KEEP YOUR OWN TUNE ON</p>
        <p class="ton-air-description">个人音乐博客</p>
      </div>
      <div class="station-controls">
        <span class="on-air" lang="en"><i aria-hidden="true"></i> ON AIR</span>
        <button class="bgm-toggle ton-air-bgm" type="button" aria-controls="opening-bgm" aria-pressed="false">播放 BGM</button>
      </div>
    </div>
  </section>`;
}

function episodeCards(episodes) {
  const services = [['spotify', 'Spotify'], ['youtube', 'YouTube'], ['playlist', 'Playlist']];
  return `<div class="episode-list">${episodes.map((episode, index) => `
    <article class="episode-card" id="ep-${escape(episode.number)}" aria-labelledby="episode-title-${index}">
      <div class="episode-sleeve">
        <div class="episode-tape" aria-hidden="true">
          <span class="tape-label"></span>
          <span class="tape-window"><i></i><i></i></span>
          <span class="tape-base"></span>
        </div>
        <div class="episode-cover">
          <img src="${escape(mediaPath(episode.cover))}" alt="${escape(field(episode, 'alt'))}" width="640" height="360" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">
        </div>
      </div>
      <div class="episode-content">
        <p class="episode-number" aria-hidden="true">${escape(episode.number)}</p>
        <h2 lang="en" id="episode-title-${index}"><span class="sr-only">EP. ${escape(episode.number)} </span>${escape(field(episode, 'title'))}</h2>
        <ul class="episode-links" aria-label="${escape(field(episode, 'title'))}${isEnglish() ? ' listening links' : ' 的收听链接'}">
          ${services.filter(([key]) => episode[key]).map(([key, name]) =>
            `<li><a class="episode-key ${key}" href="${escape(episode[key])}" ${external} lang="en"><span class="episode-key-icon" aria-hidden="true"></span>${name}</a></li>`).join('')}
          <li>${episode.subtitles
            ? `<a class="episode-key subtitles" href="${escape(episode.subtitles)}" ${external} lang="${isEnglish() ? 'en' : 'zh-CN'}"><span class="episode-key-icon" aria-hidden="true"></span>${t('中文字幕版')}</a>`
            : `<span class="episode-key subtitles" role="link" aria-disabled="true" lang="${isEnglish() ? 'en' : 'zh-CN'}"><span class="episode-key-icon" aria-hidden="true"></span>${t('中文字幕版')}</span>`}</li>
        </ul>
      </div>
    </article>`).join('')}</div>`;
}

function revealEpisodes() {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({target}) => {
      target.classList.remove('episode-pending');
      observer.unobserve(target);
    });
  }, { threshold: 0.12 });
  main.querySelectorAll('.episode-card').forEach((episode) => {
    if (episode.getBoundingClientRect().top < window.innerHeight) return;
    episode.classList.add('episode-pending');
    observer.observe(episode);
  });
  return () => observer.disconnect();
}

function archivePosts(items, category) {
  const posts = items;
  if (!posts.length) return '';
  return `<div class="recent-list">${posts.map((item) => `
    <article class="recent-row">
      ${stamp(item.date)}<span class="category">${category}</span>
      <div><h3>${escape(field(item, 'title'))}</h3>${tags(item)}${field(item, 'note') ? `<p>${escape(field(item, 'note'))}</p>` : ''}</div>
      <div class="recent-source"><span>${label(item)}</span>${sourceLink(item)}</div>
    </article>`).join('')}</div>`;
}

function about({rightsHandle, rightsEmail}) {
  return `${pageHead('About', 'A LETTER FROM THE ARCHIVE', '关于这个小世界的一封信。')}
  <div class="shell letter-wrap"><article class="letter">
    <div class="letter-stamp" aria-hidden="true">✦</div>
    <h2 lang="en">To TEENY:</h2>
    <p>Ton Petit Monde是关于ANTON的成长记录。我们按日期和标签整理公开作品与活动，保留出处，方便日后回看，也让读者能找到原作者。</p>
    <h3>收录与致谢</h3>
    <p>感谢创作者、摄影师和官方发布频道。每条记录附上平台、作者和原链接；音乐与视频使用原平台嵌入或链接。饭拍照片和直拍须取得作者许可，照片仅在确认授权后展示。档案的范围限于公开作品与活动。</p>
    <h3 id="contact">版权与联系</h3>
    <ul class="contact-links">
      <li><a href="https://weibo.com/u/7826282381" ${external}>微博</a></li>
      <li><a href="https://x.com/chanyoung_cn?s=11" ${external} lang="en">Twitter</a></li>
      <li><a href="https://www.instagram.com/anton_cellonote?hvrq=anRtaXdnbHM3cmg5&amp;utm_source=qr" ${external} lang="en">Instagram</a></li>
    </ul>
    ${rightsHandle ? `<p class="contact-status">${escape(rightsHandle)}</p>` :
      rightsEmail ? `<a class="pill" href="mailto:${escape(rightsEmail)}">联系站务</a><p class="email">${escape(rightsEmail)}</p>` : ''}
    <p class="signoff" lang="fr">Ton Petit Monde</p>
  </article></div>`;
}

const opening = document.querySelector('#opening');
const music = startBackgroundMusic(audio, { hold: Boolean(opening) && !routeOf(location.pathname) });

function scrollToHash() {
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
const mobileNavigation = setupMobileNav();
let currentPage;
let renderVersion = 0;
let stopPageMotion;

async function render({ navigation = false, changingLanguage = false } = {}) {
  const page = routeOf(location.pathname);
  if (page === '' && currentPage !== undefined) { location.reload(); return; }
  const firstPage = currentPage === undefined;
  const version = ++renderVersion;
  currentPage = page;
  if (!changingLanguage) mobileNavigation.close();
  stopPageMotion?.();
  stopPageMotion = undefined;
  main.removeAttribute('lang');
  document.body.classList.remove('home-page', 'ton-drive-page', 'stage-page', 'ton-air-page', 'music-page', 'ton-pool-page', 'about-page', 'interviews-page');
  if (!page || Object.hasOwn(titles, page)) document.body.classList.add(`${page || 'home'}-page`);
  for (const link of document.querySelectorAll('nav a')) {
    if (routeOf(link.pathname) === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = Object.hasOwn(titles, page) ? `${titles[page]} · Ton Petit Monde` : 'Ton Petit Monde · ANTON Archive';

  if (navigation) {
    window.scrollTo({top: 0, behavior: 'instant'});
    main.focus({preventScroll: true});
  }
  try {
    switch (page) {
      case '': {
        main.innerHTML = home();
        music.updateButtons();
        translateTree(main);
        const stopFlight = mountFlight(main.querySelector('.flight'));
        let stopHero;
        stopPageMotion = () => {
          stopHero?.();
          stopFlight();
        };
        const animate = () => {
          if (version === renderVersion) stopHero = animateHome(main.querySelector('.hero'));
        };
        if (firstPage && opening) {
          showOpening(opening, {
            onEnter: music.release,
            onClose: (keyboard) => {
              animate();
              if (keyboard) {
                const target = main.querySelector(location.hash === '#collection' ? '#flight-title' : '.hero h1');
                if (target) {
                  target.tabIndex = -1;
                  target.focus({preventScroll: true});
                }
              }
              scrollToHash();
            }
          });
          return;
        }
        animate();
        break;
      }
      case 'ton-drive': {
        main.innerHTML = `<p class="shell empty">${t('正在读取档案…')}</p>`;
        const { mountDrive } = await import('./ton-drive/drive.js');
        if (version !== renderVersion) return;
        stopPageMotion = mountDrive(main, { music });
        return;
      }
      case 'ton-pool': {
        main.innerHTML = '<p class="shell empty">' + t('正在读取档案…') + '</p>';
        const { mountPool } = await import('./ton-pool/pool.js');
        if (version !== renderVersion) return;
        stopPageMotion = mountPool(main);
        return;
      }
      case 'stage': {
        main.innerHTML = '<p class="shell empty">正在读取舞台…</p>';
        translateTree(main);
        const records = await getData('stage');
        if (version !== renderVersion) return;
        stopPageMotion = mountStageRadio(main, records, { youtubeId, pauseMusic: music.pause, tonAirHref: site('ton-air/') });
        break;
      }
      case 'ton-air': {
        main.innerHTML = `${tonAirHead()}
          <section class="shell ton-air-archive" id="archive" aria-label="TON-AIR 节目"><p class="empty">正在读取节目…</p></section>`;
        music.updateButtons();
        translateTree(main);
        const records = await getData('music');
        const episodes = records.filter((item) => item.number).sort((a,b) => Number(a.number) - Number(b.number));
        if (version !== renderVersion) return;
        document.querySelector('#archive').innerHTML = episodeCards(episodes);
        stopPageMotion = revealEpisodes();
        break;
      }
      case 'interviews': {
        main.innerHTML = `${pageHead('Interviews', 'THE INTERVIEW ARCHIVE', '查阅杂志、视频和电台采访。')}
          <section class="shell archive" id="archive" aria-label="档案记录"><p class="empty">正在读取档案…</p></section>`;
        translateTree(main);
        const records = await getData('interviews');
        if (version !== renderVersion) return;
        document.querySelector('#archive').innerHTML = archivePosts(records, 'Interviews') || '<p class="empty">目前没有采访记录。</p>';
        break;
      }
      case 'music': {
        main.innerHTML = `${pageHead('Music', 'THE MUSIC ARCHIVE', '个人ost、翻唱、推荐歌单')}
          <section class="shell archive" id="archive" aria-label="音乐档案"><p class="empty">正在读取档案…</p></section>`;
        translateTree(main);
        const records = await getData('music');
        if (version !== renderVersion) return;
        document.querySelector('#archive').innerHTML = archivePosts(records.filter((item) => !item.number), 'Music') || '<p class="empty">目前没有音乐记录。</p>';
        break;
      }
      case 'about': {
        main.innerHTML = `<p class="shell empty">${t('正在读取档案…')}</p>`;
        const config = await getData('config');
        if (version !== renderVersion) return;
        main.innerHTML = about(config);
        break;
      }
      default:
        main.innerHTML = `<section class="shell empty"><h1>找不到这一页</h1><a class="source-link" href="${site()}">返回首页</a></section>`;
    }
    translateTree(main);
    scrollToHash();
  } catch (error) {
    if (version !== renderVersion) return;
    console.error(error);
    const target = document.querySelector('#archive') ?? main;
    target.innerHTML = `<p class="empty" role="alert">${t('暂时无法读取档案。请刷新页面重试。')}</p>`;
  } finally {
    if (version === renderVersion) mobileNavigation.sync();
  }
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const destination = driveDestination(new URL(link.href));
  const page = routeOf(destination.pathname);
  if (destination.origin !== location.origin || page === null || (page && !Object.hasOwn(titles, page))) return;

  // Keep legacy hash links with the old archive. Open the locker as its own document.
  if (link.classList.contains('archive-back') || destination.pathname.endsWith('/ton-drive/locker/')) {
    event.preventDefault(); location.assign(destination.href); return;
  }
  if (page === 'ton-drive' && !destination.hash) {
    event.preventDefault();
    location.assign(site('ton-drive/locker/') + destination.search);
    return;
  }
  // The archive owns its hash navigation. Other anchors retain native scrolling.
  if (page === currentPage && page === 'ton-drive') {
    event.preventDefault();
    if (destination.href !== location.href) {
      history.pushState(null, '', destination);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else if (!destination.hash) window.scrollTo({top: 0, behavior: 'instant'});
    return;
  }
  if (page === currentPage && destination.hash) return;
  if (page !== currentPage) { event.preventDefault(); location.assign(destination.href); return; }
  event.preventDefault();
  if (destination.href !== location.href) history.pushState(null, '', destination);
  if (page !== currentPage) render({navigation: true});
  else window.scrollTo({top: 0, behavior: 'instant'});
});

function pauseForEpisode(event) {
  if (event.target.closest('.episode-links a, .music-page .recent-source a')) music.pause();
}
main.addEventListener('click', pauseForEpisode);
main.addEventListener('auxclick', (event) => {
  if (event.button === 1) pauseForEpisode(event);
});

window.addEventListener('popstate', () => {
  if (routeOf(location.pathname) !== currentPage) render();
});
document.querySelector('.language-toggle').addEventListener('click', () => {
  toggleLanguage();
  updateLanguageChrome();
  mobileNavigation.sync();
  music.updateButtons();
  if (currentPage === 'stage') document.dispatchEvent(new Event('stage-language'));
  else if (currentPage === 'ton-drive') document.dispatchEvent(new Event('drive-language'));
  else if (currentPage === 'ton-pool') document.dispatchEvent(new Event('pool-language'));
  else if (currentPage === '') document.dispatchEvent(new Event('home-language'));
  else render({changingLanguage: true});
});
updateLanguageChrome();
mobileNavigation.sync();
render();
