import { readFile, access } from 'node:fs/promises';
import { canonicalPost, externalUrl } from '../assets/ton-drive/data.js';

const root = new URL('../', import.meta.url);
const ids = new Map();
const posts = new Map();
const errors = [];
const warnings = [];
const totals = {};
const localMedia = new Set();
const duplicateUrls = [];
const collections = ['photos','videos','pov','weverse'];
const photoCategories = ['official','magazine','campaign','on-stage','off-stage','by-anton'];
const videoCategories = ['solo','challenge','collab','others'];
const validId = /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;
const files = new Map();

async function load(path) {
  const items = JSON.parse(await readFile(new URL(path,root), 'utf8'));
  if (!Array.isArray(items)) throw new TypeError(`${path}: 需要 JSON 数组`);
  const seen = new Set();
  for (const [index, row] of items.entries()) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) throw new TypeError(`${path}[${index}]: 需要对象`);
    if (seen.has(row.id)) errors.push(`${path}: 重复 ID ${row.id}`);
    seen.add(row.id);
  }
  return items;
}

function checkId(id, at) {
  if (!validId.test(id || '')) errors.push(`${at}: ID 格式无效`);
  if (ids.has(id)) errors.push(`${at}: ID 与 ${ids.get(id)} 重复`);
  ids.set(id, at);
}

function checkDate(value, at) {
  if (!value) return;
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(+date) || date.toISOString().slice(0,10) !== value) {
    errors.push(`${at}: 日期须为有效的 YYYY-MM-DD`);
  }
}

function checkLink(url, at, platform, register = true, photo = false) {
  if (!url) return;
  if (!externalUrl(url)) {
    errors.push(`${at}: 原帖或来源链接须为有效 HTTPS`);
    return;
  }
  const key = canonicalPost(url);
  const host = new URL(url).hostname.toLowerCase();
  const hosts = { instagram: ['instagram.com','www.instagram.com'], tiktok: ['tiktok.com','www.tiktok.com','vm.tiktok.com','vt.tiktok.com'],
    youtube: ['youtube.com','www.youtube.com','m.youtube.com','youtu.be'], weverse: ['weverse.io','www.weverse.io'] };
  if (platform && !hosts[platform]?.includes(host)) errors.push(`${at}: ${platform} 链接平台不符`);
  if (!register) return;
  const previous = posts.get(key);
  if (previous && previous.at !== at) {
    duplicateUrls.push(key);
    const message = `${at} 与 ${previous.at} 使用同一原帖 ${key}`;
    if (photo && previous.photo) warnings.push(message + '（同帖可包含多张照片，请确认）');
    else errors.push(message);
  } else posts.set(key, {at,photo});
}

function checkMedia(value, at) {
  if (!value) return;
  if (externalUrl(value)) return;
  if (/^assets\/(?!.*(?:\\|%|\.\.))[^\s?#]+$/.test(value)) localMedia.add(value);
  else errors.push(`${at}: 媒体须为 HTTPS 或 assets/ 下的路径`);
}

function record(row, kind, at) {
  checkId(row.id,at);
  checkDate(row.date,at);
  if (row.timeKst && !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(row.timeKst)) errors.push(`${at}: timeKst 须为 24 小时制 HH:mm[:ss]`);
  if (row.status && !['verified','pending','source-only'].includes(row.status)) errors.push(`${at}: 未知核验状态`);
  if (row.category && kind === 'photos' && !photoCategories.includes(row.category)) errors.push(`${at}: 未知照片分类`);
  if (row.category && kind === 'videos' && !videoCategories.includes(row.category)) errors.push(`${at}: 未知视频分类`);
  for (const key of ['image','fullImage','thumbnail','cover']) checkMedia(row[key],at);
  checkLink(row.url, at, null, true, kind === 'photos');
  for (const [platform,url] of Object.entries(row.links || {})) checkLink(url, at, platform);
}

const legacy = (await load('data/photos.json')).filter(row => row.type === 'photo');
for (const name of collections) files.set(name,await load(`data/ton-drive/${name}.json`));
const photos = new Map(legacy.map(row => [row.id,row]));
for (const row of files.get('photos')) photos.set(row.id,{...photos.get(row.id),...row});
files.set('photos',[...photos.values()]);
const originals = new Set(legacy.map(row => row.id));
const videoIds = new Set(files.get('videos').map(row => row.id));
for (const [kind, rows] of files) {
  totals[kind] = rows.length;
  for (const row of rows) {
    const at = `${kind}/${row.id}`;
    record(row,kind,at);
    if (kind === 'pov') {
      if (row.year && !/^\d{4}$/.test(row.year)) errors.push(`${at}: 年份须为四位数字`);
      for (const episode of row.episodes || []) {
        const ep = `${at}/${episode.id}`;
        record(episode,kind,ep);
        if (episode.videoId && !videoIds.has(episode.videoId)) errors.push(`${ep}: 找不到所引用的视频 ${episode.videoId}`);
      }
    }
    if (kind === 'weverse') {
      for (const attachment of row.attachments || []) {
        if (attachment.photoId && !photos.has(attachment.photoId)) errors.push(`${at}: 找不到所引用的照片 ${attachment.photoId}`);
        checkMedia(attachment.image,at);
        checkMedia(attachment.thumbnail,at);
        checkLink(attachment.url,at,null,false);
      }
    }
  }
}

for (const path of localMedia) {
  try { await access(new URL(path,root)); }
  catch { errors.push('本地媒体不存在：' + path); }
}

console.log(JSON.stringify({
  已保留旧照片:originals.size, 档案数量:totals, POV集数:files.get('pov').reduce((n,item) => n + (item.episodes?.length || 0),0),
  核验状态:files.get('videos').reduce((counts,row) => { const key = row.status || 'pending'; counts[key] = (counts[key] || 0) + 1; return counts; },{}),
  重复原帖:duplicateUrls.length, 警告:warnings, 错误:errors
},null,2));
process.exitCode = errors.length ? 1 : 0;
