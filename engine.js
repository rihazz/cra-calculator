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
function legacyClassify(a){
 const warnings=[], reasons=[]; let scope='in', kind='default';
 const unknown=k=>!a[k]||a[k]==='unknown';
 for(const k of ['market','digital','connection','exemption','cloud']) if(unknown(k))warnings.push('Ověřit: '+({market:'dodání na trh EU v obchodní činnosti',digital:'povaha digitálního produktu',connection:'datové připojení včetně nepřímého',exemption:'případná výjimka podle čl. 2',cloud:'hranice vzdáleného zpracování'}[k]));
 if(['market','digital','connection'].some(k=>a[k]==='no')||a.exemption==='yes'||a.cloud==='standalone')scope='out';
 else if(['market','digital','connection','exemption','cloud'].some(unknown))scope='unknown';
 if(scope==='out') {kind='outside';reasons.push('Podle zadaných odpovědí není naplněna působnost CRA nebo je uplatněna výjimka (čl. 2 a čl. 3).');if(a.exemption==='yes')warnings.push('Doložit konkrétní výjimku a její podmínky; samotná instalace v nemocnici, vozidle nebo elektrárně výjimku neprokazuje.');if(a.cloud==='standalone')warnings.push('Ověřit, že jde skutečně o samostatnou službu a nikoli vzdálené zpracování dat podle čl. 3 bodu 2.');}
 else if(scope==='unknown'){kind='unresolved';reasons.push('Nejprve je nutné vyřešit působnost CRA; kategorii nelze spolehlivě určit.');}
 else {
  const selected=categories.filter(c=>(a.categories||[]).includes(c.id));
  if(a.review==='unknown'||!a.review||(a.review==='candidate'&&!selected.length)){kind='unresolved';warnings.push('Dokončit porovnání všech kategorií příloh III a IV se základní funkcí výrobku.');}
  else if(a.review==='confirmed'&&selected.length>1){kind='unresolved';warnings.push('Pro účely volby postupu posouzení shody určete jednu základní funkci produktu. Více označených kategorií lze ponechat pouze jako kandidáty k ověření.');}
  else if(selected.some(c=>c.group==='IV'))kind='critical';
  else if(selected.some(c=>c.group==='II'))kind='II';
  else if(selected.length)kind='I';
  selected.forEach(c=>reasons.push(`${c.title} — ${c.group==='IV'?'příloha IV':'příloha III, třída '+c.group}, bod ${c.n}; technický popis: 2025/2392, ${c.group==='IV'?'příloha II':'příloha I, třída '+c.group}, bod ${c.n}.`));
  if(!selected.length&&kind==='default')reasons.push('Uživatel po kontrole příloh III a IV neoznačil žádnou odpovídající základní funkci. Předběžně běžný výrobek (čl. 7, 8 a čl. 32 odst. 1).');
  if(a.review==='candidate'){warnings.push('Zařazení je pouze kandidátní: potvrďte technickou definici vybrané kategorie a základní funkci výrobku.');}
  if(a.review==='candidate'&&selected.length>1)warnings.push('Je označeno více kandidátů. Podle pokynů Komise C/2026/6013 musí být pro konečné určení postupu posouzení shody identifikována jedna základní funkce produktu.');
 }
 if(a.role!=='manufacturer')warnings.push('Ověřit roli hospodářského subjektu: vlastní značka nebo podstatná změna může založit povinnosti výrobce (čl. 21–22). Role nemění kategorii výrobku.');
 let timing='Ověřit datum uvedení konkrétního kusu/verze na trh a datum podstatné změny (čl. 69, 71).';
 if(scope==='in'){
 if(a.placement==='new')timing='Kus/verze uvedená na trh od 11. 12. 2027: použije se plný režim CRA (čl. 71). První prodej modelové řady před tímto datem nevyjímá pozdější nové kusy.';
 if(a.placement==='old')timing=a.modification==='yes'?'Uvedeno před 11. 12. 2027, ale podstatně změněno od tohoto data: CRA se uplatní podle čl. 69 odst. 2; vymezte dopad změny.':a.modification==='no'?'Uvedeno před 11. 12. 2027 bez pozdější podstatné změny: přechodný režim čl. 69 odst. 2. Hlášení podle čl. 14 není tímto vyloučeno.':'U staršího produktu ověřte podstatnou změnu od 11. 12. 2027 (čl. 3 bod 30 a čl. 69 odst. 2).';
 timing+=' Hlášení podle čl. 14 je použitelné od 11. 9. 2026 také pro dříve uvedené výrobky v působnosti CRA (čl. 69 odst. 3, čl. 71).';
 if(unknown('placement')||(a.placement==='old'&&unknown('modification')))warnings.push('Neuzavřený přechodný režim: doložte data a význam změn.');
 }
 const routes={default:'Čl. 32 odst. 1: možná interní kontrola (modul A); alternativně B+C, H nebo příslušná certifikační cesta za zákonných podmínek. Kategorie neznamená automatickou shodu.',I:'Čl. 32 odst. 2: interní posouzení je podmíněno plným použitím relevantních harmonizovaných norem, společných specifikací nebo příslušného certifikačního schématu. Bez této opory / při částečném pokrytí: B+C nebo H pro dotčené požadavky.',II:'Čl. 32 odst. 3: B+C nebo H, případně použitelná evropská certifikace za podmínek předpisu. Běžná interní kontrola sama nestačí.',critical:'Čl. 8 odst. 1: ověřit použitelný delegovaný akt a povinnou evropskou certifikaci. Bez takového aktu cesta podle čl. 32 odst. 3.',outside:'Postup posouzení shody CRA zde není určen. Výsledek nezbavuje povinností podle jiných předpisů.',unresolved:'Neurčeno. Nejprve doplňte vstupy rozhodující o působnosti a kategorii.'};
 if(['I','II','critical'].includes(kind))warnings.push('Před volbou postupu ověřit aktuální zveřejnění norem, rozsah pokrytí a použitelné certifikační/delegované akty; kalkulačka nepotvrzuje jejich dostupnost.');
 if(a.foss==='yes')warnings.push('FOSS: doložit licenci celého posuzovaného softwarového produktu a obchodní kontext. U důležitých výrobků tříd I/II ověřit možnost modulu A při veřejně dostupné technické dokumentaci podle čl. 32 odst. 5. Samotné označení FOSS nevyjímá produkt z CRA ani nemění kategorii.');
 else if(!['no','components'].includes(a.foss))warnings.push('FOSS: ověřit licenci posuzovaného produktu; přítomnost open-source komponent sama nestačí.');
 if(a.highRiskAi==='yes')warnings.push('Vysoce riziková AI: doložit zařazení podle čl. 6 AI Act a určit postup podle čl. 12 CRA včetně výjimky v odst. 3. Obecná cesta posouzení uvedená výše nemusí být konečná.');
 else if(a.highRiskAi!=='no')warnings.push('Vysoce riziková AI: ověřit, zda produkt splňuje příslušnou definici; tento formulář zařazení podle AI Act neprovádí.');
 if(a.ehr==='yes')warnings.push('EHR: ověřit definici systému elektronických zdravotních záznamů a souběh postupů podle změny CRA v čl. 104 nařízení 2025/327; ověřit časovou použitelnost podle čl. 105. Obecná cesta posouzení uvedená výše není konečným určením tohoto souběhu.');
 else if(a.ehr!=='no')warnings.push('EHR: ověřit, zda jde o systém elektronických zdravotních záznamů; samotná instalace BMS v nemocnici tuto definici nenaplňuje.');
 return {scope,kind,title:{default:'Běžný výrobek',I:'Důležitý výrobek · třída I',II:'Důležitý výrobek · třída II',critical:'Kritický výrobek',outside:'Předběžně mimo působnost',unresolved:'Zařazení nelze uzavřít'}[kind],reasons,warnings,timing,route:routes[kind]};
}
const auditSections=[['product','Produkt a firmware'],['scope','Působnost'],['cloud','Hranice cloudu'],['category','Kategorie a vyloučené alternativy'],['route','Postup shody a zvláštní režimy'],['role','Role subjektu'],['timing','Časová působnost']];
const legal=(article,label,act='32024R2847')=>({label,url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:'+act+'#art_'+article});
function modelList(value){
 return (Array.isArray(value)?value:typeof value==='string'?value.split(/\r?\n/):[]).filter(v=>typeof v==='string').map(v=>v.trim()).filter(Boolean);
}
function groupIssues(input){
 if(input.assessmentType!=='group')return [];
 const models=modelList(input.models),issues=[];
 if(models.length<2)issues.push('Uveďte alespoň dva konkrétní modely skupiny.');
 if(new Set(models.map(v=>v.toLocaleLowerCase('cs'))).size!==models.length)issues.push('Seznam modelů obsahuje duplicity; každý model a variantu uveďte jen jednou.');
 return issues;
}
function assessmentSummary(input){
 const a=normalizeInputs(input),group=a.assessmentType==='group';
 return {type:a.assessmentType,name:a.product||'',models:group?a.models:[],purpose:a.purpose||'',rationale:a.category_reason||'',documents:a.documents,
 ...(group?{classificationConfirmed:a.groupClassification==='yes',sharedRegimeConfirmed:a.groupRegime==='yes'}:{})};
}
function normalizeInputs(input){
 const a={...input};
 a.assessmentType=a.assessmentType==='group'?'group':'product';
 if(a.assessmentType==='group')a.models=modelList(a.models);
 else for(const key of ['models','groupClassification','groupRegime'])delete a[key];
 a.documents=(Array.isArray(a.documents)?a.documents:[]).filter(d=>d&&typeof d==='object').map(d=>Object.fromEntries(['title','version','reference','appliesTo'].map(k=>[k,typeof d[k]==='string'?d[k].trim():'']))).filter(d=>Object.values(d).some(Boolean));
 a.digital=['hardware','software'].includes(a.productType)?'yes':'unknown';
 if(a.productType!=='software'){a.foss='no';delete a.fossDocumentation;}
 else {delete a.firmware;delete a.firmwareDetails;}
 if(a.foss!=='yes')delete a.fossDocumentation;
 if(!['included','optional','standalone'].includes(a.cloud))for(const k of ['cloudService','cloudResponsibility','cloudDependency'])delete a[k];
 if(a.placement!=='old')delete a.modification;
 if(a.exemption!=='yes')delete a.exemptionEvidence;
 return a;
}
function classify(input){
 const a=normalizeInputs(input);
 const cloudActive=['included','optional','standalone'].includes(a.cloud);
 const cloudIncluded=cloudActive&&a.cloudResponsibility==='yes'&&a.cloudDependency==='yes';
 const cloudUnclear=cloudActive&&!cloudIncluded&&a.cloudResponsibility!=='no'&&a.cloudDependency!=='no';
 const cloudOnly=a.productType==='software'&&a.cloud==='standalone';
 const normalized={...a,cloud:cloudUnclear?'unknown':cloudIncluded?'included':cloudOnly?'standalone':a.cloud==='unknown'?'unknown':'none'};
 const r=legacyClassify(normalized);
 r.warnings=r.warnings.filter(w=>!w.startsWith('FOSS:')&&!w.startsWith('Vysoce riziková AI:')&&!w.startsWith('EHR:'));
 const metadata=k=>Object.fromEntries(['source','version','date','person','reason'].map(f=>[f,a[k+'_'+f]?.trim()||'Nedoloženo']));
 const complete=k=>['source','version','date','person','reason'].every(f=>!!a[k+'_'+f]?.trim());
 const incompleteProduct=!['hardware','software'].includes(a.productType)||(a.productType==='hardware'&&(!a.firmware||a.firmware==='unknown'));
 if(incompleteProduct&&r.scope!=='out'){r.kind='unresolved';r.title='Zařazení nelze uzavřít';r.route='Nejprve vymezte hardware/software a dodaný firmware (čl. 3 body 1, 4–5).';r.reasons.push('Není znám přesný předmět dodávky.');}
 if(a.productType==='hardware'&&a.firmware==='loader')r.warnings.push('Loader bez uživatelské aplikace nevyjímá hardware z CRA. Posoudit dodaný stav, zamýšlené použití a rozhraní; čl. 2 odst. 1, čl. 3 bod 1 a čl. 13 odst. 2–3.');
 if(a.productType==='hardware'&&!a.firmwareDetails?.trim())r.warnings.push('Doložit název/verzi firmware, loaderu a hranici odpovědnosti za aplikaci.');
 const selected=categories.filter(c=>(a.categories||[]).includes(c.id));
 const candidate=['I','II','critical'].includes(r.kind)&&a.review!=='confirmed';
 if(candidate){r.title=r.kind==='critical'?'Kandidát na kritický výrobek — zařazení neověřeno':'Kandidát na třídu '+r.kind+' — zařazení neověřeno';r.warnings.push('Kandidátní zařazení: podle odpovědi uživatele není kontrola základních funkcí a technických definic dokončena.');}
 if(!r.reasons.length)r.reasons.push('Kontrola základních funkcí a technických definic není dokončená; nelze vyloučit přílohu III ani IV (čl. 7 odst. 1, čl. 8 odst. 1).');
 const fossEligible=a.foss==='yes'&&a.productType==='software';
 if(a.foss==='yes'&&!fossEligible)r.warnings.push('FOSS: celý hardwarový výrobek není software; FOSS firmware/komponenty nezakládají pro celý hardware výjimku čl. 32 odst. 5.');
 if(fossEligible&&['I','II'].includes(r.kind)){
 r.route=a.fossDocumentation==='yes'?'Čl. 32 odst. 5 ve spojení s odst. 1: pro tento FOSS produkt z přílohy III lze použít modul A (také alternativy odst. 1), pokud je technická dokumentace podle čl. 31 veřejně dostupná při uvedení na trh. Třída se nemění; jde o zvláštní cestu shody.':a.fossDocumentation==='no'?'Podmínka veřejné technické dokumentace při uvedení na trh není splněna: čl. 32 odst. 5 se neuplatní. '+r.route:'Postup nelze uzavřít: ověřit veřejné zpřístupnění technické dokumentace podle čl. 31 při uvedení na trh. Při splnění čl. 32 odst. 5 je přípustný modul A dle odst. 1; bez splnění platí odst. '+(r.kind==='II'?'3':'2')+'.';
 }
 if(['I','II'].includes(r.kind)&&(!a.foss||a.foss==='unknown'))r.route='Postup nelze uzavřít: ověřit licenci celého produktu. Pokud jde o FOSS z přílohy III a technická dokumentace dle čl. 31 bude veřejná při uvedení na trh, čl. 32 odst. 5 umožňuje i modul A. Jinak ověřte postup podle čl. 32 odst. '+(r.kind==='II'?'3':'2')+'.';
 if(candidate)r.route='Podmíněně pro kandidátní kategorii; konečný postup vyžaduje potvrzení zařazení. '+r.route;
 if(r.scope==='in'&&(a.highRiskAi!=='no'||a.ehr!=='no'))r.route='Postup nelze uzavřít bez ověření zvláštního režimu. '+(a.highRiskAi!=='no'?'AI: potvrdit čl. 6 AI Act a postup podle jeho čl. 43; CRA čl. 12 odst. 2 stanoví návaznost a odst. 3 výjimku pro vybrané důležité/kritické výrobky při interní kontrole podle AI Act. ':'')+(a.ehr!=='no'?'EHR: ověřit definici a kategorii zdravotních dat, CRA čl. 32 odst. 5a vložený čl. 104 nařízení 2025/327 a časovou působnost dle čl. 105 (obecně 26. 3. 2027; relevantní části režimu EHR postupně 2029/2031). ':'');
 if(a.foss==='unknown'||!a.foss)r.warnings.push('FOSS: licence produktu není ověřena; případná cesta podle čl. 32 odst. 5 zůstává otevřená.');
 r.cloud=cloudIncluded?'Cloud JE zahrnut do hranice posuzovaného výrobku: odpovědnost výrobce a závislost alespoň jedné funkce jsou potvrzeny. Volitelnost služby to sama nemění.':cloudUnclear||a.cloud==='unknown'?'Zahrnutí cloudu NELZE uzavřít: doložte odpovědnost a funkční závislost.':a.cloud==='none'?'Cloud NENÍ zahrnut: dle vstupu není používán.':'Externí služba NENÍ zahrnuta do tohoto výrobku: dle vstupů nesplňuje společně obě podmínky čl. 3 bodu 2. Připojený hardware/software se posuzuje samostatně; případný dodávaný klient také.';
 if(cloudActive)r.cloud='Posuzovaná vzdálená služba: '+(a.cloudService?.trim()||'Není pojmenována')+'. '+r.cloud;
 if(cloudActive&&!a.cloudService?.trim())r.warnings.push('Pojmenujte vzdálenou službu a její účel; bez toho není hranice cloudu doložena.');
 r.roleAction={manufacturer:'Výrobce: provést posouzení rizik a dokumentovat shodu, zajistit postup posouzení, EU prohlášení a označení CE. Čl. 13 odst. 1–4 a 12, čl. 28, 30–32.',importer:'Dovozce: před uvedením ověřit provedené posouzení výrobcem, dokumentaci, CE, EU prohlášení a pokyny; zajistit identifikaci a uchování dokumentů. Čl. 19 odst. 1–4 a 8. Výrobní modul provádí výrobce.',distributor:'Distributor: před dodáním ověřit CE, dokumenty a splnění identifikačních povinností výrobce/dovozce; při podezření na neshodu nedodat. Čl. 20 odst. 1–3. Výrobní modul provádí výrobce.',integrator:'Integrátor: ověřit, zda vzniká role výrobce podstatnou změnou nebo dodáním pod vlastní značkou. Čl. 21–22; nelze automaticky přikázat výrobní modul.',unknown:'Role není uzavřena: rozlišit výrobce, dovozce, distributora a osobu provádějící změnu. Čl. 3 body 13, 16–17 a čl. 21–22.'}[a.role]||'Doložit roli subjektu (čl. 3, 13, 19–22).';
 if(r.scope!=='in')r.roleAction='Při potvrzení působnosti CRA: '+r.roleAction;
 r.alternatives=r.scope!=='in'?'Dokud není potvrzena působnost, nelze přidělit kategorii uvnitř CRA.':r.kind==='unresolved'||candidate?'Jiné kategorie zatím nejsou spolehlivě vyloučeny.':r.kind==='default'?'Podle odpovědi uživatele byla provedena kontrola všech kategorií a žádná neodpovídá základním funkcím výrobku. Jde o předběžný závěr ze zadaných odpovědí, nikoli o nezávisle ověřené vyloučení příloh III a IV.':r.kind==='critical'?'Příloha IV má vlastní režim podle čl. 8 odst. 1; samotná cesta třídy I/II jej nenahrazuje.':r.kind==='II'?'Základní funkce odpovídá příloze III třídě II; případný souběh třídy I nesnižuje požadavky. Příloha IV je vyloučena jen podle zadaných odpovědí o kontrole kategorií.':'Základní funkce odpovídá příloze III třídě I; běžná kategorie proto nestačí. Třída II a příloha IV jsou vyloučeny jen podle zadaných odpovědí o kontrole kategorií.';
 // A shared record never supplies evidence that the models actually have the same properties.
 const group=a.assessmentType==='group';
 const groupBlocked=group&&(groupIssues(a).length>0||a.groupClassification!=='yes');
 const regimeBlocked=group&&a.groupRegime!=='yes'&&r.scope!=='out';
 if(groupBlocked){
   r.scope='unknown';r.kind='unresolved';r.title='Společné zařazení skupiny nelze uzavřít';
   r.reasons=['Není potvrzeno, že všechny konkrétní modely mají stejnou klíčovou funkci a stejné rozhodující podmínky působnosti a kategorie CRA.'];
   r.alternatives='Rozdělte odlišné modely do samostatných posouzení nebo dokončete jejich porovnání.';
   r.warnings=[...groupIssues(a),'Společná působnost a kategorie nejsou potvrzeny pro všechny modely.',...r.warnings];
   r.cloud='Hranice cloudu není potvrzena pro všechny modely. '+r.cloud;
 }
 if(groupBlocked||regimeBlocked){
   r.route='Společný postup shody nelze uzavřít. Posuďte podmínky čl. 32, případný FOSS / AI / EHR a roli subjektu pro každý model samostatně.';
   r.timing='Společný časový režim nelze uzavřít. Ověřte uvedení konkrétních kusů či verzí na trh a podstatné změny podle čl. 69 a 71 pro každý model; hlášení čl. 14 posuďte samostatně.';
   r.roleAction='Společné činnosti podle role nejsou uzavřeny. Ověřte roli hospodářského subjektu a povinnosti pro každý model zvlášť (čl. 13, 19–22).';
   if(!groupBlocked)r.warnings.push('Kategorie je společná; postup shody a časový režim vyžadují individuální posouzení modelů.');
 }
 const guidance={label:'Pokyny Komise C/2026/6013, oddíl 6.1, body 139–145 (nezávazný výklad)',url:'https://eur-lex.europa.eu/eli/C/2026/6013/oj'};
 const categoryRefs=[legal(7,'CRA čl. 7 odst. 1'),legal(8,'CRA čl. 8 odst. 1'),...selected.map(c=>({label:(c.group==='IV'?'Příloha IV':'Příloha III, třída '+c.group)+', bod '+c.n,url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32024R2847#anx_'+(c.group==='IV'?'IV':'III')})),{label:'2025/2392: čl. 1–2, přílohy I–II (technické definice)',url:'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:32025R2392'},guidance];
 r.decisions=[
 ['product','Produkt a firmware',(a.productType==='hardware'?'Hardware':a.productType==='software'?'Software':'Typ neověřen')+'; firmware: '+(a.productType==='software'?'neaplikovatelné — posuzuje se samostatný software':a.firmware||'neuveden')+'; '+(a.firmwareDetails||'').trim()+'. Typ sám neurčuje třídu; rozhoduje základní funkce.',[legal(3,'CRA čl. 3 body 1, 4–5'),legal(7,'CRA čl. 7 odst. 1')]],
 ['scope','Působnost','Výsledek působnosti: '+r.scope+'. Vstupy: obchodní dodání '+a.market+', digitální produkt '+a.digital+', spojení '+a.connection+', výjimka '+a.exemption+'. '+(a.exemptionEvidence||'')+' Při nesplněné působnosti se nepřiděluje třída CRA.',[legal(2,'CRA čl. 2 odst. 1–7'),legal(3,'CRA čl. 3 body 1–2, 21–22')]],
 ['cloud','Cloud',r.cloud,[legal(3,'CRA čl. 3 body 1–2')]],
 ['category','Kategorie',r.reasons.join(' ')+' '+r.alternatives,categoryRefs],
 ['route','Postup shody',r.route,[legal(32,'CRA čl. 32 odst. 1–5'),guidance,legal(12,'CRA čl. 12 odst. 2–3'),legal(104,'EHDS čl. 104','32025R0327'),legal(105,'EHDS čl. 105','32025R0327')]],
 ['role','Činnosti podle role',r.roleAction,[legal(a.role==='importer'?19:a.role==='distributor'?20:13,a.role==='importer'?'CRA čl. 19 odst. 1–4, 8':a.role==='distributor'?'CRA čl. 20 odst. 1–3':'CRA čl. 13 odst. 1–4, 12'),legal(21,'CRA čl. 21–22')]],
 ['timing','Časová působnost',r.timing,[legal(69,'CRA čl. 69 odst. 2–3'),legal(71,'CRA čl. 71')]]
 ].map(([id,title,text,refs])=>({id,title,text,refs,evidence:metadata(id),status:complete(id)?'Doloženo uživatelem; nezávisle neověřeno':'Nepovinná evidence nevyplněna / částečná'}));
 r.nextStep=r.scope==='out'?'Doložte důvod vyloučení a ověřte ostatní použitelné předpisy.':r.kind==='unresolved'||candidate?'Doplňte podklady k základní funkci a dokončete kontrolu kategorií od přílohy IV.':a.highRiskAi!=='no'||a.ehr!=='no'?'Nejprve ověřte souběh AI/EHR a jeho časovou použitelnost; postup shody zatím neuzavírejte.':a.productType==='software'&&(!a.foss||a.foss==='unknown'||a.foss==='yes'&&['I','II'].includes(r.kind)&&a.fossDocumentation!=='yes'&&a.fossDocumentation!=='no')?'Doložte licenci a veřejné zpřístupnění technické dokumentace při uvedení na trh.':a.role==='importer'?'Vyžádejte od výrobce doklady o příslušném posouzení shody; proveďte kontrolu dovozce dle čl. 19.':a.role==='distributor'?'Zkontrolujte CE, průvodní dokumenty a identifikaci výrobce/dovozce dle čl. 20.':a.role!=='manufacturer'?'Nejprve potvrďte svou roli a případné převzetí povinností výrobce dle čl. 21–22.':a.placement==='old'&&a.modification==='no'?'Doložte přechodný režim konkrétního kusu a zajistěte hlášení podle čl. 14.':a.placement==='unknown'||!a.placement||a.placement==='old'&&a.modification!=='yes'?'Doložte datum uvedení na trh a případnou podstatnou změnu.':'Zpracujte plán posouzení shody podle uvedené cesty a doplňte chybějící důkazy.';
 if(groupBlocked)r.nextStep='Dokončete porovnání modelů nebo skupinu rozdělte podle rozhodujících vlastností; společné zařazení zatím nepoužívejte.';
 else if(regimeBlocked&&r.kind!=='unresolved'&&!candidate)r.nextStep='Pro každý model samostatně posuďte postup shody a časovou použitelnost. Společný závěr o kategorii zachovejte jen v uvedeném rozsahu.';
 r.assessment=assessmentSummary(a);
 r.preliminary=true;
 if(!candidate&&['default','I','II','critical'].includes(r.kind))r.title='Předběžně: '+r.title;
 return r;
}
root.CRA={categories,classify,normalizeInputs,modelList,groupIssues,assessmentSummary,auditSections,version:'1.8',checked:'23. 11. 2026'};
if(typeof module!=='undefined')module.exports=root.CRA;
})(typeof globalThis!=='undefined'?globalThis:window);

