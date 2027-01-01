const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const fixture=require('./amini5d.json');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=process.env.CRA_URL||'file://'+path.resolve(__dirname,'../index.html');
 const artifacts=process.env.CRA_ARTIFACTS||'/tmp/cra-test-output';fs.mkdirSync(artifacts,{recursive:true});
 await page.goto(url);await page.locator('#next').waitFor();
 await page.locator('summary').filter({hasText:'Identifikace záznamu'}).click();
 async function set(name,value){const el=page.locator(`[name="${name}"]`);if(await el.evaluate(e=>e.tagName)==='SELECT')await el.selectOption(value);else await el.fill(value);}
 for(const name of ['product','manufacturer','hwVersion','fwVersion','recordVersion','recordDate','productType','hardwareMode','firmware','firmwareDetails','purpose','integratorBoundary'])await set(name,fixture[name]);
 await page.locator('#next').click();
 for(const name of ['market','connection','cloud','cloudService','cloudResponsibility','cloudDependency','exemption'])await set(name,fixture[name]);
 await page.locator('#next').click();
 for(const name of ['mainFunction','category_reason','review'])await set(name,fixture[name]);
 await page.locator('[data-doc="title"]').fill(fixture.documents[0].title);
 await page.locator('[data-doc="version"]').fill('104');
 await page.locator('#next').click();
 const result=await page.locator('#result').innerText();
 assert.match(result,/Kategorie: Běžný výrobek/);assert.doesNotMatch(result,/Předběžně|modul A|posouzení shody|časová použitelnost|11\. 12\. 2027/i);
 assert.equal(await page.locator('#result h3').count(),6);
 assert.equal(await page.locator('[name="placement"], [name="groupRegime"], [name="role"], [name="fossDocumentation"]').count(),0);
 for(const [button,extension] of [['#export','json'],['#docx','docx']]){const event=page.waitForEvent('download');await page.locator(button).click();const download=await event;await download.saveAs(path.join(artifacts,'AMiNi5D.'+extension));assert.equal(await download.failure(),null);}
 const exported=JSON.parse(fs.readFileSync(path.join(artifacts,'AMiNi5D.json'),'utf8'));
 assert.equal(exported.schemaVersion,4);assert.equal(exported.result.confidence,'determined');assert.equal(exported.record.approved,false);
 await page.screenshot({path:path.join(artifacts,'result-desktop.png'),fullPage:true});
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:path.join(artifacts,'result-mobile.png'),fullPage:true});
 await page.setViewportSize({width:1280,height:900});
 const old={schemaVersion:3,inputs:{...fixture,placement:'old',modification:'yes',groupRegime:'no',fossDocumentation:'unknown',highRiskAi:'yes',ehr:'yes',role:'integrator',approvalStatus:'approved',approvalConfirmed:'on'},result:{kind:'critical',route:'old',timing:'old'}};
 async function load(payload){await page.locator('#import-file').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});await page.locator('#import-status').filter({hasText:'Vstupy načteny'}).waitFor();}
 async function finish(){for(let i=0;i<3;i++)await page.locator('#next').click();await page.locator('#export').waitFor();}
 await load(old);await finish();assert.match(await page.locator('#result').innerText(),/Kategorie: Běžný výrobek/);
 await load({inputs:{...fixture,mainFunction:''}});await finish();assert.match(await page.locator('#result').innerText(),/Předběžně: Běžný výrobek/);assert.match(await page.locator('#result').innerText(),/Chybí konkrétní základní funkce/);
 await load({inputs:{...fixture,exemption:'yes',exemptionEvidence:'Čl. 2 odst. 6; totožné náhradní komponenty dle stejných specifikací.'}});await finish();assert.match(await page.locator('#result').innerText(),/Kategorie se nepřiděluje/);assert.doesNotMatch(await page.locator('#result').innerText(),/Běžný výrobek/);
 await load({inputs:{...fixture,assessmentType:'group',models:['Model A','Model B'],groupClassification:'yes',groupRegime:'no'}});await finish();assert.match(await page.locator('#result').innerText(),/Kategorie: Běžný výrobek/);
 await load({inputs:{...fixture,assessmentType:'group',models:['Model A','Model B'],groupClassification:'unknown'}});await finish();assert.match(await page.locator('#result').innerText(),/Kategorie neurčena/);
 await load({inputs:{...fixture,categories:['I-12'],review:'confirmed'}});await finish();assert.match(await page.locator('#result').innerText(),/Příloha III, třída I, bod 12/);
 await load({inputs:{...fixture,product:'<img src=x onerror=alert(1)>',documents:[{title:'<script>alert(1)</script>',reference:'javascript:alert(1)'}]}});await finish();assert.equal(await page.locator('#result img,#result script,#result a[href^="javascript:"]').count(),0);
 assert.deepEqual(errors,[]);
 await browser.close();console.log('Browser wizard, responsive layout, JSON/DOCX downloads, legacy import, uncertainty, exclusions, groups and escaping passed: '+url);
})().catch(e=>{console.error(e);process.exit(1)});
