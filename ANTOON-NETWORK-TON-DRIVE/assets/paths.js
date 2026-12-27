const root = new URL('../', import.meta.url);
export const site = (path = '') => new URL(path.replace(/^\//, ''), root).pathname;

export function routeOf(pathname) {
  if (pathname === root.pathname.slice(0, -1)) return '';
  if (!pathname.startsWith(root.pathname)) return null;
  return pathname.slice(root.pathname.length).replace(/\/$/, '').replace(/(^|\/)index\.html$/, '');
}

export function mediaPath(path) {
  return /^https:\/\//i.test(path) ? path : site(path);
}
