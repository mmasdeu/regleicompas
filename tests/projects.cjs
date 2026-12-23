'use strict';
const assert=require('node:assert/strict');
const {practiceBoards,levels,T,dist,mid,line,sourceAngles,same}=require('../docs/game.js');
const side=(l,p)=>Math.sign((l.b.x-l.a.x)*(p.y-l.a.y)-(l.b.y-l.a.y)*(p.x-l.a.x));
const opposite=(l,q)=>p=>side(l,p)!==side(l,q);
const nearer=q=>(a,b)=>dist(a,q)-dist(b,q);
const one=(xs,k)=>{assert.ok(xs[0],k||'No geometric result');return xs[0];};
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-7,actual+' ≠ '+expected);
const height=(l,p)=>dist(p,T.intersect.make(line(l.a,l.b),T.perp.make(l,p)[0])[0]);
const angle=(a,b)=>one(sourceAngles(a,b),'No angle').deg;

const projects=['p03-01','p04-01','p05-01','p06-01','p22-02','p32-01','p34-01'];
async function replay(id,{onTool=()=>{},onScore=()=>{}}={}){
 const board=practiceBoards[id],b=board.make(),items=b.given.map(o=>({...o,initial:true}));
 const tools=new Set(['line','segment','circle','intersect','copy',...levels.slice(0,board.min).map(l=>l.reward),...(board.requiresArc?['arc']:[])]);
 const given=n=>one(b.given.filter(o=>o.n===n),'No given object '+n);
 const use=async(k,...args)=>{
  assert.ok(tools.has(k),id+' needs '+k+' before it is unlocked');
  assert.ok(args.every(a=>a&&(!a.k||items.some(x=>same(x,a)))),id+' '+k+' uses an unconstructed input');
  const results=T[k].make(...args);
  const added=[];
  for(const a of results)if(!items.some(x=>same(x,a))){
   items.push(a);added.push(a);
  }
  await onTool(k,args,added,results);
  return results;
 };
 const get=async(k,...args)=>one(await use(k,...args),k+' did not draw');
 const copy=(p,n)=>get('copy',p,given(n+'₀'),given(n+'₁'));
 const part=async(p,n,k=2)=>{
  const a=given(n+'₀'),b=given(n+'₁');
  const x=k===2?await get('mid',a,b):(await use('thirds',a,b))[1];
  return get('copy',p,a,x);
 };
 const arc=(a,b,n='α')=>get('arc',a,b,one(sourceAngles(given(n+'₁'),given(n+'₂'))));
 const offset=async(l,p,n,filter,reduced=false)=>{
  const t=await get('perp',l,p),c=await (reduced?part(p,n):copy(p,n)),h=(await use('intersect',t,c)).find(filter);
  return get('parallel',l,h);
 };
 const refl=async(p,m)=>{
  const r=await get('line',p,m),c=await get('circle',m,p);
  return one((await use('intersect',r,c)).filter(q=>dist(p,q)>1e-8),'Reflection failed');
 };
 const reflectOptions=async(p,ms)=>{
  const ans=[];
  for(const m of ms)ans.push(await refl(p,m));
  return ans;
 };
 const triple=async(a,b)=>{
  const l=await get('line',a,b),c=await get('circle',b,a);
  const q=(await use('intersect',l,c)).find(p=>dist(p,a)>1e-8);
  const c2=await get('circle',q,b);
  return (await use('intersect',l,c2)).find(p=>dist(p,b)>1e-8);
 };
 const score=async(n)=>{
  assert.equal(b.check(items).length,n,id+' move count');
  await onScore(n,b.need);
 };
 const test=(f,v,k)=>close(f/k,v);
 await score(0);
 if(id==='p03-01'){
  const A=given('A'),r=given('r'),guide=given('60°'),k=2.5;
  const E=await get('intersect',guide,await offset(r,A,'hE · 60',p=>p.y>A.y));
  const B=(await use('intersect',r,await copy(E,'90 mm'))).find(p=>p.x>A.x);
  const ab=await get('segment',A,B),ae=await get('segment',A,E),be=await get('segment',B,E);
  await score(3);
  const m=(await use('intersect',await offset(r,A,'hC · 50',p=>p.y<A.y,true),await copy(A,'90 mm'))).find(p=>p.x>A.x);
  const C=await refl(B,m),ac=await get('segment',A,C),bc=await get('segment',B,C);
  await score(5);
  const ns=await use('intersect',await copy(A,'mA · 80'),await part(await get('mid',A,C),'90 mm'));
  const D=(await reflectOptions(C,ns)).find(opposite(ac,B));
  await get('segment',A,D);await get('segment',C,D);await score(7);
  test(height(ab,E),60,k);test(height(ab,C),50,k);close(angle(ab,ae),60);
  test(dist(be.a,be.b),90,k);test(dist(A,mid(bc.a,bc.b)),90,k);
  test(dist(A,mid(C,D)),80,k);test(dist(A,D),90,k);
 }else if(id==='p04-01'){
  const A=given('A'),B=given('B'),k=2.5;
  const C=(await use('intersect',await arc(B,A),await copy(await get('mid',A,B),'mC · 95'))).find(p=>p.y<B.y);
  const ac=await get('segment',A,C),bc=await get('segment',B,C);await score(2);
  const D=(await use('intersect',await offset(ac,A,'hD · 85',opposite(ac,B)),await copy(await get('mid',A,C),'mD · 90'))).sort(nearer(C))[0];
  const ad=await get('segment',A,D);await get('segment',C,D);await score(4);
  const E=(await use('intersect',await arc(D,A,'β'),await offset(ad,A,'hE · 80',opposite(ad,C)))).sort(nearer(D))[0];
  const ae=await get('segment',A,E),de=await get('segment',D,E);await score(6);
  close(angle(ac,bc),30);close(angle(ae,de),75);
  test(dist(A,B),80,k);test(dist(C,mid(A,B)),95,k);test(dist(D,mid(A,C)),90,k);
  test(height(ac,D),85,k);test(height(ad,E),80,k);
 }else if(id==='p05-01'){
  const A=given('A'),B=given('B'),k=2.6;
  const G=(await use('intersect',await part(A,'mA · 80',3),await part(B,'mB · 85',3))).find(p=>p.y<A.y);
  const C=await triple(await get('mid',A,B),G),ac=await get('segment',A,C),bc=await get('segment',B,C);
  await score(2);
  const contact=await use('intersect',(await use('diam',B,C))[1],await copy(B,'hB · 100')),r=await copy(B,'BD · 105');
  const ds=[];
  for(const H of contact)ds.push(...await use('intersect',await get('line',C,H),r));
  const D=ds.filter(opposite(bc,A)).sort(nearer(C)).at(-1);
  const cd=await get('segment',C,D);await get('segment',B,D);await score(4);
  const V=await get('equi',C,A),ae0=await get('bis',A,C,V);
  const E=(await use('intersect',await arc(A,C),ae0)).find(p=>dist(p,A)>1e-8);
  const ae=await get('segment',A,E),ce=await get('segment',C,E);await score(6);
  test(dist(A,B),90,k);test(dist(A,mid(B,C)),80,k);test(dist(B,mid(A,C)),85,k);
  test(dist(B,D),105,k);test(height(cd,B),100,k);close(angle(ae,ac),30);close(angle(ae,ce),45);
 }else if(id==='p06-01'){
  const A=given('A'),B=given('B'),k=3.8;
  const m=(await use('intersect',await copy(A,'50 mm'),await part(await get('mid',A,B),'40 mm'))).find(p=>p.y<A.y);
  const C=await refl(B,m);await get('segment',A,C);await get('segment',B,C);await score(2);
  const D=await get('intersect',await arc(C,B),await copy(B,'40 mm'));
  const bd=await get('segment',B,D),cd=await get('segment',C,D);await score(4);
  const ms=await use('intersect',await copy(C,'40 mm'),await part(D,'80 mm'));
  const E=(await reflectOptions(D,ms)).find(opposite(cd,B));
  await get('segment',C,E);await get('segment',D,E);await score(6);
  test(dist(A,B),70,k);test(dist(A,C),40,k);test(dist(A,mid(B,C)),50,k);
  test(dist(B,D),40,k);close(angle(bd,cd),60);test(dist(D,E),80,k);test(dist(C,mid(D,E)),40,k);
 }else if(id==='p22-02'){
  const A=given('A'),B0=given('B₀'),r=given('r'),l=given('45°'),t=given('60°');
  const C0=await get('intersect',l,t),M0=await get('mid',A,B0);
  const line0=await get('line',M0,C0),U=(await use('intersect',line0,await copy(M0,'m · 60'))).sort(nearer(C0))[0];
  const C=await get('intersect',l,await get('parallel',r,U));
  const B=await get('intersect',r,await get('parallel',t,C));
  const ab=await get('segment',A,B),bc=await get('segment',B,C);await score(2);
  const ac=await get('segment',A,C);await score(3);
  test(dist(C,mid(A,B)),60,2.7);close(angle(ab,ac),45);close(angle(ab,bc),60);
 }else if(id==='p32-01'){
  const A=given('A'),r=given('r'),guide=given('75°'),k=2.7;
  const C=await get('intersect',guide,await offset(r,A,'hC · 45',p=>p.y<A.y));
  const B=await get('intersect',r,await get('parallel',given('β₂'),C));
  const ab=await get('segment',A,B),ac=await get('segment',A,C),bc=await get('segment',B,C);await score(3);
  const M=(await use('intersect',await offset(bc,C,'hD · 35',opposite(bc,A),true),await copy(B,'70 mm'))).sort(nearer(C))[0];
  const D=await refl(C,M),bd=await get('segment',B,D),cd=await get('segment',C,D);await score(5);
  const center=(await use('intersect',await part(C,'mC · 54',3),await part(D,'mD · 63',3))).find(opposite(cd,B));
  const E=await triple(await get('mid',C,D),center);
  await get('segment',C,E);const de=await get('segment',D,E);await score(7);
  const es=await use('intersect',(await use('diam',D,E))[1],await copy(E,'70 mm'));
  const l=await offset(de,E,'hF · 60',opposite(de,C)),fs=[];
  for(const H of es)fs.push(...await use('intersect',await get('line',D,H),l));
  const F=fs.sort(nearer(E))[0];
  const df=await get('segment',D,F);await get('segment',E,F);await score(9);
  const G=(await use('intersect',await arc(D,B),await offset(bd,B,'hG · 20',opposite(bd,C)))).sort(nearer(B))[0];
  const bg=await get('segment',B,G),dg=await get('segment',D,G);await score(11);
  close(angle(ab,ac),75);close(angle(ab,bc),30);test(height(ab,C),45,k);
  test(height(bc,D),35,k);test(dist(B,mid(C,D)),70,k);
  test(dist(C,mid(D,E)),54,k);test(dist(D,mid(C,E)),63,k);
  test(height(df,E),70,k);test(height(de,F),60,k);test(height(bd,G),20,k);close(angle(bg,dg),105);
 }else if(id==='p34-01'){
  const A=given('A'),B=given('B'),k=3,arc0=await arc(A,B);
  const ts=await use('tang',await copy(A,'hA · 48'),B),cs=[];
  for(const t of ts)cs.push(...await use('intersect',arc0,t));
  const C=cs.find(q=>q.x>A.x+1e-7&&q.x<B.x-1e-7);
  const ac=await get('segment',A,C),bc=await get('segment',B,C);await score(2);
  const O=(await use('intersect',await copy(A,'R · 35'),await copy(C,'R · 35'))).find(opposite(ac,B));
  const perpendicular=await get('perp',ac,A);
  const N=(await use('intersect',perpendicular,await copy(A,'hA · 48'))).find(opposite(ac,B));
  const circ=await get('circle',O,A),bb=await get('bis',A,C,N);
  const G=(await use('intersect',circ,bb)).find(q=>dist(A,q)>1e-8);
  const ag=await get('segment',A,G);await get('segment',C,G);await score(4);
  const J=(await use('intersect',await part(C,'mC · 60',3),await part(B,'mB · 51',3))).find(opposite(bc,A));
  const D=await triple(await get('mid',B,C),J);
  await get('segment',B,D);const cd=await get('segment',C,D);await score(6);
  const K=await get('equi',D,C),dir=await get('bis',D,C,K);
  const ms=await use('intersect',await get('parallel',dir,await get('mid',C,D)),await copy(D,'mD · 77'));
  const E=(await reflectOptions(C,ms)).find(opposite(cd,B));
  const ce=await get('segment',C,E),de=await get('segment',D,E);await score(8);
  const F=(await use('intersect',await arc(C,E,'β'),await copy(await get('mid',C,E),'mF · 50'))).sort(nearer(E))[0];
  const cf=await get('segment',C,F),ef=await get('segment',E,F);await score(10);
  const eq=await get('equi',D,E),dh0=await get('line',D,eq);
  const I=await get('intersect',await get('bis',D,E,eq),await offset(de,D,'r · 20',opposite(de,C)));
  const inc=await copy(I,'r · 20');
  const trs=await use('tang',inc,E);
  let H;
  for(const t of trs){
   const qs=await use('intersect',dh0,t);
   H=H||qs.find(p=>dist(p,D)>1e-7);
  }
  const dh=await get('segment',D,H),eh=await get('segment',E,H);await score(12);
  test(dist(A,B),55,k);test(height(bc,A),48,k);close(angle(ac,bc),60);
  for(const q of [A,C,G])test(dist(O,q),35,k);
  close(angle(ac,ag),45);test(dist(C,mid(B,D)),60,k);test(dist(B,mid(C,D)),51,k);
  close(angle(cd,de),30);test(dist(D,mid(C,E)),77,k);
  close(angle(cf,ef),30);test(dist(F,mid(C,E)),50,k);
  close(angle(de,dh),60);
  for(const l of [de,dh,eh])test(height(l,I),20,k);
 }
}
module.exports={projects,replay};
if(require.main===module) (async()=>{
 for(const id of projects){
  await replay(id);
  console.log(id+' · Eines, cotes i validació verificades.');
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
