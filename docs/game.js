'use strict';
const W=720,H=510, EPS=1e-5;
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
const seg=(a,b,n='')=>line(a,b,n,true);
const norm=o=>unit(v(o.a,o.b));
const asLine=o=>o.k==='s'?line(o.a,o.b):o;
const isLine=o=>o.k==='l'||o.k==='s';
const near=(a,b)=>Math.abs(a-b)<EPS;
const ld=(l,p)=>Math.abs(cross(norm(l),v(l.a,p)));
const sameLine=(a,b)=>isLine(a)&&isLine(b)&&near(cross(norm(a),norm(b)),0)&&ld(a,b.a)<EPS;
const same=(a,b)=>a.k===b.k&&(a.k==='p'?dist(a,b)<EPS:a.k==='l'?sameLine(a,b):a.k==='c'?dist(a.c,b.c)<EPS&&near(a.r,b.r):(dist(a.a,b.a)<EPS&&dist(a.b,b.b)<EPS)||(dist(a.a,b.b)<EPS&&dist(a.b,b.a)<EPS));
const through=(p,d)=>line(p,add(p,mul(d,100)));
const perp=(l,p)=>through(p,ort(norm(l)));
const para=(l,p)=>through(p,norm(l));
const med=(a,b)=>perp(line(a,b),mid(a,b));
function bis(o,a,b){const u=unit(v(o,a)),w=unit(v(o,b)); if(!u||!w||Math.abs(cross(u,w))<EPS)return null;return through(o,unit(add(u,w)));}
const hasOn=(l,p)=>ld(l,p)<EPS&&(l.k==='l'||dot(v(l.a,p),v(l.b,p))<EPS);
function meet(a,b) {
 if(isLine(a)&&isLine(b)){const d=norm(a),e=norm(b),k=cross(d,e);if(near(k,0))return [];const p=add(a.a,mul(d,cross(v(a.a,b.a),e)/k));return hasOn(a,p)&&hasOn(b,p)?[p]:[];}
 if(a.k==='c'&&isLine(b)) return meet(b,a);
 if(isLine(a)&&b.k==='c'){const d=norm(a),m=add(a.a,mul(d,dot(v(a.a,b.c),d))),h2=b.r*b.r-dist(m,b.c)**2;
  if(h2<-EPS)return [];const h=Math.sqrt(Math.max(0,h2));return (h<EPS?[m]:[add(m,mul(d,h)),add(m,mul(d,-h))]).filter(p=>hasOn(a,p));}
 if(a.k==='c'&&b.k==='c'){const d=dist(a.c,b.c);if(d<EPS||d>a.r+b.r+EPS||d<Math.abs(a.r-b.r)-EPS)return [];const n=unit(v(a.c,b.c)),u=(a.r*a.r-b.r*b.r+d*d)/(2*d),m=add(a.c,mul(n,u)),h=Math.sqrt(Math.max(0,a.r*a.r-u*u));return h<EPS?[m]:[add(m,mul(ort(n),h)),add(m,mul(ort(n),-h))];}
 return [];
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
const symbols={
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
const fixed=(given,wanted)=>({given,check:a=>match(a,wanted),need:wanted.length});
const either=(given,options)=>({given,need:options[0].length,check:a=>options.map(w=>match(a,w)).sort((x,y)=>y.length-x.length)[0]});
const levels=[
construct('La mediatriu','Construeix la mediatriu del segment AB amb el regle i el compàs.','med',[
 'Amb el compàs, traça una circumferència de centre A que passi per B.',
 'Traça la circumferència de centre B que passa per A. Amb Intersecció, selecciona totes dues circumferències.',
 'Uneix els dos punts de tall amb l’eina Recta. Són equidistants d’A i de B.'
],()=>{const [a,b]=AB();return fixed([a,b,seg(a,b,'AB')],[med(a,b)]);}),
construct('El punt mitjà','Marca el punt mitjà del segment AB. Ara ja tens l’eina Mediatriu.','mid',[
 'Aplica Mediatriu als extrems A i B.',
 'Amb Intersecció, tria la mediatriu i el segment AB. El seu punt de tall és el punt mitjà.'
],()=>{const a=G(225,201,'A'),b=G(490,309,'B');return fixed([a,b,seg(a,b,'AB')],[mid(a,b)]);}),
construct('Perpendicular per un punt','Traça la perpendicular a la recta r que passa pel punt exterior P.','perp',[
 'Traça una circumferència de centre P que passi per A. Talla r en dos punts, un dels quals és A.',
 'Marca els dos punts de tall amb Intersecció. La seva mediatriu passa per P i és perpendicular a r.'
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
construct('Tres parts iguals','Marca els dos punts que divideixen AB en tres parts iguals. A, U₁, U₂ i U₃ són equidistants consecutivament sobre la línia auxiliar.','thirds',[
 'Uneix l’última marca U₃ amb l’extrem B amb una recta.',
 'Traça paral·leles a aquesta recta passant per U₁ i per U₂.',
 'Marca on aquestes paral·leles tallen AB. Pel teorema de Tales, els tres trossos del segment tenen la mateixa longitud.'
],()=>{const a=G(185,356,'A'),b=G(560,330,'B'),p=G(222,292,'U₁'),q=G(259,228,'U₂'),r=G(296,164,'U₃');return fixed([a,b,p,q,r,seg(a,b,'AB'),seg(a,r,'aux')],trisect(a,b));}),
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

if(typeof document==='undefined'){module.exports={T,levels,pt,line,cir,seg,dist,mid,med,perp,para,bis,meet,same,diameter,triCenters,eqThird,trisect,tang,radical,parab};}
else {
const $=id=>document.getElementById(id);
const on=(id,fn)=>$(id).addEventListener('click',fn);
const NS='http://www.w3.org/2000/svg';
const key='compas-progress-v1';
function readSave(){try{const p=JSON.parse(localStorage.getItem(key));return p&&typeof p==='object'?p:{};}catch{return {};}}
const saved=readSave();
let unlocked=Number.isInteger(saved.unlocked)?Math.min(levels.length,Math.max(0,saved.unlocked)):0;
let stage=Math.min(unlocked,Number.isInteger(saved.stage)?Math.max(0,saved.stage):unlocked), state, objects, active, picked, marks, hintNo, done, history, seq;
let sessions={};
function persist(){try{localStorage.setItem(key,JSON.stringify({unlocked,stage}));}catch{/* File views and private tabs can disable storage. */}}
const free=()=>stage===levels.length;
T.point=tool('Punt lliure','',['Toca una posició del tauler per posar-hi un punt.'],()=>[]);
const chapter=i=>i<5?'Fonaments':i<12?'Polígons i llocs geomètrics':i<15?'Tangències i potència':'Còniques';
const activeTools=()=>[...base,...levels.slice(0,Math.min(unlocked,stage)).map(l=>l.reward),...(free()?['point']:[])];
function valid(o){return o&&(o.k==='p'? Number.isFinite(o.x)&&Number.isFinite(o.y):o.k==='c'?Number.isFinite(o.r)&&o.r>EPS&&Number.isFinite(o.c.x)&&Number.isFinite(o.c.y):isLine(o)&&Number.isFinite(dist(o.a,o.b))&&dist(o.a,o.b)>EPS);}
function fresh(){return free()?{given:[G(253,280,'A'),G(468,247,'B')],need:0}:levels[stage].make();}
function addInitial(){state=fresh();seq=0;objects=state.given.map(o=>({...o,id:++seq,initial:true}));history=[];picked=[];marks=[];hintNo=0;done=false;active=stage===0?'circle':free()?'point':'line';}
function status(s='',ok=false){
 const f=$('feedback');f.textContent=s;f.classList.toggle('ok',ok);
 if(ok)f.prepend(toolSymbol(levels[stage].reward));
}
function remember(){sessions[stage]={state,objects:[...objects],history:[...history],seq,hintNo,active,marks:[...marks],done};}
function go(i,move=false){if(i>unlocked||i<0)return;if(objects)remember();stage=i;
 const old=sessions[i]; if(old){({state,objects,history,seq,hintNo,active,marks,done}=old);picked=[];}else addInitial();
 persist();showLevel();if(move){$('title').setAttribute('tabindex','-1');$('title').focus({preventScroll:true});$('title').scrollIntoView({block:'nearest'});}
}
function showLevel(){
 const l=levels[stage];$('unit').textContent=free()?'TALLER OBERT':chapter(stage).toUpperCase()+' · REPTE '+(stage+1)+' DE '+levels.length;
 $('title').textContent=free()?'Taller lliure':l.title;
 $('goal').textContent=free()?'Combina totes les eines que has guanyat. Afegeix punts lliures i prova les teves pròpies construccions.':l.goal;
 document.querySelector('.auto-note').hidden=free();$('hint').hidden=free();$('next').textContent=stage===levels.length-1?'Obre el taller lliure':'Repte següent';
 status(done?successText():'',done);render();
}
function successText(){return 'Construcció correcta! Eina desbloquejada: '+T[levels[stage].reward].name+'.';}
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
function nextName(o){if(o.k==='p'){let n=1;while(objects.some(a=>a.n==='P'+n))n++;return 'P'+n;}const prefix={s:'s',l:'r',c:'c'}[o.k];let n=1;while(objects.some(a=>a.n===prefix+n))n++;return prefix+n;}
function classes(o,base){return [base,o.initial?'start':'',marks.includes(o.id)?'win':'',picked.includes(o.id)?'selected':''].filter(Boolean).join(' ');}
function clip(l){const d=norm(l),a=l.a;let lo=-1e9,hi=1e9;for(const [q,b,m] of [[a.x,d.x,W],[a.y,d.y,H]]){if(Math.abs(b)<EPS){if(q<0||q>m)return [];continue;}const t1=(0-q)/b,t2=(m-q)/b;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}return lo>hi?[]:[add(a,mul(d,lo)),add(a,mul(d,hi))];}
function renderBoard(){
 const g=$('drawing');g.replaceChildren();
 for(const o of objects.filter(o=>o.k!=='p')){
  const cls=classes(o,'shape');
  let labelAt;
  if(o.k==='c'){g.append(node('circle',{cx:o.c.x,cy:o.c.y,r:o.r,class:cls}));const n=o.id%5,angle=[-.54,-1.24,.15,-2.14,.86][n];labelAt=add(o.c,mul(pt(Math.cos(angle),Math.sin(angle)),o.r));}
  else {const pp=o.k==='s'?[o.a,o.b]:clip(o);if(pp.length<2)continue;const [a,b]=pp;g.append(node('line',{x1:a.x,x2:b.x,y1:a.y,y2:b.y,class:cls+(o.n==='aux'?' ghost':'')}));labelAt=add(a,mul(v(a,b),o.k==='s'?.53:[.13,.77,.24,.84][o.id%4]));}
  if(o.n)g.append(node('text',{x:Math.min(W-45,Math.max(9,labelAt.x+9)),y:Math.min(H-9,Math.max(18,labelAt.y-8)),class:'shlabel'+(o.initial?' starttext':'')},o.n));
 }
 for(const o of objects.filter(o=>o.k==='p')){
  g.append(node('circle',{cx:o.x,cy:o.y,r:o.initial?7:6.5,class:classes(o,'point')}));
  g.append(node('text',{x:o.x>W-50?o.x-34:o.x+9,y:o.y<24?o.y+23:o.y-11,class:'ptlabel'+(o.initial?' starttext':'')},o.n));
 }
}
function renderRoute(){
 $('progress').value=unlocked;$('progress').max=levels.length;$('progressLabel').textContent=unlocked+' / '+levels.length+' superats';
 const n=$('levels');n.replaceChildren();
 [...levels,{title:'Taller lliure'}].forEach((l,i)=>{const b=htmlButton('',()=>{go(i,true);if(matchMedia('(max-width:780px)').matches)$('route').open=false;},{disabled:i>unlocked});const no=document.createElement('b');no.textContent=i===levels.length?'✦':i<unlocked?'✓':String(i+1).padStart(2,'0');const t=document.createElement('span');t.textContent=l.title;b.append(no,t);if(i===stage)b.setAttribute('aria-current','step');if(i<unlocked)b.classList.add('done');n.append(b);});
}
function accept(o,k){return k==='t'?o.k!=='p':k==='l'?isLine(o):o.k===k;}
function renderControls(){
 const g=$('tools');g.replaceChildren();
 const avail=activeTools();$('toolCount').textContent=avail.length+' disponibles';
 avail.forEach(k=>{const b=htmlButton(T[k].name,()=>choose(k),{disabled:done});b.prepend(toolSymbol(k));b.id='tool-'+k;b.setAttribute('aria-pressed',String(k===active));g.append(b);});
 const t=T[active];$('instruction').textContent=done?'Repte superat. Pots avançar o tornar-lo a fer.':t.name+': '+t.steps[picked.length]+(picked.length?' ('+picked.map(i=>name(objects.find(o=>o.id===i))).join(', ')+')':'');
 $('undo').disabled=done||(!history.length&&!picked.length);
 $('advance').hidden=!done;
 const buttons=$('objects');buttons.replaceChildren();
 if(!done&&t.types){const eligible=objects.filter(o=>accept(o,t.types[picked.length]));if(!eligible.length){buttons.textContent='Encara no hi ha cap element adequat per a aquest pas.';}
  eligible.forEach(o=>{const b=htmlButton(o.n,()=>select(o));b.id='obj-'+o.id;b.setAttribute('aria-label',({p:'Punt',c:'Circumferència',s:'Segment',l:'Recta'}[o.k])+' '+o.n);b.setAttribute('aria-pressed',String(picked.includes(o.id)));buttons.append(b);});}
 $('hints').hidden=!hintNo||free();
 if(!free()){const list=document.createElement('ol');for(const h of levels[stage].hints.slice(0,hintNo)){const li=document.createElement('li');li.textContent=h;list.append(li);}$('hints').replaceChildren(list);$('hint').disabled=done||hintNo>=levels[stage].hints.length;}
}
function render(full=true){if(full)renderRoute();renderBoard();renderControls();}
function choose(k){if(done||!activeTools().includes(k))return;const keep=document.activeElement?.id==='tool-'+k;active=k;picked=[];status();render(false);if(keep)$('tool-'+k)?.focus();}
function create(out){
 const start=objects.length;
 for(const o of out){if(!valid(o)||objects.some(a=>same(a,o)))continue;objects.push({...o,n:nextName(o),id:++seq,initial:false});}
 if(objects.length>start){history.push(objects.length-start);return true;}
 return false;
}
function select(o){if(done)return;const t=T[active],need=t.types[picked.length];if(!accept(o,need))return;
 const stay=document.activeElement?.id==='obj-'+o.id;
 if(picked.includes(o.id)){picked=picked.filter(id=>id!==o.id);status();render(false);if(stay)$('obj-'+o.id)?.focus();return;}
 status();picked.push(o.id);
 if(picked.length===t.types.length){
  const args=picked.map(i=>objects.find(o=>o.id===i));picked=[];
  const out=t.make(...args).filter(valid);
  if(!out.length)status(active==='intersect'?'Aquests dos traços no tenen cap punt de tall únic. Tria’n uns altres.':'Amb aquests elements no es pot fer un traçat vàlid. Prova una altra selecció.');
  else if(!create(out))status('Aquest resultat ja és al tauler.');
  else if(updateCompletion())return;
 }
 render(false);
 if(stay){const target=$('obj-'+o.id)||$('objects').querySelector('button')||$('objectDetails').querySelector('summary');target?.focus();}
}
function geomDist(o,p){if(o.k==='p')return dist(o,p);if(o.k==='c')return Math.abs(dist(o.c,p)-o.r);const d=norm(o),u=dot(v(o.a,p),d);return o.k==='s'?dist(p,add(o.a,mul(d,Math.max(0,Math.min(dist(o.a,o.b),u))))):ld(o,p);}
$('plane').addEventListener('click',e=>{
 if(done)return;const svg=$('plane');const m=svg.getScreenCTM();if(!m)return;const q=svg.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const p=q.matrixTransform(m.inverse());if(p.x<0||p.x>W||p.y<0||p.y>H)return;
 if(active==='point'){create([pt(p.x,p.y)]);status();render(false);return;}
 const k=T[active].types[picked.length],tol=(k==='p'?19:13)/Math.abs(m.a);
 const cand=objects.filter(o=>accept(o,k)&&!picked.includes(o.id)).map(o=>[o,geomDist(o,p)]).sort((a,b)=>a[1]-b[1]);
 if(cand.length&&cand[0][1]<=tol)select(cand[0][0]);
 else status(k==='p'?'Toca un punt marcat al tauler o selecciona’l per nom.':'Toca a prop d’un traç del tipus indicat o selecciona’l per nom.');
});
on('undo',()=>{if(done)return;status();if(picked.length)picked.pop();else if(history.length){objects.splice(-history.pop());updateCompletion();}render(false);});
on('restart',()=>{addInitial();showLevel();});
on('hint',()=>{if(free()||done)return;hintNo=Math.min(levels[stage].hints.length,hintNo+1);renderControls();});
function updateCompletion(){
 if(done||free())return false;
 const hits=state.check(objects);marks=hits.map(o=>o.id);
 if(hits.length<state.need){
  if(hits.length)status('Tens '+hits.length+' de '+state.need+' elements correctes.');
  return false;
 }
 done=true;picked=[];unlocked=Math.max(unlocked,stage+1);persist();status(successText(),true);
 render();$('next').focus({preventScroll:true});$('next').scrollIntoView({block:'nearest'});
 return true;
}
on('next',()=>go(stage+1,true));
addEventListener('keydown',e=>{if(e.key==='Escape'&&picked.length){picked=[];status();render(false);}});
if(matchMedia('(max-width:780px)').matches)$('route').open=false;
go(stage);
}
