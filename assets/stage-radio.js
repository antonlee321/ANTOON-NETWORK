const copy = {
  heading: ['TON-CAM', 'TON-CAM'],
  readout: ['调频刻度', 'Tuning scale'], knob: ['调频旋钮', 'Tuning knob'],
  song: ['歌曲', 'Song'], event: ['频道', 'Channel'], date: ['日期', 'Date'],
  allSong: ['全部歌曲', 'All songs'], allEvent: ['全部频道', 'All channels'], allDate: ['全部日期', 'All dates'],
  filters: ['筛选舞台', 'Filter performances'], reset: ['清除筛选', 'Clear filters'],
  previous: ['上一个频道', 'Previous station'], next: ['下一个频道', 'Next station'],
  my: ['我的电台', 'My radio'], random: ['随机信号', 'Random signal'],
  easter: ['隐藏频道 03.21', 'Hidden station 03.21'],
  hidden: ['隐藏频道', 'Hidden station'],
  coming: ['隐藏视频待添加。', 'Hidden video coming soon.'],
  play: ['播放直拍', 'Play fancam'], source: ['查看原链接', 'Open original'],
  saved: ['取消收藏', 'Remove favorite'], favorite: ['收藏', 'Add favorite'],
  tuning: ['调频中', 'Tuning'], locked: ['已锁定', 'Locked'], noSignal: ['暂无信号', 'No signal'],
  seen: ['看过', 'Watched']
};
const filterKeys = ['song', 'event', 'date'];
const special = { id: 'radio-0321' };
const storagePrefix = 'ton-petit-monde-radio-';
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

function stored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(storagePrefix + key)) ?? fallback; }
  catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)); }
  catch { /* Storage is optional. */ }
}

export function mountStageRadio(container, records, { youtubeId, pauseMusic, tonAirHref = '/ton-air/' }) {
  const gsap = window.gsap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = new AbortController();
  const listen = (target, name, fn) => target.addEventListener(name, fn, { signal: lifetime.signal });
  const siteLanguage = document.querySelector('.language-toggle');
  const isEnglish = () => siteLanguage ? document.documentElement.lang === 'en' : language === 'en';
  let language = stored('language', 'zh');
  const word = (key) => copy[key][Number(isEnglish())];
  const field = (item, key) => (isEnglish() && item[key + '_en']) || item[key];
  const seen = new Set(stored('seen', []));
  const favorites = new Set(stored('favorites', []));
  const channels = new Map(records.map((item) => {
    const [year, month, day] = item.date.split('-');
    return [item.id, 'AT ' + year.slice(-1) + Number(month) + '.' + day];
  }));
  const code = (item) => item === special ? 'AT 03.21' : channels.get(item?.id) || 'AT —';
  const state = {position: 0};
  let stations = records;
  let shown;
  let position = 0;
  let watchingOnly = false;
  let playing = false;
  let tuning = false;
  let rotationOffset = 0;
  let animation;
  let roll;
  let stopAt;
  let drag = null;

  container.innerHTML = `<section class="radio-shell shell">
    <header class="radio-heading"><div><p class="radio-kicker" lang="en"><b aria-hidden="true">✦</b> STAGE</p><h1 data-copy="heading"></h1></div>
      <div class="radio-heading-actions"><button type="button" class="radio-chip radio-language"></button></div>
    </header>
    <div class="radio-console">
      <form class="radio-filters" aria-label="">
        ${filterKeys.map((key) => `<label><span data-copy="${key}"></span><select name="${key}"></select></label>`).join('')}
        <button class="radio-chip radio-reset" type="reset" data-copy="reset"></button>
      </form>
      <div class="radio-screen-frame">
        <div class="radio-screen" data-mode="idle"></div>
      </div>
      <section class="radio-details">
        <div class="radio-details-copy"><h2 class="radio-title"></h2><p class="radio-meta"></p><p class="radio-note" hidden></p><a class="radio-source" target="_blank" rel="noopener noreferrer" data-copy="source" hidden></a></div>
        <div class="radio-details-actions">
          <span class="radio-playing-code" hidden></span><span class="radio-signal"><i aria-hidden="true"></i><span role="status"></span></span>
          <button class="radio-heart" type="button" aria-pressed="false" hidden>♡</button>
        </div>
      </section>
      <div class="radio-scale">
        <button type="button" class="radio-arrow radio-prev"><span aria-hidden="true">‹</span></button>
        <div class="radio-ruler" role="slider" tabindex="0">
          <div class="radio-ruler-numbers" aria-hidden="true"><span>32</span><span>✧</span><span>48</span><span>✦</span><span>64</span><span>✧</span><span>80</span><span>✦</span><span>94</span></div>
          <div class="radio-ruler-ticks" aria-hidden="true"></div>
          <div class="radio-seen" aria-hidden="true"></div><span class="radio-needle" aria-hidden="true"></span>
        </div>
        <button type="button" class="radio-arrow radio-next"><span aria-hidden="true">›</span></button>
      </div>
      <div class="radio-desk">
        <div class="radio-actions"><button type="button" class="radio-chip radio-favorites" aria-pressed="false"><span aria-hidden="true">♡</span> <span data-copy="my"></span></button>
          <button type="button" class="radio-chip radio-random"><span aria-hidden="true">⤨</span> <span data-copy="random"></span></button></div>
        <div class="radio-knob" role="slider" tabindex="0"><div class="radio-knob-dial"><span aria-hidden="true"></span></div></div>
        <div class="radio-actions"><a class="radio-chip radio-ton-air" href="${tonAirHref}">TON-AIR</a>
          <button type="button" class="radio-chip radio-easter" aria-pressed="false">03.21</button></div>
      </div>
    </div>
  </section>`;
  const get = (name) => container.querySelector('.radio-' + name);
  const form = get('filters');
  const screen = get('screen');
  const ruler = get('ruler');
  const knob = get('knob');
  const dial = get('knob-dial');
  const heart = get('heart');
  const source = get('source');
  const languageButton = get('language');
  languageButton.hidden = Boolean(siteLanguage);
  let channelLabel;

  const angle = (value) => Math.round(value * 27) + rotationOffset;
  const setDial = (value) => { dial.style.transform = `rotate(${value}deg)`; };
  const updateDial = gsap?.quickTo(dial, 'rotation', { duration: .15, ease: 'power2.out' });
  function turn(value) {
    if (updateDial && !reduce.matches) updateDial(value);
    else setDial(value);
  }

  function setLanguage() {
    container.lang = isEnglish() ? 'en' : 'zh-CN';
    container.querySelectorAll('[data-copy]').forEach((node) => { node.textContent = word(node.dataset.copy); });
    languageButton.textContent = isEnglish() ? '中文' : 'EN';
    languageButton.lang = isEnglish() ? 'zh-CN' : 'en';
    languageButton.setAttribute('aria-label', isEnglish() ? '切换到中文' : 'Switch Stage to English');
    form.setAttribute('aria-label', word('filters'));
    for (const [element, key] of [[ruler,'readout'],[knob,'knob'],[get('prev'),'previous'],[get('next'),'next'],[get('easter'),'easter']]) {
      element.setAttribute('aria-label', word(key));
    }
    for (const key of filterKeys) {
      const select = form.elements[key];
      const selected = select.value;
      const values = new Map(records.map((item) => [item[key], field(item, key)]));
      const options = [...values].sort(([a],[b]) => key === 'date' ? b.localeCompare(a) : a.localeCompare(b));
      select.replaceChildren(new Option(word('all' + key[0].toUpperCase() + key.slice(1)), ''),
        ...options.map(([value, label]) => new Option(label, value)));
      select.value = values.has(selected) ? selected : '';
    }
    if (!playing) drawScreen();
    renderDetails();
    drawScale();
  }

  function drawScreen() {
    playing = false;
    screen.replaceChildren();
    screen.id = shown?.id || '';
    screen.dataset.mode = shown === special ? 'hidden' : shown ? 'cover' : 'empty';
    channelLabel = document.createElement('span');
    channelLabel.className = 'radio-channel';
    channelLabel.textContent = code(shown);
    if (!shown || shown === special) {
      const message = document.createElement('div');
      message.className = 'radio-screen-message';
      const heading = document.createElement('strong');
      heading.textContent = shown ? word('hidden') : '0321 error';
      const line = document.createElement('span');
      line.textContent = shown ? word('coming') : word('noSignal');
      message.append(heading, line);
      screen.append(message);
    } else {
      const id = youtubeId(shown.url);
      const cover = document.createElement(id ? 'button' : 'a');
      cover.className = 'radio-preview';
      if (id) {
        cover.type = 'button';
        cover.dataset.video = id;
        cover.setAttribute('aria-label', word('play') + ': ' + field(shown, 'song'));
        const image = document.createElement('img');
        image.src = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
        image.alt = '';
        image.decoding = 'async';
        image.onerror = () => {
          if (image.src.endsWith('/hqdefault.jpg')) image.remove();
          else image.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
        };
        cover.append(image);
      } else {
        cover.href = shown.url;
        cover.target = '_blank';
        cover.rel = 'noopener noreferrer';
        cover.setAttribute('aria-label', word('source'));
      }
      const play = document.createElement('span');
      play.className = 'radio-play';
      play.textContent = '▶';
      play.setAttribute('aria-hidden', 'true');
      cover.append(play);
      screen.append(cover);
      const noise = document.createElement('span');
      noise.className = 'radio-noise';
      noise.setAttribute('aria-hidden', 'true');
      screen.append(noise);
    }
    screen.append(channelLabel);
  }

  function renderDetails() {
    const signal = get('signal');
    signal.dataset.state = tuning ? 'tuning' : shown ? 'locked' : 'off';
    signal.querySelector('[role="status"]').textContent = word(signal.dataset.state === 'off' ? 'noSignal' : signal.dataset.state);
    const regular = Boolean(shown && shown !== special);
    get('title').textContent = regular ? field(shown, 'song') : shown ? word('hidden') : '0321 error';
    get('meta').textContent = regular
      ? [shown.date.replaceAll('-', '.'), field(shown, 'event'), shown.source?.author, shown.source?.name].filter(Boolean).join(' · ')
      : code(shown);
    const note = get('note');
    note.textContent = regular ? field(shown, 'note') || '' : '';
    note.hidden = !note.textContent;
    source.hidden = !regular;
    if (regular) source.href = shown.url;
    else source.removeAttribute('href');
    heart.hidden = !regular;
    heart.disabled = tuning;
    const liked = favorites.has(shown?.id);
    heart.textContent = liked ? '♥' : '♡';
    heart.setAttribute('aria-pressed', String(liked));
    heart.setAttribute('aria-label', word(liked ? 'saved' : 'favorite'));
    get('playing-code').hidden = !playing;
    if (playing) get('playing-code').textContent = code(shown);
    get('prev').disabled = tuning || !stations.length || position === 0;
    get('next').disabled = tuning || !stations.length || position >= stations.length - 1;
    get('random').disabled = !stations.length;
    get('easter').setAttribute('aria-pressed', String(shown === special));
  }

  function drawScale() {
    const end = Math.max(0, stations.length - 1);
    const percent = (index) => end ? 100 * clamp(index, 0, end) / end : 50;
    get('needle').style.left = percent(state.position) + '%';
    for (const slider of [ruler, knob]) {
      slider.setAttribute('aria-valuemin', '0');
      slider.setAttribute('aria-valuemax', String(end));
      slider.setAttribute('aria-valuenow', String(clamp(position, 0, end)));
      slider.setAttribute('aria-valuetext', shown ? code(shown) + (shown === special ? '' : ' · ' + field(shown, 'song')) : '0321 error');
      slider.setAttribute('aria-disabled', String(!stations.length));
    }
    const stars = get('seen');
    stars.replaceChildren(...stations.flatMap((item, index) => {
      if (!seen.has(item.id)) return [];
      const star = document.createElement('i');
      star.textContent = '✦';
      star.title = word('seen') + ': ' + field(item, 'song');
      star.style.left = percent(index) + '%';
      return [star];
    }));
  }

  function unroll() {
    window.clearInterval(roll);
    roll = undefined;
    container.classList.remove('radio-tuning');
  }

  function cancelTween() {
    animation?.kill();
    animation = undefined;
    stopAt = undefined;
  }

  function display(index, rotate = true) {
    const next = index === -1 ? special : stations[index];
    position = index;
    if (next !== shown) {
      shown = next;
      drawScreen();
    }
    const end = Math.max(1, stations.length - 1);
    get('needle').style.left = (stations.length > 1 ? 100 * clamp(state.position, 0, end) / end : 50) + '%';
    if (rotate) turn(angle(state.position));
  }

  function lock(index) {
    cancelTween();
    unroll();
    tuning = false;
    state.position = index;
    display(index);
    if (channelLabel) channelLabel.textContent = code(shown);
    renderDetails();
    drawScale();
  }

  function begin() {
    if (tuning) return;
    tuning = true;
    if (playing) drawScreen();
    renderDetails();
    if (!reduce.matches) {
      container.classList.add('radio-tuning');
      let digit = 0;
      roll = window.setInterval(() => {
        if (channelLabel && stations.length) channelLabel.textContent = code(stations[(Math.max(position, 0) + ++digit) % stations.length]);
      }, 86);
    }
  }

  function tune(target, random = false) {
    cancelTween();
    if (!gsap || reduce.matches || (!random && state.position === target)) {
      if (target !== position || random) begin();
      lock(target);
      return;
    }
    begin();
    stopAt = target;
    const start = state.position;
    if (random) {
      let last = -1;
      const burst = { progress: 0 };
      const initialAngle = angle(start);
      const extraTurns = Math.ceil((initialAngle + 360 - angle(target)) / 360) * 360;
      const spin = angle(target) + extraTurns - initialAngle;
      animation = gsap.to(burst, {
        progress: 1, duration: .72, ease: 'power2.out',
        onUpdate() {
          const frame = Math.floor(burst.progress * 8);
          if (frame !== last) {
            last = frame;
            state.position = Math.floor(Math.random() * stations.length);
            display(state.position, false);
          }
          turn(initialAngle + burst.progress * spin);
        },
        onComplete: () => {
          rotationOffset += extraTurns;
          lock(target);
        }
      });
    } else {
      animation = gsap.to(state, {
        position: target, duration: .26, ease: 'power2.out',
        onUpdate: () => display(Math.round(state.position)),
        onComplete: () => lock(target)
      });
    }
  }

  function applyFilters(preferred) {
    drag = null;
    const previous = preferred ?? shown?.id;
    stations = records.filter((item) => (!watchingOnly || favorites.has(item.id))
      && filterKeys.every((key) => !form.elements[key].value || form.elements[key].value === item[key]));
    const found = stations.findIndex((item) => item.id === previous);
    lock(Math.max(0, found));
  }

  function step(direction) {
    if (!stations.length) return;
    tune(clamp((stopAt ?? position) + direction, 0, stations.length - 1));
  }

  function bindPointer(element, rotary) {
    const polar = (x, y, rect) => Math.atan2(y - rect.top - rect.height / 2, x - rect.left - rect.width / 2);
    listen(element, 'pointerdown', (event) => {
      if (event.button !== 0 || drag || !stations.length) return;
      element.focus({preventScroll: true});
      element.setPointerCapture?.(event.pointerId);
      const rect = element.getBoundingClientRect();
      const radius = Math.hypot(event.clientX - rect.left - rect.width / 2, event.clientY - rect.top - rect.height / 2);
      drag = { id: event.pointerId, element, rect, start: Math.max(rotary ? -1 : 0, position),
        x: event.clientX, y: event.clientY, polar: polar(event.clientX, event.clientY, rect),
        rotations: 0, radial: rotary && radius > rect.width * .22, moved: false };
    });
    listen(element, 'pointermove', (event) => {
      if (drag?.id !== event.pointerId || drag.element !== element) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && (Math.hypot(dx, dy) < 5 || (!rotary && Math.abs(dy) > Math.abs(dx)))) return;
      if (!drag.moved) {
        drag.moved = true;
        cancelTween();
        begin();
      }
      const currentAngle = polar(event.clientX, event.clientY, drag.rect);
      drag.rotations += Math.atan2(Math.sin(currentAngle - drag.polar), Math.cos(currentAngle - drag.polar));
      drag.polar = currentAngle;
      const shift = drag.radial ? drag.rotations / .43 : (dx - (rotary ? dy * .35 : 0)) / (rotary ? 25 : 28);
      const lower = rotary && !watchingOnly && filterKeys.every((key) => !form.elements[key].value) ? -1 : 0;
      state.position = clamp(drag.start + shift, lower, stations.length - 1);
      display(Math.round(state.position));
    });
    const finish = (event) => {
      if (drag?.id !== event.pointerId || drag.element !== element) return;
      const prior = drag;
      drag = null;
      if (prior.moved) tune(Math.round(state.position));
      else if (!rotary && event.type === 'pointerup') {
        tune(Math.round(clamp((event.clientX - prior.rect.left) / prior.rect.width, 0, 1) * (stations.length - 1)));
      }
    };
    listen(element, 'pointerup', finish);
    listen(element, 'pointercancel', finish);
    listen(element, 'lostpointercapture', finish);
  }

  listen(screen, 'click', (event) => {
    const video = event.target.closest('[data-video]');
    if (!video || tuning) return;
    pauseMusic();
    playing = true;
    seen.add(shown.id);
    remember('seen', [...seen]);
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${video.dataset.video}?autoplay=1&playsinline=1`;
    frame.title = field(shown, 'song') + ' · YouTube';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; web-share; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    screen.replaceChildren(frame);
    screen.dataset.mode = 'playing';
    channelLabel = undefined;
    renderDetails();
    drawScale();
  });
  listen(source, 'click', () => { if (shown && shown !== special && youtubeId(shown.url)) pauseMusic(); });
  listen(form, 'change', () => applyFilters());
  listen(form, 'reset', (event) => {
    event.preventDefault();
    filterKeys.forEach((key) => { form.elements[key].value = ''; });
    applyFilters();
  });
  listen(get('prev'), 'click', () => step(-1));
  listen(get('next'), 'click', () => step(1));
  listen(get('random'), 'click', () => {
    if (!stations.length) return;
    let target = Math.floor(Math.random() * stations.length);
    if (stations.length > 1 && target === position) target = (target + 1) % stations.length;
    tune(target, true);
  });
  listen(get('easter'), 'click', () => tune(-1));
  listen(heart, 'click', () => {
    if (!shown || shown === special || tuning) return;
    if (favorites.has(shown.id)) favorites.delete(shown.id);
    else favorites.add(shown.id);
    remember('favorites', [...favorites]);
    if (watchingOnly) applyFilters();
    else renderDetails();
  });
  listen(get('favorites'), 'click', () => {
    watchingOnly = !watchingOnly;
    get('favorites').setAttribute('aria-pressed', String(watchingOnly));
    applyFilters();
  });
  listen(languageButton, 'click', () => {
    language = isEnglish() ? 'zh' : 'en';
    remember('language', language);
    setLanguage();
  });
  listen(document, 'stage-language', setLanguage);
  listen(window, 'keydown', (event) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey ||
        !['ArrowLeft', 'ArrowRight'].includes(event.key) ||
        event.target.closest?.('input,select,textarea,[contenteditable]')) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  listen(reduce, 'change', () => {
    if (reduce.matches && tuning && stopAt !== undefined) lock(stopAt);
  });
  bindPointer(ruler, false);
  bindPointer(knob, true);
  setLanguage();
  applyFilters(decodeURIComponent(location.hash.slice(1)));

  return () => {
    lifetime.abort();
    cancelTween();
    unroll();
    updateDial?.tween.kill();
    screen.replaceChildren();
  };
}
