/* One concise record for the screen, DOCX and JSON. */
(function(root){
'use strict';
const clean=x=>typeof x==='string'?x.trim():'';
const unique=items=>[...new Set(items.filter(Boolean))];
const law=(n,label)=>({label:label||'CRA čl. '+n,url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32024R2847#art_'+n});
function build(input,result){
 const a=CRA.normalizeInputs(input),r=result||CRA.classify(a);
 const docs=a.documents.filter((d,i,all)=>all.findIndex(x=>JSON.stringify(x)===JSON.stringify(d))===i);
 const gaps=[...r.openQuestions];
 for(const [key,label] of [['manufacturer','výrobce'],['recordVersion','verze záznamu'],['recordDate','datum záznamu'],['preparedBy','zpracovatel'],['approvedBy','schvalující osoba'],['approvedDate','datum schválení']])if(!a[key])gaps.push('Pro schválení chybí: '+label+'.');
 if(a.productType==='hardware'&&!a.hwVersion&&!a.variantScope)gaps.push('Pro schválení vymezte zahrnuté HW verze.');
 if((a.productType==='software'||a.firmware!=='none')&&!a.fwVersion&&!a.variantScope)gaps.push('Pro schválení vymezte zahrnuté SW/FW verze.');
 if(!docs.some(d=>d.title||d.reference))gaps.push('Pro schválení uveďte podklad rozhodujících závěrů.');
 if(a.evidenceConfirmed!=='on')gaps.push('Pro schválení potvrďte doložení rozhodujících závěrů.');
 if(a.approvalConfirmed!=='on')gaps.push('Chybí výslovné potvrzení interního schválení za výrobce.');
 if(r.confidence!=='determined')gaps.push('Interní schválení nelze uzavřít, dokud chybí rozhodující informace.');
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 if(a.approvedDate&&(!/^\d{4}-\d{2}-\d{2}$/.test(a.approvedDate)||Number.isNaN(Date.parse(a.approvedDate))))gaps.push('Datum schválení není platné.');
 if(a.approvedDate&&a.recordDate&&a.approvedDate<a.recordDate)gaps.push('Datum schválení nesmí předcházet datu záznamu.');
 if(a.approvedDate>today)gaps.push('Datum uskutečněného schválení nemůže být v budoucnosti.');
 const approved=a.approvalStatus==='approved'&&!gaps.length;
 const status=approved?'Schváleno výrobcem':'Návrh k internímu schválení';
 const sections=['Identifikace a rozsah posouzení','Působnost CRA','Výsledná kategorie','Základní funkce a zdůvodnění zařazení','Použité podklady a relevantní právní odkazy','Nevyřešené otázky a interní schválení'].map((title,i)=>({title:(i+1)+'. '+title,items:[],refs:[]}));
 const put=(n,label,value)=>{if(clean(value))sections[n-1].items.push({label,text:clean(value)});};
 put(1,a.assessmentType==='group'?'Produktová skupina':'Výrobek',a.product);
 put(1,'Zahrnuté modely',a.assessmentType==='group'?a.models.join('\n'):'');
 for(const [key,label] of [['manufacturer','Výrobce'],['hwVersion','HW verze'],['fwVersion','SW/FW verze'],['recordVersion','Verze záznamu'],['recordDate','Datum záznamu'],['purpose','Účel a hranice dodávky'],['firmwareDetails','Dodaný software'],['integratorBoundary','Aplikace integrátora']])put(1,label,a[key]);
 put(1,'Rozsah HW a SW/FW variant',a.variantScope);
 if(a.cloud!=='none')put(1,'Vzdálená služba',[a.cloudService,r.cloud].filter(Boolean).join(' — '));
 put(2,'Závěr',({in:'Spadá do působnosti CRA.',out:'Mimo působnost CRA.',unknown:'Působnost CRA není určena.'})[r.scope]+' '+r.scopeReason);
 put(3,'Kategorie',(r.confidence==='preliminary'?'Předběžně: ':'')+r.title);
 if(r.scope!=='out'){
  put(4,'Základní funkce',a.mainFunction);put(4,'Zdůvodnění',a.category_reason);
  put(4,'Položka přílohy',r.selected.map(c=>(c.group==='IV'?'Příloha IV':'Příloha III, třída '+c.group)+', bod '+c.n+': '+c.title).join('\n'));
 }else put(4,'Zařazení','Porovnání kategorií se při vynětí z působnosti neuplatní.');
 if(docs.length)sections[4].documents=docs;
 sections[4].refs=[law(2,'CRA čl. 2 — působnost a výjimky'),law(3,'CRA čl. 3 — definice výrobku a vzdáleného zpracování')];
 if(r.scope!=='out')sections[4].refs.push(law(7,'CRA čl. 7 a příloha III'),law(8,'CRA čl. 8 a příloha IV'),{label:'Nařízení (EU) 2025/2392 — technické definice, přílohy I–II',url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32025R2392'},{label:'Pokyny Komise C/2026/6013, oddíl 6.1 — nezávazný výklad základní funkce',url:'https://eur-lex.europa.eu/eli/C/2026/6013/oj'});
 if(a.foss==='yes'&&a.market==='no')sections[4].refs.push({label:'CRA bod odůvodnění 18 — nekomerční FOSS',url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32024R2847'});
 sections[5].issues=unique(a.approvalStatus==='approved'&&!approved?gaps:r.openQuestions);
 put(6,'Zpracoval',a.preparedBy);
 put(6,'Stav interního schválení',status);
 if(approved){put(6,'Schválil za výrobce',a.approvedBy);put(6,'Datum interního schválení',a.approvedDate);}
 return {version:CRA.version,confidence:r.confidence,status,approved,sections};
}
root.CRA_REPORT={build};
})(typeof window!=='undefined'?window:globalThis);

