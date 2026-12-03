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
