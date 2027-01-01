// Stops a broken list from being published: repeated ids, missing texts or icons that do not exist.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
global.window = {};
require(path.join(root, 'js/achievements.js'));
const seen = new Set(), bad = [];
for (const a of window.ACHIEVEMENTS) {
  if (!Number.isInteger(a.id) || seen.has(a.id)) bad.push(`${a.id}: missing or repeated id`);
  seen.add(a.id);
  if (!a.n || !a.t || !a.c || !a.g) bad.push(`${a.id}: name, text, category or section missing`);
  if ((a.r || []).length !== (a.i || []).length) bad.push(`${a.id}: rewards and icons do not match`);
  for (const i of a.i || []) if (!fs.existsSync(path.join(root, 'icons', i + '.webp'))) bad.push(`${a.id}: no icon ${i}`);
}
console.log(bad.length ? bad.join('\n') : `${seen.size} achievements, all good`);
process.exit(bad.length ? 1 : 0);
