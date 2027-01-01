/* Human-readable record shared by the screen and DOCX. Classification stays in engine.js. */
(function(root){
'use strict';
const clean=x=>String(x??'').trim();
const unique=items=>[...new Set(items.filter(Boolean))];
const law=(n,label)=>({label:label||'CRA čl. '+n,url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32024R2847#art_'+n});
function documents(a){
 const docs=(a.documents||[]).map(d=>({...d}));
 for(const id of ['product','scope','cloud','category','route','role','timing'])if(clean(a[id+'_source']))docs.push({title:a[id+'_source'],version:a[id+'_version']||'',reference:'',appliesTo:''});
 const seen=new Set();return docs.filter(d=>{const key=JSON.stringify([d.title,d.version,d.reference,d.appliesTo].map(clean));if(seen.has(key))return false;seen.add(key);return true;});
}
function questions(a,r){
 const issues=[];
 const add=(when,text)=>{if(when)issues.push(text);};
 add(r.scope==='unknown','Nejsou uzavřeny podmínky působnosti CRA. Doplňte rozhodující odpovědi v kroku 1 a 2; výsledek může změnit působnost i kategorii.');
 add(a.assessmentType==='group'&&a.groupClassification!=='yes','Není dokončeno porovnání společné základní funkce a rozhodujících vlastností modelů. Může být nutné skupinu rozdělit.');
 add(r.scope==='in'&&(r.kind==='unresolved'||a.review!=='confirmed'),'Není dokončena kontrola příloh III a IV proti základní funkci a technickým popisům. Kategorie a návazný postup shody se mohou změnit.');
 add(r.scope==='in'&&!clean(a.mainFunction),'Chybí konkrétní základní funkce výrobku. Bez ní nelze věcně doložit porovnání kategorií.');
 add(r.scope==='in'&&!clean(a.category_reason),'Chybí věcné zdůvodnění výsledku kontroly příloh III a IV a technických popisů. Samotné označení nebo neoznačení kategorie není dostatečné.');
 add(a.productType==='hardware'&&(!a.hardwareMode||a.hardwareMode==='unknown'),'Není ověřeno, zda jde o pevný firmware nebo volně programovatelné zařízení. Upřesněte charakter dodávky a hranice aplikace integrátora.');
 add(a.productType==='hardware'&&a.firmware!=='none'&&!clean(a.firmwareDetails),'Chybí popis dodaného firmware a softwarových částí. Může změnit hranice posuzovaného výrobku.');
 add(a.hardwareMode==='programmable'&&!clean(a.integratorBoundary),'Chybí hranice mezi softwarem dodaným výrobcem a aplikací integrátora. Doplňte, co je předmětem tohoto záznamu.');
 add(a.exemption==='yes'&&!clean(a.exemptionEvidence),'Chybí konkrétní výjimka a podklad pro splnění jejích podmínek. Vynětí z CRA není doloženo.');
 add(['included','optional','standalone'].includes(a.cloud)&&!clean(a.cloudService),'Chybí název a účel vzdálené služby. Nelze doložit hranici výrobku a cloudu.');
 add(r.scope==='in'&&a.assessmentType==='group'&&a.groupRegime!=='yes','Postup shody a uvedení na trh nejsou společně potvrzeny. Je nutné samostatné posouzení jednotlivých modelů.');
 add(r.scope==='in'&&(!a.placement||a.placement==='unknown'||a.placement==='old'&&!['yes','no'].includes(a.modification)),'Chybí určení uvedení konkrétních kusů/verzí na trh nebo posouzení pozdější podstatné změny. Nelze uzavřít časovou použitelnost povinností.');
 add(r.scope==='in'&&a.highRiskAi!=='no'&&a.highRiskAi!=='yes','Není ověřeno, zda jde o vysoce rizikový systém AI. Souběh může změnit postup shody.');
 add(r.scope==='in'&&a.ehr!=='no'&&a.ehr!=='yes','Není ověřeno, zda jde o systém EHR. Souběh může změnit postup shody a termíny.');
 add(r.scope==='in'&&(a.highRiskAi==='yes'||a.ehr==='yes'),'Zvláštní postup pro AI nebo EHR vyžaduje samostatné doložení. Obecný postup v tomto záznamu není konečným určením souběhu.');
 add(r.scope==='in'&&a.productType==='software'&&(!a.foss||a.foss==='unknown'),'Chybí ověření licence celého softwarového produktu. Může ovlivnit použití zvláštního postupu pro FOSS.');
 add(r.scope==='in'&&['I','II'].includes(r.kind)&&a.foss==='yes'&&!['yes','no'].includes(a.fossDocumentation),'Není potvrzeno veřejné zpřístupnění technické dokumentace FOSS při uvedení na trh. Nelze uzavřít podmínky čl. 32 odst. 5.');
 add(!a.role||a.role==='unknown','Chybí určení role hospodářského subjektu. Nelze určit odpovědnost za záznam a posouzení shody.');
 for(const line of clean(a.evidence).split(/\r?\n/).filter(Boolean))issues.push(line);
 return unique(issues);
}
function approvalGaps(a,r,issues,docs){
 const gaps=[...issues];
 for(const [key,label] of [['manufacturer','výrobce'],['recordVersion','verze záznamu'],['recordDate','datum záznamu'],['preparedBy','zpracovatel'],['approvedBy','schvalující osoba'],['approvedDate','datum schválení']])if(!clean(a[key]))gaps.push('Pro schválení chybí: '+label+'.');
 if(a.productType==='hardware'&&!clean(a.hwVersion))gaps.push('Pro schválení vymezte zahrnuté HW verze.');
 if((a.productType==='software'||a.firmware!=='none')&&!clean(a.fwVersion))gaps.push('Pro schválení vymezte zahrnuté SW/FW verze.');
 if(!docs.some(d=>clean(d.title)||clean(d.reference)))gaps.push('Pro schválení uveďte podklad, podle kterého byly závěry ověřeny.');
 if(a.evidenceConfirmed!=='on')gaps.push('Není potvrzeno, že uvedené podklady dokládají rozhodující závěry a nezůstává chybějící důkaz.');
 if(a.approvalConfirmed!=='on')gaps.push('Chybí výslovné potvrzení interního schválení za výrobce.');
 if(a.role!=='manufacturer')gaps.push('Stav „Schváleno výrobcem“ vyžaduje posouzení v roli výrobce.');
 if(clean(a.approvedDate)&&clean(a.recordDate)&&a.approvedDate<a.recordDate)gaps.push('Datum schválení nesmí předcházet datu záznamu.');
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 if(a.approvedDate>today)gaps.push('Datum uskutečněného schválení nemůže být v budoucnosti.');
 return unique(gaps);
}
function build(a,r){
 const docs=documents(a),issues=questions(a,r),gaps=approvalGaps(a,r,issues,docs);
 const approved=a.approvalStatus==='approved'&&gaps.length===0;
 const status=approved?'Schváleno výrobcem':'Návrh k internímu schválení';
 const sections=Array.from({length:6},(_,i)=>({title:['1. Identifikace','2. Účel a rozsah výrobku','3. Působnost CRA','4. Kategorie a zdůvodnění','5. Časová použitelnost a postup shody','6. Podklady a schválení'][i],items:[],refs:[]}));
 const put=(n,label,text)=>{if(clean(text))sections[n-1].items.push({label,text:clean(text)});};
 const refs=(n,items)=>{sections[n-1].refs=items;};
 put(1,a.assessmentType==='group'?'Produktová skupina':'Výrobek',a.product);
 put(1,'Zahrnuté modely',a.assessmentType==='group'?(a.models||[]).join('\n'):'');
 put(1,'Výrobce',a.manufacturer);put(1,'HW verze',a.hwVersion);put(1,'SW/FW verze',a.fwVersion);
 put(1,'Verze záznamu',a.recordVersion);put(1,'Datum záznamu',a.recordDate);
 put(2,'Účel a hranice dodávky',a.purpose);
 put(2,'Typ zařízení',({fixed:'Zařízení s pevným firmwarem',programmable:'Volně programovatelné zařízení',other:'Jiný hardware / bez firmware',unknown:'Typ není ověřen'})[a.hardwareMode]);
 put(2,'Dodaný software',a.productType==='hardware'?a.firmwareDetails:'');put(2,'Aplikace integrátora',a.integratorBoundary);
 put(2,'Vzdálená služba',r.cloud);
 let scope=r.scope==='in'?'Spadá do působnosti CRA. Výrobek je dodáván na trh EU v obchodní činnosti a zahrnuje přímé nebo nepřímé datové připojení; nebyla uplatněna výjimka.':r.scope==='out'?'Nespadá do působnosti CRA podle uvedených podmínek.':'Působnost CRA nelze ze zadaných odpovědí uzavřít.';
 if(r.scope==='out'){
 const reasons=[];if(a.market==='no')reasons.push('Není dodáván na trh EU v rámci obchodní činnosti.');if(a.connection==='no')reasons.push('Zamýšlené ani rozumně předvídatelné použití nezahrnuje datové připojení.');if(a.exemption==='yes')reasons.push('Uplatněná výjimka: '+(clean(a.exemptionEvidence)||'podklad dosud neuveden')+'.');if(a.cloud==='standalone'&&a.productType==='software')reasons.push('Posuzována je samostatná služba, která nesplňuje definici vzdáleného zpracování dat jako součásti výrobku.');scope+=' '+reasons.join(' ');
 }
 put(3,'Závěr',scope);refs(3,[law(2),law(3)]);
 const candidate=r.scope==='in'&&['I','II','critical'].includes(r.kind)&&a.review!=='confirmed';
 const category=r.scope==='out'?'Kategorie uvnitř CRA se nepřiděluje.':r.kind==='unresolved'||r.scope!=='in'?'Kategorie není uzavřena.':(candidate?'Kandidátní zařazení: ':'')+({default:'Běžný výrobek',I:'Důležitý výrobek třídy I',II:'Důležitý výrobek třídy II',critical:'Kritický výrobek'})[r.kind];
 put(4,'Kategorie',category);
 if(r.scope!=='out'){
 put(4,'Základní funkce',a.mainFunction);put(4,'Zdůvodnění a porovnání',a.category_reason);
 const selected=CRA.categories.filter(c=>(a.categories||[]).includes(c.id));
 put(4,'Výsledek kontroly příloh',a.review==='confirmed'?(selected.length?'Uživatel potvrdil kontrolu všech kategorií příloh III a IV a technických popisů. Odpovídající položka: '+selected.map(c=>(c.group==='IV'?'Příloha IV':'Příloha III, třída '+c.group)+', bod '+c.n+': '+c.title).join('\n'):'Uživatel potvrdil porovnání příloh III a IV a technických popisů nařízení 2025/2392; základní funkce podle tohoto porovnání neodpovídá žádné z uvedených kategorií.'):'Kontrola základní funkce proti přílohám III a IV a technickým popisům není dokončena.');
 refs(4,[law(7,'CRA čl. 7 odst. 1'),law(8),{label:'Technické popisy – nařízení (EU) 2025/2392',url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32025R2392'}]);
 }
 const common=a.assessmentType!=='group'||a.groupClassification==='yes'&&a.groupRegime==='yes';
 const legacy=r.scope==='in'&&common&&a.placement==='old'&&a.modification==='no';
 let timing=r.scope==='out'?'Časová použitelnost povinností CRA se při tomto závěru o vynětí neuplatní.':r.timing;
 if(legacy)timing='Posuzované kusy/verze byly uvedeny na trh před 11. 12. 2027 a od tohoto data nepodléhají podstatné změně. Podle čl. 69 odst. 2 se na ně neuplatní požadavek na posouzení shody podle CRA. Povinnosti hlášení podle čl. 14 tím nejsou vyloučeny; použijí se od 11. 9. 2026 také pro dříve uvedené výrobky (čl. 69 odst. 3 a čl. 71).';
 if(r.scope==='unknown')timing='Časovou použitelnost nelze uzavřít, dokud není určena působnost CRA a rozhodující podmínky uvedení na trh.';
 put(5,'Časová použitelnost',timing);
 let route=r.route;
 if(r.scope==='unknown')route='Postup shody není určen, protože působnost CRA není uzavřena.';
 if(legacy)route='Pouze pro případ, kdy by se povinnost posouzení shody uplatnila: '+route;
 if(a.ehr==='no')route=route.replace('FOSS / AI / EHR','zvláštní režimy relevantní pro daný model');
 put(5,legacy?'Podmíněně přípustný postup pro budoucí použití':'Přípustný postup shody',route);
 if(r.scope==='in')put(5,'Význam záznamu','Interní schválení kategorizace není prokázáním shody výrobku. Modul A znamená interní kontrolu výrobce, nikoli povinné externí ověření kategorizace.');
 refs(5,r.scope==='out'?[]:[law(69),law(71),law(32),...(a.highRiskAi!=='no'?[law(12)]:[]),...(a.ehr!=='no'?[{label:'EHDS – čl. 104 a 105 nařízení (EU) 2025/327',url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32025R0327'}]:[])]);
 sections[5].documents=docs;
 sections[5].issues=a.approvalStatus==='approved'&&!approved?gaps:issues;
 put(6,'Zpracovatel',a.preparedBy);
 if(approved){put(6,'Schválil za výrobce',a.approvedBy);put(6,'Datum interního schválení',a.approvedDate);}
 return {version:CRA.version,status,approved,approvalGaps:gaps,sections};
}
root.CRA_REPORT={build};
})(typeof window!=='undefined'?window:globalThis);
