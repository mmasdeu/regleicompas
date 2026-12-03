const assert=require('node:assert/strict');
const {levels,T,dist,same,seg,pt,boardView,boardZoom}=require('../docs/game.js');
const run=(t,...a)=>T[t].make(...a).filter(Boolean);
const mid=(...a)=>run('mid',...a)[0], med=(...a)=>run('med',...a)[0], line=(...a)=>run('line',...a)[0], circle=(...a)=>run('circle',...a)[0], bis=(...a)=>run('bis',...a)[0], perp=(...a)=>run('perp',...a)[0], para=(...a)=>run('parallel',...a)[0], inter=(...a)=>run('intersect',...a), cross=(...a)=>inter(...a)[0];
function solveThirds(a,b,base,p){
 const aux=line(a,p);
 const q=inter(aux,circle(p,a)).find(x=>dist(x,a)>1e-5);
 const r=inter(aux,circle(q,p)).find(x=>dist(x,p)>1e-5);
 assert.ok(Math.abs(dist(a,p)-dist(p,q))<1e-5);
 assert.ok(Math.abs(dist(p,q)-dist(q,r))<1e-5);
 return [p,q].map(u=>cross(para(line(r,b),u),base));
}
const patterns={
 med:([a,b])=>[line(...inter(circle(a,b),circle(b,a)))],
 mid:([a,b,s])=>inter(med(a,b),s),
 perp:([a,p,r])=>[med(...inter(r,circle(p,a)))],
 parallel:([p,r])=>[perp(perp(r,p),p)],
 bis:([o,a,b,,,s]=[])=>{const q=cross(seg(o,b),circle(o,a));return [line(...inter(circle(a,q),circle(q,a)))];},
 equi:([a,b])=>{const q=cross(circle(a,b),circle(b,a));return [seg(a,q),seg(b,q)];},
 hex:([o,a,c])=>{const pts=[a];let k=0;while(pts.length<6){const q=inter(c,circle(pts[k++],o)).find(p=>pts.every(e=>dist(e,p)>1e-5));assert.ok(q);pts.push(q);}return pts.map((p,i)=>seg(p,pts[(i+1)%6]));},
 diam:([a,b])=>[circle(mid(a,b),a)],
 thirds:([a,b,base])=>solveThirds(a,b,base,pt(a.x+37,a.y-64)),
 homo:([o,a,b,c,ap])=>[b,c].map(u=>cross(line(o,u),para(line(a,u),ap))),
 circum:([a,b,c])=>[circle(cross(med(a,b),med(b,c)),a)],
 inc:([a,b,c,ab])=>{const o=cross(bis(a,b,c),bis(b,a,c));return [circle(o,cross(ab,perp(ab,o)))];},
 tang:([o,p,c])=>inter(c,run('diam',o,p).find(a=>a.k==='c')).map(q=>line(p,q)),
 rad:([a,b,c,d])=>[line(...inter(c,d))],
 rcenter:([a,b,c,x,y,z])=>[cross(run('rad',x,y)[0],run('rad',x,z)[0])],
 parab:([f,h,d])=>inter(med(f,h),perp(d,h)),
 ptan:([f,h,d])=>[...run('parab',f,h,d),med(f,h)],
 ell:([f,g,a,u,b])=>inter(run('copy',f,a,u)[0],run('copy',g,u,b)[0])
};
assert.equal(levels.length,18);
assert.equal(new Set(levels.map(l=>l.reward)).size,levels.length);
for(const l of levels){
 const s=l.make(),given=s.given.map(o=>({...o,initial:true}));
 assert.equal(s.check(given).length,0,l.title+' initial state');
 const result=patterns[l.reward](given);
 assert.ok(result.every(o=>o&&o.k),l.title+' valid geometry');
 assert.equal(s.check([...given,...result]).length,s.need,l.title);
 assert.ok(T[l.reward].types.length>=2);
 console.log('OK · '+l.title);
}

const thirds=levels.find(l=>l.reward==='thirds').make();
const [A,B,baseAB]=thirds.given;
assert.equal(thirds.given.length,3,'Only A, B and their segment');
assert.equal(thirds.freePointLine,baseAB);
for(const seed of [pt(A.x+45,A.y-56),pt(A.x+86,A.y+19),pt(A.x-38,A.y+20)]){
 const result=solveThirds(A,B,baseAB,seed);
 assert.equal(thirds.check(result).length,2,'Tales is independent of auxiliary direction');
 assert.equal(thirds.check(result.slice(0,1)).length,1,'Partial solution remains partial');
}
const centered=boardZoom(boardView(1),2);
assert.deepEqual(centered,{zoom:2,x:180,y:127.5,w:360,h:255});
assert.deepEqual(boardView(2,-40,900),{zoom:2,x:0,y:255,w:360,h:255});
assert.deepEqual(boardZoom(centered,0.5),boardView(1));
assert.equal(boardZoom(centered,20).zoom,4);
console.log('Tales amb tres direccions lliures i límits de zoom verificats.');
