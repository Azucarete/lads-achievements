// Writes the list of files and the version into the published sw.js.  node .github/build-sw.js <folder> <version>
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [, , site, version] = process.argv, SKIP = /^(reader\/|404\.html$|share\.jpg$|sw\.js$)/;
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name)) : [path.relative(site, path.join(d, f.name)).replace(/\\/g, '/')]);
// every page asks for the styles and scripts of its own version: browsers keep them for a while and would mix old and new
const tag = '?v=' + version.slice(0, 8);
for (const f of walk(site).filter(f => /\.html$/.test(f))) {
  const p = path.join(site, f);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/((?:src|href)="(?:\.\.\/)?(?:js|css|font)\/[\w-]+\.(?:js|css))"/g, `$1${tag}"`));
}
const list = path.join(site, 'js/list.js'), code = fs.readFileSync(list, 'utf8');
if (!code.includes("'js/video.js'")) throw Error('js/video.js not found in list.js');
fs.writeFileSync(list, code.replace("'js/video.js'", `'js/video.js${tag}'`));
const sum = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(site, f))).digest('hex').slice(0, 16);
const sums = Object.fromEntries(walk(site).filter(f => !SKIP.test(f)).map(f => ['./' + f.replace(/index\.html$/, ''), sum(f)])), files = Object.keys(sums);
const sw = path.join(site, 'sw.js'), before = fs.readFileSync(sw, 'utf8');
const after = before.replace("const VERSION = '';", `const VERSION = '${version}';`).replace('const FILES = {};', `const FILES = ${JSON.stringify(sums)};`);
if (!/^[\w.-]+$/.test(version) || after.split(version).length < 2 || !files.includes('./achievements/')) throw Error('sw.js was not written');
fs.writeFileSync(sw, after);
console.log(files.length, 'files kept for use without a connection');
