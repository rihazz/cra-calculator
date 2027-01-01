(function(root){
const categories=[
['I',1,'Správa identit a privilegovaných přístupů','Včetně autentizačních a přístupových čteček. Rozhoduje správa nebo ověřování identit a přístupových oprávnění.'],
['I',2,'Samostatné a vestavěné prohlížeče','Prohlížení webového obsahu jako základní funkce; zobrazení vizualizace v HMI samo o sobě nestačí.'],
['I',3,'Správci hesel','Správa a bezpečné uchovávání hesel.'],['I',4,'Antimalware','Vyhledávání, odstraňování nebo izolace škodlivého softwaru.'],
['I',5,'VPN','Vytváření šifrovaného logického tunelu; klienti, servery a VPN brány. HTTPS není samo o sobě VPN.'],
['I',6,'Systémy správy sítí','Monitoring a řízení síťových operací a konfigurace síťových prvků. Nastavování regulačních parametrů HVAC samo tuto funkci neprokazuje.'],
['I',7,'SIEM','Korelace událostí z více zdrojů pro bezpečnostní analýzu.'],['I',8,'Správci zavádění systému','Boot manager jako posuzovaný produkt; běžný bootloader uvnitř PLC automaticky nezařazuje celé PLC.'],
['I',9,'PKI a vydávání digitálních certifikátů','Správa infrastruktury veřejných klíčů a vydávání certifikátů.'],
['I',10,'Fyzická a virtuální síťová rozhraní','Připojení zařízení k síti prostřednictvím API ovladače, zpravidla linková/fyzická vrstva; též adaptéry pro Fieldbus. U převodníku doložte vrstvy a způsob připojení.'],
['I',11,'Operační systémy','Operační systém jako základní funkce posuzovaného produktu.'],
['I',12,'Routery, internetové modemy a switche','Router řídí trasy mezi sítěmi; switch předává pakety a má management plane dle 2025/2392. Samotný název gateway nestačí.'],
['I',13,'Mikroprocesory s bezpečnostními funkcemi','Samostatně dodávané procesory; odlište od odolných proti manipulaci ve třídě II.'],
['I',14,'Mikrokontroléry s bezpečnostními funkcemi','Posuzujte prodávaný čip, nikoli automaticky zařízení, které jej obsahuje.'],
['I',15,'ASIC a FPGA s bezpečnostními funkcemi','Integrované obvody ASIC nebo FPGA s bezpečnostními funkcemi.'],
['I',16,'Univerzální virtuální asistenti pro chytrou domácnost','Obecný virtuální asistent, nikoli každý ovladač HVAC.'],
['I',17,'Chytrá domácnost – bezpečnostní funkce','Ochrana fyzické bezpečnosti spotřebitelů v domácnosti: zámky, kamery, dětské chůvičky a alarmy i jejich centrální řízení. Regulace teploty sama nestačí.'],
['I',18,'Připojené hračky','Hračky podle 2009/48/ES připojené k internetu se sociální interakcí nebo sledováním polohy.'],
['I',19,'Vybraná nositelná zařízení','Sledování zdraví mimo MDR/IVDR, nebo zařízení určená dětem.'],
['II',1,'Hypervizory a kontejnerová běhová prostředí','Podpora virtualizovaného provozu OS a obdobných prostředí.'],
['II',2,'Firewally a IDS/IPS','Filtrování provozu nebo detekce/prevence průniků jako základní funkce.'],
['II',3,'Mikroprocesory odolné proti manipulaci','Nutné doložit úroveň odolnosti podle technického popisu 2025/2392.'],
['II',4,'Mikrokontroléry odolné proti manipulaci','Nutné odlišit od běžných bezpečnostních funkcí a secure elements.'],
['IV',1,'Hardwarová zařízení s bezpečnostními schránkami','Více diskrétních komponent, fyzická ochrana citlivých dat a kryptografických operací proti útokům. Nejde o obyčejnou uzamčenou skříň.'],
['IV',2,'Smart-meter brány a pokročilá bezpečnostní zařízení','Brány inteligentního měření podle 2019/944 a další pokročilá bezpečnostní zařízení včetně bezpečného kryptografického zpracování. Ne každá brána sběru hodnot sem patří.'],
['IV',3,'Čipové karty a obdobná zařízení, secure elements','Samostatný bezpečnostní prvek; jeho integrace sama nezvyšuje třídu celého zařízení.']
].map(([group,n,title,help])=>({id:group+'-'+n,group,n,title,help}));
const categoryExamples={"I-1": ["Produkt určený ke správě identit, ověřování nebo řízení přístupu, např. systém IAM či autentizační čtečka.", "Seznam uživatelů v PLC a změna jména/hesla chrání přístup k řízení technologie. Pokud jde pouze o podpůrnou funkci, z PLC se tím nestává systém IAM."], "I-2": ["Samostatný či vestavěný prohlížeč, pokud prohlížení webového obsahu představuje základní funkci posuzovaného produktu.", "Pouhá přítomnost Chromium v HMI není automatické zařazení celého HMI. U webového panelu doložte, zda je základní funkcí prohlížení, nebo ovládání konkrétní technologie; název HMI sám kategorii nevylučuje."], "I-3": ["Software určený k uchovávání a správě hesel uživatele.", "PLC ukládající přihlašovací údaje vlastních uživatelů není jen z tohoto důvodu správce hesel."], "I-4": ["Produkt, jehož základním účelem je hledání, odstraňování nebo izolace škodlivého softwaru.", "Ověření podpisu firmware při aktualizaci samo není antimalware."], "I-5": ["VPN klient, server nebo brána poskytující tunelování jako základní funkci.", "HTTPS pro web PLC není VPN. Ani podpůrný VPN přístup automaticky neurčuje kategorii celého regulátoru; doložte jeho roli v účelu výrobku."], "I-6": ["Nástroj pro správu a dohled síťových operací a síťových prvků.", "Změna IP adresy PLC nebo parametrů regulace HVAC sama neznamená systém správy sítí."], "I-7": ["Produkt určený ke sběru a korelaci bezpečnostních událostí z více zdrojů.", "Provozní deník PLC a seznam technologických alarmů samy nejsou SIEM."], "I-8": ["Posuzovaný produkt má za základní funkci správu zavádění operačních systémů.", "Loader pro nahrání aplikace uvnitř regulátoru sám nepřenáší kategorii správce zavádění na celý regulátor."], "I-9": ["Produkt určený ke správě PKI a vydávání digitálních certifikátů.", "Použití certifikátu nebo vlastní CA pro HTTPS zařízení samo neznamená, že zařízení má základní funkci PKI."], "I-10": ["Samostatně posuzované fyzické či virtuální síťové rozhraní, např. síťový adaptér splňující technickou definici.", "Ethernetový port v PLC slouží komunikaci řídicího systému; samotná přítomnost portu z PLC nedělá síťový adaptér. U samostatného převodníku posuďte konkrétní funkci a vrstvy."], "I-11": ["Samostatně dodávaný OS jako posuzovaný software.", "Linux nebo FreeRTOS uvnitř PLC sám nezařazuje celé PLC do kategorie operačních systémů."], "I-12": ["Směrování mezi sítěmi, funkce internetového modemu nebo přepínání dle technické definice jako základní funkce produktu.", "Dva Ethernetové porty nebo označení gateway samy nestačí. U protokolového převodníku doložte, zda směruje pakety, nebo převádí aplikační data."], "I-13": ["Posuzovaným výrobkem je mikroprocesor s bezpečnostními funkcemi.", "Regulátor obsahující takový procesor se automaticky nestává výrobkem této kategorie."], "I-14": ["Posuzovaným výrobkem je mikrokontrolér s bezpečnostními funkcemi.", "Secure boot v MCU uvnitř PLC sám neurčuje kategorii celého PLC."], "I-15": ["Posuzovaným výrobkem je ASIC nebo FPGA s bezpečnostními funkcemi podle technického popisu.", "Použití takového čipu v I/O modulu samo nezařazuje celý modul do této kategorie."], "I-16": ["Univerzální virtuální asistent pro chytrou domácnost.", "Prostorový ovladač s displejem nebo hlasovým povelem k nastavení teploty tím automaticky není univerzální asistent."], "I-17": ["Výrobek chytré domácnosti se základní funkcí ochrany fyzické bezpečnosti, např. bezpečnostní kamera, zámek či alarm.", "Běžná regulace teploty, indikace poruchy nebo technologický alarm BMS samy tuto kategorii neprokazují."], "I-18": ["Připojená hračka splňující příslušnou definici a podmínky této kategorie.", "Barevný dotykový displej v ovladači HVAC z něj nedělá hračku."], "I-19": ["Nositelný produkt pro sledování zdraví mimo MDR/IVDR nebo nositelný produkt určený dětem v rozsahu kategorie.", "Nástěnné čidlo teploty či CO₂ není nositelné zařízení jen proto, že sleduje prostředí ovlivňující zdraví."], "II-1": ["Hypervizor nebo kontejnerové běhové prostředí jako posuzovaný produkt.", "Použití kontejneru či virtualizace uvnitř dodávky automaticky nezařazuje celý řídicí systém do této kategorie."], "II-2": ["Produkt určený k filtrování síťového provozu nebo detekci/preventivnímu blokování průniků jako základní funkci.", "Omezení portů nebo podpůrné filtrování pro vlastní ochranu PLC samo neprokazuje, že celý produkt je firewall."], "II-3": ["Mikroprocesor odolný proti manipulaci odpovídající technické definici.", "Pouhé použití procesoru s bezpečnostními funkcemi uvnitř PLC tuto kategorii celého zařízení neprokazuje."], "II-4": ["Mikrokontrolér odolný proti manipulaci odpovídající technické definici.", "Secure boot nebo ověřování podpisu aplikace samo neprokazuje tuto úroveň ani kategorii celého PLC."], "IV-1": ["Hardwarový produkt se základní funkcí bezpečnostní schránky dle technického popisu, např. odpovídající kryptografický modul.", "Uzamčený rozvaděč, heslo nebo šifrovaná paměť běžného PLC samy nestačí."], "IV-2": ["Brána inteligentního měření nebo pokročilé bezpečnostní zařízení odpovídající přesnému technickému popisu.", "Sběr údajů z elektroměru přes Modbus sám z převodníku nedělá kritickou smart-meter bránu."], "IV-3": ["Samostatně dodávaná čipová karta nebo bezpečnostní prvek splňující definici.", "Secure element pro uložení klíčů uvnitř PLC sám nepřenáší kritickou kategorii na celé PLC."]};
for(const c of categories){[c.applies,c.notEnough]=categoryExamples[c.id];}

const text=value=>typeof value==='string'?value.trim():'';
const fields=['assessmentType','product','manufacturer','hwVersion','fwVersion','variantScope','recordVersion','recordDate','preparedBy','groupClassification','productType','hardwareMode','firmware','firmwareDetails','purpose','integratorBoundary','foss','market','connection','cloud','cloudService','cloudResponsibility','cloudDependency','exemption','exemptionEvidence','mainFunction','category_reason','review','evidence','approvalStatus','approvedBy','approvedDate','approvalConfirmed','evidenceConfirmed'];
function modelList(value){return (Array.isArray(value)?value:typeof value==='string'?value.split(/\r?\n/):[]).map(text).filter(Boolean);}
function normalizeInputs(input){
 if(!input||typeof input!=='object'||Array.isArray(input))input={};
 const a=Object.fromEntries(fields.filter(k=>typeof input[k]==='string').map(k=>[k,text(input[k])]));
 a.assessmentType=a.assessmentType==='group'?'group':'product';
 if(a.assessmentType==='group')a.models=modelList(input.models);else delete a.groupClassification;
 a.documents=(Array.isArray(input.documents)?input.documents:[]).filter(d=>d&&typeof d==='object'&&!Array.isArray(d)).map(d=>Object.fromEntries(['title','version','date','reference','appliesTo'].map(k=>[k,text(d[k])]))).filter(d=>Object.values(d).some(Boolean));
 // Only retained evidence is migrated; obsolete decisions/results are never used.
 for(const id of ['product','scope','cloud','category'])if(text(input[id+'_source']))a.documents.push({title:text(input[id+'_source']),version:text(input[id+'_version']),reference:'',appliesTo:''});
 a.categories=[...new Set((Array.isArray(input.categories)?input.categories:[]).filter(v=>typeof v==='string'))];
 if(a.productType!=='software')delete a.foss;
 if(a.productType!=='hardware')for(const k of ['hardwareMode','firmware','firmwareDetails','hwVersion'])delete a[k];
 if(!['included','optional','standalone'].includes(a.cloud))for(const k of ['cloudService','cloudResponsibility','cloudDependency'])delete a[k];
 if(a.exemption!=='yes')delete a.exemptionEvidence;
 return a;
}
function groupIssues(a){
 if(a.assessmentType!=='group')return [];
 const models=modelList(a.models),issues=[];
 if(models.length<2)issues.push('Uveďte alespoň dva konkrétní modely skupiny.');
 if(new Set(models.map(v=>v.toLocaleLowerCase('cs'))).size!==models.length)issues.push('Seznam modelů obsahuje duplicity; každý model a variantu uveďte jen jednou.');
 return issues;
}
function assessmentSummary(input){const a=normalizeInputs(input);return {type:a.assessmentType,name:a.product||'',...(a.assessmentType==='group'?{models:a.models,classificationConfirmed:a.groupClassification==='yes'}:{})};}
function classify(input){
 const a=normalizeInputs(input),issues=[],scopeIssues=[],out=[];
 const add=(when,message)=>{if(when)issues.push(message);};
 const known=(key,values)=>values.includes(a[key]);
 const cloudActive=['included','optional','standalone'].includes(a.cloud);
 const cloudIncluded=cloudActive&&a.cloudResponsibility==='yes'&&a.cloudDependency==='yes';
 const cloudExcluded=cloudActive&&(a.cloudResponsibility==='no'||a.cloudDependency==='no');
 let cloud='';
 if(a.cloud==='none')cloud='Výrobek nepoužívá vzdálené zpracování.';
 else if(cloudIncluded)cloud='Vzdálené zpracování je součástí výrobku: software vzniká na odpovědnost výrobce a jeho absence brání alespoň jedné funkci.';
 else if(cloudExcluded)cloud='Služba je mimo hranice výrobku: '+(a.cloudDependency==='no'?'její nepřítomnost nebrání posuzovanému výrobku v plnění žádné z jeho funkcí (CRA čl. 3 bod 2).':'software služby nevzniká na odpovědnost výrobce.');
 else scopeIssues.push('Není určeno zahrnutí vzdáleného zpracování: ověřte odpovědnost za vývoj služby a závislost funkcí výrobku (čl. 3 bod 2).');
 if(cloudActive&&!a.cloudService)scopeIssues.push('Chybí název a účel posuzované vzdálené služby.');
 if(a.cloud==='standalone'&&a.productType!=='software')scopeIssues.push('Samostatný SaaS nelze zvolit pro hardwarový výrobek.');
 if(cloudActive&&cloudIncluded&&a.cloud==='standalone')scopeIssues.push('Služba splňuje podmínky vzdáleného zpracování; vymezte celý související výrobek a zvolte zahrnutý cloud.');
 if(a.market==='no')out.push(a.productType==='software'&&a.foss==='yes'?'FOSS není dodáván v rámci obchodní činnosti (bod odůvodnění 18, čl. 3 bod 22).':'Výrobek není dodáván na trh EU v rámci obchodní činnosti (čl. 3 bod 22).');
 else if(a.market!=='yes')scopeIssues.push('Ověřte dodávání na trh EU v rámci obchodní činnosti; bezplatnost sama nerozhoduje.');
 if(a.connection==='no')out.push('Zamýšlené ani rozumně předvídatelné použití nezahrnuje datové připojení (čl. 2 odst. 1).');
 else if(a.connection!=='yes')scopeIssues.push('Není ověřeno přímé nebo nepřímé datové připojení.');
 if(!known('productType',['hardware','software']))scopeIssues.push('Není vymezena povaha digitálního výrobku: hardware nebo software.');
 if(a.exemption==='yes'&&a.exemptionEvidence)out.push('Uplatněná výjimka: '+a.exemptionEvidence);
 else if(a.exemption==='yes')scopeIssues.push('Chybí konkrétní výjimka a důkaz splnění jejích podmínek podle čl. 2 CRA.');
 else if(a.exemption!=='no')scopeIssues.push('Není ověřeno, zda platí některá výjimka podle čl. 2 CRA.');
 if(a.cloud==='standalone'&&a.productType==='software'&&cloudExcluded&&a.cloudService)out.push('Samostatná služba nesplňuje podmínky vzdáleného zpracování jako součásti výrobku (čl. 3 body 1–2).');
 let scope=out.length?'out':scopeIssues.length?'unknown':'in';
 if(scope!=='out')issues.push(...scopeIssues);
 const grouping=groupIssues(a);
 if(a.assessmentType==='group'&&a.groupClassification!=='yes')grouping.push('Nejsou potvrzeny společné rozhodující vlastnosti pro působnost a kategorii všech modelů; dokončete porovnání nebo skupinu rozdělte.');
 if(grouping.length){scope='unknown';issues.push(...grouping);}
 add(!a.product,'Chybí identifikace posuzovaného výrobku nebo skupiny.');
 add(!a.purpose,'Chybí účel a hranice dodávky.');
 const selected=categories.filter(c=>a.categories.includes(c.id));
 let kind=scope==='out'?'outside':'unresolved';
 if(scope==='in'){
  add(!a.mainFunction,'Chybí konkrétní základní funkce celého výrobku.');
  add(!a.category_reason,'Chybí konkrétní zdůvodnění porovnání základní funkce s přílohami III a IV a technickými definicemi.');
  add(a.productType==='hardware'&&!known('hardwareMode',['fixed','programmable','other']),'Není určen pevný firmware nebo programovatelné zařízení; upřesněte charakter dodávky.');
  add(a.productType==='hardware'&&!known('firmware',['loader','application','programmable','none']),'Není určeno, jaký software je nahrán při dodání.');
  add(a.productType==='hardware'&&a.firmware!=='none'&&!a.firmwareDetails,'Chybí popis dodaných softwarových částí.');
  add(a.hardwareMode==='programmable'&&!a.integratorBoundary,'Chybí hranice mezi dodaným softwarem a aplikací integrátora.');
  add(a.review!=='confirmed','Porovnání všech kategorií příloh III a IV a technických definic není dokončeno.');
  const invalid=a.categories.some(id=>!categories.some(c=>c.id===id));
  add(invalid,'Import obsahuje neznámou kategorii; znovu zkontrolujte výběr příloh III a IV.');
  add(selected.length>1,'Je označeno více kategorií; určete odpovídající základní funkci, nebo ponechte výsledek jako neurčený.');
  if(!invalid&&selected.length<=1&&(a.review==='confirmed'||a.review==='candidate'&&selected.length))kind=selected.length?({IV:'critical',II:'II',I:'I'})[selected[0].group]:'default';
 }
 issues.push(...(a.evidence||'').split(/\r?\n/).filter(Boolean));
 const openQuestions=[...new Set(issues)];
 const confidence=kind==='unresolved'?'unresolved':openQuestions.length?'preliminary':'determined';
 const title={default:'Běžný výrobek',I:'Důležitý výrobek třídy I',II:'Důležitý výrobek třídy II',critical:'Kritický výrobek',outside:'Kategorie se nepřiděluje',unresolved:'Kategorie neurčena'}[kind];
 return {scope,kind,title,confidence,preliminary:confidence!=='determined',scopeReason:scope==='out'?out.join(' '):scope==='unknown'?'Působnost není uzavřena; rozhodující nedostatky jsou uvedeny v nevyřešených otázkách.':'Digitální výrobek je dodáván na trh EU v rámci obchodní činnosti, má datové připojení a nebyla uplatněna výjimka.',cloud,selected:scope==='in'?selected.map(c=>({id:c.id,title:c.title,group:c.group,n:c.n})):[],openQuestions,assessment:assessmentSummary(a)};
}
function importInputs(payload){
 if(!payload||typeof payload!=='object'||Array.isArray(payload))throw new Error('JSON musí obsahovat objekt posouzení.');
 const source=Object.hasOwn(payload,'inputs')?payload.inputs:payload;
 if(!source||typeof source!=='object'||Array.isArray(source)||!['product','productType','assessmentType'].some(k=>Object.hasOwn(source,k)))throw new Error('JSON neobsahuje rozpoznatelné vstupy kalkulačky.');
 const a=normalizeInputs(source);
 // Imported approvals must be confirmed again after recalculation with current rules.
 a.approvalStatus='draft';delete a.approvalConfirmed;delete a.evidenceConfirmed;
 return a;
}
root.CRA={categories,classify,normalizeInputs,modelList,groupIssues,assessmentSummary,importInputs,version:'2.1',checked:'1. 1. 2027'};
if(typeof module!=='undefined')module.exports=root.CRA;
})(typeof globalThis!=='undefined'?globalThis:window);

