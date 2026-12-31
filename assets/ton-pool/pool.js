const API = ''; // 由部署者配置 HTTPS 服务地址，不带末尾斜线
export function mountPool(main) {
  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  const life = new AbortController();
  const { signal } = life;
  main.replaceChildren(host);
  const bgm = document.querySelector('.bgm-fixed');
  const originalParent = bgm.parentNode,
    next = bgm.nextSibling;
  main.append(bgm);
  root.innerHTML = `<link rel="stylesheet" href="${new URL('./pool.css', import.meta.url)}"><article><canvas aria-hidden=true></canvas><div class=ropes></div><section><small>TON POOL　✦　03 / 21</small><h1>Little Bubbles</h1><p id="hint"></p><div id="status" role=status></div></section><div id="field"></div><nav></nav></article>
<footer><span>NEW JERSEY　✦　LANE 03</span><span>TO. ANTON　 /　 03:21</span><select aria-label="Language" id="lang"><option>中文</option><option>EN</option><option>한국어</option><option>日本語</option></select></footer>
<dialog aria-labelledby="caption"><div class=row><small id="caption"></small><button class=close aria-label="Close">×</button></div><div id="body"></div><p id="msg" role=alert></p></dialog>
`;
  const $ = (s) => root.querySelector(s),
    D = $('dialog'),
    B = $('#body'),
    L = $('#lang'),
    F = $('#field');
  const captions = [
    '轻触气泡，读一封写给灿荣的信。|写留言|随机读|我的|全部|本机预览 · 含示例留言，不会公开|昵称（留空匿名）|想对灿荣说的话…|允许提琴将留言与署名用于生日企划（选填）|放入泳池|匿名|删除|举报|还没有留言|确认删除这条留言？|已收到举报|已保存到本机|已送审，通过后公开|待审核|暂未公开|网络异常或操作频繁，请稍后重试|选择气泡|示例|仅此浏览器可管理自己的留言，清除数据会失去权限。|留言|预览举报仅在本机隐藏示例|请先写下留言|本次仅临时保存|审核后公开，请勿填写隐私信息。|返回',
    'Tap a bubble to read a letter to Anton.|Write|Random|Mine|All|Local demo · samples only, no public posting|Name (optional)|Dear Anton…|Allow CelloNote to use my message and signature for the birthday project (optional)|Release bubble|Anonymous|Delete|Report|No messages yet|Delete this message?|Report received|Saved locally|Submitted for review|Pending|Not public|Connection or rate limit error. Try later.|Choose a bubble|Sample|Manage your letters in this browser only. Clearing data removes access.|letters|Sample hidden locally only|Write a message first|Saved for this session only|Public after approval. Avoid private details.|Back',
    '버블을 눌러 찬영이에게 쓴 편지를 읽어 보세요.|편지 쓰기|랜덤|내 편지|전체|기기 내 미리보기 · 예시 포함, 공개되지 않아요|이름 (선택)|찬영이에게…|생일 프로젝트에 편지와 서명 사용 동의 (선택)|버블 보내기|익명|삭제|신고|아직 편지가 없어요|삭제할까요?|신고 완료|기기에 저장했어요|검토 후 공개됩니다|검토 중|비공개|잠시 후 다시 시도해 주세요|버블 선택|예시|이 브라우저에서만 관리할 수 있어요. 데이터 삭제 시 권한이 사라집니다.|편지|예시를 이 기기에서만 숨겼어요|내용을 입력해 주세요|임시 저장|승인 후 공개됩니다. 개인정보는 적지 마세요.|뒤로',
    '泡をタップしてアントンへの手紙を読もう。|手紙を書く|ランダム|自分の手紙|すべて|端末内プレビュー・例文を含みます。公開されません|名前（任意）|アントンへ…|誕生日企画で本文と署名を使うことに同意（任意）|泡を浮かべる|匿名|削除|報告|まだ手紙がありません|削除しますか？|報告しました|端末に保存しました|確認後に公開されます|確認中|非公開|時間をおいて再試行してください|泡を選ぶ|例文|管理はこのブラウザのみ。データを消すと管理できなくなります。|通|端末内で例文を非表示にしました|本文を入力してください|一時保存|承認後に公開。個人情報は書かないでください。|戻る',
  ].map((x) => x.split('|'));
  const t = (i) => captions[L.selectedIndex][i];
  const icons = [
    '<path fill="#6d8cc0" d="M5 32Q14 34 16 28Q20 23 27 28L29 13Q29 6 37 8Q46 13 38 16L34 16L33 35H29V40H24V35H19V40H14L13 35Z"/><circle cx="36" cy="11" r="1.4" fill="#183750"/>',
    '<path fill="#495d97" d="M18 12L37 7V31A7 5 0 1 1 34 26V15L21 19V36A7 5 0 1 1 18 31Z"/>',
    Array.from(
      { length: 5 },
      (_, i) =>
        '<ellipse cx="24" cy="15" rx="8" ry="10" fill="#9888cb" transform="rotate(' +
        i * 72 +
        ' 24 24)"/>',
    ).join('') + '<circle cx="24" cy="24" r="4" fill="#ffe391"/>',
    '<path fill="#fff5e2" stroke="#52688a" stroke-width="1.5" d="M5 12H43V37H5ZM5 12L24 28L43 12"/><circle cx="24" cy="26" r="4" fill="#cb776e"/>',
    '<g fill="#805f4f"><ellipse cx="11" cy="21" rx="4" ry="5"/><ellipse cx="20" cy="13" rx="4" ry="6"/><ellipse cx="30" cy="14" rx="4" ry="6"/><ellipse cx="38" cy="22" rx="4" ry="5"/><path d="M14 29Q24 14 35 30Q42 44 25 38Q6 45 14 29"/></g>',
    '<path fill="#fff1ad" stroke="#c1a26e" d="M24 3Q26 22 45 24Q26 26 24 45Q22 26 3 24Q22 22 24 3Z"/>',
  ];
  const icon = (i) =>
    '<svg aria-hidden="true" viewBox="0 0 48 48">' + icons[i] + '</svg>';
  const sample = API
    ? []
    : [
        '灿荣，愿你一直有时间游泳、写歌，也有时间发呆。',
        'Keep making music that feels like home.',
        '찬영아, 오늘도 네 속도로 천천히 가자.',
        '今日も素敵な音楽をありがとう。',
        '愿你的每个夏天都有喜欢的旋律。',
        'May the water always feel like home.',
        '想听你再拉一次大提琴。',
        'Have a lovely day, Anton!',
        '항상 건강하고 행복하자.',
        '希望明年的春天也能听见你的新歌。',
        'いつまでも応援しています。',
        '愿你一直享受站上舞台的瞬间。',
      ].map((text, id) => ({
        text,
        id: 'sample' + id,
        style: id % 6,
        sample: true,
        state: 'public',
      }));
  let all = [],
    mine = [],
    hidden = [],
    persist = true,
    token = '',
    seed = 0;
  try {
    token = localStorage.poolID || crypto.randomUUID();
    localStorage.poolID = token;
    if (!API) {
      mine = JSON.parse(localStorage.poolMine || '[]');
      hidden = JSON.parse(localStorage.poolHidden || '[]');
    }
  } catch {
    persist = false;
  }
  function save() {
    try {
      localStorage.poolMine = JSON.stringify(mine);
      localStorage.poolHidden = JSON.stringify(hidden);
    } catch {
      persist = false;
    }
  }
  async function call(action, data = {}) {
    if (!token || !persist) throw Error();
    let r = await fetch(API + '/' + action, {
      signal,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
      body: JSON.stringify(data),
    });
    if (!r.ok) throw Error();
    return r.json();
  }
  async function refresh() {
    if (API) {
      let r = await call('list');
      all = r.all;
      mine = r.mine;
    } else all = [...mine, ...sample.filter((x) => !hidden.includes(x.id))];
    paint();
  }
  const pos = [
    [16, 15, 10],
    [44, 12, 7],
    [80, 16, 11],
    [30, 38, 7],
    [63, 36, 12],
    [90, 47, 7],
    [10, 60, 8],
    [40, 61, 10],
    [72, 65, 7],
    [23, 84, 9],
    [53, 87, 7],
    [86, 86, 10],
  ];
  function el(tag, text, fn) {
    let e = document.createElement(tag);
    e.textContent = text;
    if (fn) e.onclick = fn;
    return e;
  }
  function own(x) {
    return mine.some((y) => y.id === x.id);
  }
  function paint() {
    host.lang = ['zh-CN', 'en', 'ko', 'ja'][L.selectedIndex];
    $('.close').ariaLabel = ['关闭', 'Close', '닫기', '閉じる'][
      L.selectedIndex
    ];
    $('#hint').textContent = t(0);
    $('#status').textContent = API ? all.length + ' ' + t(24) : t(5);
    F.replaceChildren();
    let buttons = [
      write,
      () =>
        all.length
          ? read(all[Math.floor(Math.random() * all.length)])
          : list(false),
      () => list(true),
      () => list(false),
    ];
    $('nav').replaceChildren(
      ...buttons.map((f, i) => el('button', t(i + 1), f)),
    );
    all.slice(0, 12).forEach((x, i) => {
      let [a, b, s] = pos[i],
        e = el('button', '', () => read(x));
      e.className = 'orb' + (own(x) ? ' mine' : '');
      e.innerHTML = icon(x.style);
      e.style.cssText =
        'left:' +
        a +
        '%;top:' +
        b +
        '%;--sz:' +
        s +
        'vw;--sm:' +
        s * 1.9 +
        'vw;--delay:-' +
        i * 0.73 +
        's';
      e.setAttribute('aria-label', t(24) + ' ' + (i + 1));
      F.append(e);
    });
  }
  function openBox(text) {
    B.replaceChildren();
    $('#caption').textContent = text;
    $('#msg').textContent = '';
    if (!D.open) D.showModal();
    D.scrollTop = 0;
  }
  $('.close').onclick = () => D.close();
  L.onchange = paint;
  function list(my) {
    openBox(t(my ? 3 : 4));
    let arr = my ? mine : all;
    if (my) B.append(el('p', t(23)));
    if (!arr.length) B.append(el('p', t(13)));
    let offset = 0;
    function batch() {
      for (let x of arr.slice(offset, offset + 40)) {
        let btn = el('button', '', () => read(x, my));
        btn.className = 'item';
        btn.innerHTML = icon(x.style);
        btn.append(
          document.createTextNode(
            (x.sample ? t(22) : x.name || t(10)) +
              ' · ' +
              x.text.slice(0, 52) +
              (x.state === 'public'
                ? ''
                : ' · ' + t(x.state === 'pending' ? 18 : 19)),
          ),
        );
        B.append(btn);
      }
      offset += 40;
      if (offset < arr.length) {
        const more = el(
          'button',
          ['加载更多', 'Load more', '더 보기', 'もっと見る'][L.selectedIndex],
          () => {
            more.remove();
            batch();
          },
        );
        B.append(more);
      }
    }
    batch();
  }
  function read(x, my = false) {
    openBox(x.sample ? t(22) : 'TON POOL  /  0321');
    let p = el('p', x.text);
    p.className = 'letter';
    B.append(
      el('h2', 'Dear Anton,'),
      p,
      el('p', 'From. ' + (x.name || t(10))),
      el('small', x.date || ''),
    );
    let row = el('div', '');
    row.className = 'row';
    B.append(row);
    let self = own(x);
    row.append(
      el('button', t(29), () => list(my)),
      el('button', t(self ? 11 : 12), async () => {
        if (self && !confirm(t(14))) return;
        try {
          if (API) await call(self ? 'delete' : 'report', { id: x.id });
          else {
            if (self) mine = mine.filter((y) => y.id !== x.id);
            else hidden.push(x.id);
            save();
          }
          await refresh();
          D.close();
          if (!self) $('#status').textContent = t(API ? 15 : 25);
        } catch {
          $('#msg').textContent = t(20);
        }
      }),
    );
  }
  function write() {
    openBox('TO. ANTON  /  0321');
    let style = 0;
    B.innerHTML =
      '<h2>Dear Anton,</h2><textarea maxlength="600" required></textarea><input type=text maxlength="30"><small></small><div class=choices></div><label><input type=checkbox> </label><p><small id=notice></small></p>';
    let text = B.querySelector('textarea'),
      name = B.querySelector('[type=text]');
    text.ariaLabel = text.placeholder = t(7);
    name.ariaLabel = name.placeholder = t(6);
    B.querySelector('small').textContent = t(21);
    B.querySelector('label').append(t(8));
    $('#notice').textContent = (API ? t(28) : t(5)) + ' ' + t(23);
    icons.forEach((_, i) => {
      let btn = el('button', '', () => {
        style = i;
        B.querySelectorAll('.choices button').forEach((e, n) =>
          e.setAttribute('aria-pressed', n === i),
        );
      });
      btn.innerHTML = icon(i);
      btn.setAttribute(
        'aria-label',
        ['Dino', 'Music', 'Violet', 'Letter', 'Paw', 'Star'][i],
      );
      btn.setAttribute('aria-pressed', i === 0);
      $('.choices').append(btn);
    });
    let send = el('button', t(9) + ' ✦', async () => {
      let x = {
        text: text.value.trim(),
        name: name.value.trim(),
        style,
        consent: B.querySelector('[type=checkbox]').checked,
      };
      if (!x.text) {
        $('#msg').textContent = t(26);
        return;
      }
      send.disabled = true;
      try {
        if (API) await call('write', x);
        else {
          mine.unshift({
            ...x,
            id: String(Date.now()),
            date: new Date().toISOString().slice(0, 10),
            state: 'public',
          });
          save();
        }
        await refresh();
        D.close();
        $('#status').textContent = t(API ? 17 : persist ? 16 : 27);
      } catch {
        $('#msg').textContent = t(20);
      } finally {
        send.disabled = false;
      }
    });
    send.className = 'solid';
    B.append(send);
  }
  function water() {
    const c = $('canvas'),
      ctx = c.getContext('2d'),
      w = (c.width = c.offsetWidth),
      h = (c.height = c.offsetHeight);
    let a = 7;
    function random() {
      a = (a * 16807) % 2147483647;
      return a / 2147483647;
    }
    let g = ctx.createRadialGradient(
      w * 0.27,
      h * 0.2,
      0,
      w * 0.27,
      h * 0.2,
      w * 0.7,
    );
    g.addColorStop(0, '#ffffe762');
    g.addColorStop(1, '#fff0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let grid = [];
    for (let i = 0; i < 150; i++) {
      grid[i] = [];
      for (let j = 0; j < 150; j++) grid[i].push(random() * 6);
    }
    for (let i = 0; i < w; i += 2)
      for (let j = 0; j < h; j += 2) {
        let u =
            i + 14 * Math.sin(j * 0.044 + i * 0.016) + 5 * Math.cos(j * 0.096),
          v =
            j +
            7 * Math.cos(i * 0.046 - j * 0.019) +
            4 * Math.sin(i * 0.088 + j * 0.03),
          m = 1e6,
          n = 1e6;
        for (let k = Math.floor(u / 68); k <= Math.floor(u / 68) + 2; k++)
          for (let l = Math.floor(v / 48); l <= Math.floor(v / 48) + 2; l++) {
            let angle = grid[(k + 150) % 150][(l + 150) % 150],
              d =
                ((k - 1) * 68 + 24 * Math.cos(angle) - u) ** 2 +
                (((l - 1) * 48 + 17 * Math.sin(angle) - v) * 1.42) ** 2;
            if (d < m) {
              n = m;
              m = d;
            } else if (d < n) n = d;
          }
        let f =
          (0.15 + 0.14 * Math.sin(i / 85 + j / 72)) * Math.exp((m - n) / 490) +
          random() * 0.052;
        ctx.fillStyle = 'rgba(246,255,249,' + f + ')';
        ctx.fillRect(i, j, 2, 2);
      }
    for (let i = 0; i < 60; i++) {
      let x = random() * w,
        y = random() * h,
        r = random() * 5;
      ctx.fillStyle = '#fff9';
      ctx.beginPath();
      ctx.ellipse(x, y, r, 1.1, 0, 0, 7);
      ctx.fill();
      if (i % 4 === 0) ctx.fillRect(x - 0.6, y - r * 1.4, 1.2, 2.8 * r);
    }
  }

  function syncLanguage() {
    L.selectedIndex = document.documentElement.lang === 'en' ? 1 : 0;
    paint();
  }
  document.addEventListener('pool-language', syncLanguage, { signal });
  let timer;
  const observer = new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(water, 100);
  });
  observer.observe($('canvas'));
  syncLanguage();
  refresh().catch(() => ($('#status').textContent = t(20)));
  return () => {
    life.abort();
    observer.disconnect();
    clearTimeout(timer);
    D.close();
    originalParent.insertBefore(bgm, next);
    host.remove();
  };
}
