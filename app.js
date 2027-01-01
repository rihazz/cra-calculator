const form=document.querySelector('#assessment'),result=document.querySelector('#result');let page=0,last=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const law='https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32024R2847';
const technical='https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32025R2392';
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
const qs=[['market','Je produkt dodáván na trh EU v rámci obchodní činnosti?','Dodání za úplatu i zdarma. Vlastní interní použití bez dodání na trh posuzujte zvlášť. Čl. 3 body 21–22.'],['connection','Je výrobek podle svého určení nebo rozumně předvídatelného použití datově propojen s jiným zařízením nebo sítí?','Ano zvolte také pro lokální Ethernet, RS-485, USB nebo softwarové rozhraní; spojení může být přímé i přes jiný systém. Internet není podmínkou a zařízení nemusí být připojeno trvale. Ne zvolte pouze při absenci takového datového spojení i v rozumně předvídatelném použití. Čl. 2 odst. 1 a čl. 3 body 8–10.']];
document.querySelector('#scope-questions').innerHTML=qs.map(([name,title,hint])=>`<label>${title}<select name="${name}" required><option value="">Vyberte…</option><option value="yes">Ano</option><option value="no">Ne</option><option value="unknown">Nevím / potřebuji ověřit</option></select><small>${hint}</small></label>`).join('');
document.querySelector('#categories').innerHTML=['IV','II','I'].map((g,i)=>`<details ${i===0?'open':''}><summary class="group-head">${i+1}. ${g==='IV'?'Kritické výrobky · příloha IV':'Důležité výrobky · třída '+g} <small>${CRA.categories.filter(c=>c.group===g).length} kategorií · rozbalit seznam</small></summary>${CRA.categories.filter(c=>c.group===g).map(c=>`<label class="category"><input type="checkbox" name="categories" value="${c.id}"><span>${c.n}. ${c.title}<small>${c.help}</small><small><strong>Kdy označit:</strong> ${c.applies}</small><small><strong>Co samo nestačí:</strong> ${c.notEnough}</small>${link(technical,'Technická definice: '+(g==='IV'?'příloha II':'příloha I, třída '+g)+', bod '+c.n)}</span></label>`).join('')}</details>`).join('');
// Shared assessment view: pure formatting used by screen, print and regression checks.
function referenceHtml(value){
 const text=String(value||'');
 try{const u=new URL(text);if(['https:','http:'].includes(u.protocol))return `<a href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;}catch{}
 return esc(text||'Odkaz neuveden');
}
function formatAnswer(value){return value&&typeof value==='object'?JSON.stringify(value):String(value??'');}
// Editable assessment controls.
let documentNumber=0;
function addDocument(){
 const n=++documentNumber,row=document.createElement('fieldset');row.className='document-row';
 row.innerHTML=`<legend>Dokument ${n}</legend><div class="cols"><label>Název / označení<input name="document_${n}_title" data-doc="title" maxlength="500" placeholder="Např. BRS, TS, návod, matice kategorií"></label><label>Verze / revize<input name="document_${n}_version" data-doc="version" maxlength="200" placeholder="Např. 104, kap. 1.2"></label></div><label>Datum dokumentu<input name="document_${n}_date" data-doc="date" type="date"></label><label>Umístění / interní identifikace dokumentu<input name="document_${n}_reference" data-doc="reference" maxlength="2000" placeholder="Interní úložiště dokumentace / cesta / ID; případně https://…"><small>Webové odkazy HTTP/HTTPS budou ve výsledku klikací. Interní cesty a ID zůstanou jako text.</small></label><label>Platí pro<input name="document_${n}_appliesTo" data-doc="appliesTo" maxlength="1000" placeholder="Celý posuzovaný rozsah, nebo konkrétní modely"></label><button type="button" class="textbutton remove-document" aria-label="Odebrat dokument ${n}">Odebrat dokument</button>`;
 row.querySelector('.remove-document').onclick=()=>{row.remove();invalidateApproval();document.querySelector('#add-document').focus();};
 document.querySelector('#documents').append(row);return row;
}
function syncAssessment(){
 const group=form.elements.assessmentType.value==='group';
 document.querySelector('#group-wrap').hidden=!group;
 for(const name of ['models','groupClassification']){form.elements[name].disabled=!group;form.elements[name].required=group;}
 document.querySelector('#product-label').textContent=group?'Název produktové skupiny':'Název a verze produktu';
 form.elements.product.placeholder=group?'Např. volně programovatelné řídicí systémy HVAC':'Např. řídicí systém / HMI panel / vývojový nástroj, verze…';
 const field=document.querySelector('#rationale-field');
 const slot=document.querySelector(group?'#group-rationale-slot':'#single-rationale-slot');
 if(field.parentElement!==slot)slot.append(field);
 document.querySelector('#rationale-label').textContent=group?'Společné vlastnosti a zdůvodnění klasifikace skupiny':'Zdůvodnění klasifikace';
 field.querySelector('small').textContent=group?'Popište společný účel a hlavní funkci modelů, dodaný software, rozhraní a návaznost na cloud. Uveďte rozdíly a proč neovlivňují společné zařazení. Text se převezme do výsledku; potvrzení porovnání zvolte v otázce níže.':'Uveďte klíčovou funkci, porovnání technických definic a důvod zařazení. Lze odkázat na konkrétní kapitoly podkladů.';
}
function data(){const d=Object.fromEntries(new FormData(form));
 d.documents=[...document.querySelectorAll('.document-row')].map(row=>Object.fromEntries([...row.querySelectorAll('[data-doc]')].map(e=>[e.dataset.doc,e.value])));
 for(const key of Object.keys(d))if(key.startsWith('document_'))delete d[key];
 if(form.elements.productType.value!=='hardware')delete d.hardwareMode;
 d.categories=[...form.querySelectorAll('[name="categories"]:checked')].map(e=>e.value);return CRA.normalizeInputs(d);}
function sync(){
 if(form.elements.assessmentType)syncAssessment();
 if(form.elements.productType.value!=='software'&&form.elements.cloud.value==='standalone')form.elements.cloud.value='unknown';
 const sw=form.elements.productType.value==='software',hw=form.elements.productType.value==='hardware',cloud=['included','optional','standalone'].includes(form.elements.cloud.value);
 for(const [id,on,names] of [['foss-wrap',sw,['foss']],['firmware-wrap',hw,['firmware','hardwareMode']],['cloud-detail-wrap',cloud,['cloudService','cloudResponsibility','cloudDependency']]]){document.querySelector('#'+id).hidden=!on;for(const n of names){form.elements[n].required=on;form.elements[n].disabled=!on;}}
const standalone=document.querySelector('#standalone-option');standalone.disabled=!sw;standalone.hidden=!sw;
 if(!sw&&form.elements.cloud.value==='standalone')form.elements.cloud.value='unknown';
 const service=form.elements.cloudService.value.trim();document.querySelector('#cloud-dependency-label').textContent=service?'Přestane bez vzdálené služby „'+service+'“ fungovat některá funkce posuzovaného výrobku?':'Přestane bez výše pojmenované vzdálené služby fungovat některá funkce posuzovaného výrobku?';
 document.querySelector('#exemption-wrap').hidden=form.elements.exemption.value!=='yes';form.elements.exemptionEvidence.required=form.elements.exemption.value==='yes';}
function show(n){page=n;form.hidden=false;result.hidden=true;document.querySelectorAll('.page').forEach((e,i)=>e.hidden=i!==n);document.querySelectorAll('#steps li').forEach((e,i)=>e.classList.toggle('active',i===n));document.querySelector('#back').hidden=n===0;document.querySelector('#next').textContent=n===2?'Zobrazit zařazení →':'Pokračovat →';document.querySelector('#step-caption').textContent=(n+1)+' ze 3 kroků';document.querySelector('#error').textContent='';sync();}
function validate(){for(const e of document.querySelector(`[data-page="${page}"]`).querySelectorAll('input,select,textarea')){if(!e.disabled&&e.required&&!e.value.trim()){document.querySelector('#error').textContent='Doplňte zvýrazněnou otázku. Pokud odpověď neznáte, zvolte „Nevím“. ';e.focus();return false;}}if(page===0){const issues=CRA.groupIssues(data());if(issues.length){document.querySelector('#error').textContent=issues.join(' ');form.elements.models.focus();return false;}}const cats=page===2?data().categories:[];if(page===2&&form.elements.review.value==='candidate'&&!cats.length){document.querySelector('#error').textContent='Označte alespoň jednu kandidátní kategorii, nebo zvolte neúplnou kontrolu.';form.elements.review.focus();return false;}if(page===2&&form.elements.review.value==='confirmed'&&cats.length>1){document.querySelector('#error').textContent='Pro potvrzený výsledek označte nejvýše jednu kategorii odpovídající jediné základní funkci. Při nejistotě zvolte kandidátní zařazení.';form.elements.review.focus();return false;}return true;}
const list=items=>'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
function invalidateApproval(){
 if(!form.elements.approvalStatus)return;
 form.elements.approvalStatus.value='draft';form.elements.approvalConfirmed.checked=false;form.elements.evidenceConfirmed.checked=false;
}
function renderRecord(record){
 return `<h2 class="record-title">Záznam klasifikace CRA</h2>${record.sections.map(s=>`<div class="result-block"><h3>${esc(s.title)}</h3>${s.items.map(i=>`<p class="multiline"><strong>${esc(i.label)}: </strong>${esc(i.text)}</p>`).join('')}${s.documents?s.documents.map(d=>`<p class="multiline">${[esc(d.title),d.version?'Revize: '+esc(d.version):'',d.date?'Datum: '+esc(d.date):'',d.reference?'Umístění: '+referenceHtml(d.reference):'',d.appliesTo?'Platnost: '+esc(d.appliesTo):''].filter(Boolean).join(' — ')}</p>`).join(''):''}${s.issues?(s.issues.length?list(s.issues):'<p>Žádné nevyřešené otázky ze zadaných odpovědí.</p>'):''}${s.refs.length?`<p>${s.refs.map(x=>link(x.url,esc(x.label))).join(' · ')}</p>`:''}</div>`).join('')}`;
}
function render(){
 const a=data(),r=CRA.classify(a),record=CRA_REPORT.build(a,r);
 last={schemaVersion:4,version:CRA.version,generatedAt:new Date().toISOString(),inputs:a,result:r,record};
 form.hidden=true;result.hidden=false;document.querySelectorAll('#steps li').forEach((e,i)=>e.classList.toggle('active',i===3));
 result.innerHTML=renderRecord(record)+`<div class="actions"><button id="edit" type="button" class="secondary">← Upravit vstupy</button><button id="export" type="button" class="secondary">Export JSON ↓</button><button id="docx" type="button">Export DOCX ↓</button></div>`;
 document.querySelector('#edit').onclick=()=>show(2);
 document.querySelector('#export').onclick=()=>{const b=new Blob([JSON.stringify(last,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='cra-posouzeni-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 document.querySelector('#docx').onclick=()=>{try{CRA_DOCX.download(result,last);}catch(e){alert('Dokument se nepodařilo vytvořit. Zkuste export znovu nebo uchovejte výsledek pomocí JSON.');}};
 result.scrollIntoView({behavior:'smooth',block:'start'});
}
const approvalFields=new Set(['approvalStatus','approvedBy','approvedDate','approvalConfirmed','evidenceConfirmed']);
for(const event of ['input','change'])form.addEventListener(event,e=>{if(!approvalFields.has(e.target.name))invalidateApproval();else if(['approvedBy','approvedDate'].includes(e.target.name))form.elements.approvalConfirmed.checked=false;});
const today=new Date();form.elements.recordDate.defaultValue=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
document.querySelector('#add-document').onclick=()=>{invalidateApproval();const row=addDocument();row.querySelector('input').focus();};addDocument();
form.addEventListener('change',sync);form.elements.cloudService.addEventListener('input',sync);form.addEventListener('submit',e=>{e.preventDefault();if(!validate())return;if(page<2){show(page+1);document.querySelector('.panel').scrollIntoView({behavior:'smooth',block:'start'});}else render();});document.querySelector('#back').onclick=()=>show(page-1);document.querySelector('#reset').onclick=()=>{if(confirm('Smazat aktuální odpovědi a začít znovu?')){form.reset();document.querySelector('#documents').replaceChildren();documentNumber=0;addDocument();last=null;show(0);}};show(0);

// Expand exported evidence for printing; restore the on-screen disclosure state afterwards.
let printDetails=[];
window.addEventListener('beforeprint',()=>{printDetails=[...result.querySelectorAll('details')].map(e=>[e,e.open]);for(const [e] of printDetails)e.open=true;});
window.addEventListener('afterprint',()=>{for(const [e,open] of printDetails)e.open=open;printDetails=[];});




// Older JSON uses only recognized inputs. Stored results and removed fields are ignored.
document.querySelector('#import').onclick=()=>document.querySelector('#import-file').click();
document.querySelector('#import-file').onchange=async e=>{
 const status=document.querySelector('#import-status'),file=e.target.files[0];if(!file)return;
 try{
  if(file.size>2*1024*1024)throw new Error('JSON je příliš velký (maximum 2 MB).');
  const a=CRA.importInputs(JSON.parse(await file.text()));
  form.reset();document.querySelector('#documents').replaceChildren();documentNumber=0;
  for(const [key,value] of Object.entries(a)){
   if(['documents','categories','models'].includes(key))continue;
   const el=form.elements.namedItem(key);if(!el)continue;
   if(el.type==='checkbox')el.checked=value==='on';else el.value=value;
  }
  form.elements.models.value=(a.models||[]).join('\n');
  const unknown=a.categories.filter(id=>!CRA.categories.some(c=>c.id===id));
  if(unknown.length){form.elements.review.value='unknown';form.elements.evidence.value=[a.evidence,'Import obsahoval neznámou kategorii. Znovu proveďte porovnání příloh III a IV.'].filter(Boolean).join('\n');}
  for(const el of form.querySelectorAll('[name="categories"]'))el.checked=a.categories.includes(el.value);
  for(const doc of a.documents){const row=addDocument();for(const el of row.querySelectorAll('[data-doc]'))el.value=doc[el.dataset.doc]||'';}
  if(!a.documents.length)addDocument();
  invalidateApproval();last=null;show(0);
  status.textContent='Vstupy načteny. Výsledek se přepočítá z aktuálních pravidel; interní schválení potvrďte znovu.';
 }catch(error){status.textContent='JSON se nepodařilo načíst: '+error.message;}
 finally{e.target.value='';}
};

