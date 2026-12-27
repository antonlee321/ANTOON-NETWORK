# TON DRIVE 中文维护说明

TON DRIVE 使用原站的静态 HTML、原生 JavaScript 和 JSON。源码基于 GitHub 仓库 `antonlee321/ANTOON-NETWORK` 的 `c6d23a0`。根目录就是 GitHub Pages 的发布目录，保留相对路径。新页面使用 `/ANTOON-NETWORK/ton-drive/`，旧 `/ANTOON-NETWORK/photos/` 会转入 `#photos`，旧照片 ID 锚点会转入相应的图片查看器。

## 新增档案

1. 打开对应 JSON 文件，在数组中新增对象。同一条记录后续更新时保留原 ID。建议 ID 使用小写英文字母、数字、连字符。线上使用到的 ID 也用于分享链接。
2. 日期使用 `YYYY-MM-DD`。有准确发布时间时，使用韩国当地时间填入 `timeKst`，格式为 `HH:mm` 或 `HH:mm:ss`。不明的日期、时间、翻译和封面可省略。
3. 图片可放在 `assets/ton-drive/media/`，JSON 填仓库根目录相对路径。列表使用 `thumbnail`，大图使用 `fullImage` 或 `image`。也可填写经允许使用的 HTTPS 图片地址。尽量提供 `alt` 和 `alt_en`。
4. 在仓库目录运行 `node tools/check_ton_drive.mjs`（建议 Node.js 22+）。它会报告条数、重复 ID、已知平台的重复原帖、引用错误和缺失的本地媒体文件。该命令不会联网试播，也不会改写数据。
5. 本地可在仓库的上一级运行 `python3 -m http.server 8000`，然后打开 `http://127.0.0.1:8000/ANTOON-NETWORK/ton-drive/`。如果网站解压目录有其他名称，把 URL 中的目录名换成实际名称。模块和 JSON 需从 HTTP 访问。
6. 未来发布时，将项目文件放到 GitHub Pages 已配置的发布目录。需要将本次变更合入自己选定的分支。本次只修改本地分支并打包。

## 数据文件对应关系

| 文件 | 用途 |
| --- | --- |
| `data/photos.json` | 原有 Excel 导入器继续写入的照片档案。TON.JPG 也会读取这里。 |
| `data/ton-drive/photos.json` | 新照片，也可为旧照片补充分类、相册 ID 等字段。相同 ID 的两份照片按字段合并。 |
| `data/ton-drive/videos.json` | TON.MP4 的个人视频索引。 |
| `data/ton-drive/pov.json` | TON.POV 的磁带系列与集数。 |
| `data/ton-drive/weverse.json` | TON.TEXT 的原文、翻译及附件。 |

下面是单个对象的填写结构。示例 ID、标题和路径只是字段说明，不属于 ANTON 档案，也没有写进线上数据。请在填写后换成真实、已核验的内容。

### TON.JPG 照片

```json
{
  "id": "replace-with-photo-id",
  "date": "2025-03-21",
  "title": "在此填写照片标题",
  "title_en": "English title",
  "event": "活动名称",
  "event_en": "Event name",
  "albumId": "replace-with-album-id",
  "category": "official",
  "thumbnail": "assets/ton-drive/media/your-thumbnail.webp",
  "image": "assets/ton-drive/media/your-photo.webp",
  "alt": "照片的内容描述",
  "alt_en": "Description of the photo",
  "source": { "author": "摄影师或账号", "name": "原始平台" },
  "photographer": "摄影师署名",
  "url": "",
  "rights": "author-permission",
  "tags": ["关键词"]
}
```

`category` 可填 `official`、`magazine`、`campaign`、`on-stage`、`off-stage`、`by-anton`。同一活动可使用同一个 `albumId` 跨日期合并。旧照片没写 `albumId` 时会按拍摄日期、活动名称分组。示例里的空 `url` 不会生成按钮，有原帖时再填写。只加入已确认可展示的照片。

### TON.MP4 视频

```json
{
  "id": "replace-with-video-id",
  "date": "2025-03-21",
  "title": "官方原文标题",
  "title_zh": "中文标题（可省略）",
  "title_en": "English title",
  "category": "collab",
  "account": "官方发布账号",
  "collaborators": ["合作对象"],
  "collaborators_en": ["Collaborator"],
  "thumbnail": "assets/ton-drive/media/your-portrait-cover.webp",
  "status": "pending",
  "links": {},
  "note": "核验说明"
}
```

`category` 可填 `solo`、`challenge`、`collab`、`others`。确认是同一内容跨平台发行时，把真实 HTTPS 原帖填入同一对象的 `links.instagram`、`links.tiktok` 或 `links.youtube`。不同剪辑用不同 ID。没有的平台直接省略。已确认可播放用 `verified`，待核验用 `pending`，仅有资料线索用 `source-only`。`url` 可留作额外来源链接。待核验记录仍可保留链接，只有已核验素材显示站内播放器入口。播放器由用户主动加载，原平台链接一直可用。

查重会规范化追踪参数和部分平台的同帖路径。Instagram 与 TikTok 等不同平台之间无法靠 URL 判断画面是否相同，合并前由维护者对照内容。TikTok 短链建议在人工核验时替换为展开后的原帖地址。

### TON.POV 旅行系列

```json
{
  "id": "replace-with-series-id",
  "title": "真实旅行或活动名称",
  "title_en": "Series name",
  "city": "城市",
  "city_en": "City",
  "year": "2025",
  "episodes": [
    {
      "id": "replace-with-unique-episode-id",
      "number": 1,
      "title": "官方原文标题",
      "date": "2025-03-21",
      "status": "pending",
      "links": {}
    }
  ]
}
```

集数用数字字段 `number` 排列。不同年份的同一城市使用不同系列 ID。集数也可用 `videoId` 引用已存在的 TON.MP4 视频，集数中只填独立的 `id`、`number` 和 `videoId` 即可。底部路径可分享，例如 `#pov/series-id/episode-id`。只录入 ANTON 本人拍摄的 POV。

### TON.TEXT Weverse

```json
{
  "id": "replace-with-post-id",
  "date": "2025-03-21",
  "timeKst": "15:21",
  "language": "ko",
  "original": "此处粘贴已确认的公开原文。",
  "translations": { "zh": "已完成的中文翻译" },
  "attachments": [
    { "type": "image", "photoId": "replace-with-photo-id" }
  ],
  "url": "",
  "tags": ["主题"],
  "note": "档案备注"
}
```

段落换行在 JSON 字符串中用 `\n`。没有的翻译直接省略，`translations.en` 只在有已确认英文翻译时填写。图片附件也可用 `image`、`thumbnail`、`alt` 直接填写，视频附件用 `{"type":"video","url":"真实 HTTPS 视频原帖"}`。同一天多篇时，可用 `fileName` 或 `dayIndex` 固定显示名。收藏保存在访客本机。往年今日使用韩国时区，若当天无收录则最多查前后七天，并标明原帖实际日期。

## 兼容及维护

- 顶部导航采用本次指定的六项。Interviews 的页面、原路由和数据仍保留，可直接访问 `/ANTOON-NETWORK/interviews/`。
- 新页面的样式使用 `.ton-drive` 作用域和 `.ton-drive-page` 页面类。四个文件夹的链接用 Hash，静态托管无需重写规则。
- 列表分批显示，图片使用原生懒加载，媒体窗口只加载手动选择的一个播放器。数据文件当前按四个文件夹拆分，增加记录无需修改页面代码。
- 可选地图与随机视频彩蛋本版未加入。四个正式数据源为空，生产页面不会将视觉装饰或测试数据标为档案。

## 本次文件清单

| 新增或修改 | 路径 |
| --- | --- |
| 新增静态入口与旧页兼容 | `ton-drive/index.html`、`photos/index.html` |
| 新增界面、读档和原创新素材 | `assets/ton-drive/drive.js`、`views.js`、`data.js`、`icons.js`、`drive.css`、`coast.webp` |
| 新增四类可追加的数据 | `data/ton-drive/photos.json`、`videos.json`、`pov.json`、`weverse.json` |
| 接入原有路由、导航、首页和音频 | `assets/app.js`、`background-music.js`、`home-flight.js`、`mobile-nav.js`、`style.css` |
| 更新原有页面顶部导航 | `index.html`、`ton-air/index.html`、`stage/index.html`、`music/index.html`、`interviews/index.html`、`about/index.html` |
| 新增验证和说明 | `tools/check_ton_drive.mjs`、`TON-DRIVE-维护说明.md` |

## 导入结果与验证范围

| 项目 | 结果 |
| --- | --- |
| 原 Photos 数据 | 原 `data/photos.json` 有 0 条，文件保留原样。使用隔离数据验证了旧 ID、归组和按同 ID 补充字段。 |
| 视频与 POV | 未找到 `ANTON_IG_TikTok.html`。新增数据各为 0 条。未推定普通团体视频为个人视频。 |
| Weverse | 未提供已整理的 ANTON 个人帖与授权附件，新增 0 条。 |
| 重复检查 | 正式 TON DRIVE 数据中 0 个重复原帖，0 个无效引用。已用隔离数据确认同一 Instagram 帖子的不同路径与追踪参数会被识别。 |
| 旧站回归 | 原有 55 条 Stage 和 4 集 TON-AIR 的数据文件保持原样。Chromium 检查了首页入口、Stage、TON-AIR、Music、About、Interviews。 |
| 浏览器验证 | Chromium 使用 `/ANTOON-NETWORK/` 子目录验证 375、390、430、1440px 布局与链接。隔离数据验证图片翻页、筛选与排序、POV 切换及前进后退、Weverse 原文与翻译、收藏、KST 往年今日、随机信件、BGM 暂停和恢复。 |
| 外部平台 | 原帖按钮和官方播放器地址经过生成与跳转检查。外部网络在自动化测试中被隔离，因此未验证 IG、TikTok、YouTube 或 Weverse 的线上播放与登录状态。 |

桌面背景是为 TON DRIVE 创建的海边氛围图，不是 ANTON 的个人档案照片。待补素材为可核验的原帖索引、可展示的照片和封面，以及 Weverse 原文、翻译和附件。
