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

L'apartat **Pràctica** inclou les 49 fitxes del dossier *exercicisgeometria.pdf*. Hi ha 39 taulers jugables i 10 fitxes encara sense tauler; d'aquestes, vuit són figures compostes i dues tenen dades contradictòries o duplicades. Les fitxes indiquen les eines i el nivell recomanat. El progrés de pràctica es desa a banda i no desbloqueja eines.

El repte de 90° continua donant **Cercle de diàmetre**. El repte separat de 60° dona **Arc capaç**. Toca els dos costats d’un angle dibuixat amb rectes o segments, allunyant-te una mica del vèrtex. Tria després els dos extrems del segment on vols aplicar-lo. Si la selecció per nom deixa dos angles possibles, tria entre l’angle i el seu suplement. El sector ressaltat indica quin s’ha copiat: no s’han d’introduir graus. Inverteix l’ordre dels extrems per triar l’altre costat. L'eina **Intersecció** només compta els punts del traç de l'arc, no els de la resta del cercle.

Les fitxes adaptades fan servir textos i taulers propis; no inclouen les pàgines escanejades ni les làmines de resolució. En algunes versions guiades es donen els traços angulars directament.

Proves de construccions, fitxes de pràctica i de l'arc capaç:

    node tests/constructions.cjs
    node tests/practice.cjs

## Punt lliure i zoom del tauler

Al repte **Tres parts iguals**, parteixes només d'AB. Col·loca U₁ fora de la recta AB i prou a prop d'A perquè hi càpiguen les tres marques del compàs. La recta auxiliar i les marques les construeixes tu.

Els controls **−** i **+** ajusten el zoom. Amb **Mou el tauler**, pots arrossegar la vista sense dibuixar; torna a prémer el botó o tria una eina per reprendre el traçat. **Vista inicial** recupera l'enquadrament complet. Amb el focus al tauler, les fletxes desplacen la vista en mode de moviment; amb **Punt lliure**, mouen el cursor i **Retorn** col·loca el punt.
