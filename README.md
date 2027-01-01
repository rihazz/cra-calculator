# CRA klasifikátor 2.1

Web: https://rihazz.github.io/cra-calculator/

Statická aplikace pro působnost CRA a kategorizaci jednotlivého výrobku nebo skupiny konkrétních modelů. Formulář, výpočty a exporty DOCX/JSON běží lokálně v prohlížeči. GitHub Pages publikuje kořen větve `main` bez sestavení.

## Rozsah

- Působnost, výjimky, hranice HW/SW/FW, aplikace integrátora a související vzdálené zpracování.
- Základní funkce celého výrobku proti přílohám III a IV CRA a technickým definicím nařízení (EU) 2025/2392.
- Šest společných sekcí pro obrazovku a DOCX: identifikace a rozsah; působnost; kategorie; funkce a zdůvodnění; podklady a právní odkazy; otevřené otázky a interní schválení.
- Jistota kategorizace je nezávislá na schválení. Rozhodující chybějící údaje brání určitému závěru i schválení. Samotné chybějící schválení nesnižuje jistotu kategorie.
- JSON schéma 4 obsahuje pouze aktuální vstupy a přepočtený výsledek. Import starších souborů používá povolený seznam polí, ignoruje uložené výsledky a obnovuje stav návrhu. Neznámé kategorie vyžadují novou kontrolu.

Právní opora: CRA čl. 2–3, 7–8, přílohy III–IV; nařízení 2025/2392; pokyny Komise C/2026/6013, oddíl 6.1 (nezávazné). Při revizi byly použity projektové PDF; úplné aktuální načtení EUR-Lex omezovala ochrana webu.

## Ověření

`node tests/engine.test.cjs`

DOM integrační test vyžaduje balíček `jsdom`: `node tests/dom.test.cjs`. Ověřuje skutečné formulářové handlery a vygenerované soubory bez prohlížeče.

Test prohlížeče vyžaduje Node.js, balíček `playwright` a Chromium:

`node tests/browser.test.cjs`

Volitelné proměnné: `CHROMIUM_PATH` (cesta k prohlížeči), `CRA_URL` (test nasazené stránky), `CRA_ARTIFACTS` (adresář dočasných exportů a snímků).

Scénář AMiNi5D vychází z manuálu `amini5d_g_cz_104.pdf`, kap. 1–2, 10–11, a upřesnění zadavatele o nezávislosti na DataDock. Ověřuje popsané provedení, nikoli libovolné budoucí varianty nebo aplikace integrátorů. Zahrnuje průchod formulářem, stažení obou exportů, import starého JSON, chybějící rozhodující údaje, vynětí z působnosti, skupiny, odkazy a escapování vstupů.


## Úpravy 2.1
- Společné vymezení HW/FW variant alternativně ke konkrétním verzím.
- Přesnější vysvětlení vyloučení nezávislé vzdálené služby.
- Datum a interní umístění podkladů v záznamu i exportech.
- Zpracovatel soustředěn se schvalovatelem, datem a stavem v části interního schválení.
