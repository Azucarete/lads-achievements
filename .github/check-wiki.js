// Looks for achievements that the Chinese wiki has and our list does not. It changes nothing: it only tells.
// Their number on the wiki is the same as our id. Output: one line per new one.
const path = require('path');
global.window = {};
require(path.join(__dirname, '../js/achievements.js'));
const ours = new Set(window.ACHIEVEMENTS.map(a => a.id));
const API = 'https://wiki.biligame.com/lysk/api.php?action=parse&page=%E6%88%90%E5%B0%B1&prop=text&format=json';
const wait = s => new Promise(r => setTimeout(r, s * 1000));

(async () => {
  let html = '';
  for (let i = 0; i < 4 && !html; i++) {
    if (i) await wait(20 * i);
    try {
      const r = await fetch(API, {headers: {'User-Agent': 'Mozilla/5.0'}, signal: AbortSignal.timeout(40000)});
      html = (await r.json()).parse.text['*'];
    } catch (e) { console.error('Try ' + (i + 1) + ': ' + e.message); }
  }
  const theirs = new Map();
  // only letters and numbers of the name: it comes from a page anyone can edit
  for (const m of html.matchAll(/data-collection="(\d+)"[\s\S]*?<td><b>([\s\S]*?)<\/b>/g))
    theirs.set(+m[1], m[2].replace(/<[^>]*>/g, '').replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 40));
  // far fewer than ours means the page has changed or did not load, not that there is nothing new
  if (theirs.size < ours.size - 20) { console.error(`Only ${theirs.size} read from the wiki, ${ours.size} expected`); process.exit(1); }
  const fresh = [...theirs].filter(([id]) => !ours.has(id)).sort((a, b) => a[0] - b[0]);
  console.error(`${theirs.size} on the wiki, ${ours.size} here, ${fresh.length} new`);
  for (const [id, name] of fresh) console.log(`- ${id}: ${name}`);
})();
