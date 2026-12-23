'use strict';
const W=720,H=510, EPS=1e-5;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const boardView=(zoom,x=0,y=0)=>{
 const scale=clamp(zoom,1,4),w=W/scale,h=H/scale;
 return {zoom:scale,x:clamp(x,0,W-w),y:clamp(y,0,H-h),w,h};
};
const boardZoom=(view,zoom)=>{
 const next=boardView(zoom);
 return boardView(next.zoom,view.x+(view.w-next.w)/2,view.y+(view.h-next.h)/2);
};
const pt=(x,y,n='')=>({x,y,n,k:'p'});
const v=(a,b)=>pt(b.x-a.x,b.y-a.y);
const add=(a,b)=>pt(a.x+b.x,a.y+b.y);
const mul=(a,s)=>pt(a.x*s,a.y*s);
const dot=(a,b)=>a.x*b.x+a.y*b.y, cross=(a,b)=>a.x*b.y-a.y*b.x, len=a=>Math.hypot(a.x,a.y), dist=(a,b)=>len(v(a,b));
const unit=a=>len(a)<EPS?null:mul(a,1/len(a));
const ort=a=>pt(-a.y,a.x);
const mid=(a,b)=>mul(add(a,b),.5);
const line=(a,b,n='',seg=false)=>({a,b,n,k:seg?'s':'l'});
const cir=(c,r,n='')=>({c,r,n,k:'c'});
function angleArc(a,b,deg) {
 if(!Number.isFinite(deg)||deg<=0||deg>=180||dist(a,b)<EPS)return null;
 const theta=deg*Math.PI/180,u=unit(v(a,b)),half=dist(a,b)/2;
 const c=add(mid(a,b),mul(ort(u),-half/Math.tan(theta))),r=half/Math.sin(theta);
 return {a,b,c,r,deg,k:'a',n:''};
}
const onArc=(a,p)=>cross(unit(v(a.a,a.b)),v(a.a,p))<=EPS;
const seg=(a,b,n='')=>line(a,b,n,true);
const norm=o=>unit(v(o.a,o.b));
const asLine=o=>o.k==='s'?line(o.a,o.b):o;
const isLine=o=>o.k==='l'||o.k==='s';
const near=(a,b)=>Math.abs(a-b)<EPS;
const ld=(l,p)=>Math.abs(cross(norm(l),v(l.a,p)));
const sameLine=(a,b)=>isLine(a)&&isLine(b)&&near(cross(norm(a),norm(b)),0)&&ld(a,b.a)<EPS;
const same=(a,b)=>a.k===b.k&&(a.k==='p'?dist(a,b)<EPS:a.k==='l'?sameLine(a,b):a.k==='c'?dist(a.c,b.c)<EPS&&near(a.r,b.r):a.k==='a'?dist(a.a,b.a)<EPS&&dist(a.b,b.b)<EPS&&near(a.deg,b.deg):(dist(a.a,b.a)<EPS&&dist(a.b,b.b)<EPS)||(dist(a.a,b.b)<EPS&&dist(a.b,b.a)<EPS));
const through=(p,d)=>line(p,add(p,mul(d,100)));
const perp=(l,p)=>through(p,ort(norm(l)));
const para=(l,p)=>through(p,norm(l));
const med=(a,b)=>perp(line(a,b),mid(a,b));
function bis(o,a,b){const u=unit(v(o,a)),w=unit(v(o,b)); if(!u||!w||Math.abs(cross(u,w))<EPS)return null;return through(o,unit(add(u,w)));}
const hasOn=(l,p)=>ld(l,p)<EPS&&(l.k==='l'||dot(v(l.a,p),v(l.b,p))<EPS);
function meet(a,b) {
 if(a.k==='a'||b.k==='a'){
  const support=o=>o.k==='a'?cir(o.c,o.r):o;
  return meet(support(a),support(b)).filter(p=>(a.k!=='a'||onArc(a,p))&&(b.k!=='a'||onArc(b,p)));
 }
 if(isLine(a)&&isLine(b)){const d=norm(a),e=norm(b),k=cross(d,e);
  if(near(k,0)){
   // Collinear segments touching at just one endpoint have one intersection;
   // overlapping segments, coincident lines and parallel lines do not.
   if(a.k!=='s'||b.k!=='s'||!sameLine(a,b))return [];
   const ends=[];
   for(const p of [a.a,a.b,b.a,b.b])if(hasOn(a,p)&&hasOn(b,p)&&!ends.some(q=>dist(p,q)<EPS))ends.push(p);
   return ends.length===1?[pt(ends[0].x,ends[0].y)]:[];
  }
  const p=add(a.a,mul(d,cross(v(a.a,b.a),e)/k));return hasOn(a,p)&&hasOn(b,p)?[p]:[];
 }
 if(a.k==='c'&&isLine(b)) return meet(b,a);
 if(isLine(a)&&b.k==='c'){const d=norm(a),m=add(a.a,mul(d,dot(v(a.a,b.c),d))),h2=b.r*b.r-dist(m,b.c)**2;
  if(h2<-EPS)return [];const h=Math.sqrt(Math.max(0,h2));return (h<EPS?[m]:[add(m,mul(d,h)),add(m,mul(d,-h))]).filter(p=>hasOn(a,p));}
 if(a.k==='c'&&b.k==='c'){const d=dist(a.c,b.c);if(d<EPS||d>a.r+b.r+EPS||d<Math.abs(a.r-b.r)-EPS)return [];const n=unit(v(a.c,b.c)),u=(a.r*a.r-b.r*b.r+d*d)/(2*d),m=add(a.c,mul(n,u)),h=Math.sqrt(Math.max(0,a.r*a.r-u*u));return h<EPS?[m]:[add(m,mul(ort(n),h)),add(m,mul(ort(n),-h))];}
 return [];
}
function valid(o){return o&&(o.k==='p'? Number.isFinite(o.x)&&Number.isFinite(o.y):(o.k==='c'||o.k==='a')?Number.isFinite(o.r)&&o.r>EPS&&Number.isFinite(o.c.x)&&Number.isFinite(o.c.y):isLine(o)&&Number.isFinite(dist(o.a,o.b))&&dist(o.a,o.b)>EPS);}
// Expand a single tool action without mutating the board. First retain explicit
// results in tool order; then mark intersections of every new trace with the
// existing traces and with earlier traces from the same action. One point at
// each position, including points already marked by the tool. Given/given
// intersections remain explicit, so opening a board does not solve a challenge.
function constructionOutputs(existing,requested,autoIntersections=true){
 const added=[];
 const append=o=>{if(valid(o)&&!existing.some(q=>same(q,o))&&!added.some(q=>same(q,o)))added.push(o);};
 for(const o of requested)append(o);
 if(!autoIntersections)return added;
 const newTraces=added.filter(o=>o.k!=='p');
 const traces=existing.filter(o=>o.k!=='p'&&valid(o));
 for(const trace of newTraces){
  for(const other of traces)for(const p of meet(trace,other))append({...p,automatic:true});
  traces.push(trace);
 }
 return added;
}
// Segments contribute only the rays they actually draw from the common vertex.
function sourceAngles(a,b,taps=[]){
 if(!isLine(a)||!isLine(b))return [];
 const [origin]=meet(a,b);
 if(!origin)return [];
 function rays(trace,tap){
  const u=norm(trace);
  let signs=trace.k==='l'?[-1,1]:[-1,1].filter(sign=>[trace.a,trace.b].some(p=>sign*dot(v(origin,p),u)>EPS));
  if(tap){
   const projection=dot(v(origin,tap.point),u);
   if(Math.abs(projection)>tap.deadZone&&signs.includes(Math.sign(projection)))signs=[Math.sign(projection)];
  }
  return signs.map(sign=>mul(u,sign));
 }
 const options=[];
 for(const u of rays(a,taps[0]))for(const w of rays(b,taps[1])){
  const deg=Math.atan2(Math.abs(cross(u,w)),dot(u,w))*180/Math.PI;
  if(deg>EPS&&deg<180-EPS&&!options.some(o=>near(o.deg,deg)))options.push({deg,origin,u,w});
 }
 return options.sort((a,b)=>a.deg-b.deg);
}
const first=(a,b)=>meet(asLine(a),asLine(b))[0];
const triCenters=(a,b,c,ins)=>ins?first(bis(a,b,c),bis(b,a,c)):first(med(a,b),med(b,c));
const diameter=(a,b)=>cir(mid(a,b),dist(a,b)/2);
const tang=(c,p)=>meet(c,diameter(c.c,p)).filter(q=>dist(p,q)>EPS).map(q=>line(p,q));
function radical(a,b){const d=dist(a.c,b.c);if(d<EPS)return null;const dir=unit(v(a.c,b.c)),u=(a.r*a.r-b.r*b.r+d*d)/(2*d);return through(add(a.c,mul(dir,u)),ort(dir));}
const parab=(f,h,l)=>first(med(f,h),perp(l,h));
function eqThird(a,b,side){return add(mid(a,b),mul(ort(v(a,b)),Math.sqrt(3)/2*side));}
const trisect=(a,b)=>[add(a,mul(v(a,b),1/3)),add(a,mul(v(a,b),2/3))];
const tool=(name,types,steps,make)=>({name,types,steps,make});
const T={
 line:tool('Recta','pp',['Tria el primer punt.','Tria el segon punt.'],(a,b)=>[line(a,b)]),
 segment:tool('Segment','pp',['Tria un extrem.','Tria l’altre extrem.'],(a,b)=>[seg(a,b)]),
 circle:tool('Compàs','pp',['Tria el centre.','Tria un punt de la circumferència.'],(a,b)=>[cir(a,dist(a,b))]),
 intersect:tool('Intersecció','tt',['Tria el primer traç.','Tria el segon traç. Es marquen tots els seus punts de tall.'],meet),
 copy:tool('Copia un radi','ppp',['Tria el centre de la nova circumferència.','Tria el primer extrem de la longitud.','Tria el segon extrem de la longitud.'],(c,a,b)=>[cir(c,dist(a,b))]),
 med:tool('Mediatriu','pp',['Tria un extrem del segment.','Tria l’altre extrem.'],(a,b)=>[med(a,b)]),
 mid:tool('Punt mitjà','pp',['Tria un extrem.','Tria l’altre extrem.'],(a,b)=>[mid(a,b)]),
 perp:tool('Perpendicular','lp',['Tria la recta o el segment de referència.','Tria el punt per on ha de passar.'],(a,b)=>[perp(a,b)]),
 parallel:tool('Paral·lela','lp',['Tria una recta o un segment de referència.','Tria el punt per on ha de passar.'],(a,b)=>[para(a,b)]),
 bis:tool('Bisectriu','ppp',['Tria el vèrtex.','Tria un punt del primer costat.','Tria un punt del segon costat.'],(o,a,b)=>[bis(o,a,b)]),
 equi:tool('Triangle equilàter','pp',['Tria un extrem de la base.','Tria l’altre extrem. Inverteix l’ordre per canviar el costat.'],(a,b)=>{const c=eqThird(a,b,1);return[c,seg(a,b),seg(a,c),seg(b,c)];}),
 diam:tool('Cercle de diàmetre','pp',['Tria un extrem del diàmetre.','Tria l’altre extrem.'],(a,b)=>[mid(a,b),diameter(a,b)]),
 thirds:tool('Triseca un segment','pp',['Tria un extrem.','Tria l’altre extrem.'],trisect),
 circum:tool('Circumferència circumscrita','ppp',['Tria el primer vèrtex.','Tria el segon vèrtex.','Tria el tercer vèrtex.'],(a,b,c)=>{const o=triCenters(a,b,c,false);return o?[o,cir(o,dist(o,a))]:[];}),
 inc:tool('Circumferència inscrita','ppp',['Tria el primer vèrtex.','Tria el segon vèrtex.','Tria el tercer vèrtex.'],(a,b,c)=>{const o=triCenters(a,b,c,true);return o?[o,cir(o,ld(line(a,b),o))]:[];}),
 tang:tool('Tangents des d’un punt','cp',['Tria la circumferència.','Tria el punt exterior.'],(c,p)=>dist(c.c,p)>c.r+EPS?tang(c,p):[]),
 rad:tool('Eix radical','cc',['Tria la primera circumferència.','Tria la segona circumferència.'],(a,b)=>[radical(a,b)]),
 parab:tool('Punt de paràbola','ppl',['Tria el focus.','Tria un punt de la directriu.','Tria la directriu.'],(f,h,l)=>ld(l,h)<EPS&&ld(l,f)>=EPS?[parab(f,h,l)]:[]),
 ptan:tool('Tangent a la paràbola','ppl',['Tria el focus.','Tria el peu H a la directriu.','Tria la directriu.'],(f,h,l)=>ld(l,h)<EPS&&ld(l,f)>=EPS?[parab(f,h,l),med(f,h)]:[]),
 ell:tool('Punts d’el·lipse','ppppp',['Tria el primer focus.','Tria el segon focus.','Tria l’extrem inicial de la longitud total.','Tria el punt que divideix la longitud.','Tria l’extrem final de la longitud.'],(f,g,a,b,c)=>dist(a,b)+dist(b,c)-dist(a,c)<EPS?meet(cir(f,dist(a,b)),cir(g,dist(b,c))):[])
};
// Distinct symbols for each tool: [result, auxiliary lines, marked points].
T.arc=tool('Arc capaç','llpp',[
 'Toca un costat de l’angle, al costat del vèrtex que vols copiar.',
 'Toca l’altre costat de l’angle.',
 'Tria el primer extrem del segment.',
 'Tria el segon extrem. Inverteix l’ordre dels extrems per canviar el costat de l’arc.'
],(a,b,source)=>[angleArc(a,b,source.deg)]);
const symbols={
 arc:['M3 17a10 10 0 0 1 18 0','M3 17h18M3 17l9-7 9 7',[[3,17],[21,17],[12,10]]],
 line:['M3 19 21 5','',[[8,15],[16,9]]],
 segment:['M5 17 19 7','',[[5,17],[19,7]]],
 circle:['M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0','M12 12h8',[[12,12]]],
 intersect:['','M4 4l16 16M20 4 4 20',[[12,12]]],
 copy:['M13 18a4 4 0 1 1 8 0 4 4 0 0 1-8 0','M3 6h4m10 12h4',[[3,6],[7,6],[17,18]]],
 med:['M12 3v18','M4 14h16m-8 0h3v-3',[[4,14],[20,14]]],
 mid:['','M4 12h16',[[4,12,1.3],[12,12,2.4],[20,12,1.3]]],
 perp:['M15 3v17m0-4h-4v4','M3 20h18',[]],
 parallel:['M4 15 18 5','M7 20 21 10m-13 0 2 2m4 3 2 2',[]],
 bis:['M4 19 17 8','M4 19V4m0 15h16',[[4,19]]],
 equi:['M12 4 21 20H3Z','M9 10l-2-1m10 0-2 1m-3 10v-2',[]],
 hex:['M12 3l8 4.5v9L12 21l-8-4.5v-9Z','M4 7.5 20 16.5m0-9L4 16.5',[[12,12]]],
 diam:['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0','M3 12h18',[[3,12],[12,12],[21,12]]],
 thirds:['','M3 12h18',[[3,12,1.3],[9,12],[15,12],[21,12,1.3]]],
 homo:['M12 6l9-2-3 13Z','M7 9l5.5-1.2-1.8 7.5ZM3 12l18-8M3 12l15 5',[[3,12]]],
 circum:['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0','M12 3 4.8 17.4h14.4Z',[]],
 inc:['M16.5 15.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0','M12 3 4 20h16Z',[]],
 tang:['M3 4.5l18 7.5-18 7.5','M12 12a5.6 5.6 0 1 1-11.2 0 5.6 5.6 0 0 1 11.2 0',[[21,12]]],
 rad:['M12 3v18','M14 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0m8 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0',[]],
 rcenter:['','M12 3v18M4 7l16 10M4 17 20 7',[[12,12,2.5]]],
 parab:['','M3 4q9 24 18 0M3 20h18m-6-10v10',[[15,14.7,2.3]]],
 ptan:['M8 20.9 21 9.3','M3 4q9 24 18 0',[[15,14.7]]],
 ell:['','M21 12a9 6 0 1 1-18 0 9 6 0 0 1 18 0',[[8,12,1.2],[16,12,1.2],[12,6,2.2],[12,18,2.2]]],
 point:['','',[[12,12,2.8]]]
};
const base=['line','segment','circle','intersect','copy'];
const G=(x,y,n)=>pt(x,y,n);
const construct=(title,goal,reward,hints,make)=>({title,goal,reward,hints,make});
const match=(actual,wanted)=>wanted.map(o=>actual.find(a=>!a.initial&&same(a,o))).filter(Boolean);
const AB=()=>[G(260,240,'A'),G(460,282,'B')];
const triangle=()=>[G(185,342,'A'),G(540,331,'B'),G(302,119,'C')];
const sides=(a,b,c)=>[seg(a,b,'AB'),seg(b,c,'BC'),seg(c,a,'CA')];
const fixed=(given,wanted)=>({given,answers:[wanted],check:a=>match(a,wanted),need:wanted.length});
const either=(given,options)=>({given,answers:options,need:options[0].length,check:a=>options.map(w=>match(a,w)).sort((x,y)=>y.length-x.length)[0]});
const levels=[
construct('La mediatriu','Construeix la mediatriu del segment AB amb el regle i el compàs.','med',[
 'Amb el compàs, traça una circumferència de centre A que passi per B.',
 'Traça la circumferència de centre B que passa per A. Si cal, marca els dos punts de tall amb Intersecció.',
 'Uneix els dos punts de tall amb l’eina Recta. Són equidistants d’A i de B.'
],()=>{const [a,b]=AB();return fixed([a,b,seg(a,b,'AB')],[med(a,b)]);}),
construct('El punt mitjà','Marca el punt mitjà del segment AB. Ara ja tens l’eina Mediatriu.','mid',[
 'Aplica Mediatriu als extrems A i B.',
 'El punt de tall de la mediatriu amb el segment AB és el punt mitjà. Marca’l amb Intersecció si cal.'
],()=>{const a=G(225,201,'A'),b=G(490,309,'B');return fixed([a,b,seg(a,b,'AB')],[mid(a,b)]);}),
construct('Perpendicular per un punt','Traça la perpendicular a la recta r que passa pel punt exterior P.','perp',[
 'Traça una circumferència de centre P que passi per A. Talla r en dos punts, un dels quals és A.',
 'Marca els dos punts de tall amb Intersecció si cal. La seva mediatriu passa per P i és perpendicular a r.'
],()=>{const a=G(220,305,'A'),p=G(343,181,'P'), l=line(a,pt(560,324),'r');return fixed([a,p,l],[perp(l,p)]);}),
construct('Paral·lela per un punt','Traça per P una recta paral·lela a r.','parallel',[
 'Construeix una perpendicular a r per P.',
 'Traça per P una perpendicular a la recta que acabes de construir. Dues rectes perpendiculars a una mateixa recta són paral·leles.'
],()=>{const p=G(378,172,'P'),l=line(G(180,337),G(516,301),'r');return fixed([p,l],[para(l,p)]);}),
construct('La bisectriu','Construeix la bisectriu interior de l’angle AOB.','bis',[
 'Traça amb el compàs una circumferència de centre O que passi per A. Marca on talla el segment OB.',
 'Traça dues circumferències amb el mateix radi, centrades a A i al punt de tall sobre OB. Pots fer que cadascuna passi pel centre de l’altra.',
 'Traça la recta que uneix els dos punts de tall d’aquestes circumferències. És la mediatriu dels centres i passa per O.'
],()=>{const o=G(245,325,'O'),a=G(455,285,'A'),b=G(403,118,'B');return fixed([o,a,b,seg(o,a,'OA'),seg(o,b,'OB')],[bis(o,a,b)]);}),
construct('Triangle equilàter','Construeix un triangle equilàter sobre el costat AB. Dibuixa els dos costats que falten amb Segment.','equi',[
 'Traça dues circumferències de radi AB, amb centres A i B.',
 'Qualsevol dels dos punts de tall serveix de tercer vèrtex perquè és a distància AB dels dos extrems.',
 'Uneix aquest vèrtex amb cadascun dels extrems amb l’eina Segment.'
],()=>{const a=G(250,255,'A'),b=G(470,255,'B');return either([a,b,seg(a,b,'AB')],[1,-1].map(s=>{const c=eqThird(a,b,s);return [seg(a,c),seg(b,c)];}));}),
construct('Arc capaç de 90°','Construeix la circumferència de diàmetre AB. Cada semicircumferència és un arc capaç de 90° sobre AB.','diam',[
 'Troba el punt mitjà de l’AB amb l’eina Punt mitjà.',
 'Traça la circumferència centrada en aquest punt, passant per A. Per Tales, qualsevol punt de l’arc diferent d’A i B veu el segment sota un angle recte.'
],()=>{const [a,b]=AB();return fixed([a,b,seg(a,b,'AB')],[diameter(a,b)]);}),
construct('Tres parts iguals','Marca els dos punts que divideixen AB en tres parts iguals. Comença posant un punt lliure fora de la recta AB i traça la teva pròpia auxiliar.','thirds',[
 'Posa un punt lliure U₁ a prop d’A, però no sobre la recta AB. Traça la recta AU₁. Tria una distància prou curta perquè hi càpiguen les tres marques.',
 'Centra el compàs en U₁, fes-lo passar per A i marca l’altre tall amb l’auxiliar. Això dona U₂. Repeteix: centra’l en U₂ i fes-lo passar per U₁ per trobar U₃.',
 'Uneix U₃ amb B. Traça una paral·lela a aquesta recta per U₁ i una altra per U₂. Marca on tallen AB.'
],()=>{const a=G(185,356,'A'),b=G(560,330,'B');const ab=seg(a,b,'AB');return {...fixed([a,b,ab],trisect(a,b)),freePointLine:ab};}),
construct('Circumferència circumscrita','Construeix la circumferència que passa pels tres vèrtexs del triangle ABC.','circum',[
 'Construeix les mediatrius de dos costats diferents.',
 'Marca’n el punt de tall. És el circumcentre i és equidistant dels tres vèrtexs.',
 'Traça amb el compàs la circumferència amb aquest centre que passa per qualsevol vèrtex.'
],()=>{const [a,b,c]=triangle(),o=triCenters(a,b,c,false);return fixed([a,b,c,...sides(a,b,c)],[cir(o,dist(o,a))]);}),
construct('Circumferència inscrita','Traça una circumferència dins d’ABC, tangent als tres costats.','inc',[
 'Traça la bisectriu interior de cadascun de dos angles. A l’eina, primer selecciona el vèrtex, i després els punts dels dos costats.',
 'Marca la intersecció de les bisectrius. És l’incentre.',
 'Traça una perpendicular a AB per l’incentre i marca el peu sobre AB. Aquesta distància és el radi de la circumferència inscrita.'
],()=>{const [a,b,c]=triangle(),o=triCenters(a,b,c,true);return fixed([a,b,c,...sides(a,b,c)],[cir(o,ld(line(a,b),o))]);}),
construct('Les dues tangents','Des del punt exterior P, traça les dues rectes tangents a la circumferència de centre O.','tang',[
 'Construeix la circumferència auxiliar de diàmetre OP amb l’eina que vas desbloquejar a l’arc capaç.',
 'Marca els seus dos punts de tall amb la circumferència donada. L’angle OTP és recte en cadascun.',
 'Traça una recta des de P fins a cadascun dels punts de tall. El radi és perpendicular a la tangent.'
],()=>{const o=G(254,261,'O'),p=G(559,219,'P'),c=cir(o,118,'c');return fixed([o,p,c],tang(c,p));}),
construct('L’eix radical','Traça l’eix radical de les dues circumferències secants c₁ i c₂: la recta dels punts amb la mateixa potència respecte a totes dues.','rad',[
 'Quina potència té un punt situat sobre una circumferència?',
 'Marca els dos punts de tall de c₁ i c₂. Tots dos tenen potència zero respecte a cadascuna.',
 'Traça la recta que passa per aquests dos punts. També és perpendicular a la recta dels centres.'
],()=>{const a=G(282,253,'O₁'),b=G(436,267,'O₂'),c=cir(a,123,'c₁'),d=cir(b,108,'c₂');return fixed([a,b,c,d],[radical(c,d)]);}),
construct('Un punt de la paràbola','Donats el focus F, la directriu d i el peu H sobre d, marca el punt de la paràbola que es projecta en H.','parab',[
 'El punt buscat ha de ser sobre la perpendicular a d per H.',
 'Ha de ser equidistant del focus F i del seu peu H, perquè PH és la distància de P a la directriu.',
 'Construeix la mediatriu de FH i marca on talla la perpendicular.'
],()=>{const f=G(335,174,'F'),h=G(459,362,'H'),d=line(h,G(600,362),'d');return fixed([f,h,d],[parab(f,h,d)]);}),
construct('Tangent a la paràbola','Troba el punt P de la paràbola que es projecta en H i traça la tangent en P.','ptan',[
 'Fes servir Punt de paràbola amb F, H i d per marcar P.',
 'Dibuixa la mediatriu de FH. Passa per P.',
 'Tots els punts d’aquesta mediatriu són equidistants de F i H. Fora de P, la distància a la directriu és estrictament menor que la distància a H: la mediatriu només toca la paràbola en P i n’és la tangent.'
],()=>{const f=G(302,152,'F'),h=G(488,383,'H'),d=line(h,G(600,383),'d');return fixed([f,h,d],[parab(f,h,d),med(f,h)]);}),
construct('Dos punts de l’el·lipse','Marca els dos punts amb distància AU al focus F₁ i distància UB al focus F₂. La suma de les distàncies és AB, constant a l’el·lipse.','ell',[
 'Amb Copia un radi, tria F₁ com a centre i A, U com a extrems del radi.',
 'Repeteix amb F₂ com a centre i U, B com a extrems del radi.',
 'Marca les dues interseccions. Si mous la divisió U sobre AB en una altra construcció, obtens altres punts de la mateixa el·lipse.'
],()=>{const f=G(272,264,'F₁'),g=G(449,264,'F₂'),a=G(177,88,'A'),b=G(478,88,'B'),u=G(312,88,'U');return fixed([f,g,a,u,b,seg(a,b,'AB')],meet(cir(f,dist(a,u)),cir(g,dist(u,b))));})
];
// Additional constructions reuse the same geometric primitives.
function hexVertices(o,a){const d=v(o,a);return Array.from({length:6},(_,i)=>{const t=i*Math.PI/3;return add(o,pt(d.x*Math.cos(t)-d.y*Math.sin(t),d.x*Math.sin(t)+d.y*Math.cos(t)));});}
function hexagon(o,a){const h=hexVertices(o,a);return [...h,...h.map((p,i)=>seg(p,h[(i+1)%6]))];}
function homo(o,a,b,p){const d=v(o,a);return add(o,mul(v(o,p),dot(v(o,b),d)/dot(d,d)));}
T.hex=tool('Hexàgon regular','pp',['Tria el centre.','Tria un vèrtex.'],hexagon);
T.homo=tool('Homotècia','pppp',['Tria el centre O.','Tria el punt de referència A.','Tria A′, alineat amb O i A.','Tria el punt que vols transformar.'],(o,a,b,p)=>ld(line(o,a),b)<EPS?[homo(o,a,b,p)]:[]);
T.rcenter=tool('Centre radical','ccc',['Tria la primera circumferència.','Tria la segona circumferència.','Tria la tercera circumferència.'],(a,b,c)=>{const x=radical(a,b),y=radical(a,c);return x&&y?meet(x,y):[];});
levels.splice(12,0,construct('El centre radical','Marca el punt de la mateixa potència respecte a les tres circumferències, encara que no es tallin totes.','rcenter',[
 'Amb Eix radical, selecciona c₁ i c₂. Aquesta eina també funciona si les circumferències no es tallen.',
 'Fes el mateix amb c₁ i c₃. En general no cal traçar el tercer eix: passa per la intersecció dels altres dos.',
 'Marca la intersecció dels dos eixos radicals. La igualtat de potències és transitiva.'
],()=>{const a=G(257,225,'O₁'),b=G(439,230,'O₂'),c=G(360,367,'O₃'),x=cir(a,94,'c₁'),y=cir(b,103,'c₂'),z=cir(c,53,'c₃');return fixed([a,b,c,x,y,z],[first(radical(x,y),radical(x,z))]);}));
levels.splice(8,0,construct('Amplia el triangle','Construeix els punts B′ i C′ del triangle homotètic d’ABC, de centre O. Ja tens A i la seva imatge A′.','homo',[
 'En una homotècia, O, B i B′ són col·lineals. Dibuixa la recta OB.',
 'Per A′, traça la paral·lela a AB. El seu tall amb OB és B′. Els triangles OAB i OA′B′ són semblants.',
 'Repeteix amb OC i la paral·lela a AC per A′ per trobar C′.'
],()=>{const o=G(145,369,'O'),a=G(258,300,'A'),b=G(384,299,'B'),c=G(271,191,'C');
const ap=Object.assign(add(o,mul(v(o,a),1.61)),{n:'A′'});return fixed([o,a,b,c,ap,...sides(a,b,c)],[homo(o,a,ap,b),homo(o,a,ap,c)]);}));
levels.splice(6,0,construct('Hexàgon regular','Inscriu un hexàgon regular a la circumferència c. Comença pel vèrtex A i dibuixa els sis costats amb Segment.','hex',[
 'En un hexàgon regular inscrit, cada costat mesura el mateix que el radi.',
 'Traça un cercle de centre A que passi per O i marca on talla c. Això et dona els dos vèrtexs veïns d’A.',
 'Repeteix l’operació des dels nous vèrtexs fins que en tinguis sis. Uneix-los per ordre amb l’eina Segment.'
],()=>{const o=G(351,255,'O'),a=G(499,255,'A'),h=hexVertices(o,a);return fixed([o,a,cir(o,dist(o,a),'c')],h.map((p,i)=>seg(p,h[(i+1)%6])));}));

// Practice boards stage the original data without adding any unlockable tools.
const practiceBoards={};
const practice=(id,min,goal,hints,make,{requiresArc=false}={})=>{practiceBoards[id]={id,min,goal,hints,make,requiresArc};};
const sideTargets=(a,b,c)=>[seg(a,b),seg(b,c),seg(c,a)];
const picks=(given,...out)=>fixed(given,out.flat());
const samplesAt=(x,y,...values)=>values.flatMap(([label,length],i)=>{
 const a=G(x,y+40*i,label+'₀'),b=G(x+length,y+40*i,label+'₁');return[a,b,seg(a,b,label)];
});
const samples=(...values)=>samplesAt(42,38,...values);
const az=(p,deg)=>add(p,mul(pt(Math.cos(deg*Math.PI/180),-Math.sin(deg*Math.PI/180)),100));
const ray=(p,deg,n)=>line(p,az(p,deg),n);
function angleSample(deg,x=608,y=142,label='α'){
 const v0=G(x,y,'V'+label),a=add(v0,mul(norm(ray(v0,0)),76)),b=add(v0,mul(norm(ray(v0,deg)),76));
 return [v0,seg(v0,a,label+'₁'),seg(v0,b,label+'₂')];
}
const pTriangle=(variant=0)=>variant===1?[G(174,245,'A'),G(380,228,'B'),G(458,106,'C')]:[G(178,349,'A'),G(525,347,'B'),G(300,144,'C')];
practice('p01-01',2,'Traça les tres mitjanes del triangle i marca el baricentre.',[
 'Troba el punt mitjà de cada costat.',
 'Uneix cada vèrtex amb el punt mitjà del costat oposat. Marca el punt comú amb Intersecció si cal.'
],()=>{const [a,b,c]=pTriangle(),m=[seg(a,mid(b,c)),seg(b,mid(a,c)),seg(c,mid(a,b))];return picks([a,b,c,...sides(a,b,c)],m,first(m[0],m[1]));});
practice('p01-02',5,'Traça les tres bisectrius interiors, marca l’incentre i construeix la circumferència inscrita.',[
 'Fes les bisectrius triant primer el vèrtex i després un punt de cada costat.',
 'Marca la intersecció de dues bisectrius. Traça-hi la perpendicular a AB; del centre al peu d’aquesta perpendicular tens el radi.'
],()=>{const [a,b,c]=pTriangle(),ls=[bis(a,b,c),bis(b,c,a),bis(c,a,b)],o=first(ls[0],ls[1]);return picks([a,b,c,...sides(a,b,c)],ls,o,cir(o,ld(line(a,b),o)));});
practice('p01-03',1,'Traça les tres mediatrius, marca el circumcentre i construeix la circumferència circumscrita.',[
 'Aplica Mediatriu als extrems de cada costat.',
 'La intersecció de dues mediatrius és el circumcentre. Traça la circumferència de centre O que passa per un vèrtex.'
],()=>{const [a,b,c]=pTriangle(),ls=[med(a,b),med(b,c),med(c,a)],o=first(ls[0],ls[1]);return picks([a,b,c,...sides(a,b,c)],ls,o,cir(o,dist(o,a)));});
for(const k of [4,5])practice('p01-0'+k,3,'Traça les tres rectes d’altura i marca l’ortocentre'+(k===5?' exterior del triangle obtusangle.':'.'),[
 'Per a cada costat, tria Perpendicular i el vèrtex oposat.',
 'Marca la intersecció de dues altures. Les altures són rectes i poden tallar-se fora del triangle.'
],()=>{const [a,b,c]=pTriangle(k-4),ls=[perp(line(b,c),a),perp(line(a,c),b),perp(line(a,b),c)];return picks([a,b,c,...sides(a,b,c)],ls,first(ls[0],ls[1]));});
function lll(aLen,bLen,cLen){const b=G(531,347,'B'),c=G(b.x-aLen,347,'C');const [a]=meet(cir(b,cLen),cir(c,bLen));return {a,b,c,given:[b,c,seg(b,c,'BC'),...samples(['b',bLen],['c',cLen])]};}
practice('p02-01',0,'Construeix un triangle de costats a=5 cm, b=4 cm i c=3 cm. La base BC i les dues mostres de longitud són al tauler.',[
 'Copia el radi c amb centre B, i el radi b amb centre C.',
 'Tria una intersecció i uneix-la a B i C amb Segment.'
],()=>{const {a,b,c,given}=lll(275,220,165);return either(given,[a,pt(a.x,2*b.y-a.y)].map(x=>[seg(b,x),seg(c,x)]));});
practice('p02-02',0,'Construeix el triangle amb BC=4 cm, CA=3 cm i angle C=30°. El traç angular ja ve donat; situa A per sobre de BC.',[
 'Copia la longitud b amb centre C.',
 'Marca el tall del cercle amb el traç de 30° al semiplà indicat i uneix A a B i C.'
],()=>{const c=G(230,337,'C'),b=G(486,337,'B'),l=ray(c,30,'30°'),a=add(c,mul(norm(l),192));return picks([b,c,seg(b,c,'BC'),l,...samples(['b',192])],[seg(c,a),seg(b,a)]);});
practice('p02-03',0,'Troba els dos triangles amb CA=4 cm, AB=3 cm i angle C=30°, amb B a la dreta de C. Els traços angulars ja vénen donats.',[
 'Marca A sobre el traç de 30°, a distància b de C.',
 'El cercle de centre A i radi c talla la recta base en dues posicions a la dreta de C. Dibuixa tots dos triangles.'
],()=>{const c=G(176,322,'C'),l=ray(c,30,'30°'),r=ray(c,0,'r'),a=add(c,mul(norm(l),208)),bs=meet(r,cir(a,156));return picks([c,l,r,...samples(['b',208],['c',156])],seg(a,c),bs.flatMap(b=>[seg(a,b),seg(c,b)]));});
for(const k of [4,5])practice('p02-0'+k,k===5?3:0,k===4?'Construeix el triangle amb a=5 cm, C=30° i B=60° amb els dos traços donats.':'Construeix el triangle amb a=5 cm, C=30° i A=60°. El traç de 30° i la base BC ja vénen donats.',[
 k===4?'Els dos traços donats es tallen al vèrtex A.':'La suma dels angles del triangle et dona B=90°. Traça per B la perpendicular a BC.',
 'Marca el vèrtex i dibuixa els dos segments que falten.'
],()=>{const c=G(218,351,'C'),b=G(492,351,'B'),bc=seg(b,c,'BC'),l=ray(c,30,'30°'),r=k===4?ray(b,120,'60°'):perp(bc,b),a=first(l,r);return picks([b,c,bc,l,...(k===4?[r]:[])],seg(a,c),seg(a,b));});
practice('p02-06',8,'Construeix un triangle rectangle amb hipotenusa AB=5 cm i catet AC=2,5 cm.',[
 'Construeix la circumferència de diàmetre AB.',
 'Talla-la amb el cercle amb centre A i radi catet. Tria qualsevol dels dos punts i dibuixa els segments.'
],()=>{const a=G(212,264,'A'),b=G(498,264,'B'),cs=meet(diameter(a,b),cir(a,143));return either([a,b,seg(a,b,'AB'),...samples(['catet',143])],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p08-01',5,'Construeix el triangle de costats 12, 11 i 15 cm, marca’n l’incentre i traça la circumferència inscrita. En aquest tauler, BC=15 cm i A és per sobre de BC.',[
 'Interseca els cercles de B i C amb els dos radis donats. A és el tall per sobre de BC.',
 'Construeix l’incentre amb bisectrius i el radi amb una perpendicular a un costat.'
],()=>{const {a,b,c,given}=lll(315,231,252),o=triCenters(a,b,c,true);return picks(given,seg(a,b),seg(a,c),o,cir(o,ld(line(b,c),o)));});
practice('p10-01',3,'Construeix el triangle de costats 12, 11 i 15 cm amb A per sobre de BC. Marca l’ortocentre, el baricentre i el circumcentre, traça la circumferència circumscrita i la recta d’Euler.',[
 'Troba A com a intersecció de dos cercles. Marca els punts mitjans i construeix les mitjanes; dues es tallen a G.',
 'Amb mediatrius, troba O. Amb altures, troba H.',
 'Traça la circumferència de centre O per un vèrtex i la recta que uneix O i H.'
],()=>{const {a,b,c,given}=lll(315,231,252),o=triCenters(a,b,c,false),g=mul(add(add(a,b),c),1/3),h=first(perp(line(b,c),a),perp(line(a,c),b));return picks(given,seg(a,b),seg(a,c),o,g,h,cir(o,dist(o,a)),line(o,h));});
practice('p12-01',0,'Construeix un triangle isòsceles de base AB=30 mm i angle de 30° al vèrtex C. Els traços d’angle a la base ja vénen donats.',[
 'Els altres dos angles fan 75°. Troba el tall dels traços a 75° de la base.',
 'Marca el vèrtex i uneix-lo amb A i B.'
],()=>{const a=G(293,361,'A'),b=G(420,361,'B'),l=ray(a,75,'p'),r=ray(b,105,'q'),c=first(l,r);return picks([a,b,seg(a,b,'AB'),l,r],seg(a,c),seg(b,c));});
practice('p12-03',8,'Construeix un triangle rectangle amb hipotenusa AB=60 mm i altura sobre la hipotenusa de 25 mm. Es dona un punt H a la distància indicada de la recta AB.',[
 'Construeix la circumferència de diàmetre AB.',
 'Traça per H la paral·lela a AB. Qualsevol punt de tall amb el cercle serveix de vèrtex.'
],()=>{const a=G(210,330,'A'),b=G(510,330,'B'),p=G(362,205,'H'),r=seg(a,b,'AB'),cs=meet(diameter(a,b),para(r,p));return either([a,b,p,r],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p14-01',3,'Construeix un triangle equilàter amb altura CH=40 mm. El peu H i els dos traços a 30° de l’altura són dades.',[
 'Traça per H una perpendicular a CH. Aquesta és la recta de la base.',
 'Els punts de tall amb els raigs de C són A i B. Dibuixa els tres costats.'
],()=>{const c=G(358,131,'C'),h=G(358,354,'H'),ch=seg(c,h,'CH'),p=ray(c,240,'p'),q=ray(c,300,'q'),r=perp(ch,h),a=first(p,r),b=first(q,r);return picks([c,h,ch,p,q],sideTargets(a,b,c));});
practice('p14-02',0,'Construeix el triangle amb costats a=70 mm, b=60 mm i angle C=15°. Els dos traços angulars ja vénen donats; tria A a dalt i B a la dreta de C.',[
 'Copia 60 mm amb el compàs des del vèrtex C per trobar A.',
 'Copia 70 mm des de C per trobar B. Dibuixa els tres costats amb Segment.'
],()=>{const c=G(220,332,'C'),l=ray(c,15,'p'),r=ray(c,0,'q'),a=add(c,mul(norm(l),240)),b=add(c,mul(norm(r),280));return picks([c,l,r,...samples(['b',240],['a',280])],sideTargets(a,b,c));});
practice('p16-01',4,'Construeix un triangle amb BC=45 mm, CA=30 mm i altura sobre BC de 25 mm. El punt H dona la distància de la paral·lela a BC.',[
 'Traça la paral·lela a BC per H i copia el radi de 30 mm amb centre C.',
 'Tria qualsevol punt de tall i uneix-lo amb B i C.'
],()=>{const b=G(530,359,'B'),c=G(278,359,'C'),h=G(407,219,'H'),r=seg(b,c,'BC'),cs=meet(para(r,h),cir(c,168));return either([b,c,h,r,...samples(['b',168])],cs.map(a=>[seg(a,b),seg(a,c)]));});
practice('p16-02',2,'Construeix un triangle amb BC=80 mm, CA=60 mm i mitjana d’A de 50 mm.',[
 'Marca el punt mitjà de BC.',
 'Talla el cercle de radi 60 mm de centre C amb el de radi 50 mm centrat al punt mitjà. Els dos punts són vàlids.'
],()=>{const c=G(228,257,'C'),b=G(532,257,'B'),as=meet(cir(c,228),cir(mid(b,c),190));return either([b,c,seg(b,c,'BC'),...samples(['b',228],['m',190])],as.map(a=>[seg(a,b),seg(a,c)]));});
practice('p20-01',4,'Construeix un triangle amb AB=60 mm, altura sobre AB=40 mm i mitjana des de B=50 mm. El segment AD dona l’altura.',[
 'Marca el punt mitjà d’AD. Traça-hi la paral·lela a AB: és el lloc del punt mitjà d’AC.',
 'Talla la paral·lela amb un cercle de radi 50 mm centrat a B. Des d’A, prolonga fins al doble de la distància al punt trobat.'
],()=>{const a=G(245,365,'A'),b=G(494,365,'B'),d=G(245,199,'D'),ab=seg(a,b,'AB'),m=mid(a,d),ms=meet(para(ab,m),cir(b,207.5)).filter(p=>p.x>200&&p.x<540),cs=ms.map(p=>add(a,mul(v(a,p),2)));return either([a,b,d,ab,seg(a,d,'AD'),...samples(['m',207.5])],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p20-02',2,'Construeix el triangle amb BC=70 mm, AB=60 mm i mitjana des de B de 50 mm. Es donen mostres de 70 i 50 mm. Pots triar qualsevol dels dos semiplans.',[
 'Troba el punt mitjà P d’AB i parteix per la meitat la mostra de 70 mm.',
 'El punt M, mig d’AC, és a distància 35 de P i a distància 50 de B. Marca els talls dels dos cercles.',
 'Per trobar C, traça la recta AM i la circumferència amb centre M que passa per A. L’altre punt de tall és C. Dibuixa AC i BC.'
],()=>{const a=G(250,255,'A'),b=G(430,255,'B'),ab=seg(a,b,'AB'),ms=meet(cir(mid(a,b),105),cir(b,150)),cs=ms.map(p=>add(a,mul(v(a,p),2)));return either([a,b,ab,...samples(['a',210],['m',150])],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p24-01',4,'Construeix un triangle amb base AB=45 mm, altura sobre AB de 50 mm i circumradi de 40 mm. El punt H és a la distància de l’altura i la mostra dona el radi.',[
 'Els centres possibles dels cercles de radi 40 són els talls dels dos cercles amb centres A i B de radi 40.',
 'Traça per H la paral·lela a AB i talla amb el cercle que passi pels extrems. Tria un dels vèrtexs vàlids.'
],()=>{const a=G(269,372,'A'),b=G(449,372,'B'),h=G(359,172,'H'),ab=seg(a,b,'AB'),os=meet(cir(a,160),cir(b,160));const options=os.flatMap(o=>meet(para(ab,h),cir(o,160)).map(c=>[seg(a,c),seg(b,c),cir(o,160)]));return either([a,b,h,ab,...samples(['r',160])],options);});

const inside=p=>p&&p.x>30&&p.x<W-30&&p.y>25&&p.y<H-25;
const tangentsFrom=(o,r,p)=>tang(cir(o,r),p);
const arcCarrier=(a,b,deg)=>({...angleArc(a,b,deg),n:'arc'});
practice('p02-07',4,'Donats BC=5 cm, altura des d’A=2,5 cm i mitjana des de C=3 cm, construeix el triangle amb A per sobre de BC.',[
 'Pren el punt mitjà de l’altura donada i traça-hi una paral·lela a BC. El punt mitjà d’AB és sobre aquesta recta.',
 'Talla-la amb el cercle amb centre C i radi 3 cm. Des de B, passa pel punt mitjà i prolonga el doble per trobar A.'
],()=>{const c=G(270,368,'C'),b=G(490,368,'B'),h=G(270,258,'H'),r=seg(b,c,'BC'),m=mid(c,h);
const as=meet(para(r,m),cir(c,132)).map(p=>add(b,mul(v(b,p),2))).filter(inside);
return either([b,c,h,r,seg(c,h,'h'),...samples(['m',132])],as.map(a=>[seg(a,b),seg(a,c)]));});
practice('p02-09',8,'Construeix un triangle amb BC=5 cm, mitjana d’A=4,5 cm i angle A igual a la mostra α de 45°. Tria A per sobre de BC.',[
 'Marca el punt mitjà de BC i copia-hi la longitud de la mitjana.',
 'Amb Arc capaç tria els dos costats de la mostra α i després B i C. Interseca l’arc amb la circumferència de la mitjana.'
],()=>{const b=G(246,364,'B'),c=G(446,364,'C'),r=seg(b,c,'BC'),arc=arcCarrier(b,c,45),as=meet(arc,cir(mid(b,c),180)).filter(p=>p.y<b.y&&inside(p));
return either([b,c,r,...samples(['m',180]),...angleSample(45)],as.map(a=>[seg(a,b),seg(a,c)]));}, {requiresArc:true});
practice('p02-10',8,'Construeix un triangle amb BC=5 cm i altures des d’A i B de 4 i 4,5 cm, respectivament. H dona la primera altura.',[
 'La recta CA és tangent al cercle de centre B i radi 4,5 cm. Des de C, pots trobar els punts de tangència amb el cercle de diàmetre BC.',
 'Traça la paral·lela a BC per H i usa una de les dues tangents per trobar A.'
],()=>{const c=G(280,330,'C'),b=G(440,330,'B'),h=G(360,202,'H'),r=seg(b,c,'BC'),as=tangentsFrom(b,144,c).map(t=>first(t,para(r,h))).filter(inside);
return either([b,c,h,r,...samples(['h₂',144])],as.map(a=>[seg(a,b),seg(a,c)]));});
practice('p02-11',2,'Construeix un triangle amb BC=6 cm, CA=4 cm i mitjana des de C de 4,5 cm.',[
 'Troba B′, simètric de B respecte a C. El segment B′A ha de mesurar el doble de la mitjana.',
 'Talla el cercle de centre B′ amb radi 9 cm amb el de centre C i radi 4 cm.'
],()=>{const c=G(360,302,'C'),b=G(546,302,'B'),bp=add(c,v(b,c)),as=meet(cir(bp,279),cir(c,124)).filter(inside);
return either([b,c,seg(b,c,'BC'),...samples(['b',124],['m',139.5])],as.map(a=>[seg(a,b),seg(a,c)]));});
practice('p02-12',4,'Construeix un triangle amb BC=5 cm, angle C=30° i mitjana des de C de 4 cm. Es dona el traç de CA; situa A per sobre de BC.',[
 'Troba el punt mitjà de BC i traça-hi la paral·lela al traç angular de CA.',
 'Talla-la amb el cercle de centre C i radi de la mitjana. Duplica des de B la posició del punt mig d’AB per obtenir A.'
],()=>{const c=G(247,367,'C'),b=G(487,367,'B'),l=ray(c,30,'30°'),r=seg(b,c,'BC'),ms=meet(para(l,mid(b,c)),cir(c,192)),as=ms.map(p=>add(b,mul(v(b,p),2))).filter(p=>inside(p)&&p.y<c.y);
return either([b,c,r,l,...samples(['m',192])],as.map(a=>[seg(a,b),seg(a,c)]));});
practice('p07-01',3,'Donat el segment vertical AM, construeix ABC amb M punt mitjà de BC, AB=7 cm i angle B=60°. B ha de quedar a la dreta d’AM. Es dona l’arc capaç.',[
 'Interseca l’arc capaç amb una circumferència de centre A i radi de 7 cm.',
 'Tria el punt correcte de la dreta i reflecteix-lo en M. El triangle demanat té els tres costats AB, BC i CA.'
],()=>{const a=G(354,160,'A'),m=G(354,273,'M'),arc=arcCarrier(a,m,60),bs=meet(arc,cir(a,97)).filter(b=>b.x>m.x&&inside(add(m,v(b,m))));return either([a,m,seg(a,m,'AM'),arc,...samples(['AB',97])],bs.map(b=>sideTargets(a,b,add(m,v(b,m)))));});
practice('p12-02',0,'Construeix un isòsceles amb dos costats de 50 mm i angle de 30° oposat a un d’aquests costats. El costat BC i el traç que surt de C ja vénen donats.',[
 'L’altre angle de la base també fa 30° i el de C fa 120°.',
 'Copia 50 mm des de C sobre el traç donat per obtenir A. Uneix A amb B i C.'
],()=>{const c=G(352,353,'C'),b=G(525,353,'B'),l=ray(c,120,'120°'),a=add(c,mul(norm(l),173));return picks([b,c,seg(b,c,'BC'),l],seg(a,b),seg(a,c));});
practice('p14-03',0,'Construeix un triangle amb A=22,5°, B=45° i costat BC=60 mm, segons l’enunciat. Els traços de B i C ja vénen donats.',[
 'Dedueix l’angle C=112,5°.',
 'Troba A al punt de tall dels dos traços i construeix els segments pendents.'
],()=>{const c=G(287,368,'C'),b=G(405,368,'B'),l=ray(c,112.5,'112,5°'),r=ray(b,135,'45°'),a=first(l,r);return picks([b,c,seg(b,c,'BC'),l,r],seg(a,b),seg(a,c));});
practice('p16-03',8,'Construeix un triangle isòsceles de base AB=60 mm i inradi de 15 mm. El punt D marca la cota de 15 mm sobre AB.',[
 'El centre I és al tall de la mediatriu amb la paral·lela per D. Dibuixa la circumferència de radi 15 mm.',
 'Troba les tangents des d’A i B amb els cercles de diàmetre AI i BI. No facis servir la base com a costat nou.'
],()=>{const a=G(228,359,'A'),b=G(492,359,'B'),d=G(439,293,'D'),ab=seg(a,b,'AB'),o=pt(mid(a,b).x,d.y),c=cir(o,66);
const ls=[a,b].map(p=>tang(c,p).find(l=>!sameLine(l,ab))),u=first(...ls);return picks([a,b,d,ab,...samples(['r',66])],seg(a,u),seg(b,u),c);});
practice('p18-01',8,'Construeix un triangle amb BC=60 mm, altura des d’A de 40 mm i angle A igual a la mostra α de 60°. Es dona H a la cota de l’altura.',[
 'Traça la paral·lela a BC per H.',
 'Amb Arc capaç tria els dos costats de la mostra α i després B i C. Tria un tall amb la paral·lela i dibuixa els costats.'
],()=>{const b=G(218,360,'B'),c=G(498,360,'C'),h=G(400,173.33333333333334,'H'),r=seg(b,c,'BC'),arc=arcCarrier(b,c,60),as=meet(para(r,h),arc).filter(inside);return either([b,c,h,r,...angleSample(60)],as.map(a=>[seg(a,b),seg(a,c)]));}, {requiresArc:true});
practice('p18-02',8,'Construeix el triangle amb AB=50 mm, C=60° i altura des d’A de 40 mm. El vèrtex C ha de quedar a dalt; es dona l’arc capaç.',[
 'Construeix el cercle de centre A i radi 40 mm. BC n’ha de ser una tangent des de B.',
 'Usa el cercle de diàmetre AB per trobar el contacte. Interseca la recta tangent amb l’arc capaç.'
],()=>{const a=G(248,352,'A'),b=G(468,352,'B'),r=seg(a,b,'AB'),arc=arcCarrier(a,b,60),cs=tangentsFrom(a,176,b).flatMap(l=>meet(l,arc)).filter(p=>inside(p)&&p.y<b.y-EPS&&dist(p,b)>EPS);
return either([a,b,r,arc,...samples(['h',176])],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p18-03',8,'Construeix un triangle amb AB=70 mm, altura des de B de 65 mm i altura des de C de 40 mm. D dona la cota de 40 mm.',[
 'Dibuixa el cercle amb centre B i radi 65 mm. AC ha de ser tangent a aquest cercle.',
 'Interseca les tangents des d’A amb la paral·lela a AB per D.'
],()=>{const a=G(251,352,'A'),b=G(510,352,'B'),d=G(464,204,'D'),r=seg(a,b,'AB'),cs=tangentsFrom(b,240.5,a).map(l=>first(l,para(r,d))).filter(inside);return either([a,b,d,r,...samples(['h',240.5])],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p20-03',4,'Amb AB=40 mm, angle A=30° i mitjana des d’A de 50 mm, construeix el triangle. El traç angular ja ve donat.',[
 'Marca P, punt mitjà d’AB. Construeix per P la paral·lela al traç d’AC.',
 'Talla-la amb la circumferència de centre A i radi 50 mm. Duplica des de B la posició del punt mig trobat.'
],()=>{const a=G(237,356,'A'),b=G(409,356,'B'),l=ray(a,30,'30°'),r=seg(a,b,'AB'),cs=meet(para(l,mid(a,b)),cir(a,215)).map(p=>add(b,mul(v(b,p),2))).filter(p=>inside(p)&&p.y<a.y);return either([a,b,r,l,...samples(['m',215])],cs.map(c=>[seg(a,c),seg(b,c)]));});
practice('p22-01',9,'Construeix un triangle amb BC=50 mm i mitjanes des de B i C de 55 i 80 mm. Fes servir les longituds de l’enunciat.',[
 'Amb Triseca un segment, obtén les longituds de 2/3 de cada mediana. Construeix el baricentre G com a intersecció de dos cercles.',
 'Marca P, punt mitjà de BC. Sobre PG, troba A a distància 3PG de P i uneix-lo a B i C.'
],()=>{const b=G(310,253,'B'),c=G(415,253,'C'),p=mid(b,c),as=meet(cir(b,55*2.1*2/3),cir(c,80*2.1*2/3)).map(g=>add(p,mul(v(p,g),3))).filter(inside);return either([b,c,seg(b,c,'BC'),...samples(['mᵦ',115.5],['m꜀',168])],as.map(a=>[seg(a,b),seg(a,c)]));});

practice('p02-08',10,'Construeix un triangle amb mitjana d’A de 4 cm i angles B=30° i C=45°. Parteix del triangle auxiliar ABC, que ja té els angles correctes.',[
 'Construeix M, punt mitjà de BC. Traça la recta AM i copia la longitud 4 cm des d’A per trobar M′, al mateix costat que M.',
 'Aplica l’homotècia de centre A que envia M a M′. Troba les imatges de B i C i traça els tres costats.'
],()=>{const b=G(270,330,'B'),c=G(424,330,'C'),a0=first(ray(b,30),ray(c,135)),a=G(a0.x,a0.y,'A'),m=mid(b,c),target=120,scale=target/dist(a,m);
const b2=add(a,mul(v(a,b),scale)),c2=add(a,mul(v(a,c),scale));return picks([a,b,c,...sides(a,b,c),...samples(['m',target])],sideTargets(a,b2,c2));});
practice('p02-13',3,'Construeix un triangle inscrit en un cercle de diàmetre 9 cm, amb angle A=45° i mitjana d’A de 6,5 cm. Al tauler tens la circumferència i un vèrtex B; pren C al seu punt superior.',[
 'Troba C amb la perpendicular al radi OB per O. La corda BC correspon a 90° al centre.',
 'Marca el punt mitjà de BC, copia el radi de 6,5 cm amb aquest centre i talla la circumferència gran. Tria el punt de l’arc major que veu BC sota 45°.'
],()=>{const o=G(371,261,'O'),b=G(497,261,'B'),c=pt(371,135),r=cir(o,126,'c'),as=meet(r,cir(mid(b,c),182)).filter(a=>inside(a)&&near(dot(unit(v(a,b)),unit(v(a,c))),Math.SQRT1_2));return either([o,b,r,seg(o,b,'OB'),...samples(['m',182])],as.map(a=>sideTargets(a,b,c)));});
practice('p26-01',10,'Construeix un triangle amb A=30°, B=60° i perímetre de 160 mm. El triangle auxiliar ja té els angles correctes i pq és un traç per sumar-hi longituds amb el compàs.',[
 'Des d’A, transporta els tres costats consecutivament pel mateix costat de la recta pq. L’última marca E representa el perímetre del triangle auxiliar.',
 'Sobre la mateixa recta i al mateix costat, porta els 160 mm donats per obtenir E′. Fes l’homotècia de centre A que envia E a E′, i dibuixa els tres costats.'
],()=>{const a=G(209,330,'A'),b=G(385,330,'B'),c0=first(ray(a,30),ray(b,120)),c=G(c0.x,c0.y,'C'),p=dist(a,b)+dist(b,c)+dist(c,a),target=448,k=target/p,b2=add(a,mul(v(a,b),k)),c2=add(a,mul(v(a,c),k));
return picks([a,b,c,...sides(a,b,c),ray(a,23,'pq'),...samples(['P',target])],sideTargets(a,b2,c2));});

practice('p24-02',5,'Construeix el triangle amb A=45°, B=75° i radi de la circumferència inscrita de 30 mm, segons el croquis i la resolució. Situa A a l’esquerra de T i B a la dreta.',[
 'I és el centre de la circumferència inscrita i T, el punt de tangència amb la base. Traça la circumferència.',
 'Construeix la bisectriu de cada mostra d’angle. Les paral·leles a les bisectrius que passen per I tallen la base en A i B.',
 'Per A i B, traça les paral·leles als costats oblics de les mostres. El seu tall és C. Dibuixa els tres costats.'
],()=>{
 const t=G(375,350,'T'),i=G(375,260,'I'),base=ray(t,0,'r');
 const a0=G(73,149,'Vα'),a1=G(140,149,'α₁'),qA=az(a0,45),a2=G(a0.x+(qA.x-a0.x)*.67,a0.y+(qA.y-a0.y)*.67,'α₂');
 const b0=G(647,149,'Vβ'),b1=G(580,149,'β₁'),q=az(b0,105),b2=G(b0.x+(q.x-b0.x)*.67,b0.y+(q.y-b0.y)*.67,'β₂');
 const a=first(para(bis(a0,a1,a2),i),base),b=first(para(bis(b0,b1,b2),i),base);
 const c=first(para(seg(a0,a2),a),para(seg(b0,b2),b));
 return picks([t,i,base,a0,a1,a2,b0,b1,b2,seg(a0,a1,'αa'),seg(a0,a2,'αb'),seg(b0,b1,'βa'),seg(b0,b2,'βb')],sideTargets(a,b,c),cir(i,dist(i,t)));
});

practice('p28-01',8,'Construeix els tres triangles encadenats ABC, BCD i CDE segons la resolució de la pàgina 29. Tens AB = 50 mm, una guia de 45° en B i una mostra de 75°. Les altures sobre AB, BC i CD són de 40, 45 i 30 mm, respectivament. La mitjana des de C fins a BD fa 65 mm.',[
 'Per B, construeix la perpendicular a AB. Hi pots portar els 40 mm amb Copia un radi. La paral·lela a AB per la marca de dalt talla la guia de 45° en C. Dibuixa AC i BC.',
 'Construeix la paral·lela a BC a 22,5 mm, al costat oposat a A. Per copiar aquesta distància, parteix per la meitat la mostra de 45 mm. Talla la paral·lela amb la circumferència de centre C i radi 65 mm. Tria el tall més proper a B: és el punt mitjà M de BD.',
 'Prolonga BM fins a la paral·lela a BC que en dista 45 mm, al mateix semiplà, per trobar D. Dibuixa BD i CD.',
 'Per C, traça la perpendicular a CD i marca-hi la distància de 30 mm al costat oposat a B. Fes passar per la marca una paral·lela a CD.',
 'Amb Arc capaç, tria els dos costats de la mostra de 75°, després C i D en aquest ordre. Talla l’arc amb la paral·lela. Tria el tall més proper a D com a E i dibuixa CE i DE.'
],()=>{
 const a=G(135,415,'A'),b=G(335,415,'B'),ab=seg(a,b,'AB'),guide=ray(b,135,'45°');
 const angled=(l,p,h,side)=>para(l,add(p,mul(ort(norm(l)),side*h)));
 const c=first(guide,angled(ab,b,160,-1)),bc=seg(b,c);
 const nearB=(p,q)=>dist(p,b)-dist(q,b);
 const m=meet(angled(bc,c,90,1),cir(c,260)).sort(nearB)[0];
 const d=first(line(b,m),angled(bc,c,180,1)),cd=seg(c,d);
 const e=meet(angleArc(c,d,75),angled(cd,c,120,-1)).sort((p,q)=>dist(p,d)-dist(q,d))[0];
 const o=G(571,106,'V'),u=add(o,mul(norm(ray(o,0)),86)),w=add(o,mul(norm(ray(o,75)),86));
 return picks([a,b,ab,guide,o,seg(o,u,'α₁'),seg(o,w,'α₂'),...samples(['h₁ · 40',160],['h₂ · 45',180],['h₃ · 30',120],['m · 65',260])],seg(a,c),bc,seg(b,d),cd,seg(c,e),seg(d,e));
}, {requiresArc:true});

practice('p30-01',8,'Construeix els quatre triangles encadenats ABC, BCD, CDE i DEF segons la resolució de la pàgina 31. Tens AB = 70 mm. Al primer triangle, AC = 40 mm i ACB = 75°. Al segon, l’altura de C sobre BD és de 63 mm i la de D sobre BC, de 48 mm. Al tercer, CE = 75 mm i la mitjana de C sobre DE fa 70 mm. A l’últim, DF = 72 mm i l’altura d’E sobre DF fa 18 mm.',[
 'Sobre AB, copia la mostra de 75° amb Arc capaç. Talla l’arc de la dreta amb la circumferència de centre A i radi 40 mm. El tall és C. Dibuixa AC i BC.',
 'BD és tangent a la circumferència de centre C i radi 63 mm. Talla-la amb el cercle de diàmetre BC per trobar els dos punts de tangència. Dibuixa les rectes que passen per B i aquests punts.',
 'Per B, traça la perpendicular a BC i copia-hi 48 mm, al costat oposat a A. La paral·lela a BC per la marca talla les dues tangents. Tria el tall més proper a C: és D. Dibuixa BD i CD.',
 'El punt mitjà M de DE és a 70 mm de C. També és a 37,5 mm del punt mitjà de CD: la meitat de CE. Parteix la mostra de 75 mm per la meitat i talla les dues circumferències. Reflecteix D respecte de M per obtenir E al costat oposat a B respecte de CD. Dibuixa CE i DE.',
 'DF és tangent a la circumferència de centre E i radi 18 mm. Talla-la amb el cercle de diàmetre DE (el mateix que has fet per reflectir D) i tria el contacte al costat oposat a C respecte de DE. Des de D, segueix la recta cap al contacte i marca F a 72 mm. Dibuixa DF i EF.'
],()=>{
 const k=2.8,a=G(155,150,'A'),b=G(155,150+70*k,'B'),ab=seg(a,b,'AB');
 const [c]=meet(angleArc(a,b,75),cir(a,40*k)),bc=seg(b,c);
 const side=(l,p)=>Math.sign(cross(norm(l),v(l.a,p)));
 const opposite=(l,ref,p)=>side(l,ref)!==side(l,p);
 const off=meet(perp(bc,b),cir(b,48*k)).find(p=>opposite(bc,a,p));
 const d=tang(cir(c,63*k),b).map(t=>first(t,para(bc,off))).sort((p,q)=>dist(p,c)-dist(q,c))[0];
 const cd=seg(c,d);
 const e=meet(cir(c,70*k),cir(mid(c,d),37.5*k)).map(m=>add(m,v(d,m))).find(p=>opposite(cd,b,p));
 const de=seg(d,e),h=meet(cir(e,18*k),diameter(d,e)).find(p=>opposite(de,c,p));
 const f=add(d,mul(unit(v(d,h)),72*k));
 const o=G(600,395,'Vα'),u=add(o,mul(norm(ray(o,0)),86)),w=add(o,mul(norm(ray(o,75)),86));
 const lengths=samplesAt(465,38,...[['AC · 40',40],['hC · 63',63],['hD · 48',48],['CE · 75',75],['mC · 70',70],['DF · 72',72],['hE · 18',18]].map(([label,mm])=>[label,mm*k]));
 return picks([a,b,ab,o,seg(o,u,'α₁'),seg(o,w,'α₂'),...lengths],seg(a,c),bc,seg(b,d),cd,seg(c,e),de,seg(d,f),seg(e,f));
}, {requiresArc:true});

const whichSide=(l,p)=>Math.sign(cross(norm(l),v(l.a,p)));
const oppositeSide=(l,q)=>p=>whichSide(l,q)!==whichSide(l,p);
const offsetPoint=(l,o,r,choose)=>meet(perp(l,o),cir(o,r)).find(choose);
const offsetLine=(l,o,r,choose)=>para(l,offsetPoint(l,o,r,choose));
const reflect=(p,m)=>add(m,v(p,m));
const nearer=q=>(a,b)=>dist(a,q)-dist(b,q);
const sampleMillimetres=(k,x,y,...values)=>samplesAt(x,y,...values.map(([label,mm])=>[label,mm*k]));

practice('p03-01',4,'Construeix ABE, ABC i ACD a partir del punt A i de la recta base. B és a la dreta d’A. L’angle BAE és de 60°, l’altura d’E sobre AB fa 60 mm i BE fa 90 mm. L’altura de C sobre AB fa 50 mm i la mitjana d’A sobre BC fa 90 mm. Finalment, AD fa 90 mm i la mitjana d’A sobre CD fa 80 mm.',[
 'Per A, traça la perpendicular a la base i copia-hi l’altura de 60 mm cap avall. La paral·lela per aquesta marca talla la guia de 60° en E. Talla la base amb la circumferència de centre E i radi 90 mm. Tria B a la dreta d’A i dibuixa els tres costats d’ABE.',
 'El punt mitjà M de BC és en una paral·lela a 25 mm sobre AB. Parteix per la meitat la mostra de 50 mm i copia aquesta distància. Talla la paral·lela amb la circumferència de centre A i radi 90 mm. Tria M a la dreta d’A i reflecteix-hi B per trobar C. Dibuixa AC i BC.',
 'El punt mitjà N de CD és a 80 mm d’A i a 45 mm del punt mitjà d’AC. Construeix els dos cercles, fent servir la meitat de la mostra de 90 mm per al segon. Tria N de manera que, en reflectir C respecte de N, D quedi al costat d’AC oposat a B. Dibuixa AD i CD.'
],()=>{
 const k=2.5,a=G(205,300,'A'),base=ray(a,0,'r'),guide=ray(a,-60,'60°');
 const e=first(guide,offsetLine(base,a,60*k,p=>p.y>a.y)),b=meet(base,cir(e,90*k)).find(p=>p.x>a.x);
 const m=meet(offsetLine(base,a,25*k,p=>p.y<a.y),cir(a,90*k)).find(p=>p.x>a.x),c=reflect(b,m),ac=seg(a,c);
 const d=meet(cir(a,80*k),cir(mid(a,c),45*k)).map(n=>reflect(c,n)).find(oppositeSide(ac,b));
 return picks([a,base,guide,...sampleMillimetres(k,470,38,['hE · 60',60],['90 mm',90],['hC · 50',50],['mA · 80',80])],
  seg(a,b),seg(a,e),seg(b,e),ac,seg(b,c),seg(a,d),seg(c,d));
});

practice('p04-01',8,'Construeix els triangles ABC, ACD i ADE. El segment vertical AB fa 80 mm. Al primer triangle, ACB és de 30° i la mitjana de C fa 95 mm. Al segon, l’altura de D sobre AC fa 85 mm i la seva mitjana fa 90 mm. A l’últim, AED és de 75° i l’altura d’E sobre AD fa 80 mm.',[
 'Amb la mostra α, construeix l’arc de 30° sobre B→A (a la dreta del tauler). Talla’l amb el cercle centrat al punt mitjà d’AB i radi 95 mm. Tria C per damunt de B i dibuixa AC i BC.',
 'Per A, traça la perpendicular a AC i copia-hi 85 mm al costat oposat a B. La paral·lela a AC per la marca talla la circumferència de centre el punt mitjà d’AC i radi 90 mm. Tria D més proper a C. Dibuixa AD i CD.',
 'Construeix l’arc de 75° amb la mostra β sobre D→A, al costat oposat a C. Talla’l amb la paral·lela a AD a 80 mm d’aquest costat. Tria E més proper a D i dibuixa AE i DE.'
],()=>{
 const k=2.5,a=G(255,366,'A'),b=G(255,166,'B'),ab=seg(a,b,'AB');
 const c=meet(angleArc(b,a,30),cir(mid(a,b),95*k)).find(p=>p.y<b.y),ac=seg(a,c);
 const d=meet(offsetLine(ac,a,85*k,oppositeSide(ac,b)),cir(mid(a,c),90*k)).sort(nearer(c))[0],ad=seg(a,d);
 const e=meet(angleArc(d,a,75),offsetLine(ad,a,80*k,oppositeSide(ad,c))).sort(nearer(d))[0];
 const lengths=sampleMillimetres(k,25,42,['mC · 95',95],['hD · 85',85],['mD · 90',90],['hE · 80',80]);
 return picks([a,b,ab,...lengths,...angleSample(30,595,163,'α'),...angleSample(75,595,346,'β')],
  ac,seg(b,c),ad,seg(c,d),seg(a,e),seg(d,e));
}, {requiresArc:true});

practice('p05-01',9,'Construeix ABC, BCD i ACE. AB fa 90 mm i les mitjanes d’A i B del primer triangle fan 80 i 85 mm. BD fa 105 mm i l’altura de B sobre CD fa 100 mm. A l’últim triangle, CAE = 30° i AEC = 45°.',[
 'Triseca les mostres de 80 i 85 mm. El baricentre G és al tall, per damunt d’AB, dels cercles de centres A i B i radis 2/3 de les mitjanes respectives.',
 'Troba el punt mitjà H d’AB. A la recta HG, des de H i cap a G, transporta la distància HG tres vegades amb el compàs; la tercera marca és C. Dibuixa AC i BC.',
 'CD és tangent a la circumferència de centre B i radi 100 mm. Talla-la amb el cercle de diàmetre BC i dibuixa les dues tangents per C. Talla-les amb la circumferència de centre B i radi 105 mm. Al costat de BC oposat a A, tria D més allunyat de C. Dibuixa BD i CD.',
 'Construeix un triangle equilàter auxiliar sobre AC al costat oposat a B. La bisectriu de l’angle de 60° en A és la recta d’AE.',
 'Amb la mostra de 45°, traça l’arc capaç sobre A→C, al costat oposat a B. El tall amb la bisectriu, diferent d’A, és E. Dibuixa AE i CE.'
],()=>{
 const k=2.6,a=G(265,439,'A'),b=G(265+90*k,439,'B'),ab=seg(a,b,'AB'),h=mid(a,b);
 const g=meet(cir(a,80*k*2/3),cir(b,85*k*2/3)).find(p=>p.y<a.y),c=add(h,mul(v(h,g),3)),bc=seg(b,c),ac=seg(a,c);
 const d=tang(cir(b,100*k),c).flatMap(l=>meet(l,cir(b,105*k))).filter(oppositeSide(bc,a)).sort(nearer(c)).at(-1);
 const aux=eqThird(c,a,1),ae=bis(a,c,aux);
 const e=meet(angleArc(a,c,45),ae).find(p=>dist(p,a)>EPS);
 const lengths=sampleMillimetres(k,430,31,['mA · 80',80],['mB · 85',85],['hB · 100',100],['BD · 105',105]);
 return picks([a,b,ab,...lengths,...angleSample(45,590,345)],ac,bc,seg(b,d),seg(c,d),seg(a,e),seg(c,e));
}, {requiresArc:true});

practice('p06-01',8,'Construeix els tres triangles ABC, BCD i CDE. AB fa 70 mm. Al primer triangle, AC fa 40 mm i la mitjana d’A sobre BC fa 50 mm. Al segon, BD fa 40 mm i BDC és de 60°. Al tercer, DE fa 80 mm i la mitjana de C sobre DE fa 40 mm.',[
 'Amb centre A, traça la circumferència de radi 50 mm. Amb centre el punt mitjà d’AB, traça la de radi 20 mm, la meitat d’AC. El tall per damunt d’AB és M. Reflecteix B respecte de M per trobar C. Dibuixa AC i BC.',
 'Amb l’angle donat, traça l’arc capaç de 60° sobre C→B, al costat oposat a A. Talla’l amb la circumferència de centre B i radi 40 mm per trobar D. Dibuixa BD i CD.',
 'El punt mitjà de DE és a 40 mm de C i a la meitat de DE, també 40 mm, de D. Talla els dos cercles, reflecteix D respecte de cada intersecció i pren E al costat de CD oposat a B. Dibuixa CE i DE.'
],()=>{
 const k=3.8,a=G(210,406,'A'),b=G(210+70*k,406,'B'),ab=seg(a,b,'AB');
 const m=meet(cir(a,50*k),cir(mid(a,b),20*k)).find(p=>p.y<a.y),c=reflect(b,m);
 const [d]=meet(angleArc(c,b,60),cir(b,40*k)),cd=seg(c,d);
 const e=meet(cir(c,40*k),cir(d,40*k)).map(q=>reflect(d,q)).find(oppositeSide(cd,b));
 return picks([a,b,ab,...sampleMillimetres(k,385,38,['40 mm',40],['50 mm',50],['80 mm',80]),...angleSample(60,585,383)],
  seg(a,c),seg(b,c),seg(b,d),cd,seg(c,e),seg(d,e));
}, {requiresArc:true});

practice('p22-02',4,'Construeix un triangle amb angles de 45° en A i 60° en B, i amb una mitjana de 60 mm des de C. Aquest tauler segueix el croquis i la resolució de la pàgina 23. L’enunciat imprès repeteix les dades de la pàgina 20, exercici 2.',[
 'Sobre la base provisional AB₀, les guies de 45° i 60° es tallen en C₀. Troba M₀, el punt mitjà d’AB₀.',
 'Des de M₀, en direcció a C₀, marca U a 60 mm amb Copia un radi. La paral·lela a la base per U talla la guia de 45° en C.',
 'La paral·lela a B₀C₀ per C talla la base en B. Dibuixa els tres costats. El triangle obtingut és semblant al provisional i la seva mitjana fa 60 mm.'
],()=>{
 const k=2.7,a=G(207,384,'A'),b0=G(350,384,'B₀'),r=ray(a,0,'r'),s=ray(a,45,'45°'),t=ray(b0,120,'60°');
 const c0=first(s,t),m=mid(a,b0),u=add(m,mul(unit(v(m,c0)),60*k)),c=first(s,para(r,u)),b=first(r,para(line(b0,c0),c));
 return picks([a,b0,r,s,t,...sampleMillimetres(k,45,43,['m · 60',60])],sideTargets(a,b,c));
});

practice('p32-01',9,'Construeix els cinc triangles ABC, BCD, CDE, DEF i BDG seguint la resolució de la pàgina 33. Al primer, A = 75°, B = 30° i l’altura de C fa 45 mm. Al segon, l’altura de D sobre BC fa 35 mm i la mitjana de B fa 70 mm. Al tercer, les mitjanes de C i D fan 54 i 63 mm. Al quart, les altures d’E sobre DF i de F sobre DE fan 70 i 60 mm. A l’últim, BGD = 105° i l’altura de G sobre BD fa 20 mm.',[
 'Per A, copia l’altura de 45 mm sobre una perpendicular a la base. La paral·lela per la marca talla la guia de 75° en C. Traça per C la paral·lela al segment inclinat de la mostra de 30° per trobar B a la base. Dibuixa AB, AC i BC.',
 'El punt mitjà M de CD és en una paral·lela a 17,5 mm de BC, al costat oposat a A. Talla-la amb el cercle de centre B i radi 70 mm. Tria el tall més proper a C i reflecteix C respecte de M per obtenir D. Dibuixa BD i CD.',
 'Triseca les mostres de 54 i 63 mm. El baricentre de CDE és al tall dels cercles de centres C i D i radis 2/3 de les mitjanes respectives, al costat de CD oposat a B. Des del punt mitjà de CD, porta tres vegades amb el compàs la distància fins al baricentre, en la mateixa direcció, per trobar E. Dibuixa CE i DE.',
 'DF és tangent a la circumferència de centre E i radi 70 mm. Fes servir el cercle de diàmetre DE per obtenir els contactes. Talla les tangents des de D amb la paral·lela a DE situada a 60 mm al costat oposat a C. Tria F més proper a E i dibuixa DF i EF.',
 'Copia l’angle de 105° sobre D→B per construir l’arc al costat oposat a C. Talla’l amb la paral·lela a BD situada a 20 mm del mateix costat. Tria G més proper a B i dibuixa BG i DG.'
],()=>{
 const k=2.7,a=G(200,443,'A'),r=ray(a,0,'r'),guide=ray(a,75,'75°');
 const c=first(guide,offsetLine(r,a,45*k,p=>p.y<a.y)),b=first(r,ray(c,150)),bc=seg(b,c);
 const m=meet(offsetLine(bc,c,17.5*k,oppositeSide(bc,a)),cir(b,70*k)).sort(nearer(c))[0],d=reflect(c,m),cd=seg(c,d);
 const g0=meet(cir(c,36*k),cir(d,42*k)).find(oppositeSide(cd,b)),md=mid(c,d),e=add(md,mul(v(md,g0),3)),de=seg(d,e);
 const f=tang(cir(e,70*k),d).map(t=>first(t,offsetLine(de,e,60*k,oppositeSide(de,c)))).sort(nearer(e))[0];
 const bd=seg(b,d),g=meet(angleArc(d,b,105),offsetLine(bd,b,20*k,oppositeSide(bd,c))).sort(nearer(b))[0];
 const o=G(668,330,'Vβ'),s=add(o,mul(norm(ray(o,150)),76)),h=G(601,330);
 const lengths=sampleMillimetres(k,510,25,['hC · 45',45],['hD · 35',35],['70 mm',70],['mC · 54',54],['mD · 63',63],['hF · 60',60],['hG · 20',20]);
 return picks([a,r,guide,o,seg(o,h,'β₁'),seg(o,s,'β₂'),...angleSample(105,585,455),...lengths],
  seg(a,b),seg(a,c),bc,bd,cd,seg(c,e),de,seg(d,f),seg(e,f),seg(b,g),seg(d,g));
}, {requiresArc:true});

practice('p34-01',13,'Reconstrueix la figura de sis triangles de la pàgina 34, segons la resolució. ABC: AB = 55 mm, ACB = 60° i altura d’A sobre BC de 48 mm. ACG: circumradi de 35 mm i CAG = 45°. BCD: mitjanes de C i B de 60 i 51 mm. CDE: angle CDE = 30° i mitjana de D de 77 mm. CEF: angle CFE = 30° i mitjana de F de 50 mm. DEH: angle EDH = 60° i radi inscrit de 20 mm.',[
 'Per obtenir C, traça l’arc de 60° sobre A→B i les tangents des de B a la circumferència de centre A i radi 48 mm. Tria el tall de l’arc i una tangent que té la projecció dins del segment AB. Dibuixa AC i BC.',
 'Per a ACG, el circumcentre O és al tall dels cercles de radi 35 mm amb centres A i C. Tria O al costat oposat a B respecte d’AC. Traça la circumferència de centre O. Per A, fes la perpendicular a AC. Marca on talla la circumferència de 48 mm al costat d’O i usa aquest punt per bisecar l’angle recte. La bisectriu talla la circumferència de centre O en G, a més d’A. Dibuixa AG i CG.',
 'Per obtenir D, troba el baricentre de BCD amb els 2/3 de les mostres de 60 i 51 mm, amb centre C i B respectivament. Tria’l al costat de BC oposat a A. A la recta del punt mitjà de BC al baricentre, triplica amb el compàs la distància fins al baricentre. Dibuixa BD i CD.',
 'En D, construeix el traç de DE: fes un equilàter sobre CD al costat oposat a B i biseca l’angle en D. El punt mitjà de CE és a 77 mm de D i sobre la paral·lela a DE pel punt mitjà de CD. Reflecteix-hi C per obtenir E al costat de CD oposat a B. Dibuixa CE i DE.',
 'Per a CEF, copia la mostra de 30° sobre C→E per fer l’arc al costat oposat a D. Talla’l amb el cercle de radi 50 mm amb centre al punt mitjà de CE. Tria F més proper a E i dibuixa CF i EF.',
 'Per a DEH, fes un equilàter sobre DE al costat oposat a C per obtenir el traç de DH. Biseca l’angle en D i talla la bisectriu amb la paral·lela a DE a 20 mm, al costat de DH. És l’incentre I. Dibuixa el cercle inscrit i la tangent des d’E diferent de DE; talla DH en H. Dibuixa DH i EH.'
],()=>{
 const k=3,a=G(225,440,'A'),b=G(225+55*k,440,'B'),ab=seg(a,b,'AB');
 const c=tang(cir(a,48*k),b).flatMap(l=>meet(l,angleArc(a,b,60))).find(p=>p.x>a.x+EPS&&p.x<b.x-EPS),ac=seg(a,c),bc=seg(b,c);
 const o=meet(cir(a,35*k),cir(c,35*k)).find(oppositeSide(ac,b));
 const n=offsetPoint(ac,a,48*k,oppositeSide(ac,b)),g=meet(bis(a,c,n),cir(o,35*k)).find(p=>dist(p,a)>EPS);
 const j=meet(cir(c,40*k),cir(b,34*k)).find(oppositeSide(bc,a)),mb=mid(b,c),d=add(mb,mul(v(mb,j),3)),cd=seg(c,d);
 const de0=bis(d,c,eqThird(d,c,1));
 const e=meet(para(de0,mid(c,d)),cir(d,77*k)).map(m=>reflect(c,m)).find(oppositeSide(cd,b)),de=seg(d,e),ce=seg(c,e);
 const f=meet(angleArc(c,e,30),cir(mid(c,e),50*k)).sort(nearer(e))[0];
 const u=[eqThird(d,e,1),eqThird(e,d,1)].find(oppositeSide(de,c)),dh=line(d,u);
 const i=first(bis(d,e,u),offsetLine(de,d,20*k,oppositeSide(de,c)));
 const h=first(tang(cir(i,20*k),e).find(l=>!sameLine(l,de)),dh);
 const lengths=sampleMillimetres(k,18,34,['hA · 48',48],['R · 35',35],['mC · 60',60],['mB · 51',51],['mD · 77',77],['r · 20',20],['mF · 50',50]);
 return picks([a,b,ab,...lengths,...angleSample(60,595,363,'α'),...angleSample(30,595,436,'β')],
  ac,bc,seg(a,g),seg(c,g),seg(b,d),cd,ce,de,seg(c,f),seg(e,f),seg(d,h),seg(e,h));
}, {requiresArc:true});

const arcLesson=construct('Arc capaç de 60°','Construeix la circumferència que conté l’arc capaç de 60° sobre AB, al costat de dalt. Es dona la tangent t en A, que fa 60° amb AB.', 'arc', [
 'El radi per A és perpendicular a la tangent t. Traça aquesta perpendicular per A.',
 'El centre ha d’estar a la mateixa distància d’A i B. Traça la mediatriu d’AB i marca on talla la perpendicular.',
 'Traça la circumferència d’aquest centre que passa per A. En completar el repte, es ressaltarà només l’arc buscat.'
],()=>{const a=G(253,295,'A'),b=G(469,295,'B'),ab=seg(a,b,'AB'),t=ray(a,-60,'t'),arc=angleArc(a,b,60);return {...picks([a,b,ab,t],cir(arc.c,arc.r)),illustration:arc};});
// Keep the two dossiers separate (including their progress), while sharing the board engine.
const extensionFactory=typeof document==='undefined'?require('./extension.js'):makeExtension;
const extension=extensionFactory({pt,seg,line,cir,dist,mid,med,perp,para,meet,first,add,mul,v,dot,cross,unit,ort,ld,same,fixed,either,samplesAt});
const extensionBoards=extension.boards,extensionCatalog=extension.catalog,extensionLessons=extension.lessons;
Object.assign(T,extension.newTools);Object.assign(symbols,extension.newSymbols);
const lessonBoards=Object.fromEntries(extensionLessons.map(l=>[l.id,l]));
const allBoards={...practiceBoards,...extensionBoards,...lessonBoards};
if(typeof document==='undefined'){module.exports={T,levels,pt,line,cir,seg,dist,mid,med,perp,para,bis,meet,same,diameter,triCenters,eqThird,trisect,tang,radical,parab,angleArc,sourceAngles,arcLesson,practiceBoards,extensionBoards,extensionCatalog,extensionLessons,extensionTools:extension.newTools,extensionSymbols:extension.newSymbols,boardView,boardZoom,constructionOutputs};}
else {
const $=id=>document.getElementById(id);
const on=(id,fn)=>$(id).addEventListener('click',fn);
const NS='http://www.w3.org/2000/svg';
const key='compas-progress-v1';
function readSave(){try{const p=JSON.parse(localStorage.getItem(key));return p&&typeof p==='object'?p:{};}catch{return {};}}
const saved=readSave();
let autoIntersections=saved.autoIntersections!==false;
let unlocked=Number.isInteger(saved.unlocked)?Math.min(levels.length,Math.max(0,saved.unlocked)):0;
let stage=Math.min(unlocked,Number.isInteger(saved.stage)?Math.max(0,saved.stage):unlocked), state, objects, active, picked, marks, hintNo, done, history, seq;
let sessions={};
let view=boardView(1),panMode=false,drag=null,keyboardPoint=null;
let arcHits=[],arcChoices=[],arcSource=null,arcPreview=null;
function resetArc(){arcHits=[];arcChoices=[];arcSource=null;arcPreview=null;}
const angleLabel=deg=>new Intl.NumberFormat('ca',{maximumFractionDigits:2}).format(deg)+'°';
let courseStage=stage;
const practiceIds=Object.keys(allBoards);
const extensionIds=Object.keys(extensionBoards);
const arcStage=levels.length+1;
const practiceFirst=arcStage+1;
const practiceIndex=id=>practiceFirst+practiceIds.indexOf(id);
const inPractice=()=>stage>=practiceFirst;
const inArcLesson=()=>stage===arcStage;
const practiceId=()=>practiceIds[stage-practiceFirst];
const inExtensionLesson=()=>inPractice()&&Boolean(lessonBoards[practiceId()]);
const inExtension=()=>inPractice()&&Boolean(extensionBoards[practiceId()]||lessonBoards[practiceId()]);
const isOptionalPractice=()=>inPractice()&&!inExtensionLesson();
const current=()=>inPractice()?allBoards[practiceId()]:inArcLesson()?arcLesson:levels[stage];
let earnedArc=saved.earnedArc===true;
let extensionUnlocked=Number.isInteger(saved.extensionUnlocked)?clamp(saved.extensionUnlocked,0,extensionLessons.length):0;
const availablePractice=board=>board.lesson?board.index<=extensionUnlocked:board.allTools||(unlocked>=board.min&&(!board.requiresArc||earnedArc));
const catalog=typeof compasCatalog==='undefined'?[]:compasCatalog;
const completedPractice=new Set(Array.isArray(saved.practice)?saved.practice.filter(id=>practiceBoards[id]||extensionBoards[id]):[]);
const free=()=>stage===levels.length;
let selectedPractice=String(saved.selectedPractice||Object.keys(practiceBoards)[0]||'');
let selectedExtension=String(saved.selectedExtension||extensionIds[0]||'');
let extensionStage=Number.isInteger(saved.extensionStage)?clamp(saved.extensionStage,0,Math.min(extensionUnlocked,extensionLessons.length-1)):Math.min(extensionUnlocked,extensionLessons.length-1);
function persist(){try{localStorage.setItem(key,JSON.stringify({unlocked,stage:courseStage,earnedArc,autoIntersections,practice:[...completedPractice],selectedPractice,selectedExtension,extensionUnlocked,extensionStage,area:inExtensionLesson()?'extensionLesson':inExtension()?'extensionPractice':'course'}));}catch{/* File views and private tabs can disable storage. */}}
T.point=tool('Punt lliure','',['Toca el tauler per posar un punt. Amb el teclat, enfoca el tauler, mou el cursor amb les fletxes i prem Retorn.'],()=>[]);
const chapter=i=>i<5?'Fonaments':i<12?'Polígons i llocs geomètrics':i<15?'Tangències i potència':'Còniques';
const activeTools=()=>{
 if(inExtension()){
  const limit=inExtensionLesson()?current().index:extensionUnlocked;
  return [...new Set([...base,...levels.map(l=>l.reward),'arc','point',...extensionLessons.slice(0,limit).map(l=>l.reward)])];
 }
 const limit=inArcLesson()?8:Math.min(unlocked,stage);
 const earned=levels.slice(0,limit).map(l=>l.reward);
 return [...base,...earned,...(earnedArc&&stage>=8&&!inArcLesson()?['arc']:[]),...(free()||state.freePointLine?['point']:[]),...(free()?extensionLessons.slice(0,extensionUnlocked).map(l=>l.reward):[])];
};

function fresh(){return free()?{given:[G(253,280,'A'),G(468,247,'B')],need:0}:current().make();}
function addInitial(){state=fresh();seq=0;objects=state.given.map(o=>({...o,id:++seq,initial:true}));history=[];picked=[];resetArc();marks=[];hintNo=0;done=false;active=stage===0?'circle':free()||state.freePointLine?'point':'line';}
function status(s='',ok=false){
 const f=$('feedback');f.textContent=s;f.classList.toggle('ok',ok);
 if(ok&&!isOptionalPractice())f.prepend(toolSymbol(current().reward));
}
function remember(){sessions[stage]={state,objects:[...objects],history:[...history],seq,hintNo,active,marks:[...marks],done};}
function go(i,move=false){
 const board=allBoards[practiceIds[i-practiceFirst]];
 if(i<0||(i<arcStage?i>unlocked:i===arcStage?unlocked<8:!board||!availablePractice(board)))return;
 if(objects)remember();stage=i;
 const old=sessions[i]; if(old){({state,objects,history,seq,hintNo,active,marks,done}=old);picked=[];}else addInitial();
 if(!inPractice()&&!inArcLesson())courseStage=stage;
 else if(inExtensionLesson())extensionStage=current().index;
 else if(inExtension())selectedExtension=practiceId();
 else if(inPractice())selectedPractice=practiceId();
 resetArc();resetView();persist();showLevel();if(move){$('title').setAttribute('tabindex','-1');$('title').focus({preventScroll:true});$('title').scrollIntoView({block:'nearest'});}
}
function showLevel(){
 const l=current();const info=isOptionalPractice()?(inExtension()?extensionCatalog:catalog).find(row=>row.id===l.id):null;
 $('unit').textContent=free()?'TALLER OBERT':inExtensionLesson()?'AMPLIACIÓ · REPTE '+(l.index+1)+' DE '+extensionLessons.length:inPractice()?(inExtension()?'ESCALA I EQUIVALÈNCIA':'PRÀCTICA')+' · PÀGINA '+info.page+' · EXERCICI '+info.exercise:inArcLesson()?'REPTE D’EINA · ARC CAPAÇ':chapter(stage).toUpperCase()+' · REPTE '+(stage+1)+' DE '+levels.length;
 $('title').textContent=free()?'Taller lliure':isOptionalPractice()?info.title:l.title;
 $('goal').textContent=free()?'Combina totes les eines que has guanyat. Afegeix punts lliures i prova les teves pròpies construccions.':l.goal;
 document.querySelector('.auto-note').hidden=free();$('hint').hidden=free();$('next').textContent=inExtensionLesson()?(l.index===extensionLessons.length-1?'Obre la pràctica del dossier':'Repte següent'):inArcLesson()?'Continua el curs':stage===7&&!earnedArc?'Repte de l’arc de 60°':stage===levels.length-1?'Obre el taller lliure':'Repte següent';
 status(done?successText():'',done);render();
}
function successText(){return isOptionalPractice()?'Repte de pràctica completat! '+(current().result?current().result+' ':'')+'No desbloqueja cap eina nova.':'Construcció correcta! Eina desbloquejada: '+T[current().reward].name+'.';}
function node(tag,attrs={},label=''){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(label)e.textContent=label;return e;}
function toolSymbol(key){
 const [result,guide,points]=symbols[key];
 const svg=node('svg',{viewBox:'0 0 24 24',class:'tool-symbol','aria-hidden':'true',focusable:'false'});
 if(guide)svg.append(node('path',{d:guide,class:'tool-guide'}));
 if(result)svg.append(node('path',{d:result}));
 points.forEach(([x,y,r=1.65])=>svg.append(node('circle',{cx:x,cy:y,r})));
 return svg;
}
function htmlButton(label,fn,opts={}){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;if(opts.disabled)b.disabled=true;return b;}
function name(o){return o.n;}
function nextName(o){if(o.k==='p'){let n=1;while(objects.some(a=>a.n==='P'+n))n++;return 'P'+n;}const prefix={s:'s',l:'r',c:'c',a:'arc'}[o.k];let n=1;while(objects.some(a=>a.n===prefix+n))n++;return prefix+n;}
function classes(o,base){return [base,o.initial?'start':'',o.automatic?'automatic':'',marks.includes(o.id)?'win':'',picked.includes(o.id)?'selected':''].filter(Boolean).join(' ');}
function clip(l){const d=norm(l),a=l.a;let lo=-1e9,hi=1e9;for(const [q,b,m] of [[a.x,d.x,W],[a.y,d.y,H]]){if(Math.abs(b)<EPS){if(q<0||q>m)return [];continue;}const t1=(0-q)/b,t2=(m-q)/b;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}return lo>hi?[]:[add(a,mul(d,lo)),add(a,mul(d,hi))];}
function renderBoard(){
 const g=$('drawing');g.replaceChildren();
 // Extra intersections can be close to the labels of existing traces.
 // Keep their compact labels clear of previously placed labels when possible.
 const labelBoxes=[];
 const labelWidth=(name,size)=>Math.max(size*.6,name.length*size*.62);
 const box=(name,x,y,size)=>({x,y:y-size,w:labelWidth(name,size),h:size+4});
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 const recordLabel=(name,x,y,size)=>labelBoxes.push(box(name,x,y,size));
 function pointLabel(o,size){
  const usual={x:o.x>W-50?o.x-34:o.x+9,y:o.y<24?o.y+23:o.y-11};
  if(!o.automatic||o.x<0||o.y<0||o.x>W||o.y>H)return usual;
  const w=labelWidth(o.n,size),candidates=[usual,{x:o.x+9,y:o.y+21},{x:o.x-w-10,y:o.y-11},{x:o.x-w-10,y:o.y+21},{x:o.x+12,y:o.y-26},{x:o.x-w-12,y:o.y-26}];
  const score=p=>{const b=box(o.n,p.x,p.y,size);return (b.x<3||b.y<3||b.x+b.w>W-3||b.y+b.h>H-3?1e6:0)+labelBoxes.reduce((s,q)=>s+overlap(b,q),0);};
  return candidates.reduce((best,p)=>score(p)<score(best)?p:best,usual);
 }
 for(const o of objects.filter(o=>o.k!=='p')){
  const cls=classes(o,'shape');
  let labelAt;
  if(o.k==='a'){
   g.append(node('path',{d:'M'+o.a.x+' '+o.a.y+' A'+o.r+' '+o.r+' 0 '+(o.deg<90?1:0)+' 1 '+o.b.x+' '+o.b.y,class:cls}));
   labelAt=add(o.c,mul(ort(unit(v(o.a,o.b))),-o.r));
  } else if(o.k==='c'){g.append(node('circle',{cx:o.c.x,cy:o.c.y,r:o.r,class:cls}));const n=o.id%5,angle=[-.54,-1.24,.15,-2.14,.86][n];labelAt=add(o.c,mul(pt(Math.cos(angle),Math.sin(angle)),o.r));}
  else {const pp=o.k==='s'?[o.a,o.b]:clip(o);if(pp.length<2)continue;const [a,b]=pp;g.append(node('line',{x1:a.x,x2:b.x,y1:a.y,y2:b.y,class:cls+(o.n==='aux'?' ghost':'')}));labelAt=add(a,mul(v(a,b),o.k==='s'?.53:[.13,.77,.24,.84][o.id%4]));}
  if(o.n){const x=Math.min(W-45,Math.max(9,labelAt.x+9)),y=Math.min(H-9,Math.max(18,labelAt.y-8));g.append(node('text',{x,y,class:'shlabel'+(o.initial?' starttext':'')},o.n));recordLabel(o.n,x,y,17);}
 }
 for(const o of objects.filter(o=>o.k==='p')){
  g.append(node('circle',{cx:o.x,cy:o.y,r:o.initial?7:o.automatic&&!marks.includes(o.id)?4.9:6.5,class:classes(o,'point')}));
  const compact=o.automatic&&!marks.includes(o.id),size=compact?17:21,p=pointLabel(o,size);
  g.append(node('text',{x:p.x,y:p.y,class:'ptlabel'+(o.initial?' starttext':'')+(compact?' automatic-label':'')},o.n));recordLabel(o.n,p.x,p.y,size);
 }
 const preview=arcSource||arcPreview;
 if(active==='arc'&&preview&&!done){
  const {origin,u,w,deg}=preview,r=32/view.zoom;
  const a=add(origin,mul(u,r)),b=add(origin,mul(w,r));
  const sweep=cross(u,w)>0?1:0;
  g.append(node('path',{d:'M'+origin.x+' '+origin.y+' L'+a.x+' '+a.y+' A'+r+' '+r+' 0 0 '+sweep+' '+b.x+' '+b.y+' Z',class:'angle-preview'}));
  const label=add(origin,mul(unit(add(u,w)),(r+20/view.zoom)));
  g.append(node('text',{x:label.x,y:label.y,'text-anchor':'middle',class:'ptlabel angle-preview-label'},angleLabel(deg)));
 }
 if(keyboardPoint&&active==='point'&&!panMode&&!done){
  const {x,y}=keyboardPoint,r=7/view.zoom;
  g.append(node('path',{d:'M'+(x-r)+' '+y+'h'+(2*r)+' M'+x+' '+(y-r)+'v'+(2*r),class:'keyboard-marker'}));
 }
}
function updateViewport(){
 const svg=$('plane');
 svg.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '));
 svg.classList.toggle('panning',panMode);
 $('zoomValue').textContent=Math.round(view.zoom*100)+'%';
 $('zoomIn').disabled=view.zoom>=4;
 $('zoomOut').disabled=view.zoom<=1;
 $('zoomReset').disabled=view.zoom<=1;
 $('pan').disabled=view.zoom<=1;
 $('pan').setAttribute('aria-pressed',String(panMode));
}
function resetView(){view=boardView(1);panMode=false;drag=null;keyboardPoint=null;updateViewport();}
function changeZoom(factor){
 view=boardZoom(view,view.zoom*factor);
 if(view.zoom===1){panMode=false;drag=null;}
 keyboardPoint=null;updateViewport();renderBoard();
}
function renderRoute(){
 $('progress').value=unlocked;$('progress').max=levels.length;$('progressLabel').textContent=unlocked+' / '+levels.length+' superats';
 const n=$('levels');n.replaceChildren();
 [...levels,{title:'Taller lliure'}].forEach((l,i)=>{const b=htmlButton('',()=>{go(i,true);if(matchMedia('(max-width:780px)').matches)$('route').open=false;},{disabled:i>unlocked});const no=document.createElement('b');no.textContent=i===levels.length?'✦':i<unlocked?'✓':String(i+1).padStart(2,'0');const t=document.createElement('span');t.textContent=l.title;b.append(no,t);if(i===stage)b.setAttribute('aria-current','step');if(i<unlocked)b.classList.add('done');n.append(b);
 if(i===7){
  const lesson=htmlButton('',()=>{go(arcStage,true);if(matchMedia('(max-width:780px)').matches)$('route').open=false;},{disabled:unlocked<8});
  const no=document.createElement('b');no.textContent=earnedArc?'✓':'8b';const label=document.createElement('span');label.textContent='Arc capaç de 60°';
  lesson.append(no,label);if(inArcLesson())lesson.setAttribute('aria-current','step');if(earnedArc)lesson.classList.add('done');n.append(lesson);
 }
 });
}
function renderPractice(){
 const menu=$('practiceCatalog');menu.replaceChildren();
 const summary=$('practice').querySelector('summary');
 summary.textContent='Pràctica · '+Object.keys(practiceBoards).filter(id=>completedPractice.has(id)).length+'/'+Object.keys(practiceBoards).length+' fets';
 for(const item of catalog){
  const option=document.createElement('option');
  const board=practiceBoards[item.id];
  const status=completedPractice.has(item.id)?'✓ ':board&&availablePractice(board)?'':board?'🔒 ':'· ';
  option.value=item.id;option.textContent=status+'P. '+item.page+' · '+item.exercise+' · '+item.title;menu.append(option);
 }
 if(catalog.some(row=>row.id===selectedPractice))menu.value=selectedPractice;
 const info=catalog.find(row=>row.id===menu.value);
 const button=$('openPractice');$('backCourse').hidden=!inPractice()||inExtension();button.disabled=true;
 if(!info){$('practiceInfo').textContent='El catàleg no està disponible.';return;}
 const board=practiceBoards[info.id];
 let detail;
 if(board){
  detail=unlocked<board.min?'Supera el nivell '+board.min+' del curs per jugar-hi.':board.requiresArc&&!earnedArc?'Completa el repte de l’arc capaç de 60° per obtenir l’eina.':completedPractice.has(info.id)?'Ja l’has completat. El pots repetir.':'Disponible per jugar.';
 }else detail=info.difficulty==='En revisió'?'Dades pendents de revisar.':'Encara no és jugable.';
 $('practiceInfo').textContent=info.difficulty+' · '+detail+' Eines: '+info.tools.join(', ')+'.'+(!board?' '+info.note:'');
 button.disabled=!board||!availablePractice(board);
}
function renderExtension(){
 const route=$('extensionLevels');route.replaceChildren();
 $('extensionProgress').textContent=extensionUnlocked+' / '+extensionLessons.length+' construccions bàsiques';
 $('extensionProgressBar').max=extensionLessons.length;$('extensionProgressBar').value=extensionUnlocked;
 for(const l of extensionLessons){
  const button=htmlButton('',()=>{go(practiceIndex(l.id),true);if(matchMedia('(max-width:780px)').matches)$('extension').open=false;},{disabled:l.index>extensionUnlocked});
  const no=document.createElement('b');no.textContent=l.index<extensionUnlocked?'✓':String(l.index+1).padStart(2,'0');
  const label=document.createElement('span');label.textContent=l.title;
  button.id='extension-level-'+l.index;button.append(no,label,toolSymbol(l.reward));
  if(l.index<extensionUnlocked)button.classList.add('done');
  if(inExtensionLesson()&&current().id===l.id)button.setAttribute('aria-current','step');
  route.append(button);
 }
 $('resumeExtension').textContent=extensionUnlocked===0?'Comença l’itinerari':extensionUnlocked===extensionLessons.length?'Repassa l’última construcció':'Continua l’itinerari';
 const menu=$('extensionCatalog');menu.replaceChildren();
 $('extension').querySelector('summary').textContent='Escales, proporcions i equivalència · '+extensionUnlocked+'/'+extensionLessons.length+' superats';
 for(const item of extensionCatalog){
  const option=document.createElement('option');
  option.value=item.id;option.textContent=(completedPractice.has(item.id)?'✓ ':'')+'P. '+item.page+' · '+item.exercise+' · '+item.title;menu.append(option);
 }
 if(extensionBoards[selectedExtension])menu.value=selectedExtension;
 const info=extensionCatalog.find(row=>row.id===menu.value);
 $('extensionPracticeProgress').textContent=extensionIds.filter(id=>completedPractice.has(id)).length+'/'+extensionIds.length+' exercicis fets';
 $('extensionInfo').textContent=info?(completedPractice.has(info.id)?'Ja l’has completat. El pots repetir. ':'Disponible des del principi. ')+'Totes les eines del curs i les de l’ampliació que hagis guanyat són disponibles. Eines suggerides: '+info.tools.join(', ')+'.':'';
 $('openExtension').disabled=!info;
 $('backExtension').hidden=!inExtension();
}
function accept(o,k){return k==='t'?o.k!=='p':k==='l'?isLine(o):o.k===k;}
function renderIntersectionMode(){
 $('autoIntersections').checked=autoIntersections;
 const note=autoIntersections?'Els punts de tall dels nous traços apareixen automàticament.':'Marca els punts de tall amb l’eina Intersecció.';
 if($('intersectionNote').textContent!==note)$('intersectionNote').textContent=note;
}
function renderControls(){
 renderIntersectionMode();
 const g=$('tools');g.replaceChildren();
 const avail=activeTools();$('toolCount').textContent=avail.length+' disponibles';
 avail.forEach(k=>{const b=htmlButton(T[k].name,()=>choose(k),{disabled:done});b.prepend(toolSymbol(k));b.id='tool-'+k;b.setAttribute('aria-pressed',String(k===active));g.append(b);});
 const askingForAngle=active==='arc'&&!arcSource&&arcChoices.length>1;
 const choices=$('arcChoices');choices.replaceChildren();choices.hidden=!askingForAngle;
 if(askingForAngle)arcChoices.forEach(o=>{
  const button=htmlButton('Copia '+angleLabel(o.deg),()=>{
   arcSource=o;arcPreview=null;status();render(false);$('instruction').focus({preventScroll:true});
  });
  const preview=()=>{arcPreview=o;renderBoard();};
  const clear=()=>{if(arcPreview===o){arcPreview=null;renderBoard();}};
  button.addEventListener('focus',preview);
  button.addEventListener('pointerenter',preview);
  button.addEventListener('pointerleave',clear);
  button.addEventListener('blur',clear);
  choices.append(button);
 });
 const t=T[active];
 for(const id of ['toolHelp','toolHelpCurrent'])$(id).setAttribute('aria-label','Ajuda de l’eina: '+t.name);
 $('instruction').textContent=done?'Repte superat. Pots avançar o tornar-lo a fer.':askingForAngle?'Els traços formen dos angles. Tria quin vols copiar, o desfés la selecció i toca les dues branques al tauler.':t.name+': '+(active==='arc'&&arcSource?'Angle copiat: '+angleLabel(arcSource.deg)+'. ':'')+t.steps[picked.length]+(picked.length?' ('+picked.map(i=>name(objects.find(o=>o.id===i))).join(', ')+')':'');
 $('undo').disabled=done||(!history.length&&!picked.length);
 $('advance').hidden=!done||isOptionalPractice();
 const buttons=$('objects');buttons.replaceChildren();
 if(!done&&t.types&&!askingForAngle){const eligible=objects.filter(o=>accept(o,t.types[picked.length]));if(!eligible.length){buttons.textContent='Encara no hi ha cap element adequat per a aquest pas.';}
  eligible.forEach(o=>{const b=htmlButton(o.n,()=>select(o));b.id='obj-'+o.id;b.setAttribute('aria-label',({p:'Punt',c:'Circumferència',s:'Segment',l:'Recta',a:'Arc'}[o.k])+' '+o.n);b.setAttribute('aria-pressed',String(picked.includes(o.id)));if(o.k==='p'&&(o.x<0||o.y<0||o.x>W||o.y>H)){b.title='Punt fora del tauler';b.setAttribute('aria-label','Punt '+o.n+' (fora del tauler)');}buttons.append(b);});}
 $('hints').hidden=!hintNo||free();
 if(!free()){const list=document.createElement('ol');for(const h of current().hints.slice(0,hintNo)){const li=document.createElement('li');li.textContent=h;list.append(li);}$('hints').replaceChildren(list);$('hint').disabled=done||hintNo>=current().hints.length;}
}
function render(full=true){if(full){renderRoute();renderPractice();renderExtension();}renderBoard();renderControls();}
function choose(k){if(done||!activeTools().includes(k))return;const keep=document.activeElement?.id==='tool-'+k;active=k;picked=[];resetArc();keyboardPoint=null;panMode=false;drag=null;updateViewport();status();render(false);if(keep)$('tool-'+k)?.focus();}
function create(out){
 const start=objects.length;
 for(const o of constructionOutputs(objects,out,autoIntersections))objects.push({...o,n:o.freeSeed?'U₁':nextName(o),id:++seq,initial:false});
 if(objects.length>start){history.push(objects.length-start);return true;}
 return false;
}
const repeatAllowed=()=>T[active].repeatSegments&&T[active].types[picked.length]==='s';
function select(o,tap=null){if(done)return;const t=T[active],need=t.types[picked.length];if(!accept(o,need))return;
 const stay=document.activeElement?.id==='obj-'+o.id;
 if(active==='arc'&&picked.length>=2&&!arcSource)return;
 if(picked.includes(o.id)&&!repeatAllowed()){
  if(active==='arc'){
   const i=picked.indexOf(o.id);picked=picked.slice(0,i);
   if(i<2){arcHits=arcHits.slice(0,i);arcChoices=[];arcSource=null;arcPreview=null;}
  }else picked=picked.filter(id=>id!==o.id);
  status();render(false);if(stay)$('obj-'+o.id)?.focus();return;
 }
 status();picked.push(o.id);
 if(active==='arc'&&picked.length<=2){
  arcHits.push(tap);
  if(picked.length===2){
   const [a,b]=picked.map(id=>objects.find(q=>q.id===id));
   arcChoices=sourceAngles(a,b,arcHits);
   if(!arcChoices.length){picked=[];resetArc();status('Tria dues rectes o segments que es tallin en un vèrtex i formin un angle.');}
   else if(arcChoices.length===1)arcSource=arcChoices[0];
  }
 }
 if(picked.length===t.types.length){
  const args=picked.map(i=>objects.find(o=>o.id===i));picked=[];
  const out=(active==='arc'?t.make(args[2],args[3],arcSource):t.make(...args)).filter(valid);
  resetArc();
  if(!out.length)status(active==='intersect'?'Aquests dos traços no tenen cap punt de tall únic. Tria’n uns altres.':'Amb aquests elements no es pot fer un traçat vàlid. Prova una altra selecció.');
  else if(!create(out))status(active==='intersect'?'Els punts de tall ja són al tauler.':'Aquest resultat ja és al tauler.');
  else if(updateCompletion())return;
 }
 render(false);
 if(stay){const target=$('obj-'+o.id)||$('arcChoices').querySelector('button')||$('objects').querySelector('button')||$('objectDetails').querySelector('summary');target?.focus();}
}
function geomDist(o,p){if(o.k==='p')return dist(o,p);if(o.k==='c'||o.k==='a'){const radial=unit(v(o.c,p));if(o.k==='c'||(radial&&onArc(o,add(o.c,mul(radial,o.r)))))return Math.abs(dist(o.c,p)-o.r);return Math.min(dist(p,o.a),dist(p,o.b));}const d=norm(o),u=dot(v(o.a,p),d);return o.k==='s'?dist(p,add(o.a,mul(d,Math.max(0,Math.min(dist(o.a,o.b),u))))):ld(o,p);}
function placePoint(p){
 if(state.freePointLine){
  if(objects.some(o=>o.freeSeed)){status('Ja has posat U₁. Desfés aquest punt o reinicia el repte per triar-ne un altre.');return;}
  if(ld(state.freePointLine,p)<6){status('Tria un punt fora de la recta AB.');return;}
 }
 const onLevel=Boolean(state.freePointLine);
 if(!create([{...pt(p.x,p.y),freeSeed:onLevel}])){status('Ja hi ha un punt en aquesta posició.');return;}
 if(onLevel)active='line';
 keyboardPoint=null;status();if(!updateCompletion())render(false);
}
const plane=$('plane');
plane.addEventListener('click',e=>{
 if(done||panMode||(active==='arc'&&arcChoices.length>1&&!arcSource))return;const svg=$('plane');const m=svg.getScreenCTM();if(!m)return;const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const p=q.matrixTransform(m.inverse());if(p.x<0||p.x>W||p.y<0||p.y>H)return;
 if(active==='point'){placePoint(p);return;}
 const k=T[active].types[picked.length],tol=(k==='p'?19:13)/Math.abs(m.a);
 const cand=objects.filter(o=>accept(o,k)&&(!picked.includes(o.id)||repeatAllowed())).map(o=>[o,geomDist(o,p)]).sort((a,b)=>a[1]-b[1]);
 if(cand.length&&cand[0][1]<=tol)select(cand[0][0],{point:p,deadZone:14/Math.abs(m.a)});
 else status(k==='p'?'Toca un punt marcat al tauler o selecciona’l per nom.':'Toca a prop d’un traç del tipus indicat o selecciona’l per nom.');
});
on('zoomIn',()=>changeZoom(Math.SQRT2));
on('zoomOut',()=>changeZoom(1/Math.SQRT2));
on('zoomReset',()=>{resetView();renderBoard();});
on('pan',()=>{if(view.zoom<=1)return;panMode=!panMode;drag=null;keyboardPoint=null;updateViewport();renderBoard();});
plane.addEventListener('pointerdown',e=>{
 if(!panMode||!e.isPrimary||e.button!==0)return;
 const m=plane.getScreenCTM();if(!m)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,view,scaleX:m.a,scaleY:m.d};
 plane.setPointerCapture(e.pointerId);
});
plane.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 view=boardView(view.zoom,drag.view.x-(e.clientX-drag.x)/drag.scaleX,drag.view.y-(e.clientY-drag.y)/drag.scaleY);
 updateViewport();
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])plane.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null;});
plane.addEventListener('keydown',e=>{
 const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(panMode&&direction){
  e.preventDefault();view=boardView(view.zoom,view.x+direction[0]*view.w/10,view.y+direction[1]*view.h/10);updateViewport();return;
 }
 if(panMode||active!=='point'||done)return;
 const center=pt(view.x+view.w/2,view.y+view.h/2);
 if(e.key==='Enter'||e.key===' '){e.preventDefault();placePoint(keyboardPoint||center);return;}
 if(!direction)return;
 e.preventDefault();const p=keyboardPoint||center,step=(e.shiftKey?30:8)/view.zoom;
 keyboardPoint=pt(clamp(p.x+direction[0]*step,view.x,view.x+view.w),clamp(p.y+direction[1]*step,view.y,view.y+view.h));
 renderBoard();
});
on('undo',()=>{if(done)return;status();if(picked.length){picked.pop();if(active==='arc'&&picked.length<2){arcHits=arcHits.slice(0,picked.length);arcChoices=[];arcSource=null;arcPreview=null;}}else if(history.length){objects.splice(-history.pop());updateCompletion();}render(false);});
// The help illustrations are independent of the current board. Opening and
// closing the dialog does not alter selection, progress, history or viewport.
const helpDialog=$('toolHelpDialog');
let helpOpener=null;
function openToolHelp(opener){
 const h=toolHelp[active],t=T[active];if(!h||!t)return;
 helpOpener=opener;
 $('toolHelpTitle').textContent=t.name;
 $('toolHelpDescription').textContent=h.description;
 $('toolHelpProperty').textContent=h.property;
 $('toolHelpDiagram').innerHTML=h.svg; // authored local SVG only
 const list=$('toolHelpSteps');list.replaceChildren();
 for(const step of t.steps){const li=document.createElement('li');li.textContent=step;list.append(li);}
 if(!helpDialog.open){
  if(typeof helpDialog.showModal==='function')helpDialog.showModal();
  else helpDialog.setAttribute('open','');
 }
 $('closeToolHelp').focus();
}
function closeToolHelp(){
 if(typeof helpDialog.close==='function')helpDialog.close();
 else{helpDialog.removeAttribute('open');helpOpener?.focus();}
}
on('toolHelp',()=>openToolHelp($('toolHelp')));
on('toolHelpCurrent',()=>openToolHelp($('toolHelpCurrent')));
on('closeToolHelp',closeToolHelp);on('closeToolHelpBottom',closeToolHelp);
helpDialog.addEventListener('cancel',e=>{e.preventDefault();closeToolHelp();});
helpDialog.addEventListener('close',()=>{helpOpener?.focus({preventScroll:true});helpOpener=null;});
helpDialog.addEventListener('click',e=>{
 if(e.target!==helpDialog)return;
 const b=helpDialog.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeToolHelp();
});
$('autoIntersections').addEventListener('change',e=>{
 autoIntersections=e.target.checked;
 persist();renderIntersectionMode();
});
on('restart',()=>{addInitial();resetView();showLevel();});
on('hint',()=>{if(free()||done)return;hintNo=Math.min(current().hints.length,hintNo+1);renderControls();});
function updateCompletion(){
 if(done||free())return false;
 const hits=state.check(objects);marks=hits.map(o=>o.id);
 if(hits.length<state.need){
  if(hits.length)status('Tens '+hits.length+' de '+state.need+' elements correctes.');
  return false;
 }
 done=true;picked=[];
 if(inExtensionLesson())extensionUnlocked=Math.max(extensionUnlocked,current().index+1);
 else if(inPractice())completedPractice.add(practiceId());
 else if(inArcLesson()){
  earnedArc=true;
  const illustration={...state.illustration,id:++seq,n:'Arc de 60°'};
  objects.push(illustration);marks=[illustration.id];
 }else unlocked=Math.max(unlocked,stage+1);
 persist();status(successText(),true);render();
 const target=isOptionalPractice()?$('feedback'):$('next');
 if(isOptionalPractice())target.setAttribute('tabindex','-1');
 target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});
 return true;
}
on('next',()=>{
 if(inExtensionLesson()){
  const idx=current().index+1;
  if(idx<extensionLessons.length)go(practiceIndex(extensionLessons[idx].id),true);
  else{$('extension').open=true;go(practiceIndex(extensionBoards[selectedExtension]?selectedExtension:extensionIds[0]),true);}
 }else go(inArcLesson()?Math.max(8,courseStage):stage===7&&!earnedArc?arcStage:stage+1,true);
});
$('practiceCatalog').addEventListener('change',e=>{selectedPractice=e.target.value;persist();renderPractice();$('practiceCatalog').focus();});
on('openPractice',()=>{if(practiceBoards[selectedPractice])go(practiceIndex(selectedPractice),true);});
on('backCourse',()=>go(courseStage,true));
$('extensionCatalog').addEventListener('change',e=>{selectedExtension=e.target.value;persist();renderExtension();$('extensionCatalog').focus();});
on('openExtension',()=>{if(extensionBoards[selectedExtension])go(practiceIndex(selectedExtension),true);});
on('backExtension',()=>go(courseStage,true));
on('resumeExtension',()=>{go(practiceIndex(extensionLessons[Math.min(extensionUnlocked,extensionLessons.length-1)].id),true);if(matchMedia('(max-width:780px)').matches)$('extension').open=false;});
addEventListener('keydown',e=>{if(!helpDialog.open&&e.key==='Escape'&&picked.length){picked=[];resetArc();status();render(false);}});
if(matchMedia('(max-width:780px)').matches)$('route').open=false;
if(saved.area==='extensionLesson'){$('extension').open=true;go(practiceIndex(extensionLessons[extensionStage].id));}
else if(saved.area==='extensionPractice'&&extensionBoards[selectedExtension]){$('extension').open=true;go(practiceIndex(selectedExtension));}
else go(stage);
}
