'use strict';
const assert=require('node:assert/strict');
const {extensionLessons:lessons,extensionTools,extensionSymbols,T,levels,pt,dist,mid,same,line,seg,constructionOutputs}=require('../docs/game.js');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b);
const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<1e-5;
const findPoint=(out,x,y)=>{const a=out.find(q=>q.k==='p'&&near(q,pt(x,y)));assert.ok(a,`No point at (${x},${y})`);return a;};
for(const [i,l] of lessons.entries()){
 assert.equal(l.index,i);assert.ok(l.lesson&&l.allTools);
 assert.ok(extensionTools[l.reward]&&extensionSymbols[l.reward]);
 const s=l.make(),given=s.given.map(o=>({...o,initial:true}));
 assert.equal(s.check(given).length,0,l.id);
 for(const a of s.answers){
  assert.equal(s.check([...given,...a]).length,s.need,l.id);
  assert.ok(s.check([...given,...a.slice(0,-1)]).length<s.need,l.id+' partial');
 }
}
assert.equal(lessons.length,10);
assert.equal(new Set(lessons.map(l=>l.reward)).size,10);
const oldTools=['line','segment','circle','intersect','copy',...levels.map(l=>l.reward),'arc','point'];
assert.equal(new Set(oldTools).size,25);

async function replay(i,{onAction=()=>{},onScore=()=>{},automatic=false}={}){
 const l=lessons[i],s=l.make(),items=s.given.map(o=>({...o,initial:true,browserName:o.n}));
 const tools=new Set([...oldTools,...lessons.slice(0,i).map(l=>l.reward)]);
 const get=n=>{const a=items.find(o=>o.n===n);assert.ok(a,l.id+' missing '+n);return a;};
 const act=async(k,...args)=>{
  assert.ok(tools.has(k),l.id+' premature reward '+k);
  args=args.map(a=>typeof a==='string'?get(a):items.find(o=>same(o,a)));
  assert.ok(args.every(Boolean),l.id+' unconstructed input '+k);
  const raw=T[k].make(...args),added=[];
  if(automatic)for(const o of constructionOutputs(items,raw)){const obj={...o};items.push(obj);added.push(obj);}
  const results=raw.map(o=>{
   const found=items.find(x=>same(x,o));if(found)return found;
   const obj={...o};items.push(obj);added.push(obj);return obj;
  });
  assert.ok(results.length,l.id+' empty result '+k);
  await onAction(k,args,added,results);
  await onScore(s.check(items).length,s.need,k);
  return results;
 };
 const get1=async(k,...args)=>(await act(k,...args))[0];
 const pointAt=async(x,y,k,...args)=>findPoint(await act(k,...args),x,y);
 const circleOf=async(o,n)=>get1('copy',o,get(n+'₀'),get(n+'₁'));
 const side=(a,b,p)=>Math.sign((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x));
 const other=(xs,p)=>{const q=xs.find(x=>dist(x,p)>1e-5);assert.ok(q);return q;};
 const draw=async(...ps)=>{for(let j=1;j<ps.length;j++)await get1('segment',ps[j-1],ps[j]);};
 switch(i){
 case 0:{
  // a:b=c:x, actual Thales construction on the two sample axes.
  const a=get('a₀'),b=get('a₁'),r=await get1('line',a,b),t=await get1('line',a,'b₀');
  const cb=await circleOf(a,'b'),c=await circleOf(a,'c');
  const p=await pointAt(a.x+120,a.y,'intersect',r,cb),q=await pointAt(a.x,a.y+200,'intersect',t,c);
  const join=await get1('line',b,q),par=await get1('parallel',join,p),x=await get1('intersect',par,t);
  close(dist(x,a),150);await draw(a,x);break;
 }
 case 1:{
  const a=get('A'),b=get('B'),h=get('H');const c=(await act('diam',a,b)).find(x=>x.k==='c');
  const r=await get1('perp','r',h),p=(await act('intersect',r,c)).find(x=>x.y<h.y);assert.ok(p);
  close(dist(p,h),5*Math.sqrt(38*26));await draw(h,p);break;
 }
 case 2:{
  const a=get('A'),b=get('B'),q=get('a₀');
  const ray=await get1('line',a,q),ca=await circleOf(a,'a');
  const p=(await act('intersect',ray,ca)).find(x=>x.y<a.y);assert.ok(p);
  const cb=await circleOf(p,'b'),r=(await act('intersect',ray,cb)).find(x=>x.y<p.y);assert.ok(r);
  const l=await get1('line',r,b),par=await get1('parallel',l,p);
  const x=await get1('intersect',par,'AB');close(dist(a,x)/dist(x,b),5/7);break;
 }
 case 3:{
  const o=get('O'),r=get('r');
  const [sample]=await act('fourthProp','3u','2u','u',o,'u₀');
  const circle=await get1('circle',o,sample),d=dist(o,sample);
  const [left,right]=(await act('intersect',r,circle)).sort((a,b)=>a.x-b.x);
  const x2=await pointAt(o.x+2*d,o.y,'intersect',r,await get1('copy',right,o,left));
  await pointAt(o.x+3*d,o.y,'intersect',r,await get1('copy',x2,o,left));
  const two=await get1('ratioPart',left,o,'2u','3u');
  const one=await get1('mid',left,two);
  const [three,four]=(await act('thirds',two,o)).sort((a,b)=>a.x-b.x);
  const ps=[left,one,two,three,four,o];
  for(let j=1;j<ps.length;j++)await get1('mid',ps[j-1],ps[j]);
  break;
 }
 case 4:{
  const a=get('A'),b=get('B'),m=await get1('mid',a,b),r=await get1('perp','AB',b),c=await get1('copy',b,a,m);
  const z=(await act('intersect',r,c)).find(x=>x.y<b.y),az=await get1('line',a,z),bc=await get1('circle',z,b);
  const q=(await act('intersect',az,bc)).find(x=>dist(x,a)<dist(z,a));
  const p=await get1('intersect','AB',await get1('circle',a,q));close(dist(a,b)/dist(a,p),(1+Math.sqrt(5))/2);break;
 }
 case 5:{
  const a=get('A'),b=get('B'),p=await get1('goldenPart',a,b);
  const r=await get1('line',a,b),c=await get1('copy',b,a,p),d=(await act('intersect',r,c)).find(x=>x.x>b.x);
  const ca=await get1('circle',a,d),cb=await get1('copy',b,a,d),cs=await get1('circle',a,b),ct=await get1('circle',b,a);
  const D=(await act('intersect',ca,cb)).find(x=>x.y<a.y);
  const C=(await act('intersect',ca,ct)).find(x=>x.y<a.y);
  const E=(await act('intersect',cb,cs)).find(x=>x.y<a.y);
  assert.ok(C&&D&&E);await draw(b,C,D,E,a);break;
 }
 case 6:{
  const p=get('P'),e=get('E'),r=await get1('perp',e,p),h=await get1('intersect',e,r);
  const c=await get1('circle',h,p);const z=other(await act('intersect',r,c),p);
  close(dist(z,h),dist(p,h));break;
 }
 case 7:{
  const a=get('A'),b=get('B'),c=get('C'),d=get('D');
  const diagonal=await get1('line',a,c),par=await get1('parallel',diagonal,d),ab=await get1('line',a,b);
  const x=await get1('intersect',par,ab);assert.ok(x.x<a.x);await draw(b,x,c);break;
 }
 case 8:{
  const a=get('A'),b=get('B'),c=get('C'),r=get('AB'),alt=await get1('perp',r,c),h=await get1('intersect',alt,r),m=await get1('mid',h,c);
  const p=await get1('parallel',r,m),da=await get1('perp',r,a),db=await get1('perp',r,b),D=await get1('intersect',p,da),C=await get1('intersect',p,db);
  await draw(a,D,C,b);break;
 }
 case 9:{
  const o=get('O'),r=get('r'),[p]=await act('meanProp','AB','DA',o,'A');
  const c=await get1('circle',o,p),s=(await act('intersect',r,c)).find(x=>x.x>o.x),perp=await get1('perp',r,o),d=(await act('intersect',perp,c)).find(x=>x.y<o.y);
  const p2=await get1('perp',r,s),top=await get1('parallel',r,d),q=await get1('intersect',p2,top);
  await draw(o,s,q,d,o);break;
 }
 }
 assert.equal(s.check(items).length,s.need,l.id+' not solved using earlier tools');
 return {items,state:s};
}
async function run(){
 for(const i of lessons.keys()){await replay(i);await replay(i,{automatic:true});console.log('OK · '+lessons[i].title);}
 // Check the ten new macros against their mathematical contracts on
 // non-axis-aligned/rotated inputs, not merely their own training boards.
 const a=pt(30,40),b=pt(90,120),c=pt(0,40),s=seg(a,b),t=seg(a,c),o=pt(100,100),q=pt(120,130);
 const [p]=T.fourthProp.make(s,t,t,o,q);close(dist(o,p),9);
 const [m]=T.meanProp.make(s,t,o,q);close(dist(o,m),Math.sqrt(3000));
 close(dist(a,T.ratioPart.make(a,b,s,t)[0])/dist(a,b),100/130);
 const marks=T.scaleBar.make(s,t,s,o,q);assert.equal(marks.length,13);close(dist(o,marks[0]),30);
 close(dist(a,T.goldenPart.make(a,b)[0]),100/((1+Math.sqrt(5))/2));
 const pen=T.pentagon.make(a,b).filter(x=>x.k==='s');assert.equal(pen.length,5);pen.forEach(e=>close(dist(e.a,e.b),100));
 const e=line(pt(20,40),pt(120,140)),[z]=T.mirror.make(e,a);close(dist(z,pt(20,50)),0);
 const polygonArea=ps=>Math.abs(ps.reduce((n,p,i)=>n+p.x*ps[(i+1)%ps.length].y-p.y*ps[(i+1)%ps.length].x,0))/2;
 const A=pt(2,2),B=pt(7,3),C=pt(5,9),D=pt(1,7);
 const tri=T.quadTriangle.make(A,B,C,D).filter(x=>x.k==='p');close(polygonArea(tri),polygonArea([A,B,C,D]));assert.equal(T.quadTriangle.make(A,C,B,D).length,0);
 const rect=T.triRectangle.make(A,B,C).filter(x=>x.k==='p');close(polygonArea(rect),polygonArea([A,B,C]));
 const adjacent=pt(A.x-2,A.y+10),sq=T.rectSquare.make(A,B,adjacent).filter(x=>x.k==='p');close(polygonArea(sq),dist(A,B)*dist(A,adjacent));
 assert.equal(T.rectSquare.make(A,B,C).length,0);
 console.log('10 construccions i 10 eines noves verificades.');
}
module.exports={replay,oldTools};
if(require.main===module)run().catch(e=>{console.error(e);process.exit(1)});
