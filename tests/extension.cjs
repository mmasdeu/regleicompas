'use strict';
const assert=require('node:assert/strict');
const {extensionBoards:boards,extensionCatalog:catalog,practiceBoards,T,levels,pt,seg,line,dist,same,meet,med,mid,perp,para,cir}=require('../docs/game.js');
assert.equal(Object.keys(boards).length,37);
assert.equal(catalog.length,37);
assert.equal(new Set(catalog.map(x=>x.id)).size,37);
assert.ok(catalog.every(x=>boards[x.id]&&!practiceBoards[x.id]));
for(const b of Object.values(boards)){
 assert.equal(b.allTools,true);
 const s=b.make(),given=s.given.map(o=>({...o,initial:true}));
 assert.ok(s.need>0&&s.answers.length>0,b.id);
 assert.equal(s.check(given).length,0,b.id+' initial shape');
 for(const a of s.answers){
  assert.equal(s.check([...given,...a]).length,s.need,b.id);
  assert.ok(s.check([...given,...a.slice(0,-1)]).length<s.need,b.id+' incomplete answer');
  for(const t of a)for(const p of (t.k==='p'?[t]:t.k==='s'?[t.a,t.b]:t.k==='c'?[t.c]:[]))
   assert.ok(p.x>0&&p.x<720&&p.y>0&&p.y<510,b.id+' off board '+JSON.stringify(p));
 }
}
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y);
function replay(id,drawing){
 const state=boards[id].make(),items=state.given.map(o=>({...o,initial:true}));
 const get=n=>{const p=items.find(a=>a.n===n);assert.ok(p,id+' missing '+n);return p;};
 const act=(k,...args)=>{assert.ok(args.every(a=>a&&items.some(o=>same(a,o))),id+' unconstructed input '+k);
  const out=T[k].make(...args);
  for(const o of out)if(!items.some(x=>same(x,o)))items.push(o);
  return out;
 };
 const first=(k,...args)=>act(k,...args)[0];
 const pick=(k,args,filter)=>{const a=act(k,...args).find(filter);assert.ok(a,id+' missing '+k);return a;};
 const score=()=>state.check(items).length;
 drawing({get,act,first,pick,state,score,items});
 assert.equal(score(),state.need,id+' real construction');
}
replay('d78-17a',({get,act,first,pick,score})=>{
 const a=get('A'),b=get('B'),h=get('H');const c=act('diam',a,b)[1],l=first('perp',get('r'),h);
 const z=pick('intersect',[l,c],p=>p.y<h.y);close(dist(z,h),5*Math.sqrt(38*26));
 assert.equal(score(),1);act('segment',z,h);
});
replay('d78-17b',({get,act,first,pick,score})=>{
 const a=get('A'),b=get('B'),h=get('H'),c=act('diam',a,b)[1],l=first('perp',get('38 mm'),h);
 const z=pick('intersect',[l,c],p=>p.y<h.y);close(dist(z,a),7*Math.sqrt(38*26));
 assert.equal(score(),1);act('segment',a,z);
});
replay('d78-6-2',({get,first,pick,act,score})=>{
 const a=get('A'),b=get('B'),m=first('mid',a,b),c=first('copy',b,a,m),z=pick('intersect',[get('r'),c],p=>p.x>b.x);
 close(dist(a,z),1.5*dist(a,b));assert.equal(score(),0);act('segment',a,z);
});
replay('d78-20',({get,first,pick,act,score})=>{
 const a=get('A'),b=get('B'),m=first('mid',a,b),l=first('perp',get('AB'),b),c=first('copy',b,a,m),z=pick('intersect',[l,c],p=>p.y<b.y),r=first('line',a,z),bc=first('circle',z,b),q=pick('intersect',[r,bc],p=>dist(p,a)<dist(z,a));
 assert.equal(score(),0);
 const ap=first('circle',a,q),ab=pick('intersect',[get('AB'),ap],p=>p.x>a.x);
 close(dist(a,b)/dist(a,ab),(1+Math.sqrt(5))/2);
});
for(const k of ['a','b'])replay('d78-31'+k,({get,first,pick,act,score})=>{
 const a=get('A'),b=get('B'),r=get(k==='a'?'R':'S'),u=first('perp',r,b),h=first('intersect',u,r),c=first('circle',h,b),refl=pick('intersect',[u,c],p=>dist(p,b)>1e-5),l=first('line',a,refl),z=first('intersect',l,r);
 close(dist(a,z)+dist(z,b),dist(a,refl));assert.equal(score(),0);act('segment',a,z);assert.equal(score(),1);act('segment',z,b);
});
replay('d78-41a',({get,first,pick,act})=>{
 const l=get('E'),ps=['A','B','C','D'].map(get),qs=ps.map(p=>{
  const u=first('perp',l,p),h=first('intersect',u,l),c=first('circle',h,p);return pick('intersect',[u,c],q=>dist(q,p)>1e-5);
 });
 for(let i=0;i<qs.length;i++){close(dist(ps[i],ps[(i+1)%4]),dist(qs[i],qs[(i+1)%4]));act('segment',qs[i],qs[(i+1)%4]);}
});
// Non-unique equivalent figures: translated and rotated squares accepted, unequal
// rectangle with the same area is rejected on a square board, and auxiliary points
// plus a single correct side are not the finished shape.
for(const id of ['d78-25','d78-9','d78-10','d78-11']){
 const s=boards[id].make(),a=s.answers[0],p=a[0].a,w=dist(a[0].a,a[0].b);
 const edges=xs=>xs.map((q,i)=>seg(q,xs[(i+1)%xs.length]));
 const translated=a.map(e=>seg(pt(e.a.x-20,e.a.y+12),pt(e.b.x-20,e.b.y+12)));
 assert.equal(s.check(translated).length,4,id+' alternate placement');
 const wrong=edges([p,pt(p.x+2*w,p.y),pt(p.x+2*w,p.y-w/2),pt(p.x,p.y-w/2)]);
 assert.equal(s.check(wrong).length,0,id+' equivalent but not square');
 const rotated=a.map(e=>seg(pt(p.x-(e.a.y-p.y),p.y+(e.a.x-p.x)),pt(p.x-(e.b.y-p.y),p.y+(e.b.x-p.x))));
 assert.equal(s.check(rotated).length,4,id+' rotated square');
}
const s=boards['d78-22'].make(),e=s.answers[0];assert.equal(s.check([e[0],e[1],seg(e[2].a,pt(e[2].b.x+10,e[2].b.y))]).length,0);
const b=boards['d78-41b'].make(),ans=b.answers[0];assert.equal(b.check(ans.map(e=>seg(pt(e.a.x+1,e.a.y),pt(e.b.x+1,e.b.y)))).length,0,'anchored rectangle must use R and S');
// Reusing a supplied base is legitimate (the rectangle is not yet present).
const tri=boards['d78-24'].make(),original=tri.given.map(o=>({...o,initial:true}));
const [A,B,C]=tri.given;const D=pt(A.x,A.y-90),E=pt(B.x,B.y-90);
assert.equal(tri.check([...original,seg(B,E),seg(E,D),seg(D,A)]).length,4);
console.log('37 taulers del dossier 7–8: solucions, parcials, alternatives i construccions verificades.');
