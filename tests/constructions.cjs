const assert=require('node:assert/strict');
const {levels,T,dist,same,seg}=require('../docs/game.js');
const run=(t,...a)=>T[t].make(...a).filter(Boolean);
const mid=(...a)=>run('mid',...a)[0], med=(...a)=>run('med',...a)[0], line=(...a)=>run('line',...a)[0], circle=(...a)=>run('circle',...a)[0], bis=(...a)=>run('bis',...a)[0], perp=(...a)=>run('perp',...a)[0], para=(...a)=>run('parallel',...a)[0], inter=(...a)=>run('intersect',...a), cross=(...a)=>inter(...a)[0];
const patterns={
 med:([a,b])=>[line(...inter(circle(a,b),circle(b,a)))],
 mid:([a,b,s])=>inter(med(a,b),s),
 perp:([a,p,r])=>[med(...inter(r,circle(p,a)))],
 parallel:([p,r])=>[perp(perp(r,p),p)],
 bis:([o,a,b,,,s]=[])=>{const q=cross(seg(o,b),circle(o,a));return [line(...inter(circle(a,q),circle(q,a)))];},
 equi:([a,b])=>{const q=cross(circle(a,b),circle(b,a));return [seg(a,q),seg(b,q)];},
 hex:([o,a,c])=>{const pts=[a];let k=0;while(pts.length<6){const q=inter(c,circle(pts[k++],o)).find(p=>pts.every(e=>dist(e,p)>1e-5));assert.ok(q);pts.push(q);}return pts.map((p,i)=>seg(p,pts[(i+1)%6]));},
 diam:([a,b])=>[circle(mid(a,b),a)],
 thirds:([a,b,p,q,r,base])=>[p,q].map(u=>cross(para(line(r,b),u),base)),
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
