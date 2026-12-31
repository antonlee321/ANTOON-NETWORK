import { drawing } from './home-flight.js';

const items = {
  '': ['首页', 'Home', 'star'],
  'ton-air': ['TON-AIR', 'TON-AIR', 'headphones'],
  'ton-drive': ['TON DRIVE', 'TON DRIVE', 'drive'],
  stage: ['舞台', 'Stage', 'dinosaur'],
  music: ['音乐', 'Music', 'record'],
  interviews: ['采访', 'Interviews', 'magazine'],
  'ton-pool': ['TON POOL', 'TON POOL', 'pool'],
  about: ['关于', 'About', 'letter']
};
const pageSwitch = '.flight-language:not([hidden]), .radio-language:not([hidden])';
const languageKey = 'ton-petit-monde-mobile-nav-language';

export function setupMobileNav() {
  const header = document.querySelector('.header');
  const inner = header.querySelector('.head-inner');
  const originalNav = inner.querySelector('nav');
  const siteSwitch = inner.querySelector('.language-toggle');
  const mobile = matchMedia('(max-width: 1023px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const gsap = window.gsap;
  const root = document.documentElement;
  let language;
  try { language = localStorage.getItem(languageKey); } catch { /* Optional storage. */ }

  const controls = document.createElement('div');
  controls.className = 'mobile-nav-controls';
  controls.innerHTML = `<button type="button" class="mobile-nav-language"></button>
    <button type="button" class="mobile-nav-toggle" aria-controls="mobile-nav-panel" aria-expanded="false">
      <span class="mobile-nav-lines" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>`;
  const [languageButton, toggle] = controls.children;
  const panel = document.createElement('div');
  panel.id = 'mobile-nav-panel';
  panel.className = 'mobile-nav-panel';
  panel.hidden = true;
  const nav = document.createElement('nav');
  nav.className = 'mobile-nav-links';
  panel.append(nav);
  const backdrop = document.createElement('div');
  backdrop.className = 'mobile-nav-backdrop';
  backdrop.hidden = true;
  backdrop.setAttribute('aria-hidden', 'true');

  const entries = [...originalNav.querySelectorAll('a[href]')].map((original) => {
    const route = original.pathname.split('/').filter(Boolean).at(-1);
    const [zh, en, art] = items[route] ?? items[''];
    const link = document.createElement('a');
    link.href = original.href;
    const icon = document.createElement('span');
    icon.className = 'mobile-nav-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = art === 'star' ? '✦' : drawing(art);
    const label = document.createElement('span');
    link.append(icon, label);
    nav.append(link);
    return {link, label, original, zh, en};
  });
  inner.append(controls);
  header.append(backdrop, panel);
  root.classList.add('mobile-nav-ready');

  let timeline;
  let scrollTop = 0;
  let background = [];
  const animated = [panel, ...entries.map(({link}) => link)];

  function sync() {
    const localSwitch = document.querySelector(pageSwitch);
    const english = siteSwitch ? root.lang === 'en'
      : (language ?? (localSwitch?.lang === 'zh-CN' ? 'en' : 'zh')) === 'en';
    controls.lang = panel.lang = english ? 'en' : 'zh-CN';
    languageButton.textContent = english ? '中文' : 'EN';
    languageButton.lang = english ? 'zh-CN' : 'en';
    languageButton.setAttribute('aria-label', english ? '切换到中文' : 'Switch to English');
    const expanded = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', english
      ? (expanded ? 'Close menu' : 'Open menu')
      : (expanded ? '关闭菜单' : '打开菜单'));
    nav.setAttribute('aria-label', english ? 'Main navigation' : '主导航');
    for (const {link, label, original, zh, en} of entries) {
      label.textContent = english ? en : zh;
      if (original.hasAttribute('aria-current')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  }

  function saveLanguage(value) {
    language = value;
    try { localStorage.setItem(languageKey, value); } catch { /* Optional storage. */ }
  }

  function clearMotion() {
    timeline?.kill();
    timeline = undefined;
    gsap?.set(animated, {clearProps: 'transform,opacity,visibility'});
  }

  function close(restoreFocus = false) {
    if (panel.hidden) return;
    const focusWasInside = panel.contains(document.activeElement);
    clearMotion();
    panel.hidden = backdrop.hidden = true;
    root.classList.remove('mobile-menu-open');
    root.style.removeProperty('--mobile-menu-scroll');
    root.style.removeProperty('--mobile-menu-top');
    for (const element of background) element.inert = false;
    background = [];
    window.scrollTo({top: scrollTop, behavior: 'instant'});
    sync();
    if (mobile.matches && (restoreFocus || focusWasInside)) toggle.focus({preventScroll: true});
  }

  function open() {
    if (!mobile.matches) return;
    scrollTop = window.scrollY;
    root.style.setProperty('--mobile-menu-scroll', `${-scrollTop}px`);
    root.style.setProperty('--mobile-menu-top', `${Math.max(0, header.getBoundingClientRect().bottom)}px`);
    background = [...document.querySelectorAll('body > main, body > .footer, body > .bgm-fixed, body > .skip')]
      .filter((element) => !element.inert);
    for (const element of background) element.inert = true;
    root.classList.add('mobile-menu-open');
    panel.hidden = backdrop.hidden = false;
    sync();
    if (!gsap || reducedMotion.matches) return;
    timeline = gsap.timeline()
      .fromTo(panel, {y: -12, autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out'})
      .fromTo(animated.slice(1), {y: -5, opacity: 0}, {y: 0, opacity: 1, duration: 0.12, stagger: 0.024, ease: 'power2.out'}, 0.036);
  }

  toggle.addEventListener('click', () => panel.hidden ? open() : close(true));
  languageButton.addEventListener('click', () => {
    if (siteSwitch) siteSwitch.click();
    else {
      const next = controls.lang === 'en' ? 'zh' : 'en';
      const localSwitch = document.querySelector(pageSwitch);
      if (localSwitch?.lang === (next === 'en' ? 'en' : 'zh-CN')) localSwitch.click();
      saveLanguage(next);
      languageButton.focus({preventScroll: true});
    }
    sync();
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) close();
  });
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!panel.hidden && target !== siteSwitch && !panel.contains(target) && !controls.contains(target)) close();
    if (!siteSwitch && mobile.matches && target.matches(pageSwitch)) {
      const localSwitch = document.querySelector(pageSwitch);
      if (localSwitch) saveLanguage(localSwitch.lang === 'zh-CN' ? 'en' : 'zh');
      sync();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (panel.hidden || event.key !== 'Escape') return;
    event.preventDefault();
    close(true);
  });
  mobile.addEventListener('change', () => close());
  reducedMotion.addEventListener('change', clearMotion);
  window.addEventListener('popstate', () => close());
  sync();
  return {close, sync};
}
