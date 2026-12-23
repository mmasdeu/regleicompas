'use strict';
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {levels,practiceBoards,angleArc,para,meet,dist}=require('../docs/game.js');
const url=process.env.COMPAS_URL||'http://127.0.0.1:8000/';
const rx=n=>new RegExp('^'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','u');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:'chromium'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 const key='compas-progress-v1';
 const set=async state=>{await page.goto(url);await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,state]);await page.reload();};
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const points=()=>page.locator('#drawing circle.point').evaluateAll(es=>es.map(e=>({x:+e.getAttribute('cx'),y:+e.getAttribute('cy'),name:e.nextElementSibling?.textContent,automatic:e.classList.contains('automatic')})));
 const name=async q=>{const p=(await points()).find(p=>dist(p,q)<1e-5);assert.ok(p,'Missing point '+JSON.stringify(q));return p.name;};
 const act=async(k,...names)=>{
  await page.locator('#tool-'+k).tap();
  if(!await page.locator('#objectDetails').evaluate(e=>e.open))await page.locator('#objectDetails summary').tap();
  for(const n of names)await page.locator('#objects button').filter({hasText:rx(typeof n==='string'?n:await name(n))}).tap();
 };
 try{
  await set({unlocked:0,stage:0,earnedArc:false,practice:[],extensionUnlocked:0});
  assert.equal((await points()).length,2);
  await act('circle','A','B');
  assert.equal((await points()).length,2,'first circle adds no duplicate endpoint');
  await act('circle','B','A');
  let automatic=(await points()).filter(p=>p.automatic);assert.equal(automatic.length,2);
  assert.doesNotMatch(await page.locator('#feedback').textContent(),/Eina desbloquejada/u);
  const twoCircles=await page.locator('#drawing circle.shape').count();
  await page.locator('#undo').tap();
  assert.equal(await page.locator('#drawing circle.shape').count(),twoCircles-1);
  assert.equal((await points()).length,2,'one undo removes the automatically added points too');
  await act('circle','B','A');automatic=(await points()).filter(p=>p.automatic);assert.equal(automatic.length,2);
  // No use of the manual intersection tool; the new points can be selected immediately.
  await act('line',...automatic.map(p=>p.name));
  assert.match(await page.locator('#feedback').textContent(),/Eina desbloquejada/u);
  assert.equal((await saved()).unlocked,1);
  if(process.env.COMPAS_SCREENSHOT)await page.screenshot({path:process.env.COMPAS_SCREENSHOT,fullPage:true});
  // A given/given intersection remains available through the explicit tool.
  await set({unlocked:0,stage:0,earnedArc:false,practice:[],extensionUnlocked:0,area:'extensionPractice',selectedExtension:'d78-29'});
  const initial=await points();await act('intersect','r','s');
  assert.equal((await points()).length,initial.length+1);
  assert.equal((await points()).filter(p=>p.automatic).length,0);
  await page.locator('#undo').tap();assert.equal((await points()).length,initial.length);
  // Arc and line: automatic intersections are restricted to the actual drawn arc.
  await set({unlocked:18,stage:0,earnedArc:true,practice:[],extensionUnlocked:0,selectedPractice:'p18-01'});
  await page.locator('#practice summary').tap();await page.locator('#practiceCatalog').selectOption('p18-01');await page.locator('#openPractice').tap();
  const g=practiceBoards['p18-01'].make().given,b=g.find(p=>p.n==='B'),c=g.find(p=>p.n==='C'),h=g.find(p=>p.n==='H'),base=g.find(p=>p.n==='BC');
  await act('parallel','BC','H');
  const before=await points();await act('arc','α₁','α₂','B','C');
  const expected=meet(angleArc(b,c,60),para(base,h));assert.equal(expected.length,2);
  for(const p of expected)assert.ok((await points()).some(q=>dist(p,q)<1e-5&&q.automatic),'arc intersection not marked');
  assert.equal((await points()).length,before.length+2);
  await page.locator('#undo').tap();assert.equal((await points()).length,before.length,'arc undo');
  await act('arc','α₁','α₂','B','C');
  const p=expected[0];await act('segment','B',p);
  assert.doesNotMatch(await page.locator('#feedback').textContent(),/Repte de pràctica completat/u);
  await act('segment','C',p);assert.match(await page.locator('#feedback').textContent(),/Repte de pràctica completat/u);
  assert.deepEqual((await saved()).practice,['p18-01']);
  assert.deepEqual(errors,[]);
  console.log('Intersecció automàtica al mòbil: mediatriu, desfer, dades inicials, arc capaç i finalització.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
