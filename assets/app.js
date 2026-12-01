import { animateHome } from './home-motion.js';
import { startBackgroundMusic } from './background-music.js';
import { showOpening } from './opening.js';
import { site, routeOf, mediaPath } from './paths.js';
import { isEnglish, t, toggleLanguage, translateTree, updateLanguageChrome } from './i18n.js';

const main = document.querySelector('#main');
const dialog = document.querySelector('#media-dialog');
// Resolve the shell once, before client-side navigation changes the document URL.
for (const link of document.querySelectorAll('.header a[href], .footer a[href]')) {
  link.setAttribute('href', link.href);
}
const audio = document.querySelector('#opening-bgm');
audio.src = site('assets/opening-bgm.mp3');
const titles = {photos: 'Photos', stage: 'Stage', 'ton-air': 'TON-AIR', music: 'Music', about: 'About', interviews: 'Interviews'};
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const icon = (name) => `<span class="art-icon ${name}" aria-hidden="true"><i></i></span>`;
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

const worlds = [
  {name: 'Photos', cn: '相册', key: 'photos', art: 'camera', text: '按日期与活动翻阅影像。'},
  {name: 'Stage', cn: '直拍', key: 'stage', art: 'spotlight', text: '从歌曲和场合找到想重看的舞台。'},
  {name: 'Music', cn: '音乐', key: 'music', art: 'vinyl', text: '个人ost、翻唱、推荐歌单'},
  {name: 'Interviews', cn: '采访', key: 'interview', route: 'interviews', art: 'magazine', text: '杂志、视频与电台里的对话。'},
  {name: 'TON-AIR', cn: '个人音乐博客', key: 'ton-air', art: 'journal', text: 'Keep Your Own Tune ON', lang: 'en'}
];

function worldCard(world) {
  const content = `<span class="world-art ${world.key}">${icon(world.art)}</span>
    <span class="world-copy"><span class="world-title"><strong lang="en">${world.name}</strong><span>${world.cn}</span></span>
    <span class="world-desc"${world.lang ? ` lang="${world.lang}"` : ''}>${world.text}</span></span>`;
  return world.future ? `<div class="world-card">${content}</div>` :
    `<a class="world-card" href="${site((world.route || world.key) + '/')}">${content}</a>`;
}

function home() {
  return `<section class="hero">
    <div class="shell hero-inner">
      <div class="intro">
        <p class="eyebrow">${star}<span lang="en">THE ANTON ARCHIVE</span></p>
        <h1 lang="fr"><span class="title-line"><span>Ton Petit</span></span> <span class="title-line"><span><em>Monde.</em></span></span></h1>
        <p class="hero-cn" lang="en">ANTOOON NETWORK :P</p>
        <p class="hero-description" lang="en">The story from ‘antinitony’ to ‘ANTON LEE’</p>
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
  <section class="shell collection" id="collection">
    <div class="section-head"><h2 lang="en">${star}Still Dreaming</h2><span lang="en">THE COLLECTION</span></div>
    <div class="world-grid">${worlds.map(worldCard).join('')}</div>
  </section>`;
}

function stageCard(item) {
  const id = youtubeId(item.url);
  const preview = id ? `<img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" data-video-id="${id}" width="320" height="180" alt="" loading="lazy" decoding="async"><span class="play" aria-hidden="true">▶</span>` : icon('spotlight');
  return `<article class="stage-card" id="${escape(item.id)}">
    ${id ? `<button type="button" class="stage-preview" data-media="${escape(item.id)}" aria-label="${isEnglish() ? 'Play' : '播放'} ${escape(field(item, 'title'))}，${escape(field(item, 'event'))}，${item.date}">${preview}</button>` : `<a class="stage-preview" href="${escape(item.url)}" ${external} aria-label="${isEnglish() ? 'Watch' : '观看'} ${escape(field(item, 'title'))}">${preview}</a>`}
    <div class="card-content">${stamp(item.date)}<h2>${escape(field(item, 'title'))}</h2>
    <p class="event">${escape(field(item, 'event'))}</p>${tags(item)}${field(item, 'note') ? `<p>${escape(field(item, 'note'))}</p>` : ''}
    <div class="attribution"><span>${label(item)}</span>${sourceLink(item)}</div></div>
  </article>`;
}

function photoCard(item) {
  return `<article class="photo-card" id="${escape(item.id)}">
    <button class="photo-preview" type="button" data-media="${escape(item.id)}" aria-label="${isEnglish() ? 'Enlarge: ' : '查看大图：'}${escape(field(item, 'title'))}">
      <img src="${escape(mediaPath(item.image))}" alt="${escape(field(item, 'alt'))}" loading="lazy">
    </button>
    <div class="card-content">${stamp(item.date)} <span class="category">Photos</span><h3>${escape(field(item, 'title'))}</h3>
    ${tags(item)}${field(item, 'note') ? `<p>${escape(field(item, 'note'))}</p>` : ''}
    <div class="attribution"><span>${label(item)}</span>${sourceLink(item)}</div></div>
  </article>`;
}

function filters(items, definitions) {
  return `<form class="filters" aria-label="筛选记录">${definitions.map(([key, name]) => {
    const values = [...new Set(items.map((item) => item[key]))].sort();
    if (key === 'date') values.reverse();
    return `<label>${name}<select name="${key}"><option value="">全部${name}</option>
      ${values.map((value) => `<option value="${escape(value)}">${escape(field(items.find((item) => item[key] === value), key))}</option>`).join('')}</select></label>`;
  }).join('')}<button type="reset" class="reset">清除筛选</button></form>`;
}

function archive(items, isStage, criteriaBefore = {}) {
  const records = items.filter((item) => item.type === (isStage ? 'stage' : 'photo'));
  if (!records.length) {
    document.querySelector('#archive').innerHTML = isStage ? '<p class="empty">目前没有舞台记录。</p>' :
      `<div class="photo-empty"><div class="empty-print" aria-hidden="true">${icon('camera')}</div>
        <div><h2>相册等候第一张照片</h2><p>取得作者许可或确认可转载授权后，照片会按活动和日期整理在这里。</p><a class="source-link" href="${site('about/')}#contact">了解收录与授权</a></div></div>`;
    return;
  }
  const definitions = isStage ? [['song', '歌曲'], ['event', '场合'], ['date', '日期']] :
    [['event', '活动'], ['date', '日期']];
  const container = document.querySelector('#archive');
  container.innerHTML = `${filters(records, definitions)}<p id="result-count" class="result-count" role="status"></p><div id="results"></div>`;
  const form = container.querySelector('form');
  const results = container.querySelector('#results');
  for (const select of form.querySelectorAll('select')) {
    if (Object.hasOwn(criteriaBefore, select.name)) select.value = criteriaBefore[select.name];
  }
  function update() {
    const criteria = [...new FormData(form)];
    const matches = records.filter((item) => criteria.every(([key, value]) => !value || item[key] === value));
    container.querySelector('#result-count').textContent = isEnglish() ? `${matches.length} ${matches.length === 1 ? 'record' : 'records'}` : `${matches.length} 条记录`;
    if (!matches.length) {
      results.innerHTML = '<p class="empty">没有符合条件的记录。</p>';
    } else if (isStage) {
      results.innerHTML = `<div class="archive-grid">${matches.map(stageCard).join('')}</div>`;
    } else {
      const groups = new Map();
      for (const item of matches) {
        const key = JSON.stringify([item.date, item.event]);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(item);
      }
      results.innerHTML = [...groups.values()].map((group) => `<section class="photo-group">
        <h2>${stamp(group[0].date)} <span>${escape(field(group[0], 'event'))}</span></h2>
        <div class="archive-grid">${group.map(photoCard).join('')}</div></section>`).join('');
    }
    translateTree(results);
  }
  form.addEventListener('change', update);
  form.addEventListener('reset', () => requestAnimationFrame(update));
  container.addEventListener('error', (event) => {
    const image = event.target;
    if (!image.matches('.stage-preview img[data-video-id]')) return;
    if (image.src.endsWith('/hqdefault.jpg')) {
      image.remove();
    } else {
      image.src = `https://i.ytimg.com/vi/${image.dataset.videoId}/hqdefault.jpg`;
    }
  }, true);
  container.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-media]');
    if (trigger) openMedia(records.find((item) => item.id === trigger.dataset.media));
  });
  update();
}

function openMedia(item) {
  const id = item.type === 'stage' ? youtubeId(item.url) : null;
  dialog.innerHTML = `<div class="dialog-head"><h2 id="media-title">${escape(field(item, 'title'))}</h2>
    <form method="dialog"><button class="close" aria-label="关闭">×</button></form></div>
    ${id ? `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" title="${escape(field(item, 'title'))} · YouTube" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe>` :
    `<img class="dialog-photo" src="${escape(mediaPath(item.image))}" alt="${escape(field(item, 'alt'))}">`}
    <div class="dialog-caption">${stamp(item.date)} <span>${label(item)}</span>${sourceLink(item)}</div>`;
  translateTree(dialog);
  dialog.showModal();
}
dialog.addEventListener('close', () => { dialog.innerHTML = ''; });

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
let currentPage;
let renderVersion = 0;
let stopPageMotion;

async function render({ navigation = false, changingLanguage = false } = {}) {
  const page = routeOf(location.pathname);
  const form = changingLanguage && main.querySelector('.filters');
  const criteriaBefore = form ? Object.fromEntries(new FormData(form)) : {};
  const firstPage = currentPage === undefined;
  const version = ++renderVersion;
  currentPage = page;
  stopPageMotion?.();
  stopPageMotion = undefined;
  if (dialog.open) dialog.close();
  document.body.classList.remove('home-page', 'photos-page', 'stage-page', 'ton-air-page', 'music-page', 'about-page', 'interviews-page');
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
        const animate = () => {
          if (version === renderVersion) stopPageMotion = animateHome(main.querySelector('.hero'));
        };
        if (firstPage && opening) {
          showOpening(opening, {
            onEnter: music.release,
            onClose: () => {
              animate();
              main.focus({preventScroll: true});
              scrollToHash();
            }
          });
          return;
        }
        animate();
        break;
      }
      case 'photos':
      case 'stage': {
        const stage = page === 'stage';
        main.innerHTML = `${stage ? pageHead('Stage', 'UNDER THE SPOTLIGHT', '收录 ANTON 的公开舞台直拍，按歌曲、场合和日期查找。') :
          pageHead('Photos', 'THE PHOTO ALBUM', '按日期和活动整理的相册。点击照片可查看大图。')}
          <div class="shell archive" id="archive" aria-label="档案记录"><p class="empty">正在读取档案…</p></div>`;
        translateTree(main);
        const records = await getData(stage ? 'stage' : 'photos');
        if (version !== renderVersion) return;
        archive(records, stage, criteriaBefore);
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
  }
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a[href]');
  if (!link || link.target || link.hasAttribute('download')) return;
  const destination = new URL(link.href);
  const page = routeOf(destination.pathname);
  if (destination.origin !== location.origin || page === null || (page && !Object.hasOwn(titles, page))) return;

  // Anchor-only navigation stays native. Cross-page links reuse the current audio element.
  if (page === currentPage && destination.hash) return;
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
  music.updateButtons();
  render({changingLanguage: true});
});
updateLanguageChrome();
render();
