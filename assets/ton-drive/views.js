import { folders, say, field, escape as e, idPart, categoryLabel, platforms, assetUrl, externalUrl, fileName } from './data.js';
import { icon } from './icons.js';

export function linkFor(kind = '', id, episode) {
  return '#' + [kind || 'desktop', id, episode].filter(Boolean).map(idPart).join('/');
}
export const folderName = kind => folders[kind]?.[0] || say('档案搜索', 'Archive search');
export const folderLabel = kind => say(folders[kind][1], folders[kind][2]);
export const countText = n => say(`${n} 条记录`, `${n} ${n === 1 ? 'record' : 'records'}`);
export const title = row => field(row, 'title') || row.title_zh || row.id;
export const date = row => row.date ? `<time datetime="${e(row.date)}">${e(row.date)}</time>` : '';
export const action = (name, text, attrs = '') => `<button class="td-button" type="button" data-action="${name}" ${attrs}>${text}</button>`;
export const go = (hash, label, attrs = '') => `<a class="td-button" href="${hash}" ${attrs}>${label}</a>`;

export function desktop() {
  return `<div class="td-wallpaper">
    <div class="td-desktop-head">
      <div>
        <p class="td-overline"><span aria-hidden="true">✦</span> ANTON’S PERSONAL COMPUTER</p>
        <h1 id="td-title" tabindex="-1">TON DRIVE<span aria-hidden="true">.</span></h1>
        <p class="td-motto" lang="en">ANTOOON NETWORK :P</p>
      </div>
      <dl class="td-device" lang="en"><div><dt>User</dt><dd>antinitonny</dd></div><div><dt>Device</dt><dd>nugu6000</dd></div><div><dt>Location</dt><dd>New Jersey</dd></div></dl>
    </div>
    <div class="td-shortcuts" aria-label="${say('档案文件夹','Archive folders')}">
      ${Object.keys(folders).map(kind => `<a class="td-folder td-folder-${kind}" href="${linkFor(kind)}">
        ${icon(kind, true)}<strong>${folderName(kind)}</strong><span>${folderLabel(kind)}</span>
      </a>`).join('')}
    </div>
    <div class="td-desktop-foot">
      ${action('info', `${icon('info')}<span>${say('关于这台电脑','About this computer')}</span>`)}
      <span class="td-pet" aria-hidden="true">${icon('pet')}</span>
    </div>
  </div>`;
}

export function shell(content, kind, count, failed) {
  return `<section class="ton-drive" aria-labelledby="td-title">
    <div class="td-computer">
      <div class="td-bezel-top"><span lang="en">✦ &nbsp; TON PETIT MONDE</span><span aria-hidden="true" class="td-camera"></span><span lang="en">nugu6000</span></div>
      <div class="td-screen">
        ${content}
        <div class="td-taskbar">
          <span class="td-location"><i aria-hidden="true"></i>${kind ? folderName(kind) : say('桌面','Desktop')}</span>
          <span data-drive-total>${count == null ? failed ? say('部分资料读取失败','Some files could not load') : say('正在读取…','Reading files…') : countText(count)}</span>
          <div class="td-task-tools">
            <a href="${linkFor('search')}" title="${say('搜索档案','Search archive')}" aria-label="${say('搜索档案','Search archive')}">${icon('search')}</a>
            <button class="bgm-toggle td-sound" data-bgm-icon type="button" aria-controls="opening-bgm" aria-pressed="false" aria-label="${say('播放 BGM','Play BGM')}">${icon('sound')}</button>
          </div>
          <time lang="en">03:21 PM</time>
        </div>
      </div>
      <div class="td-bezel-bottom"><i aria-hidden="true"></i><span lang="en">PERSONAL ARCHIVE</span><span class="td-speaker" aria-hidden="true"></span></div>
    </div>
    <dialog class="td-dialog" aria-labelledby="td-dialog-title"></dialog>
  </section>`;
}

export function windowView(kind, content) {
  return `<div class="td-window td-window-${kind}">
    <div class="td-titlebar"><span aria-hidden="true">✦</span><span>TON DRIVE / ${folderName(kind)}</span>
      ${go(linkFor(), `<span aria-hidden="true">×</span>`, `aria-label="${say('关闭并返回桌面','Close and return to desktop')}"`)}
    </div>
    <div class="td-window-body">
      <div class="td-folder-nav">
        ${go(linkFor(), say('桌面','Desktop'))}
        ${Object.keys(folders).map(key => go(linkFor(key), folderName(key), key === kind ? 'aria-current="page"' : '')).join('')}
      </div>
      <header class="td-window-head"><p class="td-overline">${kind === 'search' ? 'TON DRIVE' : folders[kind][3]}</p>
        <h1 id="td-title" tabindex="-1">${folderName(kind)}</h1></header>
      ${content}
    </div>
  </div>`;
}

export function image(value, alt, kind, eager = false) {
  const url = assetUrl(value);
  return `<span class="td-image td-image-${kind}">${icon(kind)}
    ${url ? `<img src="${e(url)}" alt="${e(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">` : ''}</span>`;
}
export function source(value, text = say('查看原帖','Open original')) {
  const url = externalUrl(value);
  return url ? `<a class="td-button" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(text)}</a>` : '';
}
export function links(row) {
  return Object.entries(platforms).map(([key, name]) => source(row.links?.[key], key === 'douyin' ? say(name,'Douyin') : name)).join('')
    + source(row.sourceLink, say('资料出处','Reference'));
}
export const verification = row => row.shortLinkPending
  ? `<small class="td-tag">${say('TikTok 短链待核','TikTok link pending')}</small>`
  : row.status && row.status !== 'verified' ? `<small class="td-tag">${
  row.status === 'source-only' ? say('仅有资料出处','Source only') : say('待核验','Pending verification')}</small>` : '';

export function photoAlbum(key, photos) {
  const first = photos[0];
  const name = field(first, 'event') || title(first);
  const times = [photos[0]?.date, photos.at(-1)?.date].filter(Boolean).sort();
  return `<a class="td-album td-card" href="${linkFor('photos', key)}">
    ${image(first.thumbnail || first.image, field(first, 'alt') || name, 'photos')}
    <strong>${e(name)}</strong><small>${e([...new Set(times)].join(' — '))} · ${countText(photos.length)}</small></a>`;
}

export function photoTile(row) {
  return `<article class="td-card td-photo">
    <a href="${linkFor('photos', 'item', row.id)}" aria-label="${e(title(row))}">
      ${image(row.thumbnail || row.image, field(row, 'alt') || title(row), 'photos')}
      <strong>${e(title(row))}</strong></a>
    <small>${date(row)} ${e(categoryLabel('photos', row.category))}</small>
  </article>`;
}

export function videoTile(row) {
  return `<article class="td-card td-video">
    <a href="${linkFor('videos', row.id)}" aria-label="${e(title(row))}">
      ${image(row.thumbnail || row.cover, field(row, 'alt') || title(row), 'videos')}
      <strong>${e(title(row))}</strong></a>
    <small>${date(row)} ${e(categoryLabel('videos', row.category))} ${verification(row)}</small>
    <p>${e((field(row, 'collaborators') || []).join(' · '))}</p>
    <div class="td-actions">${links(row)}</div>
  </article>`;
}

export function cassette(row) {
  const dates = row.episodes.map(ep => ep.date).filter(Boolean).sort();
  return `<a class="td-cassette td-card" href="${linkFor('pov', row.id)}">
    <span class="td-cassette-label"><strong>${e(title(row))}</strong><small>${e(row.year)} · ${row.episodes.length} EP</small></span>
    <span class="td-reels" aria-hidden="true"><i></i><i></i></span>
    <small>MiniDV ${e([...new Set([dates[0], dates.at(-1)].filter(Boolean))].join(' — '))}</small>
  </a>`;
}

export function noteLinks(rows, selected) {
  return rows.map(row => `<a class="td-text-file" href="${linkFor('weverse', row.id)}"${row.id === selected ? ' aria-current="page"' : ''}>
    ${icon('weverse')}<span><strong>${e(fileName(row))}</strong><small>${e((field(row, 'summary') || row.original || title(row)).split('\n')[0].slice(0, 95))}</small></span></a>`).join('');
}

export function note(row, language, favorite) {
  const originals = {original: row.original, zh: row.translations?.zh, en: row.translations?.en};
  const labels = {original: say('原文','Original'), zh: '中文', en: 'English'};
  const languages = Object.keys(originals).filter(key => originals[key]);
  const selected = originals[language] ? language : languages[0];
  const body = originals[selected];
  const attachments = row.attachments || [];
  return `<article class="td-letter">
    <header><p class="td-overline">FROM. ANTON</p><h2>${e(title(row) === row.id ? fileName(row) : title(row))}</h2>
      <p>${date(row)} ${e(row.timeKst || '')} ${row.timeKst ? 'KST' : ''}</p></header>
    <div class="td-actions">
      ${languages.map(key => action('translation', labels[key], `data-value="${key}" aria-pressed="${key === selected}"`)).join('')}
      ${action('favorite', favorite ? say('★ 已收藏','★ Saved') : say('☆ 收藏','☆ Save'), `aria-pressed="${favorite}"`)}
      ${action('share', say('复制链接','Copy link'))}
      ${source(row.url || row.links?.weverse, say('Weverse 原帖','Weverse original'))}
    </div>
    ${body ? `<p class="td-letter-body" lang="${e(selected === 'original' ? row.language || '' : selected)}">${e(body)}</p>` : ''}
    <div class="td-attachments">${attachments.map((attachment, index) =>
      (attachment.type === 'image' || attachment.photoId)
        ? `<button type="button" class="td-attachment" data-action="attachment" data-value="${index}" aria-label="${say('查看图片附件','View attached image')}">${image(attachment.thumbnail || attachment.image, field(attachment, 'alt'), 'photos')}</button>`
        : source(attachment.url, say('打开视频附件','Open video attachment'))).join('')}</div>
    ${row.tags?.length ? `<p class="td-tags">${e(row.tags.join(' · '))}</p>` : ''}
    ${row.note ? `<p class="td-tags">${e(field(row, 'note'))}</p>` : ''}</article>`;
}
