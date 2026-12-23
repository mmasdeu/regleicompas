const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {extensionBoards,levels,pt,dist}=require('../docs/game.js');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:'chromium'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 const key='compas-progress-v1';
 const later=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const labels=()=>page.locator('#drawing .shlabel,#drawing .ptlabel:not(.angle-preview-label)').allTextContents();
 const pointName=async q=>page.locator('#plane').evaluate((svg,[x,y])=>Array.from(svg.querySelectorAll('circle.point')).find(e=>Math.hypot(+e.getAttribute('cx')-x,+e.getAttribute('cy')-y)<.001)?.nextElementSibling?.textContent,[q.x,q.y]);
 const open=async id=>{if(!await page.locator('#extension').evaluate(e=>e.open))await page.locator('#extension summary').tap();
  await page.locator('#extensionCatalog').selectOption(id);
  assert.equal(await page.locator('#openExtension').isEnabled(),true);
  await page.locator('#openExtension').tap();
  assert.equal(await page.locator('#title').textContent(),extensionBoards[id].title);
  assert.equal(await page.locator('#tools button').count(),new Set(['line','segment','circle','intersect','copy',...levels.map(l=>l.reward),'arc','point']).size);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.equal(await page.locator('#feedback').textContent(),'');
 };
 const act=async(k,...names)=>{const before=await labels();await page.locator('#tool-'+k).tap();
  if(!await page.locator('#objectDetails').evaluate(e=>e.open))await page.locator('#objectDetails summary').tap();
  for(const name of names){const n=typeof name==='string'?name:await pointName(name);assert.ok(n,JSON.stringify(name));await page.locator('#objects button').filter({hasText:new RegExp('^'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','u')}).tap();}
  return (await labels()).filter(n=>!before.includes(n));
 };
 const one=async(...args)=>(await act(...args))[0];
 const completed=async()=>assert.match(await page.locator('#feedback').textContent(),/Repte de pràctica completat/u);
 try{
  await page.goto(process.env.COMPAS_URL||'http://127.0.0.1:8000/');
  assert.equal(await page.locator('#progressLabel').textContent(),'0 / 18 superats');
  assert.equal(await page.locator('#extensionCatalog option').count(),37);
  // Open every board on a completely new save, including transformations.
  for(const id of Object.keys(extensionBoards))await open(id);
  await open('d78-6-2');
  const a=pt(170,365),b=pt(440,365),z=pt(575,365);
  const m=await one('mid','A','B'),c=await one('copy','B','A',m);
  await act('intersect','r',c);
  assert.doesNotMatch(await page.locator('#feedback').textContent(),/completat/u);
  await act('segment','A',z);await completed();
  assert.equal((await later()).unlocked,0);assert.equal((await later()).earnedArc,false);
  assert.equal((await later()).practice.length,1);
  // Actual geometric mean using cathetus: also ensure the circle alone is partial.
  await open('d78-17b');
  const ds=await act('diam','A','B'),circle=ds.find(x=>x.startsWith('c'));
  assert.match(await page.locator('#feedback').textContent(),/1 de 2/);
  const p=await one('perp','38 mm','H');await act('intersect',circle,p);
  const q=pt(220+26*7,280-Math.sqrt(26*(38-26))*7);
  await act('segment','A',q);await completed();
  // Reflection path using construction tools, not placement of the expected hit.
  await open('d78-31a');
  const u=await one('perp','R','B'),h=await one('intersect',u,'R');
  const cr=await one('circle',h,'B');await act('intersect',u,cr);
  const rf=pt(340,2*95-240),l=await one('line','A',rf);
  const P=await one('intersect',l,'R');await act('segment','A',P);
  assert.match(await page.locator('#feedback').textContent(),/1 de 2/);
  await act('segment',P,'B');await completed();
  // Build an area-equivalent square via the altitude theorem and close its four sides.
  await open('d78-25');
  const O=pt(220,390), H=pt(420,390), end=pt(560,390), side=Math.sqrt(200*140);
  const c0=await one('copy','O','A','B');await act('intersect','r',c0);
  const c1=await one('copy',H,'A','D');await act('intersect','r',c1);
  const d=await act('diam','O',end),cc=d.find(x=>x.startsWith('c'));
  const perpH=await one('perp','r',H);await act('intersect',perpH,cc);
  const zmean=pt(H.x,H.y-side),sideCircle=await one('copy','O',H,zmean);
  await act('intersect','r',sideCircle);
  const sideB=pt(O.x+side,O.y),up=await one('perp','r','O');await act('intersect',up,sideCircle);
  const sideD=pt(O.x,O.y-side),upB=await one('perp','r',sideB),top=await one('parallel','r',sideD);
  await act('intersect',upB,top);
  const sideC=pt(sideB.x,sideD.y);
  await act('segment','O',sideB);await act('segment',sideB,sideC);await act('segment',sideC,sideD);
  assert.doesNotMatch(await page.locator('#feedback').textContent(),/completat/u);
  await act('segment',sideD,'O');await completed();
  assert.equal((await later()).practice.length,4);
  assert.equal(await page.locator('#extension summary').textContent(),'Escales, proporcions i equivalència · 4/37 fets');
  assert.equal(await page.locator('#practice summary').textContent(),'Pràctica · 0/49 fets');
  if(process.env.COMPAS_SCREENSHOT)await page.screenshot({path:process.env.COMPAS_SCREENSHOT,fullPage:true});
  await page.locator('#backExtension').tap();assert.equal(await page.locator('#title').textContent(),'La mediatriu');
  assert.equal(await page.locator('#tools button').count(),5);
  await page.reload();assert.equal(await page.locator('#extension summary').textContent(),'Escales, proporcions i equivalència · 4/37 fets');
  assert.equal((await later()).unlocked,0);assert.deepEqual(errors,[]);
  console.log('Mobile: 37 boards open at level 0; four real tool sequences complete; 25 tools; old practice/course counters and storage intact.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
