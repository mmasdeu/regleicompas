'use strict';
const assert=require('node:assert/strict');
const {constructionOutputs:out,T,levels,pt,line,seg,cir,angleArc,meet,same,dist}=require('../docs/game.js');
const P=pt;
const points=a=>a.filter(o=>o.k==='p');
const hits=(a,p)=>points(a).some(q=>dist(q,p)<1e-5);
const horizontal=line(P(10,100),P(310,100));
const vertical=line(P(100,10),P(100,310));
// Two lines, including a named given trace.
let r=out([{...horizontal,initial:true}], [vertical]);
assert.equal(r.length,2);assert.ok(r[1].automatic);assert.ok(hits(r,P(100,100)));
assert.equal(out([horizontal,vertical,P(100,100)],[vertical]).length,0,'no duplicate trace or point');
// A new tool can return several traces: intersect with earlier traces from its
// own action, using the same single history entry.
r=out([], [horizontal,vertical]);assert.equal(r.length,3);assert.ok(hits(r,P(100,100)));
// Manual mode retains only valid, deduplicated explicit results (including
// the points returned by the Intersection tool and multi-output macros).
assert.deepEqual(out([horizontal],[vertical],false),[vertical]);
assert.deepEqual(out([],[horizontal,vertical],false),[horizontal,vertical]);
assert.deepEqual(out([horizontal,vertical],T.intersect.make(horizontal,vertical),false),[P(100,100)]);
assert.deepEqual(out([horizontal,P(100,100)],[vertical,P(100,100)],false),[vertical]);
const tangent=line(P(140,0),P(140,300)),circle=cir(P(100,100),40);
r=out([circle],[tangent]);assert.equal(points(r).length,1);assert.ok(hits(r,P(140,100)));
r=out([horizontal],[circle]);assert.equal(points(r).length,2);assert.ok(hits(r,P(60,100))&&hits(r,P(140,100)));
const c2=cir(P(160,100),40);
r=out([circle],[c2]);assert.equal(points(r).length,2);assert.ok(hits(r,P(130,100+Math.sqrt(700)))&&hits(r,P(130,100-Math.sqrt(700))));
assert.equal(points(out([circle],[cir(P(100,100),80)])).length,0);
assert.equal(points(out([horizontal],[line(P(0,200),P(200,200))])).length,0);
assert.equal(points(out([circle],[cir(P(300,300),10)])).length,0);
// Never extrapolate a segment; collinear touching segments yield only the endpoint.
r=out([horizontal],[seg(P(100,10),P(100,90))]);assert.equal(points(r).length,0);
r=out([seg(P(30,100),P(90,100))],[seg(P(90,100),P(150,100))]);assert.ok(hits(r,P(90,100)));assert.equal(points(r).length,1);
r=out([seg(P(30,100),P(110,100))],[seg(P(90,100),P(150,100))]);assert.equal(points(r).length,0);
const lower=angleArc(P(100,150),P(300,150),60);
const axis=line(P(200,0),P(200,510));
r=out([axis],[lower]);assert.equal(points(r).length,1);assert.ok(points(r)[0].y<150);
const upper=angleArc(P(300,150),P(100,150),60);
r=out([axis],[upper]);assert.equal(points(r).length,1);assert.ok(points(r)[0].y>150);
assert.equal(points(out([line(P(0,405),P(500,405))],[lower])).length,0);
// Explicit output wins, even if it is also an automatic intersection.
r=out([horizontal],[vertical,P(100,100)]);assert.equal(r.length,2);assert.equal(r[1].automatic,undefined);
// Several traces through the same point yield only one mark.
const slant=line(P(0,0),P(200,200));r=out([horizontal,vertical],[slant]);assert.equal(points(r).length,1);
r=out([horizontal,vertical,P(100,100)],[slant]);assert.equal(points(r).length,0);
// Off-board finite intersections are retained so later constructions can use
// their names (e.g. a reflected point outside the board).
r=out([vertical],[line(P(0,-50),P(300,-50))]);assert.ok(hits(r,P(100,-50)));
// Multi-output macro: its own explicit endpoints are still unique.
const A=P(100,100),B=P(200,100),equ=T.equi.make(A,B);
r=out([A,B],[...equ,horizontal]);assert.equal(points(r).length,1);
assert.ok(same(points(r)[0],equ[0]));
// Board data is not mutated and undo removes both the trace and generated points.
const before=[{...horizontal,initial:true}],added=out(before,[vertical]),after=before.concat(added);
assert.equal(before.length,1);after.splice(-added.length);assert.deepEqual(after,before);
// The entry-level mediatriu is solved without any explicit intersection action.
const first=levels[0].make(),items=first.given.map(o=>({...o,initial:true})),a=items[0],b=items[1];
for(const c of [cir(a,dist(a,b)),cir(b,dist(a,b))])items.push(...out(items,[c]));
assert.equal(first.check(items).length,0);
const xy=items.filter(o=>o.automatic);
assert.equal(xy.length,2);
items.push(...out(items,[line(xy[0],xy[1])]));assert.equal(first.check(items).length,first.need);
console.log('Interseccions automàtiques: rectes, segments, cercles, arcs, tangències, duplicats i desfer verificats.');
