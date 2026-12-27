const art = {
  photos: '<path d="m21 29 39-10 11 36-39 10z" fill="#faefd8"/><path d="m25 31 32-8 6 23-31 8z" fill="#a9c4d7"/><path d="m30 47 8-12 9 5 4-7 9 7" stroke="#557d96"/><rect x="31" y="40" width="53" height="29" rx="5" fill="#cbd4dc"/><path d="M35 44h45M36 64h10M72 43h7" stroke="#f9fbfc"/><circle cx="57" cy="55" r="11" fill="#5a7b94"/><circle cx="57" cy="55" r="7" fill="#bedbeb"/><path d="M54 52q3-2 5 0" stroke="#fff"/>',
  videos: '<circle cx="66" cy="42" r="19" fill="#e4e8ee"/><path d="m67 25-3 10m18 9-9-1m-7 15 2-10" stroke="#a2afc2"/><circle cx="66" cy="42" r="5" fill="#fff"/><path d="M26 31h34a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V36a5 5 0 0 1 5-5Z" fill="#8bb7d6"/><path d="M25 39h36M25 62h36" stroke="#e6f3fa"/><path d="m38 43 13 7-13 8z" fill="#fff9e8"/>',
  pov: '<path d="m68 44 13-5v23l-13-5" fill="#9cb0bf"/><path d="M33 40h34l5 5v15l-6 5H32l-7-6V46z" fill="#cdd7db"/><path d="M33 44h23v15H33z" fill="#456984"/><path d="M37 49h15m-15 5h10" stroke="#acd0e3"/><path d="M35 39v-8h22l6 8m1 7v13m11-14v12" /><circle cx="60" cy="47" r="2" fill="#ae4e49" stroke="none"/><path d="M49 67h15" stroke="#f9fbfc"/>',
  weverse: '<path d="M38 20h24l10 9v40H38z" fill="#f8f3e6"/><path d="M62 20v9h10M43 39h23m-23 7h23m-23 7h18m-18 7h17" stroke="#899db1"/><path d="M43 34V22a4 4 0 0 0-8 0v14a6 6 0 0 0 12 0V24" stroke="#526b8a"/>',
  search: '<circle cx="39" cy="31" r="16" fill="none"/><path d="m50 43 16 16"/>',
  sound: '<path d="M31 29h12l13-10v32L43 41H31ZM63 26q8 9 0 18m6-24q13 15 0 30" fill="none"/>',
  letter: '<rect x="19" y="21" width="56" height="36" rx="4" fill="#e4edf4"/><path d="m22 25 25 19 25-19M22 54l16-15m34 15L56 39"/>',
  info: '<circle cx="47" cy="38" r="24" fill="none"/><path d="M47 48V36m0-8v1"/>',
  pet: '<path d="M11 52c12 2 16-7 27-8l12 1 5-20c2-8 7-12 14-12 8 0 14 8 8 12l-9 2-3 27-3 10h-7l-1-11-8 1-3 10h-7l1-11c-13 4-22 3-26-1Z" fill="#a4bdbe"/><path d="M28 52q6 0 11-4m31-28h1" stroke-width="2.4"/>'
};

export function icon(kind, folder = false) {
  return `<svg viewBox="0 0 96 78" aria-hidden="true" fill="none" stroke="#385973" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
    ${folder ? '<path d="M10 56V22q0-5 5-5h20l8 8h35q5 0 5 5v25H10Z" fill="#a6c6de"/><path d="M12 29h67" stroke="#e5f2f9"/><path d="M14 35h69q5 0 4 5l-5 22q-1 5-6 5H15q-5 0-5-5V40q0-5 4-5Z" fill="#8cb4d1"/><path d="M15 39h66" stroke="#c9e1ef"/>' : ''}
    ${art[kind] || ''}</svg>`;
}
