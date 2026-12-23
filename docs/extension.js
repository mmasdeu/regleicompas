'use strict';
// Dossier 7–8: independent practice with all the course tools available.
// This file contains only adapted construction data, not the original PDF.
function makeExtension({pt:G,seg,line,cir,dist,mid,med,perp,para,meet,first,add,mul,v,dot,cross,unit,ort,ld,same,fixed,either,samplesAt}){
 const boards={},catalog=[];
 const P=(x,y,n='')=>G(x,y,n);
 const polygon=p=>p.map((a,i)=>seg(a,p[(i+1)%p.length]));
 const area=p=>Math.abs(p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0))/2;
 const point=(a,b,t)=>add(a,mul(v(a,b),t));
 const row=(id,page,exercise,title,goal,hints,make,tools=['Recta','Segment','Compàs','Intersecció','Copia un radi','Paral·lela'],result='')=>{
  boards[id]={id,title,min:0,allTools:true,goal,hints,make,result};
  catalog.push({id,page,exercise,title,difficulty:'Ampliació',tools,min:0,note:''});
 };
 const thales=['Dibuixa una semirecta auxiliar des del primer extrem. Transporta-hi les longituds amb el compàs.','Uneix l’última marca amb l’altre extrem de la base. Traça les paral·leles per les marques que cal projectar.'];
 const geometric=['Fes servir el teorema de l’altura: disposa les dues longituds consecutivament sobre una recta i construeix el cercle de diàmetre total.','La perpendicular pel punt de separació talla la circumferència a una distància que és la mitjana proporcional. Transporta-la amb el compàs.'];
 const ratioHints=['Aplica Tales en dos traços que es tallin: situa la primera i la segona longitud en un raig, i la tercera en l’altre.','La paral·lela al segment que uneix les longituds corresponents determina la longitud buscada.'];
 const shapeHints=['Redueix l’expressió de l’àrea a un producte de dos segments, sense necessitat de calcular-ne el valor decimal.','Construeix les longituds amb Tales o amb la mitjana proporcional, segons el cas. Tanca la figura amb Segment.'];
 const horizontal=(a)=>line(a,add(a,P(100,0)),'r');
 const start=(x=220,y=390)=>P(x,y,'O');
 const namedPoly=(ps,names)=>ps.map((a,i)=>P(a.x,a.y,names[i]));
 const givenPoly=ps=>[...ps,...polygon(ps).map((s,i)=>({...s,n:ps[i].n+ps[(i+1)%ps.length].n}))];
 const dims=(k,values)=>samplesAt(38,38,...values.map(([n,x])=>[n,x*k]));
 // Match lengths wherever the learner draws them, not only at a stored location.
 // Targets need distinct drawn segments; initial samples cannot count.
 const lengthState=(given,lengths,exampleOrigin=start())=>{
  const answer=lengths.map((l,i)=>seg(P(exampleOrigin.x,exampleOrigin.y-28*i),P(exampleOrigin.x+l,exampleOrigin.y-28*i)));
  return {given,answers:[answer],need:lengths.length,check:objects=>{
   const used=new Set();let hits=[];
   for(const l of lengths){const o=objects.find(o=>!o.initial&&o.k==='s'&&!used.has(o)&&Math.abs(dist(o.a,o.b)-l)<1e-5);if(o){used.add(o);hits.push(o);}}
   return hits;
  }};
 };
 const lengths=(k,values,out)=>()=>lengthState([...dims(k,values),start()],out.map(x=>k*x),start());
 const base=(n,k=4,x=170,y=365)=>{const a=P(x,y,'A'),b=P(x+n*k,y,'B');return {a,b,given:[a,b,seg(a,b,'AB')]};};
 const divide=(n,k,parts,extra=[])=>()=>{const {a,b,given}=base(n,k),sum=parts.reduce((s,x)=>s+x,0);let q=0;return fixed([...given,...extra],parts.slice(0,-1).map(l=>point(a,b,(q+=l)/sum)));};
 const onBase=(n,k,f)=>()=>{const {a,b,given}=base(n,k),r=horizontal(a);return fixed([...given,r],[seg(a,point(a,b,f))]);};
 // Scale bar: one initial real unit sample; mark 3 major units to the right,
 // and a one-unit counter-scale subdivided into tenths to the left.
 for(const [id,p,q] of [['d78-01',2,3],['d78-02',7,5]]){
  row(id,1,id==='d78-01'?1:2,'Escala i contraescala '+p+':'+q,
   'Amb la longitud patró u, construeix l’escala '+p+':'+q+' sobre r. Marca 1, 2 i 3 unitats a la dreta del zero O; a l’esquerra divideix una unitat de l’escala en 10 parts iguals.',
   ['Construeix una unitat gràfica de longitud (numerador/denominador)·u amb Tales. Copia-la tres vegades a la dreta i una a l’esquerra.','Divideix la contraescala en cinc parts iguals i troba’n els punts mitjans. Utilitza el zoom per veure millor les marques pròximes. '+(p<q?'És una escala de reducció.':'És una escala d’ampliació.')],
   ()=>{const o=P(235,330,'O'),sample=p<q?180:80,u=sample*p/q,gs=[o,horizontal(o),...dims(1,[['u',sample]])];return fixed(gs,[1,2,3,...Array.from({length:10},(_,i)=>-(i+1)/10)].map(t=>P(o.x+t*u,o.y)));},
   ['Compàs','Copia un radi','Recta','Paral·lela','Intersecció','Punt mitjà'],p<q?'Escala de reducció.':'Escala d’ampliació.');
 }
 row('d78-16',2,16,'Quart proporcional (tres possibilitats)','Donats a=40, b=30 i c=50 mm, construeix els tres segments diferents que poden completar una proporció amb a, b i c. Dibuixa els tres segments resultat.',ratioHints.concat('Canvia quina longitud fa de denominador: bc/a, ac/b i ab/c.'),lengths(4,[['a',40],['b',30],['c',50]],[30*50/40,40*50/30,40*30/50]));
 // Separate exercises share the answer but have distinct prescribed auxiliary
 // constructions: the hypotenuse in the altitude case, and the projection
 // in the leg case. These checks ensure two genuinely different approaches.
 row('d78-17a',2,'17a','Mitjana proporcional · altura','Construeix la mitjana proporcional de 38 i 26 mm amb el teorema de l’altura. Parteix d’A i B, i del punt H que separa les longituds. Dibuixa el cercle de diàmetre AB i el segment de l’altura.',
 geometric,()=>{const a=P(170,350,'A'),h=P(170+38*5,350,'H'),b=P(h.x+26*5,350,'B'),c=cir(mid(a,b),dist(a,b)/2);
 const t=P(h.x,h.y-Math.sqrt(38*26)*5);
 return either([a,h,b,seg(a,h,'38 mm'),seg(h,b,'26 mm'),line(a,b,'r')],[[c,seg(h,t)],[c,seg(h,P(t.x,2*h.y-t.y))]]);
 },['Cercle de diàmetre','Perpendicular','Intersecció','Segment']);
 row('d78-17b',2,'17b','Mitjana proporcional · catet','Construeix la mitjana proporcional de 38 i 26 mm amb el teorema del catet: la hipotenusa AB fa 38 mm, la projecció AH fa 26 mm. Dibuixa el cercle de diàmetre AB i el catet corresponent.',
 ['Construeix la circumferència de diàmetre AB i una perpendicular per H.','Uneix A amb un dels punts de tall. El catet mesura l’arrel del producte de la hipotenusa per la projecció.'],
 ()=>{const a=P(220,280,'A'),h=P(220+26*7,280,'H'),b=P(220+38*7,280,'B'),c=cir(mid(a,b),dist(a,b)/2),ls=meet(c,perp(line(a,b),h));return either([a,h,b,seg(a,b,'38 mm'),seg(a,h,'26 mm')],ls.map(t=>[c,seg(a,t)]));},['Cercle de diàmetre','Perpendicular','Intersecció','Segment']);
 row('d78-18',2,18,'Tercer proporcional','Troba el tercer proporcional a=45, b=24 mm, és a dir, a:b=b:x. Dibuixa x.',ratioHints,lengths(5,[['a',45],['b',24]],[24**2/45]));
 row('d78-19',3,19,'Divisió en parts proporcionals','Divideix AB=65 mm en parts proporcionals a 3, 5 i 7. Marca els dos punts de divisió.',thales,divide(65,5,[3,5,7],dims(8,[['u',1]])));
 row('d78-20',3,20,'Divisió àuria','Divideix AB=80 mm de manera que AP sigui la secció àuria (la part més llarga). Marca P al segment.',
 ['Aixeca una perpendicular en B i transporta-hi la meitat d’AB. Uneix A amb l’extrem C.','Resta de l’hipotenusa AC la longitud BC; transporta el resultat a AB des d’A.'],
 divide(80,4,[Math.sqrt(5)-1,3-Math.sqrt(5)]),['Punt mitjà','Perpendicular','Compàs','Intersecció','Copia un radi'],'AB/AP = φ = (1 + √5)/2 ≈ 1,618.');
 // Shape checks for free placements: the entire boundary must be present.
 // A given side can be reused, but the result must contain a new edge.
 function cycleState(given,examples,predicate,{n=3,allowedEdge=null}={}){
  const example=polygon(examples).filter(e=>!allowedEdge||!same(e,allowedEdge));
  const need=example.length;
  return {given,answers:[example],need,check:objects=>{
   const edges=objects.filter(e=>e.k==='s');
   const vertices=[],adj=[];
   const index=p=>{let i=vertices.findIndex(x=>dist(x,p)<1e-5);if(i<0){i=vertices.length;vertices.push(p);adj.push([]);}return i;};
   for(const e of edges){const a=index(e.a),b=index(e.b);if(a!==b){adj[a].push([b,e]);adj[b].push([a,e]);}}
   let solution=[];
   function search(path,trace){
    const last=path.at(-1),start=path[0];
    if(path.length===n){
      const closing=adj[last].find(([j])=>j===start);
      if(!closing)return false;
      const used=[...trace,closing[1]];
      if(allowedEdge&&!used.some(x=>same(x,allowedEdge)))return false;
      if(used.some(e=>!e.initial)&&predicate(path.map(i=>vertices[i]))){solution=allowedEdge?used.filter(e=>!e.initial):used;return solution.length===need;}
      return false;
    }
    for(const [j,e] of adj[last])if(j>=start&&!path.includes(j)&&search([...path,j],[...trace,e]))return true;
    return false;
   }
   for(let i=0;i<vertices.length;i++)if(search([i],[]))return solution;
   return [];
  }};
 }
 const eq=(x,y)=>Math.abs(x-y)<1e-5*Math.max(1,Math.abs(y));
 const rect=(p)=>p.length===4&&p.every((a,i)=>eq(dot(v(a,p[(i+1)%4]),v(p[(i+1)%4],p[(i+2)%4])),0))&&area(p)>1e-4;
 const square=p=>rect(p)&&p.every((a,i)=>eq(dist(a,p[(i+1)%4]),dist(p[0],p[1])));
 const iso=p=>{const ls=p.map((a,i)=>dist(a,p[(i+1)%3]));return ls.some((x,i)=>eq(x,ls[(i+1)%3]));};
 const right=p=>p.some((a,i)=>eq(dot(v(a,p[(i+1)%3]),v(a,p[(i+2)%3])),0));
 const sss=(a,b,c)=>{const u=P(0,0),w=P(a,0),z=P((a*a+c*c-b*b)/(2*a),-Math.sqrt(c*c-((a*a+c*c-b*b)/(2*a))**2));return[u,w,z];};
 const move=(p,o,k=1)=>p.map(a=>add(o,mul(a,k)));
 const exampleRect=(o,w,h)=>[o,P(o.x+w,o.y),P(o.x+w,o.y-h),P(o.x,o.y-h)];
 const exampleTri=(o,w,h,t=0)=>[o,P(o.x+w,o.y),P(o.x+t,o.y-h)];
 const squareOf=(given,A)=>{const o=start(),z=Math.sqrt(A);return cycleState([...given,o,horizontal(o)],exampleRect(o,z,z),p=>square(p)&&eq(area(p),A),{n:4});};
 const rectOf=(given,A,w=null)=>{const o=start(),width=w||Math.sqrt(A*1.5);return cycleState([...given,o,horizontal(o)],exampleRect(o,width,A/width),p=>rect(p)&&eq(area(p),A)&&(!w||p.some((a,i)=>eq(dist(a,p[(i+1)%4]),w))),{n:4});};
 const isoOf=(given,A)=>{const o=start(),w=Math.sqrt(A*2);return cycleState([...given,o,horizontal(o)],exampleTri(o,w,2*A/w,w/2),p=>iso(p)&&eq(area(p),A));};
 row('d78-21',3,21,'Triangle proporcional inscrit','Construeix un triangle de costats proporcionals a 3, 4 i 6 i de circumdiàmetre 80 mm. Dibuixa els tres costats.',
 ['Construeix un triangle auxiliar de costats 3u, 4u, 6u i la seva circumferència circumscrita.','Per Tales, redimensiona els costats amb factor 80 mm / diàmetre auxiliar. Construeix el triangle amb els costats redimensionats.'],
 ()=>{const k=4,aux=sss(6*18,4*18,3*18),D=dist(aux[0],first(med(aux[0],aux[1]),med(aux[1],aux[2])))*2,ex=move(aux,start(),80*k/D);return cycleState([...dims(k,[['diàmetre',80]]),...dims(18,[['3u',3],['4u',4],['6u',6]]).map(o=>{ // move to right
  const shift=p=>add(p,P(390,0));return o.k==='p'?{...shift(o),n:o.n}:{...o,a:shift(o.a),b:shift(o.b)};
 })],ex,p=>{const l=p.map((a,i)=>dist(a,p[(i+1)%3])).sort((a,b)=>a-b);const A=area(p);return A>0&&eq(l[0]/l[2],.5)&&eq(l[1]/l[2],4/6)&&eq(l[0]*l[1]*l[2]/(2*A),80*k);});},
 ['Compàs','Copia un radi','Circumferència circumscrita','Paral·lela','Segment']);
 row('d78-22',4,22,'Triangle rectangle equivalent al quadrat','Construeix un triangle rectangle amb un catet de 50 mm i la mateixa àrea que un quadrat de costat 36 mm.',shapeHints.concat('El segon catet és el quart proporcional que resol 50·b=2·36².'),()=>{const k=4,A=(36*k)**2,w=50*k,o=start();return cycleState([...dims(k,[['catet',50],['costat',36]]),o,horizontal(o)],exampleTri(o,w,2*A/w),p=>right(p)&&eq(area(p),A)&&p.some((a,i)=>{const b=p[(i+1)%3],c=p[(i+2)%3];return eq(dist(a,b),w)&&(eq(dot(v(a,b),v(a,c)),0)||eq(dot(v(b,a),v(b,c)),0));}));});
 const regular=(n,side,center,rot=-Math.PI/2)=>{const r=side/(2*Math.sin(Math.PI/n));return Array.from({length:n},(_,i)=>P(center.x+r*Math.cos(rot+2*Math.PI*i/n),center.y+r*Math.sin(rot+2*Math.PI*i/n)));};
 row('d78-23',4,23,'Triangle equivalent al pentàgon','Construeix un triangle amb la mateixa àrea que el pentàgon regular donat de costat 30 mm.',
 ['Descompon el pentàgon en cinc triangles amb centre comú. La seva àrea total és perímetre × apotema / 2.','Transporta cinc vegades el costat a una recta i l’apotema com a altura, o aplica una proporció equivalent. Dibuixa el triangle.'],
 ()=>{const ps=namedPoly(regular(5,30*3,P(165,165)),'ABCDE'),o=P(80,445,'O'),w=5*30*3,A=area(ps);return cycleState([...givenPoly(ps),o,horizontal(o)],exampleTri(o,w,2*A/w,w/2),p=>eq(area(p),A));});
 row('d78-24',5,24,'Rectangle equivalent al triangle','Construeix un rectangle equivalent al triangle isòsceles de base 30 mm i altura 45 mm.',shapeHints.concat('Pots conservar la base i prendre la meitat de l’altura.'),()=>{const k=4,ps=namedPoly(exampleTri(P(110,255),30*k,45*k,15*k),'ABC');return rectOf(givenPoly(ps),area(ps));});
 row('d78-25',5,25,'Quadrat equivalent al rectangle','Construeix un quadrat equivalent al rectangle donat de 50 × 35 mm.',geometric,()=>{const ps=namedPoly(exampleRect(P(75,260),50*4,35*4),'ABCD');return squareOf(givenPoly(ps),area(ps));});
 row('d78-6-1',6,1,'Divisió 5:7','Marca P sobre AB de manera que AP:PB=5:7.',thales,divide(84,4,[5,7],dims(12,[['u',1]])));
 row('d78-6-2',6,2,'Segment a escala 3:2','Sobre la recta AB, construeix AC a la dreta d’A amb longitud 3/2 d’AB.', ['Marca el punt mitjà d’AB.','Copia la meitat d’AB a continuació de B i dibuixa AC.'],onBase(54,5,1.5));
 row('d78-6-3',6,3,'Suma i quocient','Troba dos segments a i b tals que a+b=9 cm i a:b=2:1. Dibuixa’ls.',thales,lengths(30,[['suma',9],['u',1]],[6,3]));
 row('d78-6-4',6,4,'Segments proporcionals amb suma','Troba dos segments proporcionals als dos donats, amb suma de 10 cm. En el tauler s’han redibuixat les mostres en proporció 2:1.',thales,lengths(30,[['a',4],['b',2],['suma',10]],[20/3,10/3]));
 row('d78-6-5',6,5,'Segments proporcionals amb diferència','Troba dos segments proporcionals als donats amb diferència de 2 cm. Les mostres mantenen la proporció 2:1 del croquis.',ratioHints,lengths(42,[['a',5],['b',2.5],['diferència',2]],[4,2]));
 row('d78-7-1',7,1,'Cinc parts iguals','Divideix AB en cinc parts iguals. Marca les quatre divisions.',thales,divide(75,5,[1,1,1,1,1],dims(25,[['u',1]])));
 row('d78-7-2',7,2,'Tres parts segons mostres','Divideix el segment a en tres parts proporcionals a b, c i d. Les longituds són les mostres redibuixades del croquis.',thales,divide(91,4,[20,31,13],dims(3,[['b',20],['c',31],['d',13]])));
 row('d78-7-3',7,3,'Triangle semblant de perímetre 100','Construeix un triangle semblant al triangle donat de perímetre 100 mm.',
 ['Transporta els tres costats del triangle donat consecutivament sobre una recta.','Usa Tales o Homotècia per canviar el perímetre a 100 mm; uneix els vèrtexs.'],
 ()=>{const k=4,ps=namedPoly([P(75,220),P(235,220),P(125,145)],'ABC'),ls=ps.map((a,i)=>dist(a,ps[(i+1)%3])).sort((a,b)=>a-b),per=ls.reduce((s,l)=>s+l,0),o=start(),ex=ps.map(a=>add(o,mul(v(ps[0],a),100*k/per)));return cycleState([...givenPoly(ps),...dims(k,[['perímetre',100]])],ex,p=>{const l=p.map((a,i)=>dist(a,p[(i+1)%3])).sort((a,b)=>a-b);return eq(l.reduce((s,x)=>s+x,0),100*k)&&l.every((x,i)=>eq(x,ls[i]*100*k/per));});});
 row('d78-7-4',7,4,'Diferència i quocient','Troba a i b tals que a−b=0,8 cm i a:b=4:3.',ratioHints,lengths(65,[['diferència',.8],['4u',4],['3u',3]],[3.2,2.4]));
 row('d78-7-5',7,5,'Suma i diferència','Troba a i b tals que a+b=85 mm i a−b=33 mm. Dibuixa els dos segments.',
 ['Construeix la suma dels dos segments donats (a+b)+(a−b).','La meitat és a. Resta a de la suma per trobar b.'],lengths(4,[['suma',85],['diferència',33]],[59,26]));
 row('d78-7-6',7,6,'Divisió 2:3','Marca P sobre AB=57 mm perquè AP:PB=2:3.',thales,divide(57,6,[2,3],dims(20,[['u',1]])));
 row('d78-8-1',8,1,'Triangle isòsceles equivalent al polígon','Dibuixa un triangle isòsceles amb la mateixa àrea que el polígon ABCDE donat.',
 ['Transforma el pentàgon en un triangle equivalent: traça una diagonal i desplaça un vèrtex paral·lelament a la diagonal per eliminar un costat mantenint l’àrea.','Repeteix fins a obtenir un triangle. Trasllada l’àpex a la mediatriu de la base sobre una paral·lela a la base.'],
 ()=>isoOf(givenPoly(namedPoly([P(105,245),P(240,245),P(274,136),P(200,62),P(54,153)],'ABCDE')),area([P(105,245),P(240,245),P(274,136),P(200,62),P(54,153)])));
 row('d78-8-2',8,2,'Rectangle equivalent, costat fix','Construeix un rectangle equivalent al rectangle ABCD donat amb un costat de 44 mm. El croquis s’ha redibuixat amb base 55 mm i altura 32 mm.',shapeHints.concat('Si un costat nou és 44 mm, troba l’altre amb una quarta proporcional.'),
 ()=>{const ps=namedPoly(exampleRect(P(65,270),55*4,32*4),'ABCD');return rectOf([...givenPoly(ps),...dims(4,[['costat nou',44]])],area(ps),44*4);});
 row('d78-9',9,1,'Quadrat equivalent · teorema del catet','Construeix un quadrat equivalent al rectangle de 100 × 40 mm. El costat és la mitjana proporcional de 100 i 40.',
 ['Posa la hipotenusa de 100 mm i la projecció de 40 mm amb origen comú.','El tall de la perpendicular al final de la projecció amb la circumferència de diàmetre de 100 mm dona el catet. Construeix el quadrat.'],
 ()=>{const ps=namedPoly(exampleRect(P(55,255),100*3,40*3),'ABCD');return squareOf(givenPoly(ps),area(ps));});
 row('d78-10',10,1,'Quadrat equivalent · 4 × 6 cm','Construeix un quadrat amb la mateixa àrea que el rectangle de 4 × 6 cm.',geometric,
 ()=>{const ps=namedPoly(exampleRect(P(65,270),6*45,4*45),'ABCD');return squareOf(givenPoly(ps),area(ps));});
 row('d78-11',11,1,'Quadrat equivalent al quadrilàter','Dibuixa un quadrat equivalent al quadrilàter ABCD donat.',
 ['Traça una diagonal i usa una paral·lela per transformar un triangle mantenint-ne la base i l’altura, fins que quedi un únic triangle equivalent.','Pren la meitat de la base del triangle i l’altura; construeix la mitjana proporcional i el quadrat.'],
 ()=>{const ps=namedPoly([P(78,265),P(258,255),P(296,166),P(130,123)],'ABCD');return squareOf(givenPoly(ps),area(ps));});
 row('d78-27',12,27,'Figura a escala 1:200 (adaptació)','El dossier no indica les cotes en metres. En aquesta adaptació, el polígon ABCDEF està dibuixat a escala 1:100 amb AB=20 m; reconstrueix-lo a 1:200 a partir d’A′B′, al costat esquerre de la recta r. Completa els cinc costats restants.',
 ['Redueix a la meitat les distàncies de cada vèrtex a A i B.','Des d’A′ i B′ copia aquestes dues distàncies i tria el tall al semiplà indicat. Uneix els vèrtexs per ordre.'],
 ()=>{const ps=namedPoly([P(230,260),P(280,160),P(235,95),P(145,160),P(75,160),P(105,260)],'ABCDEF'),a=P(505,390,'A′'),b=add(a,mul(v(ps[0],ps[1]),.5));b.n='B′';
 // Rotate source to match the supplied A'B' direction (here parallel).
 const target=ps.map(p=>add(a,mul(v(ps[0],p),.5)));
 return fixed([...givenPoly(ps),a,b,line(a,b,'r'),seg(a,b,'A′B′')],polygon(target).slice(1));},['Punt mitjà','Copia un radi','Intersecció','Segment'],'La longitud real E′B′ és 20·EB/AB ≈ '+(20*Math.hypot(280-75,160-160)/Math.hypot(50,100)).toFixed(2).replace('.',',')+' m (dades adaptades).');
 const anchoredTriangle=(ps,baseEdge,kind)=>{const A=area(ps),a=baseEdge.a,b=baseEdge.b,w=dist(a,b),n=unit(ort(v(a,b))),m=mid(a,b);const candidates=[];
 for(const sign of [-1,1]){
  const h=mul(n,sign*2*A/w);if(kind==='iso')candidates.push(add(m,h));else candidates.push(add(a,h),add(b,h));
 }
 return either(givenPoly(ps),candidates.map(c=>[seg(a,c),seg(b,c)]));
 };
 row('d78-28a',13,'28a','Triangle isòsceles equivalent a un quadrat','A partir del quadrat ABCD, dibuixa un triangle isòsceles equivalent amb base AD.',
 ['La base del triangle coincideix amb AD. L’altura ha de ser el doble del costat del quadrat.','La mediatriu d’AD fixa la direcció de l’altura. Uneix el vèrtex amb A i D.'],
 ()=>{const ps=namedPoly(exampleRect(P(340,305),92,92),'ABCD');return anchoredTriangle(ps,seg(ps[0],ps[3]),'iso');});
 row('d78-28b',13,'28b','Triangle rectangle equivalent a un quadrat','A partir del quadrat EFGH, dibuixa un triangle rectangle equivalent amb un catet EH.',
 ['L’altre catet ha de ser el doble del costat del quadrat.','Traça una perpendicular a EH per E o H. Copia dues vegades el costat i tanca el triangle.'],
 ()=>{const ps=namedPoly(exampleRect(P(340,305),92,92),'EFGH');return anchoredTriangle(ps,seg(ps[0],ps[3]),'right');});
 row('d78-29',14,29,'Pentàgon amb diagonal donada entre dues rectes','Construeix un pentàgon regular de diagonal 50 mm, amb un costat sobre r i el vèrtex oposat sobre s.',
 ['El costat d’un pentàgon regular és la secció àuria de la diagonal. Construeix aquest costat a partir de la mostra de 50 mm.','Amb dos extrems de la diagonal, troba el vèrtex intermedi amb dos cercles de radi igual al costat. Circumscriu els tres punts i completa el pentàgon auxiliar transportant el costat.','Traça dues paral·leles a r a la distància entre el vèrtex oposat i el seu costat. El tall amb s fixa el vèrtex final. Projecta’l perpendicularment sobre r per trobar el punt mitjà del costat; transporta-hi mitja longitud del costat a dreta i esquerra. Completa el pentàgon amb el compàs.'],
 ()=>{const k=4,D=50*k,r=line(P(70,305),P(650,305),'r'),s=line(P(295,305),P(465,100),'s'),R=D/(2*Math.sin(2*Math.PI/5)),a=R*Math.cos(Math.PI/5),h=a+R;
 const create=sign=>{const top=first(s,line(P(0,305+sign*h),P(720,305+sign*h)));const center=P(top.x,top.y-sign*R);return Array.from({length:5},(_,i)=>P(center.x+R*Math.cos(sign*Math.PI/2+i*2*Math.PI/5),center.y+R*Math.sin(sign*Math.PI/2+i*2*Math.PI/5)));};
 const options=[-1,1].map(create).filter(ps=>ps.every(p=>p.x>10&&p.x<710&&p.y>10&&p.y<500));
 return either([r,s,...dims(k,[['diagonal',50]])],options.map(polygon));},['Compàs','Copia un radi','Mediatriu','Perpendicular','Paral·lela','Intersecció','Segment']);
 const reflect=(p,l)=>{const f=first(l,perp(l,p));return add(f,v(p,f));};
 function shortest(lineName){return ()=>{const a=P(200,355,'A'),b=P(340,240,'B'),r=line(P(145,95),P(440,95),'R'),s=line(P(440,95),P(604,425),'S'),l=lineName==='R'?r:s,q=first(line(a,reflect(b,l)),l);return fixed([a,b,r,s],[seg(a,q),seg(q,b)]);};}
 for(const [id,l] of [['d78-31a','R'],['d78-31b','S']])row(id,15,id.endsWith('a')?'31a':'31b','Recorregut mínim via '+l,'Troba el camí més curt des d’A fins a B passant per un punt de la recta '+l+'. Dibuixa els dos segments del recorregut.',
 ['Reflecteix B respecte de la recta '+l+': perpendicular, peu i transport de la distància.','La recta que uneix A amb B reflectit talla '+l+' al punt del recorregut mínim.'],shortest(l),['Perpendicular','Compàs','Intersecció','Recta','Segment']);
 const trap=()=>namedPoly([P(90,405),P(295,405),P(202,332),P(146,332)],'ABCD');
 row('d78-41a',16,'41a','Simetria axial d’un trapezi','Construeix el trapezi simètric de l’original respecte de la recta E.',
 ['Per cada vèrtex traça una perpendicular a E. Marca’n el peu i transporta la distància al costat oposat.','Uneix els quatre vèrtexs simètrics en el mateix ordre.'],
 ()=>{const ps=trap(),l=line(P(190,230),P(475,365),'E');return fixed([...givenPoly(ps),l],polygon(ps.map(p=>reflect(p,l))));},['Perpendicular','Compàs','Intersecció','Segment']);
 row('d78-41b',16,'41b','Rectangle equivalent al trapezi','Construeix un rectangle equivalent al trapezi donat amb dos costats sobre les semirectes R i S. Pots triar les dimensions sempre que l’àrea sigui correcta.',
 ['La mitjana de les dues bases del trapezi multiplicada per l’altura és la seva àrea.','Porta la mitjana dalt d’una semirecta i l’altura a l’altra; completa el rectangle amb paral·leles.'],
 ()=>{const ps=trap(),o=P(430,300,'O'),q=P(430,90,'R₁'),r=P(650,300,'S₁'),R=line(o,q,'R'),S=line(o,r,'S'),A=area(ps),w=(205+56)/2,h=73;return cycleState([...givenPoly(ps),o,q,r,R,S],exampleRect(o,w,h),p=>rect(p)&&eq(area(p),A)&&p.some((a,i)=>{const b=p[(i+1)%4],c=p[(i+3)%4];if(dist(a,o)>1e-5)return false;return (eq(b.x,o.x)&&b.y<o.y&&eq(c.y,o.y)&&c.x>o.x)||(eq(c.x,o.x)&&c.y<o.y&&eq(b.y,o.y)&&b.x>o.x);}),{n:4});},['Punt mitjà','Copia un radi','Perpendicular','Paral·lela','Intersecció','Segment']);
 // Itinerari de construccions bàsiques. Each new idea is introduced once;
 // optional dossier boards reuse the tools but never grant new ones.
 const lessons=[],newTools={},newSymbols={};
 const lesson=(id,title,goal,reward,hints,make)=>lessons.push({id,title,goal,reward,hints,make,allTools:true,lesson:true,index:lessons.length});
 const define=(key,name,types,steps,make,symbol)=>{newTools[key]={name,types,steps,make,repeatSegments:types.includes('s')};newSymbols[key]=symbol;};
 const length=s=>dist(s.a,s.b);
 const sized=(o,q,d)=>{const u=unit(v(o,q));if(!u||!Number.isFinite(d)||d<1e-5)return [];const t=add(o,mul(u,d));return[t,seg(o,t)];};
 const ratioParts=(a,b,x,y)=>{const d=length(x)+length(y);return d>1e-5?[point(a,b,length(x)/d)]:[];};
 const scaleMarks=(u,x,y,o,q)=>{const dir=unit(v(o,q)),den=length(y);if(!dir||den<1e-5)return [];const d=length(u)*length(x)/den;return [1,2,3,...Array.from({length:10},(_,i)=>-(i+1)/10)].map(t=>add(o,mul(dir,t*d)));};
 const phi=(Math.sqrt(5)+1)/2;
 const golden=(a,b)=>point(a,b,1/phi);
 const pentShape=(a,b)=>{if(dist(a,b)<1e-5)return [];const ps=[a,b];let e=v(a,b);const ang=-2*Math.PI/5;for(let i=0;i<3;i++){e=P(e.x*Math.cos(ang)-e.y*Math.sin(ang),e.x*Math.sin(ang)+e.y*Math.cos(ang));ps.push(add(ps.at(-1),e));}return ps;};
 const convex=p=>{const c=p.map((a,i)=>cross(v(a,p[(i+1)%p.length]),v(p[(i+1)%p.length],p[(i+2)%p.length])));return c.every(x=>x>1e-5)||c.every(x=>x< -1e-5);};
 const quadTri=(a,b,c,d)=>{if(!convex([a,b,c,d]))return [];const x=first(line(a,b),para(line(a,c),d));return x?[x,b,c]:[];};
 const triRect=(a,b,c)=>{const u=unit(v(a,b));if(!u)return [];const n=ort(u),h=dot(v(a,c),n)/2;if(Math.abs(h)<1e-5)return [];return [a,b,add(b,mul(n,h)),add(a,mul(n,h))];};
 const rectSquare=(a,b,d)=>{const u=unit(v(a,b)),w=unit(v(a,d));if(!u||!w||Math.abs(dot(u,w))>1e-5)return [];const l=Math.sqrt(dist(a,b)*dist(a,d));return [a,add(a,mul(u,l)),add(a,add(mul(u,l),mul(w,l))),add(a,mul(w,l))];};
 const figureOut=ps=>ps.length?[...ps,...polygon(ps)]:[];
 define('fourthProp','Quart proporcional','ssspp',['Tria el segment a (denominador).','Tria el segment b.','Tria el segment c.','Tria l’origen O del resultat.','Tria un punt que indiqui la direcció.'],(a,b,c,o,q)=>length(a)>1e-5?sized(o,q,length(b)*length(c)/length(a)):[],
  ['M4 20h16M8 16h10','M4 20 9 4m-5 16L21 5M7 10l9-4',[[4,20],[8,16],[18,16],[20,20]]]);
 define('meanProp','Mitjana proporcional','sspp',['Tria el primer segment.','Tria el segon segment.','Tria l’origen del resultat.','Tria un punt per indicar-ne la direcció.'],(a,b,o,q)=>sized(o,q,Math.sqrt(length(a)*length(b))),
  ['M3 19a9 9 0 0 1 18 0M3 19h18M10 19v-8','M3 19 10 11 21 19',[[3,19],[10,19],[10,11],[21,19]]]);
 define('ratioPart','Divisió proporcional','ppss',['Tria A, primer extrem del segment.','Tria B, segon extrem del segment.','Tria la mostra a (pes d’AP).','Tria la mostra b (pes de PB).'],ratioParts,
  ['M3 17h18','M3 17 8 4 21 17M6 9l8 8',[[3,17],[11,17,2.4],[21,17]]]);
 define('scaleBar','Escala i contraescala','ssspp',['Tria la longitud patró u.','Tria el segment numerador.','Tria el segment denominador.','Tria el zero de l’escala.','Tria un punt a la dreta del zero (direcció positiva).'],scaleMarks,
  ['M2 17h20M10 17v-6m4 6v-6m4 6v-6m4 6v-6M2 17v-4m2 4v-3m2 3v-3m2 3v-3','',[[10,17,1.3]]]);
 define('goldenPart','Secció àuria','pp',['Tria A, l’extrem de la part llarga.','Tria B, l’altre extrem.'],(a,b)=>[golden(a,b)],
  ['M3 5h18v13H3ZM14 5v13','M3 18 21 5',[[3,18],[14,18,2.3],[21,18]]]);
 define('pentagon','Pentàgon regular','pp',['Tria el primer extrem del costat.','Tria el segon extrem. Inverteix l’ordre per canviar de costat.'],(a,b)=>figureOut(pentShape(a,b)),
  ['M12 3 21 10 17.5 21h-11L3 10Z','M12 3 6.5 21 21 10 3 10 17.5 21Z',[]]);
 define('mirror','Simetria axial','lp',['Tria la recta o el segment que fa d’eix.','Tria el punt que vols reflectir.'],(l,p)=>[reflect(p,l)],
  ['M4 8 10 17 4 17ZM20 8l-6 9h6Z','M12 2v20M4 8h16',[[4,8],[20,8]]]);
 define('quadTriangle','Triangle equivalent a un quadrilàter','pppp',['Tria A.','Tria B.','Tria C.','Tria D. Els vèrtexs han de seguir el contorn d’un quadrilàter convex.'],(a,b,c,d)=>figureOut(quadTri(a,b,c,d)),
  ['M2 20 21 20 17 4Z','M8 20 5 10 17 4M8 20 17 4',[[2,20],[8,20]]]);
 define('triRectangle','Rectangle equivalent a un triangle','ppp',['Tria A, primer extrem de la base.','Tria B, segon extrem de la base.','Tria el vèrtex C.'],(a,b,c)=>figureOut(triRect(a,b,c)),
  ['M4 20h16v-8H4Z','M4 20 12 3 20 20M12 3v17',[]]);
 define('rectSquare','Quadrat equivalent a un rectangle','ppp',['Tria un vèrtex del rectangle A.','Tria el vèrtex adjacent B.','Tria l’altre vèrtex adjacent D (en perpendicular).'],(a,b,d)=>figureOut(rectSquare(a,b,d)),
  ['M12 4h10v10H12Z','M2 17h17v6H2ZM2 17 12 4',[]]);
 lesson('lesson-fourth','Quart proporcional','Donats a=40, b=30 i c=50 mm, construeix un segment x amb a:b=c:x. Dibuixa el segment resultat.','fourthProp',ratioHints,lengths(4,[['a',40],['b',30],['c',50]],[30*50/40]));
 lesson('lesson-mean','Mitjana proporcional','Construeix la mitjana proporcional de 38 i 26 mm mitjançant el teorema de l’altura. Dibuixa la circumferència i el segment de l’altura.','meanProp',boards['d78-17a'].hints,boards['d78-17a'].make);
 lesson('lesson-divide','Divisió proporcional','Divideix AB en dues parts AP:PB=5:7. Tens les dues longituds de mostra; marca P.','ratioPart',thales,divide(84,4,[5,7],dims(15,[['a',5],['b',7]])));
 lesson('lesson-scale','Escala i contraescala','Construeix l’escala de reducció 2:3 i la contraescala de dècimes. Marca tres unitats a la dreta i deu subdivisions a l’esquerra d’O.','scaleBar',
  ['Fes servir el quart proporcional amb les dues mostres de proporció i el patró u: d/u=2/3. Transporta d tres vegades a la dreta del zero i una a l’esquerra.','Divideix la contraescala en cinc parts iguals amb Tales o amb divisions proporcionals successives. Biseca cada part. Usa el zoom per a les dècimes.'],
  ()=>{const s=boards['d78-01'].make();return {...s,given:[...s.given,...samplesAt(38,100,['2u',40],['3u',60])]};});
 lesson('lesson-golden','Divisió àuria','Divideix AB de manera que AP sigui la secció àuria (la part més llarga). Marca P al segment.','goldenPart',boards['d78-20'].hints,boards['d78-20'].make);
 lesson('lesson-pentagon','Pentàgon regular','Donat el costat AB, construeix el pentàgon regular complet per sobre d’AB.','pentagon',[
  'Si p és la secció àuria del costat AB, la diagonal del pentàgon val AB+p. Construeix aquest segment amb el compàs.',
  'Traça dos cercles amb radi diagonal i centres A i B: el tall superior és el vèrtex oposat D.',
  'C és el tall superior del cercle de centre A i radi diagonal amb el de centre B i radi costat. E és el tall simètric. Uneix els cinc costats.'],
  ()=>{const a=P(270,390,'A'),b=P(414,390,'B'),ps=pentShape(a,b);return fixed([a,b,seg(a,b,'AB')],polygon(ps).slice(1));});
 lesson('lesson-mirror','Simetria axial','Construeix el punt simètric de P respecte de l’eix E.','mirror',[
  'Traça la perpendicular a E que passa per P i marca el peu H.',
  'Amb centre H traça una circumferència que passi per P. L’altre punt de tall amb la perpendicular és P′.'],
  ()=>{const p=P(210,315,'P'),l=line(P(315,120),P(420,420),'E');return fixed([p,l],[reflect(p,l)]);});
 lesson('lesson-quad','Triangle equivalent a un quadrilàter','Transforma el quadrilàter ABCD en un triangle XBC equivalent. X ha de quedar sobre la prolongació d’AB, a l’esquerra d’A.','quadTriangle',[
  'Traça la diagonal AC. El triangle ACD es pot substituir per un triangle amb la mateixa base AC i la mateixa altura.',
  'Per D traça la paral·lela a AC. Talla-la amb la prolongació d’AB en X. Dibuixa XB i XC; BC ja està donat.'],
  ()=>{const ps=namedPoly([P(240,360),P(460,360),P(430,190),P(265,225)],'ABCD'),t=quadTri(...ps);return fixed(givenPoly(ps),[seg(t[0],t[1]),seg(t[0],t[2])]);});
 lesson('lesson-trirect','Rectangle equivalent a un triangle','Transforma el triangle ABC en un rectangle equivalent que conservi la base AB i quedi al costat de C.','triRectangle',[
  'La base és la mateixa i l’altura del rectangle ha de ser la meitat de l’altura del triangle.',
  'Troba el peu de l’altura de C, biseca aquesta longitud i situa la paral·lela a AB a mitja altura. Interseca amb les perpendiculars per A i B i tanca el rectangle.'],
  ()=>{const ps=namedPoly([P(210,365),P(440,365),P(310,135)],'ABC'),t=triRect(...ps);return fixed(givenPoly(ps),polygon(t).slice(1));});
 lesson('lesson-square','Quadrat equivalent a un rectangle','Construeix un quadrat que tingui la mateixa àrea que el rectangle de 50 × 35 mm.','rectSquare',
  ['El costat del quadrat és la mitjana proporcional dels dos costats del rectangle. Ja tens una eina per construir-la.','Transporta aquesta longitud a una recta i aixeca les dues perpendiculars per traçar un quadrat complet.'],boards['d78-25'].make);
 return {boards,catalog,lessons,newTools,newSymbols};
}
if(typeof module!=='undefined')module.exports=makeExtension;
