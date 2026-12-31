const stations = [
  {name: 'TON-AIR', route: 'ton-air', art: 'headphones', zh: 'KEEP YOUR OWN TURN ON', en: 'KEEP YOUR OWN TURN ON'},
  {name: 'TON DRIVE', route: 'ton-drive', art: 'drive', zh: 'TON DRIVE WITH TON MEMORY', en: 'TON DRIVE WITH TON MEMORY'},
  {name: 'Stage', route: 'stage', art: 'dinosaur', zh: '跟着小腕龙来到桶桶频道 重温喜欢的ANTON直拍吧', en: 'Follow the little brachiosaurus to TON.CAM and revisit your favorite ANTON fancams.'},
  {name: 'Music', route: 'music', art: 'record', zh: '寻找TON VOICE 慢慢听聆听天使嗓音', en: 'Find TON VOICE and take your time listening to his angelic vocals.'},
  {name:'TON POOL',route:'ton-pool',art:'pool',zh:'轻触气泡，读一封写给灿荣的信。',en:'A little pool of letters for Anton.'},
  {name: 'About', route: 'about', art: 'letter', zh: '一封留给TEENY们的信', en: 'A letter for every TEENY.'}
];

const drawings = {
  pool: '<circle cx="29" cy="31" r="22" fill="#bce7ef"/><path d="M14 28Q15 18 25 15M8 44Q14 39 20 44T32 44T44 44T56 44M12 52Q18 47 24 52T36 52T48 52"/><circle cx="52" cy="11" r="6" fill="#fff9da"/>' ,
  drive: '<circle cx="47" cy="21" r="10" fill="#e4e8ed"/><circle cx="47" cy="21" r="2.5"/><path d="M47 13l4 4m-9 6-2 3"/><path d="M7 23v-7a3 3 0 0 1 3-3h13l5 5h13a3 3 0 0 1 3 3v17H7Z" fill="#b4d2e7"/><path d="M7 22h40l-5 19H7Z" fill="#92b8d5"/><rect x="32" y="34" width="25" height="17" rx="4" fill="#eff1ed"/><circle cx="44" cy="42.5" r="5" fill="#b4d2e7"/><path d="M52 37h2M16 47v11l3-4 5 3-7-10Z" fill="#f7eee0"/><path class="flight-art-accent" d="M12 7v5M9.5 9.5h5m42 16v6m-3-3h6"/>' ,
  headphones: '<path d="M14 31c-1-11 5-20 15-22 10-2 19 4 21 14l1 8"/><path class="flight-art-fill" d="M13 28c-5 1-6 6-5 13l2 6c2 4 7 4 10 1l-2-17c-1-3-2-4-5-3Zm39 1c4 0 6 4 5 10l-1 7c-2 5-6 6-10 3l1-17c1-2 3-3 5-3Z"/><path d="M21 23c3-7 13-10 20-5m8 32c-3 4-7 6-13 6m-4 0h4"/><path class="flight-art-accent" d="M29 32v9m4-13v17m4-12v6"/>',
  camera: '<path class="flight-art-fill" d="M8 19l12-1 4-7 14-1 5 8 11 1c3 0 5 2 5 5l-1 24c0 4-2 6-6 6l-41-1c-4 0-6-2-6-5l1-24c0-3 0-4 2-5Z"/><path d="M9 27l7-1m32-1 6-1M26 15l10-1"/><path d="M43 36c0 7-5 12-11 12-7 0-12-4-12-11 0-6 5-12 12-12 6 0 11 5 11 11Z"/><path class="flight-art-accent" d="M26 37c0-3 3-6 6-6m14-14 2-5m4 5 5-2"/>',
  dinosaur: '<path class="flight-art-fill" d="M8 40c8 2 9-3 15-5 6-3 11-2 16 0l4-19c2-8 7-12 13-10 4 1 6 4 5 7-1 3-4 3-8 3l-2 24c0 5-1 10-3 15h-6l-1-11-8 1-2 10h-6l-1-11c-7 1-13 1-16-4Z"/><path d="M16 42c4 1 7 0 9-1m16 3 3-1m10-32h.2"/><path class="flight-art-accent" d="M27 38l2 2m5-2 2 2M11 53l3-6 3 6"/>',
  record: '<path class="flight-art-fill" d="M57 32c0 14-11 25-25 25S7 46 7 32 18 7 32 7s25 11 25 25Z"/><path d="M13 30a19 19 0 0 1 17-17m15 34c4-3 6-7 6-12M16 36c1 6 5 11 11 13m16-32 4 4"/><path d="M42 32c0 6-5 10-10 10s-10-4-10-10 5-10 10-10 10 4 10 10Z"/><circle cx="32" cy="32" r="2"/><path class="flight-art-accent" d="M48 9l3-4m4 6 5-1M6 52l-2 5"/>',
  letter: '<path class="flight-art-fill" d="M7 18l49-2c3 0 4 2 4 5l-1 26c0 3-2 5-5 5l-45 2c-3 0-5-2-5-5l1-27c0-2 0-4 2-4Z"/><path d="m7 20 22 16c2 1 4 1 6-1l22-16M7 49l17-15m33 13L40 33"/><path class="flight-art-accent" d="M31 32c-6-3-6-7-3-8 2-1 3 1 4 2 1-2 3-3 5-2 3 2 0 6-6 8Z"/>',
  magazine: '<path class="flight-art-fill" d="m15 9 35-2c3 0 5 2 5 5l-2 38-35 4c-5 0-8-2-8-6l2-34c0-3 1-5 3-5Z"/><path d="m18 10-3 37m2 7 34-1m-28-34 23-2m-24 9 23-2m-23 9 10-1m-10 8 9-1"/><path class="flight-art-accent" d="m36 32 9-1-1 8-9 1Z"/>'
};

const rocket = '<svg viewBox="0 0 56 74" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M20 51c-4 7-4 12-4 17l8-8-1 11 7-9 3 7c2-7 2-15-1-19Z" fill="#f5ce84" stroke="#805d44" stroke-width="1.7"/>' +
  '<path d="M19 35C13 38 9 45 9 55l11-6m16-14c7 3 11 10 11 20l-11-6" fill="#d6e2ec" stroke="#36536b" stroke-width="2.2"/>' +
  '<path d="M16 42C16 26 23 11 28 5c6 7 13 21 13 37l-6 8H21Z" fill="#fffbec" stroke="#36536b" stroke-width="2.2"/>' +
  '<path d="M24 15c3 1 6 1 9 0m-13 29c4-2 12-2 17 0" fill="none" stroke="#7792a8" stroke-width="1.5"/>' +
  '<circle cx="28.5" cy="30" r="8.5" fill="#d9e9f0" stroke="#36536b" stroke-width="1.8"/>' +
  '<path d="M24.7 29.5q1.1-2 2.2 0m2.8 0q1.1-2 2.2 0m-6 2.7q2.6 3 5 .1" fill="none" stroke="#36536b" stroke-width="1.2"/>' +
  '<path d="M11 23v8m-4-4h8m31-12v6m-3-3h6" stroke="#a88f5b" stroke-width="1.5"/></svg>';

export function drawing(name) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">${drawings[name]}</svg>`;
}

export function flightMarkup(href) {
  return `<section class="flight" id="collection" aria-labelledby="flight-title">
    <div class="shell flight-map">
      <header class="flight-head">
        <div>
          <h2 id="flight-title"><span aria-hidden="true">✦</span> <span data-flight-title>星球穿越</span></h2>
          <p data-flight-intro>沿着虚线向下旅行，选一站停留。</p>
        </div>
        <button class="flight-language" type="button" hidden></button>
      </header>
      <div class="flight-track">
        <svg class="flight-route" aria-hidden="true" focusable="false"><path></path><g></g></svg>
        <ol class="flight-stops">
          ${stations.map((station, index) => `<li class="flight-stop flight-${station.art}">
            <a class="flight-node" href="${href(station.route)}" aria-label="${station.name}" tabindex="-1">
              <span class="flight-planet">${drawing(station.art)}</span>
            </a>
            <div class="flight-copy">
              <p class="flight-number">(${String(index + 1).padStart(2, '0')}.)</p>
              <h3><a class="flight-title" href="${href(station.route)}" lang="en">
                <span class="flight-name">[${station.name}]</span><span class="flight-mini">${drawing(station.art)}</span>
              </a></h3>
              <p class="flight-text" data-flight-station="${index}"${station.zh === station.en ? ' lang="en"' : ''}>${station.zh}</p>
            </div>
          </li>`).join('')}
        </ol>
        <div class="flight-rocket" aria-hidden="true">${rocket}</div>
      </div>
    </div>
  </section>`;
}

export function mountFlight(section) {
  const track = section.querySelector('.flight-track');
  const route = track.querySelector('.flight-route');
  const path = route.querySelector('path');
  const stars = route.querySelector('g');
  const craft = track.querySelector('.flight-rocket');
  const nodes = [...track.querySelectorAll('.flight-node')];
  const languageButton = section.querySelector('.flight-language');
  const siteSwitch = document.querySelector('.language-toggle');
  const gsap = window.gsap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen = matchMedia('(max-width: 680px)');
  const media = gsap?.matchMedia();
  let range = smallScreen.matches ? 40 : 60;
  let animate = !reduce.matches;
  let activePlanet;
  let segment = 1;
  let english = false;
  let points = [];
  let frame = 0;
  let needsMeasure = false;
  const languageKey = 'ton-petit-monde-flight-language';
  try { english = localStorage.getItem(languageKey) === 'en'; } catch { /* Optional storage. */ }

  function translate() {
    if (siteSwitch) english = document.documentElement.lang === 'en';
    section.lang = english ? 'en' : 'zh-CN';
    section.querySelector('[data-flight-title]').textContent = english ? 'Planet Crossing' : '星球穿越';
    section.querySelector('[data-flight-intro]').textContent = english ? 'Follow the dotted route and choose a stop.' : '沿着虚线向下旅行，选一站停留。';
    section.querySelectorAll('[data-flight-station]').forEach((label) => {
      label.textContent = stations[label.dataset.flightStation][english ? 'en' : 'zh'];
    });
    languageButton.textContent = english ? '中文' : 'EN';
    languageButton.lang = english ? 'zh-CN' : 'en';
    languageButton.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English');
    schedule(true);
  }

  function measure(rect) {
    const centers = nodes.map((node) => {
      const box = node.getBoundingClientRect();
      return {
        x: box.left - rect.left + box.width / 2,
        y: box.top - rect.top + box.height / 2,
        radius: box.width / 2,
        planet: node.querySelector('.flight-planet')
      };
    });
    const first = centers[0];
    const last = centers.at(-1);
    points = [{ x: first.x, y: 10 }, ...centers, { x: last.x, y: rect.height - 12 }];
    route.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    path.setAttribute('d', points.map(({x,y}, i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' '));
    const narrow = Math.abs(centers[0].x - centers[1].x) < 20;
    stars.innerHTML = centers.slice(0, -1).map((start, i) => {
      const end = centers[i + 1];
      const x = (start.x + end.x) / 2 + (narrow ? -13 : (i % 2 ? 36 : -32));
      const y = (start.y + end.y) / 2 - 17;
      return `<path class="flight-twinkle" d="M${x - 6} ${y}h12m-6-6v12m${narrow ? 26 : 33} 11v7m-3.5-3.5h7"></path>`;
    }).join('');
  }

  function zoom(planet, scale, duration) {
    if (!planet || !gsap) return;
    gsap.to(planet, { scale, duration: animate ? duration : 0, ease: 'power2.out', overwrite: true });
  }

  function setActive(planet) {
    if (planet === activePlanet) return;
    zoom(activePlanet, 1, .4);
    activePlanet = planet;
    if (animate) zoom(activePlanet, 1.1, .3);
  }

  function update() {
    frame = 0;
    const rect = track.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (needsMeasure || !points.length) measure(rect);
    needsMeasure = false;
    const top = points[0];
    const last = points.at(-1);
    const y = Math.max(top.y, Math.min(last.y, innerHeight * .63 - rect.top));
    while (segment < points.length - 1 && points[segment].y < y) segment++;
    while (segment > 1 && points[segment - 1].y >= y) segment--;
    const to = points[segment];
    const from = points[segment - 1];
    const progress = (y - from.y) / (to.y - from.y || 1);
    const x = from.x + (to.x - from.x) * progress;
    const angle = Math.atan2(to.y - from.y, to.x - from.x) * 180 / Math.PI + 90;
    craft.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${animate ? angle : 0}deg)`;
    const nearest = !from.planet ? to : !to.planet || progress <= .5 ? from : to;
    const distance = Math.hypot(x - nearest.x, y - nearest.y);
    setActive(distance <= range ? nearest.planet : undefined);
    craft.classList.toggle('flight-rocket-covered', distance <= nearest.radius * .3);
    craft.classList.add('flight-rocket-ready');
  }

  function schedule(measureAgain = false) {
    needsMeasure ||= measureAgain;
    if (!frame) frame = requestAnimationFrame(update);
  }

  const scroll = () => schedule();
  const resize = () => schedule(true);
  function resetZoom() {
    const planets = nodes.map((node) => node.querySelector('.flight-planet'));
    gsap?.killTweensOf(planets);
    gsap?.set(planets, { scale: 1 });
    activePlanet = undefined;
  }
  media?.add({
    all: 'all',
    mobile: '(max-width: 680px)',
    desktop: '(min-width: 681px)',
    reduced: '(prefers-reduced-motion: reduce)'
  }, ({ conditions }) => {
    animate = !conditions.reduced;
    range = conditions.mobile ? 40 : 60;
    resetZoom();
    resize();
  });
  function refreshPreference() {
    range = smallScreen.matches ? 40 : 60;
    animate = !reduce.matches;
    resize();
  }

  function toggle() {
    english = !english;
    try { localStorage.setItem(languageKey, english ? 'en' : 'zh'); } catch { /* Optional storage. */ }
    translate();
  }

  languageButton.hidden = Boolean(siteSwitch);
  languageButton.addEventListener('click', toggle);
  document.addEventListener('home-language', translate);
  window.addEventListener('scroll', scroll, {passive: true});
  window.addEventListener('resize', resize);
  if (!media) {
    reduce.addEventListener('change', refreshPreference);
    smallScreen.addEventListener('change', refreshPreference);
  }
  const observer = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  observer?.observe(track);
  translate();

  return () => {
    languageButton.removeEventListener('click', toggle);
    document.removeEventListener('home-language', translate);
    window.removeEventListener('scroll', scroll);
    window.removeEventListener('resize', resize);
    reduce.removeEventListener('change', refreshPreference);
    smallScreen.removeEventListener('change', refreshPreference);
    media?.revert();
    nodes.forEach((node) => gsap?.killTweensOf(node.querySelector('.flight-planet')));
    observer?.disconnect();
    if (frame) cancelAnimationFrame(frame);
  };
}
