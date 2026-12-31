import { site } from '../paths.js';
import { isEnglish } from '../i18n.js';

export const folders = {
  photos: ['TON.JPG', '相册', 'Photos', "ANTON’S CAMERA ROLL"],
  videos: ['TON.MP4', '视频', 'Videos', "ANTON’S VIDEO LIBRARY"],
  pov: ['TON.POV', "ANTON’S POV", "ANTON’S POV", 'The world through ANTON’s eyes.'],
  weverse: ['TON.TEXT', 'Weverse', 'Weverse', 'FROM. ANTON']
};
export const say = (zh, en) => isEnglish() ? en : zh;
export const field = (row, key) => (isEnglish() && row[`${key}_en`]) || row[key] || row[`${key}_en`] || '';
export const escape = (value) => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
export const idPart = (value) => encodeURIComponent(value);
export const order = (a, b) => (b.date || '').localeCompare(a.date || '') ||
  (b.timeKst || '').localeCompare(a.timeKst || '') || a.id.localeCompare(b.id);

const categories = {
  photos: {official: ['官方照片','Official'], magazine: ['杂志写真','Magazine'], campaign: ['品牌广告','Campaign'],
    'on-stage': ['舞台照片','On Stage'], 'off-stage': ['活动与日常','Off Stage'], 'by-anton': ['ANTON拍摄','By Anton']},
  videos: {solo: ['个人','Solo'], challenge: ['Challenge','Challenge'], collab: ['合作','Collab'], others: ['其他','Others']}
};
export const categoryEntries = (kind) => Object.entries(categories[kind] || {}).map(([key, labels]) => [key, say(...labels)]);
export const categoryLabel = (kind, key) => categoryEntries(kind).find(([value]) => value === key)?.[1] || key || '';
export const platforms = {douyin: '抖音', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube Shorts', weverse: 'Weverse'};

export function externalUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

export function assetUrl(value) {
  if (typeof value !== 'string' || !value) return '';
  if (/^assets\/(?!.*(?:\\|%|\.\.))[^\s?#]+$/.test(value)) return site(value);
  return externalUrl(value);
}

export function canonicalPost(value) {
  const safe = externalUrl(value);
  if (!safe) return '';
  const url = new URL(safe);
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  const path = url.pathname.replace(/\/+$/, '');
  if (host === 'instagram.com') {
    const code = path.match(/^\/(?:[^/]+\/)?(?:p|reels?|tv)\/([\w-]+)$/)?.[1];
    if (code) return 'instagram.com/post/' + code;
  }
  if (host === 'tiktok.com') {
    const code = path.match(/\/(?:video|photo)\/(\d+)/)?.[1];
    if (code) return 'tiktok.com/video/' + code;
  }
  if (host === 'youtu.be' || host === 'youtube.com') {
    const code = host === 'youtu.be' ? path.slice(1) : url.searchParams.get('v') || path.match(/^\/(?:shorts|embed)\/([\w-]+)$/)?.[1];
    if (/^[\w-]{11}$/.test(code || '')) return 'youtube.com/watch/' + code;
  }
  return host + (host === 'weverse.io' ? path.replace(/^\/(en|ko|ja|zh-hans|zh-hant)(?=\/)/i, '') : path);
}

export function embedUrl(value) {
  const key = canonicalPost(value);
  if (/^youtube\.com\/watch\/[\w-]{11}$/.test(key)) return 'https://www.youtube-nocookie.com/embed/' + key.split('/').at(-1) + '?playsinline=1&rel=0';
  if (/^tiktok\.com\/video\/\d+$/.test(key)) return 'https://www.tiktok.com/player/v1/' + key.split('/').at(-1) + '?autoplay=0';
  if (/^instagram\.com\/post\/[\w-]+$/.test(key)) {
    const format = new URL(value).pathname.includes('/reel') ? 'reel' : 'p';
    return 'https://www.instagram.com/' + format + '/' + key.split('/').at(-1) + '/embed/';
  }
  return '';
}

export function parseDriveHash(hash) {
  const [kind, id, episode] = hash.slice(1).split('/').map(part => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  const photo = kind === 'photos' && id === 'item' && episode;
  return Object.hasOwn(folders, kind) || kind === 'search'
    ? { kind, id: photo ? '' : id, episode, photo }
    : { kind: '' };
}

export function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const name = key(row);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(row);
  }
  return groups;
}

export function albumKey(row) {
  return row.albumId || `${row.date || 'undated'}:${row.event || row.id}`;
}

export const fileName = (row) => row.fileName || `${(row.date || '').slice(2).replaceAll('-', '') || row.id}${row.dayIndex ? '_' + String(row.dayIndex).padStart(2, '0') : ''}.txt`;
export function nameTexts(rows) {
  for (const day of groupBy(rows, row => row.date).values()) {
    if (day.length < 2) continue;
    [...day].sort((a, b) => (a.timeKst || '').localeCompare(b.timeKst || '') || a.id.localeCompare(b.id))
      .forEach((row, index) => { if (!row.dayIndex) row.dayIndex = index + 1; });
  }
}

const norm = (value) => String(value ?? '').normalize('NFKC').toLowerCase();
export function searchIndex(row) {
  const keys = ['id','title','title_zh','title_en','event','event_en','date','account','account_en',
    'city','city_en','note','note_en','original','summary','summary_en','tags','tags_en','collaborators','collaborators_en','fileName'];
  return norm(keys.map(key => row[key]).concat(Object.values(row.translations || {}),
    Object.values(row.links || {}), row.source?.author, row.source?.name).flat().join(' '));
}
export const queryTerms = (value) => norm(value).trim().split(/\s+/).filter(Boolean);

export function filterRows(rows, criteria, favorites) {
  const terms = queryTerms(criteria.q);
  const result = rows.filter(row =>
    (!criteria.year || (row.year || row.date?.slice(0, 4)) === criteria.year) &&
    (!criteria.month || row.date?.slice(5, 7) === criteria.month) &&
    (!criteria.category || row.category === criteria.category) &&
    (!criteria.event || row.event === criteria.event) &&
    (!criteria.city || row.city === criteria.city) &&
    (!criteria.collaborator || row.collaborators?.includes(criteria.collaborator)) &&
    (!criteria.account || row.account === criteria.account) &&
    (!criteria.platform || Boolean(externalUrl(row.links?.[criteria.platform]))) &&
    (!criteria.favorites || favorites.has(row.id)) &&
    terms.every(term => row.search.includes(term)));
  return criteria.sort === 'old' ? result.reverse() : result;
}

export function anniversary(rows, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now).map(({type,value}) => [type,value]));
  const position = (month, day) => Date.UTC(2000, Number(month) - 1, Number(day)) / 86400000;
  const current = position(parts.month, parts.day);
  const records = rows.filter(row => /^\d{4}-\d{2}-\d{2}$/.test(row.date || '') && row.date.slice(0, 4) < parts.year)
    .map(row => {
      const distance = Math.abs(position(row.date.slice(5, 7), row.date.slice(8)) - current);
      return {row, gap: Math.min(distance, 366 - distance)};
    }).sort((a, b) => a.gap - b.gap || order(a.row, b.row));
  return records.filter(record => record.gap === records[0]?.gap && record.gap <= 7).slice(0, 6);
}

async function read(path) {
  const response = await fetch(site(path));
  if (!response.ok) throw new Error('Cannot load ' + path);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new TypeError('Expected an archive array');
  return rows;
}

export async function loadFolder(kind) {
  const [rows, legacy] = await Promise.all([
    read(`data/ton-drive/${kind}.json`), kind === 'photos' ? read('data/photos.json') : []
  ]);
  const merged = new Map(legacy.filter(row => row.type === 'photo').map(row => [row.id, {...row}]));
  for (const row of rows) {
    if (row.id) merged.set(row.id, {...merged.get(row.id), ...row});
  }
  const files = [...merged.values()];
  if (kind === 'weverse') nameTexts(files);
  return files.map(row => {
    if (kind === 'videos') row.status ||= 'pending';
    if (kind === 'pov') {
      row.episodes = (row.episodes || []).map(episode => (
        episode.status || episode.videoId ? episode : {...episode, status:'pending'}
      )).sort((a, b) =>
        (Number(a.number) || Infinity) - (Number(b.number) || Infinity) || order(a, b));
      row.date ||= [...row.episodes].sort(order)[0]?.date || '';
      row.year = String(row.year || row.date.slice(0, 4));
    }
    row.search = searchIndex(row) + (row.episodes ? row.episodes.map(searchIndex).join(' ') : '');
    return row;
  }).sort(order);
}
