// node Breeze/build.js — bundle a portable film, including the instruments.
const fs = require('node:fs');
const path = require('node:path');
process.chdir(__dirname);
const parts = ['bicycle', 'island','sound','paint','pelican','wings','coast','sea','flight'];
const script = parts.map(name => fs.readFileSync(name+'.js','utf8')).join('\n');
const page = fs.readFileSync('page.html','utf8').replace('/*FILM*/',()=>script);
new Function(script);
const target = path.resolve(__dirname, '..', '借风去海边.html');
fs.writeFileSync(target, page);
console.log(target, fs.statSync(target).size, 'bytes');
