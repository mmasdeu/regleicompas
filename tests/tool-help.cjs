'use strict';
const assert=require('node:assert/strict');
const {T}=require('../docs/game.js');
const help=require('../docs/tool-help.js');
const keys=[...Object.keys(T),'point'].sort();
assert.equal(keys.length,35);
assert.deepEqual(Object.keys(help).sort(),keys);
for(const [k,h] of Object.entries(help)){
 assert.ok(h.description.length>35&&h.property.length>25,k);
 assert.match(h.svg,/<svg .*viewBox="0 0 320 180".*role="img".*aria-label="/,k);
 assert.match(h.svg,/<title>.+<\/title>/,k);
 assert.match(h.svg,/class="result(?: "|\b)/,k+' result drawn');
 assert.doesNotMatch(h.svg,/<script|onload=|https?:\/\/(?!www.w3.org\/2000\/svg)/i,k);
}
assert.equal(new Set(Object.values(help).map(h=>h.svg)).size,35);
assert.match(help.rad.property,/potència|potències|PO₁²/);
assert.match(help.rad.property,/no es tallen/);
assert.match(help.arc.property,/semiplà/);
console.log('35 eines: explicació, propietat i il·lustració diferenciada verificades.');
