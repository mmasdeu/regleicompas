'use strict';
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {T,levels,extensionLessons}=require('../docs/game.js');
const help=require('../docs/tool-help.js');
const url=process.env.COMPAS_URL||'http://127.0.0.1:8000/';
const folder=process.env.COMPAS_SCREENSHOTS;
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:'chromium'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 const key='compas-progress-v1';
 const set=async state=>{await page.goto(url);await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[key,state]);await page.reload();};
 const board=()=>page.locator('#drawing').innerHTML();
 const storage=()=>page.evaluate(k=>localStorage.getItem(k),key);
 const dialog=page.locator('#toolHelpDialog');
 try{
  // Fresh save: the original progression remains locked, help is available on current tools only.
  await set({unlocked:0,stage:0,earnedArc:false,practice:[],extensionUnlocked:0});
  assert.equal(await page.locator('#tool-rad').count(),0);
  await page.locator('#toolHelp').tap();assert.equal(await page.locator('#toolHelpTitle').textContent(),'Compàs');
  await page.locator('#closeToolHelpBottom').tap();assert.equal(await dialog.evaluate(d=>d.open),false);
  // All earned tools in the extension's independent practice.
  await set({unlocked:18,stage:0,earnedArc:true,practice:[],extensionUnlocked:10,area:'extensionPractice',selectedExtension:'d78-16'});
  assert.equal(await page.locator('#tools button').count(),35);
  for(const k of Object.keys(help)){
   await page.locator('#tool-'+k).tap();
   const oldBoard=await board(),oldStorage=await storage();
   await page.locator('#toolHelpCurrent').tap();
   assert.equal(await dialog.evaluate(d=>d.open),true,k);
   const name=k==='point'?'Punt lliure':T[k].name;
   assert.equal(await page.locator('#toolHelpTitle').textContent(),name,k);
   assert.equal(await page.locator('#toolHelpDescription').textContent(),help[k].description,k);
   assert.equal(await page.locator('#toolHelpProperty').textContent(),help[k].property,k);
   assert.equal(await page.locator('#toolHelpSteps li').count(),k==='point'?1:T[k].steps.length,k);
   const svg=page.locator('#toolHelpDiagram svg');
   assert.equal(await svg.count(),1,k);assert.ok(await svg.isVisible(),k);
   assert.ok(await svg.getAttribute('aria-label'),k);
   assert.ok(await dialog.evaluate(d=>d.getBoundingClientRect().width<=window.innerWidth&&d.getBoundingClientRect().height<=window.innerHeight),k);
   if(folder&&k==='rad')await page.screenshot({path:folder+'/radical-mobile.png'});
   await page.locator('#closeToolHelp').tap();
   assert.equal(await dialog.evaluate(d=>d.open),false);
   assert.equal(await board(),oldBoard,k+' board changed');
   assert.equal(await storage(),oldStorage,k+' progress changed');
  }
  // Exact user example, mid-selection: Escape closes help but must not undo the first circle.
  await set({unlocked:14,stage:14,earnedArc:true,practice:[],extensionUnlocked:0});
  await page.locator('#tool-rad').tap();
  if(!await page.locator('#objectDetails').evaluate(e=>e.open))await page.locator('#objectDetails summary').tap();
  const c1=page.locator('#objects button').filter({hasText:/^c₁$/u});
  // Level 15 has circles c₁, c₂, c₃.
  await c1.tap();assert.equal(await c1.getAttribute('aria-pressed'),'true');
  const current=await page.locator('#instruction').textContent(),oldBoard=await board();
  await page.locator('#toolHelp').tap();
  await page.keyboard.press('Escape');
  assert.equal(await dialog.evaluate(d=>d.open),false);
  assert.equal(await c1.getAttribute('aria-pressed'),'true','partial selection lost');
  assert.equal(await page.locator('#instruction').textContent(),current);
  assert.equal(await board(),oldBoard);
  await page.locator('#objects button').filter({hasText:/^c₂$/u}).tap();
  assert.ok((await board())!==oldBoard,'radical axis was not drawn');
  // Desktop button and a contact sheet of all illustrations for visual review.
  const desktop=await browser.newPage({viewport:{width:1200,height:850}});
  await desktop.goto(url);await desktop.locator('#toolHelp').click();
  assert.ok(await desktop.locator('#toolHelpDialog').isVisible());
  if(folder){
   const cards=Object.entries(help).map(([k,h])=>`<article><h3>${k==='point'?'Punt lliure':T[k].name}</h3>${h.svg}</article>`).join('');
   await desktop.goto(url);
   await desktop.evaluate(html=>{document.body.innerHTML='<main class="contact-sheet">'+html+'</main>';const s=document.createElement('style');s.textContent='main.contact-sheet{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:12px;width:1200px;max-width:none}article{background:white;border:1px solid #d6e0e8;border-radius:9px;padding:6px;min-width:0}article h3{margin:2px 6px;font-size:13px}.tool-help-svg{width:100%;height:auto;max-height:none}';document.head.append(s);},cards);
   await desktop.screenshot({path:folder+'/contact.png',fullPage:true});
  }
  assert.deepEqual(errors,[]);
  console.log('35 ajudes obertes al mòbil; selecció, tauler i progrés intactes; tancament amb Esc verificat.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
