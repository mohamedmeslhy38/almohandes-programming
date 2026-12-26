// Static checks for the student-login fix (no repo code is executed).
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fail++; };
for (const p of ['loginfix.js', 'math/loginfix.js']) {
  const s = read(p);
  ok(s.includes('window.login'), p + ' overrides login');
  ok(s.includes('@prog.almohandes.app') && s.includes('@almohandes.app'), p + ' tries both email domains');
  ok(s.includes('email_not_confirmed') || s.includes('not confirmed'), p + ' distinguishes unconfirmed accounts');
  ok(s.includes('normUser'), p + ' normalizes username');
}
for (const p of ['index.html', 'math/index.html']) {
  const s = read(p);
  ok(s.indexOf('home1.js') < s.indexOf('loginfix.js'), p + ' loads loginfix after home1');
}
process.exit(fail ? 1 : 0);
