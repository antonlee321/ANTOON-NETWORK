import { site } from '../paths.js';
import {
  folders, say, field, escape as e, categoryEntries, platforms, assetUrl, embedUrl,
  filterRows, queryTerms, parseDriveHash, albumKey, groupBy, loadFolder, anniversary
} from './data.js';
import {
  linkFor, folderName, countText, title, date, action, go, desktop, shell, windowView, image, source,
  links, verification, photoAlbum, photoTile, videoTile, cassette, noteLinks, note
} from './views.js';

const sizes = {photos: 24, videos: 16, pov: 16, weverse: 24, search: 24};
const files = {};
const pending = {};
const filters = {};
const scrolls = new Map();
const textFavorites = 'ton-drive-weverse-favorites';
const width = matchMedia('(max-width: 700px)');

function initialFavorites() {
  try { return new Set(JSON.parse(localStorage.getItem(textFavorites) || '[]')); }
  catch { return new Set(); }
}

function filterState(kind) {
  return filters[kind] ??= { q: '', limit: sizes[kind], expanded: !width.matches };
}

function request(kind) {
  pending[kind] ??= loadFolder(kind).then(rows => { files[kind] = rows; }, () => { files[kind] = null; });
  return pending[kind];
}

function options(items, key, label = row => field(row, key)) {
  return [...new Map(items.filter(row => row[key]).map(row => [row[key], label(row)]))]
    .sort((a, b) => String(a[1]).localeCompare(String(b[1]), document.documentElement.lang));
}

function controls(kind, rows, state) {
  const years = [...new Set(rows.map(row => row.year || row.date?.slice(0, 4)).filter(Boolean))].sort().reverse();
  const months = Array.from({length: 12}, (_, n) => {
    const key = String(n + 1).padStart(2, '0');
    return [key, say(`${n + 1} 月`, new Intl.DateTimeFormat('en', {month:'long', timeZone:'UTC'}).format(Date.UTC(2000,n,1)))];
  });
  const select = (key, label, items) => `<label>${label}<select name="${key}"><option value="">${say('全部','All')}</option>
    ${items.map(([value, name]) => `<option value="${e(value)}"${state[key] === value ? ' selected' : ''}>${e(name)}</option>`).join('')}
    </select></label>`;
  const search = `<label class="td-search">${say('关键词搜索','Search by keyword')}<input name="q" type="search" value="${e(state.q)}"></label>`;
  if (kind === 'search') return `<form class="td-filters" aria-label="${say('搜索','Search')}">${search}</form>`;
  return `<form class="td-filters" aria-label="${say('搜索及筛选','Search and filters')}">${search}
    <details class="td-filter-panel"${state.expanded ? ' open' : ''}>
      <summary>${say('筛选与排序','Filters and sort')}</summary>
      <div class="td-filter-grid">
        ${select('year', say('年份','Year'), years.map(year => [year, year]))}
        ${kind !== 'pov' ? select('month', say('月份','Month'), months) : ''}
        ${['photos','videos'].includes(kind) ? select('category', say('分类','Category'), categoryEntries(kind)) : ''}
        ${kind === 'photos' ? select('event', say('活动','Event'), options(rows,'event')) : ''}
        ${kind === 'pov' ? select('city', say('城市','City'), options(rows,'city')) : ''}
        ${kind === 'videos' ? [
          select('collaborator', say('合作对象','Collaborator'), options(rows.flatMap(row =>
            (row.collaborators || []).map((person,i) => ({person, person_en:row.collaborators_en?.[i]}))), 'person')),
          select('account', say('发布账号','Publishing account'), options(rows,'account')),
          select('platform', say('发布平台','Platform'), Object.entries(platforms).filter(([key]) => key !== 'weverse').map(([key,name]) => [key,key === 'douyin' ? say(name,'Douyin') : name]))
        ].join('') : ''}
        <label>${say('日期排序','Date order')}<select name="sort">
          <option value="">${say('最新优先','Newest first')}</option><option value="old"${state.sort === 'old' ? ' selected' : ''}>${say('最早优先','Oldest first')}</option></select></label>
        ${kind === 'weverse' ? `<label class="td-checkbox"><input type="checkbox" name="favorites" ${state.favorites ? 'checked' : ''}>${say('只看收藏','Saved only')}</label>` : ''}
        ${action('reset', say('清除筛选','Clear filters'))}
      </div>
    </details>
  </form>`;
}

function empty(kind, total) {
  const descriptions = {
    photos: say('取得转载许可的照片会在这里按活动归档。','Photos cleared for display will be filed here by event.'),
    videos: say('已核验的个人短视频与待核验档案会在这里汇总。','Personal short videos and entries awaiting verification will be indexed here.'),
    pov: say('由 ANTON 拍摄的 POV 会按城市或旅行系列归入磁带。','POV filmed by ANTON will be filed on tapes by city or trip.'),
    weverse: say('收录的公开个人帖子会按日期出现在这里。','Archived public personal posts will appear here by date.')
  };
  if (total) return `<p class="td-empty" role="status">${say('没有符合当前筛选的记录。','No records match these filters.')}</p>`;
  return `<div class="td-empty"><h2>${say('这个文件夹还没有记录','This folder is empty')}</h2><p>${descriptions[kind]}</p>
    ${kind === 'photos' ? go(site('about/') + '#contact', say('收录与授权','Archive permissions')) : ''}</div>`;
}

const missing = kind => `<div class="td-empty"><h2>${say('找不到此记录','Record not found')}</h2>
  ${go(linkFor(kind), say('返回列表','Back to list'))}</div>`;

function attachments(row) {
  return {...row, attachments:(row.attachments || []).map(attachment => {
    if (!attachment.photoId) return attachment;
    const photo = files.photos?.find(item => item.id === attachment.photoId);
    return {...photo, ...attachment, type:'image'};
  })};
}

function pager(previous, next, label, href) {
  return `<div class="td-actions td-pager">
    ${previous ? go(href(previous), say('上一' + label[0], 'Previous ' + label[1])) : ''}
    ${next ? go(href(next), say('下一' + label[0], 'Next ' + label[1])) : ''}
  </div>`;
}

export function mountDrive(main, { music }) {
  const events = new AbortController();
  const {signal} = events;
  const favorites = initialFavorites();
  let section, view, lastHash = null, lastScroll = window.scrollY, timeout;
  let mediaRelease, lightbox, readerLanguage = 'original';
  let returnFromPhoto = '';
  let activeRecord = '';
  let activeDialog = '';
  let focusReturn;

  function releaseMedia() {
    mediaRelease?.();
    mediaRelease = null;
  }

  function povSeries() {
    const clips = new Map((files.videos || []).map(row => [row.id,row]));
    return (files.pov || []).map(series => {
      if (!series.episodes.some(episode => episode.videoId)) return series;
      const episodes = series.episodes.map(episode => ({...clips.get(episode.videoId), ...episode}));
      const date = series.date || episodes.map(episode => episode.date).filter(Boolean).sort().at(-1) || '';
      return {...series,date,year:series.year || date.slice(0,4),episodes,
        search:series.search + episodes.map(episode => episode.search || '').join(' ')};
    });
  }

  function getMatches(kind) {
    return filterRows(kind === 'pov' ? povSeries() : files[kind] || [], filterState(kind), favorites);
  }

  function statusCount(kind) {
    if (kind && kind !== 'search') return files[kind]?.length ?? null;
    return Object.keys(folders).every(key => Array.isArray(files[key]))
      ? Object.values(files).reduce((n, rows) => n + rows.length, 0) : null;
  }

  function countFailed(kind) {
    return kind && kind !== 'search' ? files[kind] === null : Object.values(files).some(rows => rows === null);
  }

  function updateStatus() {
    const count = statusCount(view.kind);
    const label = section.querySelector('[data-drive-total]');
    label.textContent = count == null
      ? countFailed(view.kind) ? say('部分资料读取失败','Some files could not load') : say('正在读取…','Reading files…')
      : countText(count);
  }

  function searchView() {
    const state = filterState('search');
    const terms = queryTerms(state.q);
    if (!terms.length) return `<p class="td-empty">${say('输入关键词，同时搜索四个文件夹。','Enter a keyword to search all four folders.')}</p>`;
    const results = Object.keys(folders).flatMap(kind => (files[kind] || [])
      .filter(row => terms.every(term => row.search.includes(term))).map(row => ({kind,row})));
    return `<p class="td-count" role="status">${countText(results.length)}</p><div class="td-search-results">
      ${results.slice(0,state.limit).map(({kind,row}) => {
        const hash = kind === 'photos' ? linkFor(kind,'item',row.id) : linkFor(kind,row.id);
        return `<a href="${hash}"><small>${folderName(kind)} ${date(row)}</small><strong>${e(title(row))}</strong></a>`;
      }).join('')}</div>
      ${results.length ? more(results.length, 'search') : empty('search', 1)}`;
  }

  function more(total, kind) {
    return total > filterState(kind).limit ? action('more', say('加载更多','Load more')) : '';
  }

  function photos() {
    const state = filterState('photos');
    let matches = getMatches('photos');
    const album = view.id;
    if (album) {
      const full = files.photos.filter(row => albumKey(row) === album);
      if (!full.length) return missing('photos');
      matches = matches.filter(row => albumKey(row) === album);
      return `<div class="td-actions">${go(linkFor('photos'), say('返回相册','Back to albums'))}</div>
        <h2>${e(field(full[0], 'event') || title(full[0]))}</h2>
        <p class="td-count" role="status">${countText(matches.length)}</p><div class="td-grid">${matches.slice(0,state.limit).map(photoTile).join('')}</div>
        ${matches.length ? more(matches.length,'photos') : empty('photos', full.length)}`;
    }
    const albums = state.mode !== 'photos';
    const groups = [...groupBy(matches, albumKey)];
    const total = albums ? groups.length : matches.length;
    return `<div class="td-actions">
      ${action('view-mode', say('按相册','Albums'), `data-value="albums" aria-pressed="${albums}"`)}
      ${action('view-mode', say('按照片','Photos'), `data-value="photos" aria-pressed="${!albums}"`)}
      </div><p class="td-count" role="status">${countText(matches.length)}</p>
      <div class="td-grid">${albums ? groups.slice(0,state.limit).map(([key,rows]) => photoAlbum(key,rows)).join('')
        : matches.slice(0,state.limit).map(photoTile).join('')}</div>
      ${matches.length ? more(total,'photos') : empty('photos',files.photos.length)}`;
  }

  function videos() {
    const list = getMatches('videos');
    return `<p class="td-count" role="status">${countText(list.length)}</p>
      <div class="td-grid td-video-grid">${list.slice(0,filterState('videos').limit).map(videoTile).join('')}</div>
      ${list.length ? more(list.length,'videos') : empty('videos',files.videos.length)}`;
  }

  function player(row, dv = false) {
    const sources = row.links || {};
    const url = row.status === 'verified'
      ? [sources.tiktok, sources.youtube, sources.instagram].map(embedUrl).find(Boolean)
      : '';
    const cover = image(row.thumbnail || row.cover, field(row,'alt') || title(row), dv ? 'pov' : 'videos', true);
    const play = say('站内播放','Play here');
    const screen = url
      ? `<button type="button" class="td-play-cover" data-action="embed" data-value="${e(url)}"
          aria-label="${play} · ${e(title(row))}">${cover}<span aria-hidden="true">▶</span></button>`
      : cover;
    return `<div class="td-player${dv ? ' td-player-dv' : ''}">
      <div class="td-player-screen">${screen}</div>
      <div class="td-player-bar"><span>${dv ? '<i aria-hidden="true"></i> DV' : 'MEDIA'} / <span data-player-state>STANDBY</span></span>
        ${url ? `<span data-play-label>${say('点击封面播放','Tap cover to play')}</span>
          <button type="button" data-action="stop-embed" hidden>${say('返回封面','Back to cover')}</button>` : ''}
      </div>
      <div class="td-actions">${links(row)}${source(row.url)}</div>
    </div>`;
  }

  function pov() {
    if (view.id) {
      const series = povSeries().find(row => row.id === view.id);
      if (!series) return missing('pov');
      const episodes = series.episodes;
      const index = view.episode ? episodes.findIndex(row => row.id === view.episode) : 0;
      const ep = episodes[index];
      const back = go(linkFor('pov'), say('返回磁带','Back to tapes'));
      if (series.referenceOnly || !episodes.length) return `${back}<h2>${e(title(series))}</h2>${empty('pov',0)}`;
      if (!ep) return missing('pov');
      return `${back}<h2>${e(title(series))}</h2><div class="td-dv-layout">
        <div>${player(ep,true)}<h3>${e(title(ep))}</h3><p>${date(ep)} ${verification(ep)}</p>
        ${pager(episodes[index-1],episodes[index+1],['集','episode'],row => linkFor('pov',series.id,row.id))}</div>
        <ol class="td-episodes">${episodes.map((row,i) => `<li><a href="${linkFor('pov',series.id,row.id)}"
          ${ep.id === row.id ? ' aria-current="page"' : ''}><small>EP ${e(row.number || i + 1)} · ${date(row)}</small>
          <strong>${e(title(row))}</strong></a><div class="td-actions">${links(row)}</div></li>`).join('')}</ol>
      </div>`;
    }
    const list = getMatches('pov');
    return `<p class="td-count" role="status">${countText(list.length)}</p><div class="td-grid">
      ${list.slice(0,filterState('pov').limit).map(cassette).join('')}</div>
      ${list.length ? more(list.length,'pov') : empty('pov',files.pov.length)}`;
  }

  function weverse() {
    const state = filterState('weverse');
    const list = getMatches('weverse');
    const selected = files.weverse.find(row => row.id === view.id);
    if (view.id && !selected) return missing('weverse');
    if (selected && activeRecord !== selected.id) {
      activeRecord = selected.id;
      readerLanguage = 'original';
    }
    const index = list.findIndex(row => row.id === selected?.id);
    const navigationList = index < 0 ? files.weverse : list;
    const selectedIndex = navigationList.findIndex(row => row.id === selected?.id);
    const years = groupBy(list.slice(0,state.limit), row => row.date?.slice(0,4) || '');
    const monthLabel = key => key ? new Intl.DateTimeFormat(document.documentElement.lang,
      {month:'long',timeZone:'UTC'}).format(new Date(key + '-01T00:00:00Z')) : say('日期未注明','Undated');
    const directory = [...years].map(([year,rows]) => {
      const months = groupBy(rows, row => row.date?.slice(0,7) || '');
      return `<section class="td-text-year"><h3>${e(year || say('日期未注明','Undated'))}</h3>
        ${[...months].map(([month,files]) => `<section class="td-text-month">
          ${month ? `<h4>${monthLabel(month)}</h4>` : ''}${noteLinks(files,selected?.id)}</section>`).join('')}</section>`;
    }).join('');
    return `<div class="td-text-layout${selected ? ' td-text-reading' : ''}">
      <div class="td-directory">
        <div class="td-actions">${action('anniversary', 'ON THIS DAY')}
          ${action('random', 'A LETTER FOR TEENY')}</div>
        <p class="td-count" role="status">${countText(list.length)}</p>
        ${directory}
        ${list.length ? more(list.length,'weverse') : empty('weverse',files.weverse.length)}
      </div>
      ${selected ? `<div class="td-reader">${go(linkFor('weverse'), say('返回目录','Back to directory'))}
        ${note(attachments(selected),readerLanguage,favorites.has(selected.id))}
        ${pager(navigationList[selectedIndex-1],navigationList[selectedIndex+1],['封','letter'],row => linkFor('weverse',row.id))}
        </div>` : `<div class="td-letter td-reader-idle" aria-hidden="true">
        <p class="td-overline">FROM. ANTON</p><p>${say('从目录选择一篇帖子。','Select a post from the directory.')}</p>
        </div>`}
      </div>`;
  }

  function resultsMarkup() {
    const kind = view.kind;
    if (kind !== 'search' && !files[kind]) {
      return files[kind] === null
        ? `<div class="td-empty" role="alert">${say('档案暂时无法读取。','These files could not be loaded.')} ${action('retry',say('重试','Retry'))}</div>`
        : `<p class="td-empty" role="status">${say('正在读取文件…','Reading files…')}</p>`;
    }
    if (kind === 'search') return searchView();
    if (kind === 'photos') return photos();
    if (kind === 'videos') return videos();
    if (kind === 'pov') return pov();
    return weverse();
  }

  function redrawResults() {
    const target = section.querySelector('[data-drive-results]');
    if (target) target.innerHTML = resultsMarkup();
    updateStatus();
  }

  function openDialog(heading, content, kind) {
    const dialog = section.querySelector('dialog');
    if (!dialog.open) focusReturn = document.activeElement;
    dialog.innerHTML = `<div class="td-titlebar"><h2 id="td-dialog-title">${e(heading)}</h2>
      ${action('close-dialog','×',`aria-label="${say('关闭','Close')}"`)}</div><div class="td-dialog-body">${content}</div>`;
    activeDialog = kind;
    if (!dialog.open) dialog.showModal();
  }

  function updateLightbox() {
    const row = lightbox.rows[lightbox.index];
    const pos = lightbox.index + 1;
    openDialog(title(row), `${image(row.fullImage || row.image || row.thumbnail, field(row,'alt') || title(row),'photos',true)}
      <div class="td-actions td-lightbox-nav">
        ${action('previous-photo','←',`aria-label="${say('上一张','Previous image')}" ${pos === 1 ? 'disabled' : ''}`)}
        <span>${pos} / ${lightbox.rows.length}</span>
        ${action('next-photo','→',`aria-label="${say('下一张','Next image')}" ${pos === lightbox.rows.length ? 'disabled' : ''}`)}
      </div><p>${date(row)} ${e(field(row,'event'))}</p>
      <p>${e([row.photographer || row.source?.author,row.source?.name,row.rights].filter(Boolean).join(' · '))}</p>
      ${row.note ? `<p>${e(field(row,'note'))}</p>` : ''}${source(row.url)}`, 'photo');
  }

  function showHashDetail() {
    if (view.kind === 'photos' && view.photo && files.photos) {
      const row = files.photos.find(item => item.id === view.photo);
      if (!row) {
        openDialog(say('找不到此照片','Photo not found'), missing('photos'), 'photo');
        return;
      }
      const album = returnFromPhoto && parseDriveHash(returnFromPhoto).id;
      let list = getMatches('photos');
      if (album) list = list.filter(item => albumKey(item) === album);
      if (!list.includes(row)) list = files.photos.filter(item => albumKey(item) === albumKey(row));
      lightbox = {rows:list,index:list.indexOf(row),hash:true};
      updateLightbox();
    }
    if (view.kind === 'videos' && view.id && files.videos) {
      const row = files.videos.find(item => item.id === view.id);
      openDialog(row ? title(row) : say('找不到此视频','Video not found'), row
        ? `${player(row)}<p>${date(row)} ${e(categoryEntries('videos').find(([key]) => key === row.category)?.[1] || '')} ${verification(row)}</p>
          <p>${e([field(row,'account'),...(field(row,'collaborators') || [])].filter(Boolean).join(' · '))}</p>
          ${row.note ? `<p>${e(field(row,'note'))}</p>` : ''}`
        : missing('videos'), 'video');
    }
  }

  function saveScroll() {
    if (lastHash !== null) scrolls.set(lastHash, lastScroll);
  }

  function render({sameRoute = false, ready = false} = {}) {
    if (signal.aborted) return;
    clearTimeout(timeout);
    const hash = location.hash;
    const nextView = parseDriveHash(hash);
    const overlayOnPhoto = nextView.kind === 'photos' && nextView.photo;
    if (overlayOnPhoto && lastHash !== hash && !parseDriveHash(lastHash || '').photo) {
      returnFromPhoto = parseDriveHash(lastHash || '').kind === 'photos' ? lastHash : '#photos';
    }
    const returnView = overlayOnPhoto && parseDriveHash(returnFromPhoto);
    if (returnView?.id) nextView.id = returnView.id;
    const routeChanged = lastHash !== hash;
    if (routeChanged) saveScroll();
    releaseMedia();
    view = nextView;
    lastHash = hash;
    activeDialog = '';
    lightbox = null;
    const kind = view.kind;
    const showFilters = kind && (kind !== 'pov' || !view.id);
    const hasFilters = showFilters && (kind === 'search' || !!files[kind]);
    const content = kind ? windowView(kind, `${hasFilters ? controls(kind,files[kind] || [],filterState(kind)) : ''}
      <div data-drive-results>${resultsMarkup()}</div>`) : desktop();
    main.innerHTML = shell(content,kind,statusCount(kind),countFailed(kind));
    section = main.querySelector('.ton-drive');
    music.updateButtons();
    const offset = routeChanged ? scrolls.get(hash) || (overlayOnPhoto ? scrolls.get(returnFromPhoto) : 0) || 0 : lastScroll;
    if (routeChanged || sameRoute || ready) window.scrollTo({top: offset,behavior:'instant'});
    lastScroll = window.scrollY;
    if (routeChanged && !ready) section.querySelector('h1').focus({preventScroll:true});
    showHashDetail();

  }

  function navigate(hash, replace = false) {
    if (location.hash === hash) return;
    saveScroll();
    const method = replace ? 'replaceState' : 'pushState';
    history[method](history.state, '', hash);
    render();
  }

  function closeDialog() {
    releaseMedia();
    if (activeDialog === 'photo' && view.photo) return navigate(returnFromPhoto || '#photos',true);
    if (activeDialog === 'video' && view.id) return navigate('#videos',true);
    section.querySelector('dialog').close();
    activeDialog = '';
    lightbox = null;
    focusReturn?.focus({preventScroll:true});
  }

  function stepPhoto(delta) {
    if (!lightbox) return;
    const target = lightbox.index + delta;
    if (target < 0 || target >= lightbox.rows.length) return;
    lightbox.index = target;
    if (lightbox.hash) {
      lastHash = linkFor('photos','item',lightbox.rows[target].id);
      history.replaceState(history.state,'',lastHash);
      view.photo = lightbox.rows[target].id;
    }
    updateLightbox();
    const selector = delta < 0 ? '[data-action="previous-photo"]:enabled' : '[data-action="next-photo"]:enabled';
    (section.querySelector(selector) || section.querySelector('[data-action="close-dialog"]'))?.focus({preventScroll:true});
  }

  function startPlayer(button) {
    const playerNode = button.closest('.td-player');
    const screen = playerNode.querySelector('.td-player-screen');
    if (screen.querySelector('iframe')) return;
    mediaRelease ||= music.suspend();
    const frame = document.createElement('iframe');
    const url = new URL(button.dataset.value);
    if (url.hostname !== 'www.instagram.com') url.searchParams.set('autoplay', '1');
    frame.src = url.href;
    frame.title = button.getAttribute('aria-label');
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    button.hidden = true;
    screen.append(frame);
    playerNode.classList.add('td-player-active');
    playerNode.querySelector('[data-player-state]').textContent = 'PLAYER';
    playerNode.querySelector('[data-play-label]').hidden = true;
    playerNode.querySelector('[data-action="stop-embed"]').hidden = false;
    frame.focus({preventScroll:true});
  }

  function stopPlayer(button) {
    const node = button.closest('.td-player');
    node.querySelector('iframe')?.remove();
    node.classList.remove('td-player-active');
    node.querySelector('[data-player-state]').textContent = 'STANDBY';
    node.querySelector('[data-play-label]').hidden = false;
    button.hidden = true;
    const cover = node.querySelector('.td-play-cover');
    cover.hidden = false;
    cover.focus({preventScroll:true});
    releaseMedia();
  }

  function reset() {
    const kind = view.kind;
    const expanded = filterState(kind).expanded;
    delete filters[kind];
    filterState(kind).expanded = expanded;
    render({sameRoute:true});
    section.querySelector('[data-action="reset"]')?.focus();
  }

  function today() {
    const rows = anniversary(files.weverse);
    openDialog('ON THIS DAY', rows.length ? `<p>${rows[0].gap
      ? say('当天无收录。以下为邻近日期的原帖。','There are no records on this date. These posts are from nearby dates.')
      : say('按韩国日期查找的往年今日记录。','Posts from this calendar date in Korea.')}</p><div class="td-search-results">
      ${rows.map(({row}) => go(linkFor('weverse',row.id), `${date(row)} · ${e(title(row))}`)).join('')}</div>`
      : `<p>${say('按韩国日期，今天及前后七天暂无往年记录。','No past posts within seven days of today in Korea.')}</p>`, 'notice');
  }

  function random() {
    const rows = files.weverse || [];
    if (rows.length) navigate(linkFor('weverse',rows[Math.floor(Math.random()*rows.length)].id));
    else openDialog('A LETTER FOR TEENY', `<p>${say('收录第一篇帖子后，就可以在这里随机读信。','A random letter will be available once the first post is archived.')}</p>`,'notice');
  }

  function attachment(index) {
    const row = files.weverse.find(item => item.id === view.id);
    const items = attachments(row).attachments;
    const photos = items.filter(item => item.type === 'image');
    const start = photos.indexOf(items[index]);
    if (start < 0) return;
    lightbox = {rows:photos.map((item,i) => ({...item,id:item.id || 'image-' + i,
      title:field(item,'alt') || title(row),date:item.date || row.date,url:item.url || row.url})),index:start};
    updateLightbox();
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      const button = !signal.aborted && section.querySelector('[data-action="share"]');
      if (button) button.textContent = say('链接已复制','Link copied');
    } catch {
      if (signal.aborted) return;
      openDialog(say('分享链接','Share link'), `<input class="td-share-url" type="url" readonly value="${e(location.href)}">`,'notice');
      section.querySelector('.td-share-url')?.select();
    }
  }

  const actions = {
    'close-dialog':closeDialog, 'previous-photo':() => stepPhoto(-1), 'next-photo':() => stepPhoto(1),
    reset, anniversary:today, random, share,
    info:() => openDialog(say('关于这台电脑','About this computer'),
      '<p class="td-overline">ANTON LEE</p><p>Young, Still Learning.</p><p>03.21.2004 · New Jersey</p>', 'notice'),
    more:() => { filterState(view.kind).limit += sizes[view.kind]; redrawResults(); },
    retry:() => {
      const key = view.kind;
      delete pending[key];
      delete files[key];
      redrawResults();
      request(key).then(() => render({ready:true}));
    },
    'view-mode':button => { filterState('photos').mode = button.dataset.value; redrawResults();
      section.querySelector(`[data-action="view-mode"][data-value="${button.dataset.value}"]`)?.focus({preventScroll:true}); },
    translation:button => { readerLanguage = button.dataset.value; redrawResults();
      section.querySelector(`[data-action="translation"][data-value="${readerLanguage}"]`)?.focus({preventScroll:true}); },
    favorite:() => {
      if (favorites.has(view.id)) favorites.delete(view.id); else favorites.add(view.id);
      try { localStorage.setItem(textFavorites, JSON.stringify([...favorites])); } catch { /* Optional storage. */ }
      redrawResults();
      section.querySelector('[data-action="favorite"]')?.focus({preventScroll:true});
    },
    attachment:button => attachment(Number(button.dataset.value)),
    embed:startPlayer,
    'stop-embed':stopPlayer
  };

  main.addEventListener('click', event => {
    if (!section.contains(event.target)) return;
    const button = event.target.closest('[data-action]');
    if (button) actions[button.dataset.action]?.(button);
    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(anchor.hash);
  }, {signal});
  main.addEventListener('submit', event => {
    if (event.target.matches('.td-filters')) event.preventDefault();
  }, {signal});
  function updateFilter(event) {
    const input = event.target;
    if (!input.closest('.td-filters')) return;
    const state = filterState(view.kind);
    state[input.name] = input.type === 'checkbox' ? input.checked : input.value;
    state.limit = sizes[view.kind];
    clearTimeout(timeout);
    if (input.name === 'q') timeout = setTimeout(redrawResults,120);
    else redrawResults();
  }
  main.addEventListener('input', event => {
    if (event.target.name === 'q') updateFilter(event);
  }, {signal});
  main.addEventListener('change', event => {
    if (event.target.name !== 'q') updateFilter(event);
  }, {signal});
  main.addEventListener('toggle', event => {
    if (event.target.matches('.td-filter-panel')) filterState(view.kind).expanded = event.target.open;
  }, {signal,capture:true});
  main.addEventListener('cancel', event => {
    if (!event.target.closest('.ton-drive')) return;
    event.preventDefault();
    closeDialog();
  }, {signal,capture:true});
  main.addEventListener('error', event => {
    if (!(event.target instanceof HTMLImageElement) || !event.target.closest('.ton-drive')) return;
    const img = event.target;
    img.hidden = true;
    const notice = document.createElement('small');
    notice.className = 'td-image-error';
    notice.textContent = say('图片暂不可用','Image unavailable');
    img.after(notice);
  }, {signal,capture:true});
  document.addEventListener('keydown', event => {
    if (!lightbox || event.target.matches('input, textarea')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }, {signal});
  let touchX, touchY;
  main.addEventListener('touchstart', event => {
    if (!lightbox || !event.target.closest('.td-dialog .td-image')) return;
    ({clientX:touchX,clientY:touchY} = event.changedTouches[0]);
  }, {signal,passive:true});
  main.addEventListener('touchend', event => {
    if (touchX == null) return;
    const {clientX,clientY} = event.changedTouches[0];
    const deltaX = clientX-touchX;
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(clientY-touchY)) stepPhoto(deltaX < 0 ? 1 : -1);
    touchX = null;
  }, {signal,passive:true});
  main.addEventListener('touchcancel', () => { touchX = null; }, {signal,passive:true});
  window.addEventListener('scroll', () => { lastScroll = window.scrollY; }, {signal,passive:true});
  function handleHistory() {
    if (lastHash !== location.hash && location.pathname === site('ton-drive/')) render();
  }
  window.addEventListener('hashchange', handleHistory, {signal});
  window.addEventListener('popstate', handleHistory, {signal});
  document.addEventListener('drive-language', () => render({sameRoute:true}), {signal});

  render();
  const refresh = () => {
    if (!signal.aborted) render({ready:true});
  };
  Promise.all(Object.keys(folders).map(kind => request(kind).then(() => {
    if (!signal.aborted && view.kind === kind && !activeDialog) refresh();
  }))).then(() => {
    if (signal.aborted) return;
    if (view.kind === 'search') redrawResults();
    else if (['weverse','pov'].includes(view.kind) && !activeDialog && !mediaRelease) refresh();
    else updateStatus();
  });

  return () => {
    saveScroll();
    clearTimeout(timeout);
    events.abort();
    releaseMedia();
  };
}
