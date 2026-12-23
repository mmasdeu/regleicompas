'use strict';
const assert=require('node:assert/strict');
const {chromium,devices}=require('playwright');
const {extensionLessons:lessons,extensionBoards}=require('../docs/game.js');
const {replay,oldTools}=require('./extension-itinerary.cjs');
const url=process.env.COMPAS_URL||'http://127.0.0.1:8000/';
const nameRegex=n=>new RegExp('^'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$','u');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:'chromium'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 const key='compas-progress-v1';
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const labels=()=>page.locator('#drawing .shlabel,#drawing .ptlabel:not(.angle-preview-label)').allTextContents();
 const openMenu=async()=>{if(!await page.locator('#extension').evaluate(e=>e.open))await page.locator('#extension summary').tap();};
 const act=async(k,...names)=>{
  const before=await labels();
  await page.locator('#tool-'+k).tap();
  if(!await page.locator('#objectDetails').evaluate(e=>e.open))await page.locator('#objectDetails summary').tap();
  for(const n of names){assert.ok(n,k+' missing browser name');await page.locator('#objects button').filter({hasText:nameRegex(n)}).tap();}
  return (await labels()).filter(n=>!before.includes(n));
 };
 const openOptional=async id=>{await openMenu();await page.locator('#extensionCatalog').selectOption(id);await page.locator('#openExtension').tap();assert.equal(await page.locator('#title').textContent(),extensionBoards[id].title);};
 try{
  await page.goto(url);
  assert.equal(await page.locator('#progressLabel').textContent(),'0 / 18 superats');
  assert.equal(await page.locator('#extensionCatalog option').count(),37);
  await openMenu();
  assert.equal(await page.locator('#extension-level-0').isEnabled(),true);
  assert.equal(await page.locator('#extension-level-1').isEnabled(),false);
  assert.equal(await page.locator('#extension-level-9').isEnabled(),false);
  await page.locator('#resumeExtension').tap();
  for(let i=0;i<lessons.length;i++){
   const l=lessons[i];
   assert.equal(await page.locator('#title').textContent(),l.title);
   assert.equal(await page.locator('#tools button').count(),25+i);
   assert.equal(await page.locator('#tool-'+l.reward).count(),0);
   for(const k of oldTools)assert.equal(await page.locator('#tool-'+k).count(),1,k);
   if(i>0)assert.equal(await page.locator('#tool-'+lessons[i-1].reward).count(),1);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
   await replay(i,{automatic:true,onAction:async(k,args,added)=>{
    // Most explicit intersection operations in the mathematical recipe are
    // obsolete in the UI now: the underlying points already exist.
    if(!added.length||/Eina desbloquejada/u.test(await page.locator('#feedback').textContent()))return;
    const newLabels=await act(k,...args.map(a=>a.browserName));
    const ordered=added.filter(o=>o.k!=='p').concat(added.filter(o=>o.k==='p'));
    assert.equal(newLabels.length,ordered.length,l.id+' '+k+' label mismatch '+newLabels.join(','));
    ordered.forEach((o,j)=>o.browserName=newLabels[j]);
   },onScore:async(n,total)=>{
    const s=await page.locator('#feedback').textContent();
    if(n===total)assert.match(s,/Eina desbloquejada/u);
    else assert.doesNotMatch(s,/Eina desbloquejada/u);
   }});
   const data=await saved();assert.equal(data.extensionUnlocked,i+1);assert.equal(data.unlocked,0);assert.deepEqual(data.practice,[]);
   if(i<lessons.length-1)assert.equal(await page.locator('#extension-level-'+(i+1)).isEnabled(),true);
   if(i===5&&process.env.COMPAS_SCREENSHOT)await page.screenshot({path:process.env.COMPAS_SCREENSHOT,fullPage:true});
   await page.locator('#next').tap();
   console.log('Interfície mòbil · '+l.title+' completat');
  }
  assert.equal(await page.locator('#tools button').count(),35);
  await openOptional('d78-18');
  // The repeated b input is valid for a third proportional.
  await act('fourthProp','a','b','b','O','a₀');
  assert.match(await page.locator('#feedback').textContent(),/Repte de pràctica completat/u);
  const a=await saved();assert.equal(a.extensionUnlocked,10);assert.equal(a.unlocked,0);assert.deepEqual(a.practice,['d78-18']);
  // Reload preserves both tracks. Replaying a construction cannot use its own reward.
  await page.reload();assert.equal((await saved()).extensionUnlocked,10);assert.equal(await page.locator('#title').textContent(),extensionBoards['d78-18'].title);
  await openMenu();await page.locator('#extension-level-0').tap();
  assert.equal(await page.locator('#tools button').count(),25);
  assert.equal(await page.locator('#tool-fourthProp').count(),0);
  await openMenu();await page.locator('#backExtension').tap();
  assert.equal(await page.locator('#tools button').count(),5);
  assert.equal(await page.locator('#practice summary').textContent(),'Pràctica · 0/49 fets');
  assert.equal(await page.locator('#extensionPracticeProgress').textContent(),'1/37 exercicis fets');
  assert.deepEqual(errors,[]);
  console.log('10 nivells, desbloqueig progressiu, pràctica i persistència verificats al navegador.');
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exit(1)});
