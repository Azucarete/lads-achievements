// Writes the list of files and the version into the published sw.js.  node .github/build-sw.js <folder> <version>
const fs = require('fs'), path = require('path');
const [, , site, version] = process.argv, SKIP = /^(reader\/|404\.html$|share\.jpg$|sw\.js$)/;
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(f => f.isDirectory() ? walk(path.join(d, f.name)) : [path.relative(site, path.join(d, f.name)).replace(/\\/g, '/')]);
const files = walk(site).filter(f => !SKIP.test(f)).map(f => './' + f.replace(/index\.html$/, ''));
const sw = path.join(site, 'sw.js'), before = fs.readFileSync(sw, 'utf8');
const after = before.replace("const VERSION = '';", `const VERSION = '${version}';`).replace('const FILES = [];', `const FILES = ${JSON.stringify(files)};`);
if (!/^[\w.-]+$/.test(version) || after.split(version).length < 2 || !files.includes('./achievements/')) throw Error('sw.js was not written');
fs.writeFileSync(sw, after);
console.log(files.length, 'files kept for use without a connection');
