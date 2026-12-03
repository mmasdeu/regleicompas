const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {practiceBoards,levels,pt,line,cir,meet,med,mid,perp,para,seg}=require('../docs/game.js');
const catalog=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../docs/catalog.js'),'utf8')+'\ncompasCatalog;');
assert.equal(catalog.length,49);
assert.equal(new Set(catalog.map(x=>x.id)).size,49);
assert.equal(Object.keys(practiceBoards).length,39);
for(const [id,b] of Object.entries(practiceBoards)){
 const item=catalog.find(row=>row.id===id);
 assert.ok(item,id);
 assert.equal(item.min,b.min,id);
 assert.ok(b.min>=0&&b.min<=levels.length,id);
 const state=b.make(), given=state.given.map(o=>({...o,initial:true}));
 assert.equal(state.check(given).length,0,id);
 for(const answer of state.answers){
  assert.equal(state.check([...given,...answer]).length,state.need,id);
  assert.ok(state.check([...given,...answer.slice(0,-1)]).length<state.need,id);
  for(const g of answer) {
   const pts=g.k==='p'?[g]:g.k==='s'?[g.a,g.b]:g.k==='c'?[g.c]:[];
   for(const p of pts)assert.ok(p.x>0&&p.x<720&&p.y>0&&p.y<510,id+' target off the board: '+JSON.stringify(p));
  }
 }
}
const s=practiceBoards['p02-03'].make();
assert.equal(s.need,5,'ambiguous SSA must find both distinct triangles');
const m=practiceBoards['p01-01'].make(),[a,b,c]=m.given;
const ms=[seg(a,mid(b,c)),seg(b,mid(a,c)),seg(c,mid(a,b))];
assert.equal(m.check([...ms,...meet(line(ms[0].a,ms[0].b),line(ms[1].a,ms[1].b))]).length,4);
const lll=practiceBoards['p02-01'].make(),[B,C]=lll.given;
const [A]=meet(cir(B,165),cir(C,220));
assert.equal(lll.check([seg(A,B),seg(A,C)]).length,2);
console.log('49 fitxes, 39 taulers i les solucions parcials i alternatives validats.');
const {angleArc}=require('../docs/game.js');
const left=pt(200,280),right=pt(400,280),axis=line(pt(300,0),pt(300,510));
for(const deg of [15,45,75,90,105,135,165]){
 for(const [a,b,side] of [[left,right,-1],[right,left,1]]){
  const arc=angleArc(a,b,deg),hits=meet(arc,axis);
  assert.equal(hits.length,1,deg+'° half-plane');
  const p=hits[0],u=pt(a.x-p.x,a.y-p.y),v=pt(b.x-p.x,b.y-p.y);
  const ang=Math.acos((u.x*v.x+u.y*v.y)/Math.hypot(u.x,u.y)/Math.hypot(v.x,v.y))*180/Math.PI;
  assert.ok(Math.abs(ang-deg)<1e-8,deg+'° inscribed angle');
  assert.equal(Math.sign(p.y-280),side);
 }
}
for(const bad of [NaN,0,-1,180,181])assert.equal(angleArc(left,right,bad),null);
assert.equal(angleArc(left,left,60),null);
console.log('Arc capaç validat per a 7 angles i tots dos costats.');
const {arcLesson}=require('../docs/game.js');
const lesson=arcLesson.make(),[la,lb,,tangent]=lesson.given;
const [center]=meet(med(la,lb),perp(tangent,la));
assert.equal(lesson.check([cir(center,Math.hypot(center.x-la.x,center.y-la.y))]).length,lesson.need);
assert.equal(arcLesson.reward,'arc');
const { sourceAngles }=require('../docs/game.js');
const O=pt(300,250),U=pt(410,250),V=pt(355,250-55*Math.sqrt(3));
const r=line(O,U),slant=line(O,V);
const degs=(a,b,taps)=>sourceAngles(a,b,taps).map(x=>Math.round(x.deg));
assert.deepEqual(degs(r,slant),[60,120],'Two intersecting lines have supplementary angles');
assert.deepEqual(degs(r,slant,[{point:U,deadZone:10},{point:V,deadZone:10}]),[60]);
assert.deepEqual(degs(r,slant,[{point:pt(180,250),deadZone:10},{point:V,deadZone:10}]),[120]);
assert.deepEqual(degs(seg(U,O),seg(V,O)),[60],'Segment endpoints constrain the choice');
assert.deepEqual(degs(seg(O,U),seg(O,pt(240,150))),[121],'An obtuse angle made of segments is not replaced by its supplement');
assert.deepEqual(degs(seg(pt(320,250),U),seg(pt(310,233),V)),[],'Non-intersecting segments do not form an angle');
assert.deepEqual(degs(r,line(pt(200,280),pt(400,280))),[]);
for(const id of ['p02-09','p18-01']){
 const given=practiceBoards[id].make().given;
 const guides=given.filter(g=>g.n==='α₁'||g.n==='α₂');
 assert.equal(guides.length,2);
 assert.deepEqual(degs(...guides),[id==='p02-09'?45:60]);
}
console.log('Mostres d’angle i selecció 60° / 120° verificades.');
