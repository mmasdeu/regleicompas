# Compàs · Laboratori de geometria plana

Joc de construccions amb regle i compàs per a Dibuix Tècnic de batxillerat. Inclou 18 reptes en català, pistes graduades, eines que es desbloquegen a mesura que avances i un taller lliure.

El joc és una web estàtica: HTML, CSS i JavaScript, sense dependències, servidor d'aplicació, compilació ni compte d'usuari. El progrés es desa al navegador. Si canvies de domini, de dispositiu o de perfil del navegador, el progrés no es trasllada automàticament.

## Publicació amb GitHub Pages

1. Crea un repositori públic a GitHub.
2. Descomprimeix el ZIP i puja'n el contingut complet a l'arrel del repositori: la carpeta **docs**, la carpeta **tests** i aquest fitxer. Comprova que **docs/.nojekyll** també s'ha pujat, especialment si ho fas des de la interfície web.
3. Al repositori, ves a **Settings → Pages**. A **Source**, tria **Deploy from a branch** i selecciona **main** i **/docs**. Desa els canvis.
4. Quan GitHub completi el desplegament, a la mateixa pantalla trobaràs l'enllaç públic. Si el repositori es diu **compas**, normalment tindrà la forma **https://EL-TEU-USUARI.github.io/compas/**.

[Guia oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Prova local i altres servidors

Pots obrir **docs/index.html** directament al navegador. Per provar-ho com una web, des de l'arrel del projecte executa:

    python3 -m http.server 8000 --directory docs

Obre **http://localhost:8000/**. Si prefereixes un altre servidor estàtic, publica-hi el contingut de **docs/**. L'aplicació utilitza rutes relatives i pot funcionar tant a l'arrel com en un subdirectori.

## Fitxers i proves

- **docs/index.html**: interfície i tauler SVG.
- **docs/style.css**: estils i adaptació a pantalles petites.
- **docs/game.js**: motor de geometria, eines, reptes i progrés.
- **tests/constructions.cjs**: comprova les construccions esperades i la validació dels 18 reptes.

Amb Node.js, executa des de l'arrel:

    node tests/constructions.cjs

[Currículum de Dibuix Tècnic de batxillerat (XTEC)](https://xtec.gencat.cat/web/.content/curriculum/batxillerat/curriculum-171-2022/materies-de-modalitat/modalitat-ciencies-i-tecnologia/Dibuix-Tecnic.pdf)

## Pràctica del dossier

L'apartat **Pràctica** inclou les 49 fitxes del dossier *exercicisgeometria.pdf*. Les 49 fitxes tenen un tauler jugable, incloses les vuit figures de triangles encadenats. Quan l’enunciat imprès i el dibuix difereixen, les fitxes 2 de les pàgines 22 i 24 indiquen explícitament que segueixen el croquis i la resolució. Les figures de les pàgines 28, 30, 32 i 34 segueixen les branques de les resolucions corresponents. Les fitxes indiquen les eines i el nivell recomanat. El progrés de pràctica es desa a banda i no desbloqueja eines.

El repte de 90° continua donant **Cercle de diàmetre**. El repte separat de 60° dona **Arc capaç**. Toca els dos costats d’un angle dibuixat amb rectes o segments, allunyant-te una mica del vèrtex. Tria després els dos extrems del segment on vols aplicar-lo. Si la selecció per nom deixa dos angles possibles, tria entre l’angle i el seu suplement. El sector ressaltat indica quin s’ha copiat: no s’han d’introduir graus. Inverteix l’ordre dels extrems per triar l’altre costat. L'eina **Intersecció** només compta els punts del traç de l'arc, no els de la resta del cercle.

Les fitxes adaptades fan servir textos i taulers propis; no inclouen les pàgines escanejades ni les làmines de resolució. En algunes versions guiades es donen els traços angulars directament.

Proves de construccions, fitxes de pràctica i de l'arc capaç:

    node tests/constructions.cjs
    node tests/practice.cjs
    node tests/projects.cjs

## Punt lliure i zoom del tauler

Al repte **Tres parts iguals**, parteixes només d'AB. Col·loca U₁ fora de la recta AB i prou a prop d'A perquè hi càpiguen les tres marques del compàs. La recta auxiliar i les marques les construeixes tu.

Els controls **−** i **+** ajusten el zoom. Amb **Mou el tauler**, pots arrossegar la vista sense dibuixar; torna a prémer el botó o tria una eina per reprendre el traçat. **Vista inicial** recupera l'enquadrament complet. Amb el focus al tauler, les fletxes desplacen la vista en mode de moviment; amb **Punt lliure**, mouen el cursor i **Retorn** col·loca el punt.

## Dossier 7 i 8 · Escales, proporcionalitat i equivalència

L'apartat **Escales, proporcions i equivalència** conté un itinerari
de 10 construccions bàsiques i 37 reptes opcionals adaptats del dossier 7 i 8: els exercicis numerats, les onze fitxes de
proporcionalitat de les dues pàgines escanejades i els reptes de transformacions.
Els exercicis amb dos procediments o dues parts s'han separat perquè es
puguin practicar tots dos. El tauler proporciona els segments de mostra i
les figures necessàries; no incorpora el PDF original.

- Totes les 25 eines del curs original, inclòs el punt lliure i l'arc capaç,
  són accessibles des del primer repte, encara que el curs original tingui
  zero nivells superats. Cada construcció bàsica superada desbloqueja una
  eina nova; a les pràctiques es poden emprar les eines ja guanyades.
  Si es repassa un repte bàsic, només es poden fer servir les eines dels
  reptes anteriors: la seva pròpia eina no pot resoldre'l.
- Cada repte té pistes i es valida automàticament quan el resultat està construït.
  Els exercicis amb diverses solucions (per exemple un quadrat o rectangle
  equivalent) comproven les longituds, les àrees i la forma, en comptes de
  limitar el resultat a un únic conjunt de coordenades. Quan l'enunciat
  fixa un costat o una recta, es manté aquesta restricció.
- L'exercici 27 no mostra les cotes promeses al PDF: el repte apareix
  explícitament com a adaptació, amb AB = 20 m en una figura auxiliar
  a 1:100 per construir-la a 1:200. Les mostres gràfiques sense cotes han
  estat redibuixades a una mida adequada al tauler.
- El progrés de l'ampliació i el de la seva pràctica es desen per separat
  del curs i del dossier de triangles. Els exercicis opcionals no desbloquegen
  eines ni fan avançar l'itinerari. El progrés anterior es conserva.

### Ordre de les construccions bàsiques

| Repte | Eina que es guanya | Reutilització |
| --- | --- | --- |
| 1. Quart proporcional | Quart proporcional | Tercer proporcional, escales i àrees equivalents |
| 2. Mitjana proporcional | Mitjana proporcional | Quadratura i teoremes del catet i de l'altura |
| 3. Divisió proporcional | Divisió proporcional (dues parts) | Divisions successives i raons donades |
| 4. Escala i contraescala | Escala i contraescala | Escales de reducció i ampliació |
| 5. Divisió àuria | Secció àuria | Relació entre costat i diagonal del pentàgon |
| 6. Pentàgon regular | Pentàgon regular a partir del costat | Polígons i equivalències |
| 7. Simetria axial | Simetria axial d'un punt | Trapezis simètrics, recorreguts mínims |
| 8. Triangle equivalent a un quadrilàter | Reducció a triangle | Equivalència de polígons convexos |
| 9. Rectangle equivalent a un triangle | Rectangle equivalent | Transformació d'àrees |
| 10. Quadrat equivalent a un rectangle | Quadrat equivalent | Quadratura de figures |

Els 37 exercicis del dossier es mantenen com a pràctica complementària:
les construccions repetides no donen lloc a eines redundants. Algunes
eines admeten repetir un segment de mostra (per exemple, b dues vegades
per calcular el tercer proporcional). A l'eina d'escala es tria la
longitud patró, els dos segments de la raó, l'origen i la direcció.

Proves del nou apartat:

    node tests/extension.cjs
    node tests/extension-itinerary.cjs

Les proves del dossier anterior i del curs continuen sent aplicables.

Amb Playwright i Chromium instal·lats, i el servidor local de prova en marxa,
també es pot repetir la prova de mòbil (obertura dels 37 taulers i quatre
construccions fetes amb la interfície real):

    node tests/mobile-extension.cjs
    node tests/mobile-itinerary.cjs

La segona prova resol els deu reptes bàsics amb les eines anteriors, verifica
que es desbloquegen les deu eines noves, i comprova la persistència i la
separació entre ambdós itineraris.

Opcionalment, `COMPAS_URL` indica l'URL de prova i `CHROMIUM` el camí
d'un executable Chromium alternatiu.

## Ajuda contextual de les eines

En seleccionar una eina, el botó **? Ajuda** obre una finestra amb:

- una explicació del que construeix l'eina i de la propietat geomètrica;
- una il·lustració independent del repte, amb dades inicials, traços
  auxiliars i resultat diferenciats;
- la seqüència d'elements que cal seleccionar.

Hi ha ajuda per a les 35 eines dels dos itineraris. Al mòbil també hi ha
una drecera **? Què fa?** al costat de les instruccions. Es pot tancar
amb el botó de retorn, la creueta o Esc. Obrir o tancar l'ajuda no esborra
els traços, la selecció en curs ni el progrés; les pistes del repte
continuen sent una funció separada.

Les il·lustracions vectorials són a `docs/tool-help.js`, sense recursos
externs. Proves:

    node tests/tool-help.cjs
    node tests/mobile-tool-help.cjs

La segona necessita Playwright/Chromium i el servidor local de prova, com
les altres proves de navegador.

## Interseccions automàtiques

Amb **Interseccions automàtiques** activat (valor per defecte), cada recta, segment, circumferència o arc creat per una eina genera
automàticament els punts de tall amb els traços existents i els altres
traços de la mateixa construcció. Es respecta el tram de cada segment o
arc i no es dupliquen punts. Els punts de tall són seleccionables com
qualsevol altre punt, i els que queden fora de l'enquadrament es poden
seleccionar pel nom. Es validen automàticament els reptes que demanen
aquests punts.

**Desfés** elimina en un mateix pas el traç i els punts generats a partir seu.
L'eina **Intersecció** continua disponible per marcar les interseccions
entre dades inicials: així obrir un repte no el resol per endavant.

El commutador es troba al costat dels controls del tauler. Desactiva’l
per marcar manualment els nous punts de tall amb l’eina Intersecció.
El canvi afecta només les construccions posteriors, conserva els punts
ja creats i la selecció en curs, i queda desat al navegador.

    node tests/automatic-intersections.cjs
    node tests/mobile-auto-intersections.cjs

Les proves del navegador de l'ampliació fan servir els punts automàtics
sense repetir les operacions d'intersecció que ja no són necessàries.
