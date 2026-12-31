import { mountPool } from './pool.js';
import { setupMobileNav } from '../mobile-nav.js';
import { toggleLanguage, updateLanguageChrome } from '../i18n.js';
const nav = setupMobileNav();
document.querySelector('nav a[href="../ton-pool/"]')?.setAttribute('aria-current','page');
updateLanguageChrome();
mountPool(document.querySelector('#main'));
nav.sync();
document.querySelector('.language-toggle').addEventListener('click', () => {
  toggleLanguage();
  updateLanguageChrome();
  document.dispatchEvent(new Event('pool-language'));
  nav.sync();
});
