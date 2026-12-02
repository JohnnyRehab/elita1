// The panel's range table (CORE in js/ui.js) must equal the sound core's (core/oxo/Params.hpp): no Node-only dependencies.
// usage: node core/tests/test_ranges.mjs
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const hpp = fs.readFileSync(path.join(root, 'core/oxo/Params.hpp'), 'utf8'), ui = fs.readFileSync(path.join(root, 'js/ui.js'), 'utf8');
const want = [...hpp.matchAll(/\{"(\w+)", "[^"]*", (-?\d+), (-?\d+), (-?\d+), (?:true|false)\}/g)].slice(0, 99).map(m => [+m[2], +m[3]]);
const got = (new Function('return ' + ui.match(/const CORE = (\{[^;]*\});/)[1]))();
let bad = [];
for (let i = 0; i < 99; i++) if (!got[i] || got[i][0] !== want[i][0] || got[i][1] !== want[i][1]) bad.push('#' + i + ' ui ' + JSON.stringify(got[i]) + ' core ' + JSON.stringify(want[i]));
console.log(want.length === 99 && !bad.length ? 'ok   ui.js CORE equals Params.hpp for all 99 parameters' : 'FAIL ' + bad.join('; '));
process.exit(want.length === 99 && !bad.length ? 0 : 1);
