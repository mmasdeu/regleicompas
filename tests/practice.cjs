const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {practiceBoards,levels,T,dist,pt,line,cir,meet,med,mid,perp,para,seg}=require('../docs/game.js');
const catalog=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../docs/catalog.js'),'utf8')+'\ncompasCatalog;');
assert.equal(catalog.length,49);
assert.equal(new Set(catalog.map(x=>x.id)).size,49);
assert.equal(Object.keys(practiceBoards).length,49);
assert.deepEqual(Object.keys(practiceBoards).sort(),Array.from(catalog,r=>r.id).sort());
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
console.log('49 fitxes, 49 taulers i les solucions parcials i alternatives validats.');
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
const use=(tool,...args)=>T[tool].make(...args);
const find=(board,name)=>{const o=board.given.find(x=>x.n===name);assert.ok(o,name);return o;};
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,actual+' ≠ '+expected);
const inrad=practiceBoards['p24-02'].make();
const [touch,incenter,base,a0,a1,a2,b0,b1,b2]=inrad.given;
assert.equal(practiceBoards['p24-02'].min,5);
const guides=inrad.given.filter(o=>o.k==='s');
assert.deepEqual(degs(...guides.slice(0,2)),[45]);
assert.deepEqual(degs(...guides.slice(2)),[75]);
const [bisA]=use('bis',a0,a1,a2),[bisB]=use('bis',b0,b1,b2);
const [AA]=use('intersect',base,use('parallel',bisA,incenter)[0]);
const [BB]=use('intersect',base,use('parallel',bisB,incenter)[0]);
const [CC]=use('intersect',use('parallel',guides[1],AA)[0],use('parallel',guides[3],BB)[0]);
const triangle=[[AA,BB],[BB,CC],[CC,AA]].map(([u,v])=>use('segment',u,v)[0]);
const [incircle]=use('circle',incenter,touch);
const given=inrad.given.map(o=>({...o,initial:true}));
assert.equal(inrad.check([...given,...triangle]).length,3);
assert.equal(inrad.check([...given,...triangle,incircle]).length,4);
assert.equal(inrad.check([...given,...triangle, {...incircle,r:incircle.r+1}]).length,3);
close(dist(AA,BB)/3,30*(1/Math.tan(Math.PI/8)+1/Math.tan(75*Math.PI/360)));
for(const side of triangle){const [foot]=use('intersect',side,use('perp',side,incenter)[0]);close(dist(foot,incenter)/3,30);}

const reflection=practiceBoards['p20-02'].make();
const aRef=find(reflection,'A'),bRef=find(reflection,'B');
const [pRef]=use('mid',aRef,bRef);
const aStart=find(reflection,'a₀'),aEnd=find(reflection,'a₁');
const [half]=use('mid',aStart,aEnd);
const c1=use('copy',pRef,aStart,half)[0];
const c2=use('copy',bRef,find(reflection,'m₀'),find(reflection,'m₁'))[0];
const mids=use('intersect',c1,c2);
assert.equal(mids.length,2);
assert.equal(reflection.answers.length,2);
const cs=mids.map(M=>{
 const [C]=use('intersect',use('line',aRef,M)[0],use('circle',M,aRef)[0]).filter(P=>dist(P,aRef)>1);
 close(dist(bRef,C)/3,70);
 close(dist(bRef,mid(aRef,C))/3,50);
 const [AC]=use('segment',aRef,C),[BC]=use('segment',bRef,C);
 assert.equal(reflection.check([AC]).length,1);
 assert.equal(reflection.check([AC,BC]).length,2);
 return C;
});
close(cs[0].x,cs[1].x);
close(cs[0].y+cs[1].y,2*aRef.y);
console.log('Inradi de 30 mm i les dues solucions simètriques verificats a partir de les eines del joc.');

const chain=practiceBoards['p28-01'],p28=chain.make();
assert.equal(chain.min,8);
assert.deepEqual(Object.values(practiceBoards).filter(b=>b.requiresArc).map(b=>b.id).sort(),['p02-09','p04-01','p05-01','p06-01','p18-01','p28-01','p30-01','p32-01','p34-01']);
const pa=find(p28,'A'),pb=find(p28,'B'),pab=find(p28,'AB'),guide=find(p28,'45°');
const copy=(center,label)=>use('copy',center,find(p28,label+'₀'),find(p28,label+'₁'))[0];
const order=(arr,ref)=>arr.sort((a,b)=>dist(a,ref)-dist(b,ref));
const side=(l,p)=>Math.sign((l.b.x-l.a.x)*(p.y-l.a.y)-(l.b.y-l.a.y)*(p.x-l.a.x));
const pcH=use('intersect',use('perp',pab,pb)[0],copy(pb,'h₁ · 40')).find(p=>p.y<pb.y);
const [pc]=use('intersect',guide,use('parallel',pab,pcH)[0]);
const [pac]=use('segment',pa,pc),[pbc]=use('segment',pb,pc);
const half45=use('mid',find(p28,'h₂ · 45₀'),find(p28,'h₂ · 45₁'))[0];
const aux2=use('perp',pbc,pc)[0],off2=p=>side(pbc,p)!==side(pbc,pa);
const rung1=use('intersect',aux2,use('copy',pc,find(p28,'h₂ · 45₀'),half45)[0]).find(off2);
const rung2=use('intersect',aux2,copy(pc,'h₂ · 45')).find(off2);
const midline=use('parallel',pbc,rung1)[0],highline=use('parallel',pbc,rung2)[0];
const [pm]=order(use('intersect',midline,copy(pc,'m · 65')),pb);
const [pd]=use('intersect',use('line',pb,pm)[0],highline);
const [pbd]=use('segment',pb,pd),[pcd]=use('segment',pc,pd);
const [ang]=sourceAngles(find(p28,'α₁'),find(p28,'α₂'));
close(ang.deg,75);
const [arc28]=use('arc',pc,pd,ang);
const rung3=use('intersect',use('perp',pcd,pc)[0],copy(pc,'h₃ · 30')).find(p=>side(pcd,p)!==side(pcd,pb));
const cap=use('parallel',pcd,rung3)[0];
const [pe,otherE]=order(use('intersect',arc28,cap),pd);
const initial=p28.given.map(o=>({...o,initial:true}));
const score=(...o)=>p28.check([...initial,...o.flat()]).length;
const firstTwo=[pac,pbc,pbd,pcd];
const edges=p=>[use('segment',pc,p)[0],use('segment',pd,p)[0]];
assert.deepEqual([
 score(),score(pac,pbc),score(firstTwo),score(firstTwo,arc28,cap,edges(otherE)),
 score(firstTwo,edges(pe)[0]),score(firstTwo,edges(pe))
],[0,2,4,4,5,6]);
const height=(l,p)=>dist(p,use('intersect',line(l.a,l.b),use('perp',l,p)[0])[0]);
close(dist(pa,pb)/4,50);
close(height(pab,pc)/4,40);
close(height(pbc,pd)/4,45);
close(height(pcd,pe)/4,30);
close(dist(pc,mid(pb,pd))/4,65);
close(sourceAngles(...edges(pe))[0].deg,75);
console.log('P. 28: tres triangles encadenats, cotes i progressió 0/2/4/5/6 verificats.');

const p30=practiceBoards['p30-01'].make(),ka=2.8;
const [qa,qb,qab]=p30.given;
const copy30=(center,label)=>use('copy',center,find(p30,label+'₀'),find(p30,label+'₁'))[0];
const [a30]=sourceAngles(find(p30,'α₁'),find(p30,'α₂'));
const [qc]=use('intersect',use('arc',qa,qb,a30)[0],copy30(qa,'AC · 40'));
const [qac]=use('segment',qa,qc),[qbc]=use('segment',qb,qc);
const hD=use('intersect',use('perp',qbc,qb)[0],copy30(qb,'hD · 48')).find(p=>side(qbc,p)!==side(qbc,qa));
const dLine=use('parallel',qbc,hD)[0];
const dOptions=use('intersect',use('diam',qb,qc)[1],copy30(qc,'hC · 63'))
 .flatMap(p=>use('intersect',use('line',qb,p)[0],dLine));
assert.equal(dOptions.length,2);
const [qd,badD]=order(dOptions,qc);
const [qbd]=use('segment',qb,qd),[qcd]=use('segment',qc,qd);
const cE0=find(p30,'CE · 75₀'),cE1=find(p30,'CE · 75₁');
const qMids=use('intersect',copy30(qc,'mC · 70'),
 use('copy',use('mid',qc,qd)[0],cE0,use('mid',cE0,cE1)[0])[0]);
const eOptions=qMids.map(m=>use('intersect',use('line',qd,m)[0],use('circle',m,qd)[0])
 .find(p=>dist(p,qd)>1e-8));
const qe=eOptions.find(p=>side(qcd,p)!==side(qcd,qb));
const [qce]=use('segment',qc,qe),[qde]=use('segment',qd,qe);
const qH=use('intersect',use('diam',qd,qe)[1],copy30(qe,'hE · 18')).find(p=>side(qde,p)!==side(qde,qc));
const qf=order(use('intersect',use('line',qd,qH)[0],copy30(qd,'DF · 72')),qH)[0];
const [qdf]=use('segment',qd,qf),[qef]=use('segment',qe,qf);
const qScore=(...o)=>p30.check(o.flat()).length;
const p30First=[qac,qbc],p30Second=[...p30First,qbd,qcd],p30Third=[...p30Second,qce,qde];
assert.deepEqual([
 qScore(),qScore(p30First),qScore(p30First,seg(qb,badD),seg(qc,badD)),qScore(p30Second),
 qScore(p30Third),qScore(p30Third,qdf),qScore(p30Third,qdf,qef)
],[0,2,2,4,6,7,8]);
close(dist(qa,qb)/ka,70);
close(dist(qa,qc)/ka,40);
close(sourceAngles(qac,qbc)[0].deg,75);
close(height(qbd,qc)/ka,63);
close(height(qbc,qd)/ka,48);
close(dist(qc,qe)/ka,75);
close(dist(qc,mid(qd,qe))/ka,70);
close(dist(qd,qf)/ka,72);
close(height(qdf,qe)/ka,18);
assert.equal(side(qcd,qe),-side(qcd,qb));
assert.equal(side(qde,qf),-side(qde,qc));
console.log('P. 30: arcs, tangències, quatre triangles i progressió 0/2/4/6/7/8 verificats.');
