# CRA klasifikátor 1.9

Web: https://rihazz.github.io/cra-calculator/

Samostatná statická aplikace. Vyhodnocení a exporty DOCX a JSON běží v prohlížeči bez API klíče, externí běhové služby a bez odesílání formuláře na server. Po obnovení stránky se vstupy smažou. GitHub Pages publikuje kořen větve `main` bez sestavení.

## Verze 1.9

- Šestidílný záznam: identifikace; účel a rozsah; působnost; kategorie a zdůvodnění; časová použitelnost a postup shody; podklady a schválení.
- Jednotný seznam podkladů a konkrétní otevřené otázky, bez výpisu technických proměnných v DOCX.
- Relevantní právní odkazy, bez obecných seznamů povinností výrobce.
- Přechodný režim starších kusů bez podstatné změny oddělen od postupu shody pro případ jeho uplatnění.
- Výchozí stav návrhu; výslovné interní schválení s osobou, datem, podklady a kontrolou neuzavřených vstupů. Změna vstupů ruší potvrzení. Nejde o elektronický podpis ani automatické prokázání shody.
- Úplné vstupy a původní technický výsledek zůstávají v JSON.

Klasifikační jádro se oproti verzi 1.8 mění pouze číslem verze. Úpravy záznamu jsou v `report.js`; obrazovka a DOCX používají stejný obsah. Datum právní rešerše klasifikačních pravidel zůstává zachováno.
