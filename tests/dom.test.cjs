// DOM integration: real form handlers and export bytes, without a browser runtime.
const {JSDOM}=require('jsdom');
const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..'),fixture=require('./amini5d.json');
const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{runScripts:'outside-only',url:'https://example.test/'});
const w=dom.window,d=w.document;const errors=[],downloads=[];
w.addEventListener('error',e=>errors.push(e.message));w.TextEncoder=TextEncoder;w.Blob=Blob;
w.HTMLElement.prototype.scrollIntoView=function(){};
w.HTMLAnchorElement.prototype.click=function(){};
w.URL.createObjectURL=blob=>{downloads.push(blob);return 'blob:test'};w.URL.revokeObjectURL=()=>{};
for(const file of ['engine.js','report.js','docx-export.js','app.js'])w.eval(fs.readFileSync(path.join(root,file),'utf8'));
const form=d.querySelector('form');
function set(name,value){const el=form.elements.namedItem(name);el.value=value;el.dispatchEvent(new w.Event('input',{bubbles:true}));el.dispatchEvent(new w.Event('change',{bubbles:true}));}
function next(){d.querySelector('#next').click();assert.equal(d.querySelector('#error').textContent,'');}
function result(){assert.equal(d.querySelector('#result').hidden,false);return d.querySelector('#result').textContent;}
(async()=>{
 for(const name of ['product','manufacturer','hwVersion','fwVersion','recordVersion','recordDate','productType','hardwareMode','firmware','firmwareDetails','purpose','integratorBoundary'])set(name,fixture[name]);
 next();assert.equal(d.querySelector('[data-page="1"]').hidden,false);
 for(const name of ['market','connection','cloud','cloudService','cloudResponsibility','cloudDependency','exemption'])set(name,fixture[name]);
 next();assert.equal(d.querySelector('[data-page="2"]').hidden,false);
 for(const name of ['mainFunction','category_reason','review'])set(name,fixture[name]);
 d.querySelector('[data-doc="title"]').value=fixture.documents[0].title;
 d.querySelector('[data-doc="version"]').value='104';
 next();assert.match(result(),/Kategorie: Běžný výrobek/);assert.doesNotMatch(result(),/Předběžně|modul A|posouzení shody|časová použitelnost/i);
 assert.equal(d.querySelectorAll('#result h3').length,6);
 d.querySelector('#export').click();d.querySelector('#docx').click();assert.equal(downloads.length,2);
 const out=process.env.CRA_ARTIFACTS||'/tmp/cra-test-output';fs.mkdirSync(out,{recursive:true});
 for(const [i,ext] of ['json','docx'].entries())fs.writeFileSync(path.join(out,'AMiNi5D.'+ext),Buffer.from(await downloads[i].arrayBuffer()));
 const exported=JSON.parse(await downloads[0].text());assert.equal(exported.schemaVersion,4);assert.equal(exported.result.confidence,'determined');assert.equal(exported.record.approved,false);
 const legacy={schemaVersion:3,inputs:{...fixture,placement:'old',modification:'yes',groupRegime:'no',fossDocumentation:'yes',role:'integrator',highRiskAi:'yes',ehr:'yes',approvalStatus:'approved',approvalConfirmed:'on'},result:{kind:'critical',route:'old',timing:'old'}};
 async function load(payload){const el=d.querySelector('#import-file');const file={size:100,text:async()=>JSON.stringify(payload)};Object.defineProperty(el,'files',{value:[file],configurable:true});await el.onchange({target:el});assert.match(d.querySelector('#import-status').textContent,/Vstupy načteny/);}
 function finish(){next();next();next();}
 await load(legacy);finish();assert.match(result(),/Kategorie: Běžný výrobek/);assert.match(result(),/Návrh k internímu schválení/);
 await load({inputs:{...fixture,mainFunction:''}});finish();assert.match(result(),/Předběžně: Běžný výrobek/);assert.match(result(),/Chybí konkrétní základní funkce/);
 await load({inputs:{...fixture,market:'no'}});finish();assert.match(result(),/Kategorie se nepřiděluje/);assert.doesNotMatch(result(),/Běžný výrobek/);
 await load({inputs:{...fixture,assessmentType:'group',models:['Model A','Model B'],groupClassification:'yes',groupRegime:'no'}});finish();assert.match(result(),/Kategorie: Běžný výrobek/);
 await load({inputs:{...fixture,assessmentType:'group',models:['Model A','Model B'],groupClassification:'unknown'}});finish();assert.match(result(),/Kategorie neurčena/);
 await load({inputs:{...fixture,categories:['I-12'],review:'confirmed'}});finish();assert.match(result(),/Příloha III, třída I, bod 12/);
 await load({inputs:{...fixture,categories:['invalid'],review:'confirmed'}});finish();assert.match(result(),/Kategorie neurčena/);assert.match(result(),/neznámou kategorii/);
 await load({inputs:{...fixture,product:'<img src=x onerror=alert(1)>',documents:[{title:'<script>alert(1)</script>',reference:'javascript:alert(1)'}]}});finish();assert.equal(d.querySelectorAll('#result img,#result script,#result a[href^="javascript:"]').length,0);
 assert.deepEqual(errors,[]);dom.window.close();console.log('DOM wizard, JSON/DOCX export, legacy import, groups, uncertainty and escaping passed.');
})().catch(e=>{dom.window.close();console.error(e);process.exit(1)});
