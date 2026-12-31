let language = 'zh';
try { if (localStorage.getItem('ton-petit-monde-language') === 'en') language = 'en'; }
catch { /* The switch works without storage. */ }

const english = {
  'TON DRIVE · 预览与下载': 'TON DRIVE · Previews & downloads',
  '跳至内容': 'Skip to content', 'Ton Petit Monde 首页': 'Ton Petit Monde home', '主导航': 'Main navigation', '首页': 'Home',
  '版权与联系': 'Rights and contact', 'Ton Petit Monde 开场': 'Ton Petit Monde opening', '点击任意处开始': 'Click anywhere to begin',
  '开启声音': 'Turn sound on', '关闭声音': 'Turn sound off', '播放 BGM': 'Play BGM', '暂停 BGM': 'Pause BGM',
  '翻开收藏册': 'Open the collection', '翻转拍立得': 'Flip the Polaroid',
  '坐在海边弹键盘、仰头望向海浪的人': 'A person playing keys by the sea, looking up at the waves',
  '相册': 'Albums', '直拍': 'Fancams', '音乐': 'Music', '采访': 'Interviews', '个人音乐博客': 'Personal music blog',
  '按日期与活动翻阅影像。': 'Browse photos by date and event.',
  '从歌曲和场合找到想重看的舞台。': 'Find performances by song and event.',
  '个人ost、翻唱、推荐歌单': 'Solo soundtracks, covers and playlists.',
  '杂志、视频与电台里的对话。': 'Conversations in print, on video and on the radio.',
  '中文字幕版': 'Chinese subtitles',
  '标签': 'Tags', '查看原链接': 'Open original',
  '筛选记录': 'Filter records', '歌曲': 'Song', '场合': 'Event', '活动': 'Event', '日期': 'Date',
  '全部歌曲': 'All songs', '全部场合': 'All events', '全部活动': 'All events', '全部日期': 'All dates',
  '清除筛选': 'Clear filters', '目前没有舞台记录。': 'No performances have been added yet.',
  '相册等候第一张照片': 'The album awaits its first photo',
  '取得作者许可或确认可转载授权后，照片会按活动和日期整理在这里。': 'Photos will appear here by date and event once permission has been confirmed.',
  '了解收录与授权': 'About the archive and permissions', '没有符合条件的记录。': 'No records match these filters.', '关闭': 'Close',
  '关于这个小世界的一封信。': 'A letter about this little world.',
  'Ton Petit Monde是关于ANTON的成长记录。我们按日期和标签整理公开作品与活动，保留出处，方便日后回看，也让读者能找到原作者。':
    'Ton Petit Monde follows ANTON’s growth. We organize publicly released work and appearances by date and tag, with sources so you can revisit the originals and find their creators.',
  '收录与致谢': 'Archive and credits',
  '感谢创作者、摄影师和官方发布频道。每条记录附上平台、作者和原链接；音乐与视频使用原平台嵌入或链接。饭拍照片和直拍须取得作者许可，照片仅在确认授权后展示。档案的范围限于公开作品与活动。':
    'Thank you to the creators, photographers and official channels. Records credit the platform and creator and link to the original. Music and video use the original platform. Fan photos and fancams require the creator’s permission. This archive covers public work and appearances.',
  '微博': 'Weibo', '联系站务': 'Contact the archive',
  '收录 ANTON 的公开舞台直拍，按歌曲、场合和日期查找。': 'Browse public ANTON fancams by song, event and date.',
  '按日期和活动整理的相册。点击照片可查看大图。': 'Photos by date and event. Select a photo to enlarge it.',
  '正在读取舞台…': 'Loading performances…',
  '档案记录': 'Archive records', '正在读取档案…': 'Loading the archive…',
  'TON-AIR 节目': 'TON-AIR episodes', '正在读取节目…': 'Loading episodes…',
  '找不到这一页': 'Page not found', '返回首页': 'Back to home',
  '暂时无法读取档案。请刷新页面重试。': 'The archive could not load. Refresh the page to try again.',
  '查阅杂志、视频和电台采访。': 'Browse interviews from magazines, video and radio.',
  '目前没有采访记录。': 'No interviews have been added yet.',
  '音乐档案': 'Music archive', '目前没有音乐记录。': 'No music records have been added yet.'
};
export const isEnglish = () => language === 'en';
export const t = (source) => isEnglish() ? english[source] ?? source : source;
export function toggleLanguage() {
  language = isEnglish() ? 'zh' : 'en';
  try { localStorage.setItem('ton-petit-monde-language', language); }
  catch { /* The switch works without storage. */ }
}

const originals = new WeakMap();
export function translateTree(root) {
  const nodes = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    if (node.nodeType === Node.TEXT_NODE) {
      const trimmed = node.data.trim();
      if (Object.hasOwn(english, trimmed)) originals.set(node, trimmed);
      if (originals.has(node)) node.data = t(originals.get(node));
    } else {
      for (const name of ['aria-label', 'alt']) {
        const attr = node.getAttributeNode(name);
        if (!attr) continue;
        if (Object.hasOwn(english, attr.value)) originals.set(attr, attr.value);
        if (originals.has(attr)) attr.value = t(originals.get(attr));
      }
    }
  }
}

export function updateLanguageChrome() {
  document.documentElement.lang = isEnglish() ? 'en' : 'zh-CN';
  translateTree(document.body);
  const button = document.querySelector('.language-toggle');
  button.textContent = isEnglish() ? '中文' : 'EN';
  button.lang = isEnglish() ? 'zh-CN' : 'en';
  button.setAttribute('aria-label', isEnglish() ? '切换到中文' : 'Switch to English');
  const prompt = document.querySelector('.intro-enter [lang="en"]');
  if (prompt) prompt.hidden = isEnglish();
}
