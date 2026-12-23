# Päivän sivu — runko

Yhden sivun näkymä kahden arvopaperisalkun päivittäiseen seurantaan: aamun luvut,
päivän tapahtumat ja täsmäytys, kehityskäyrä vuoden alusta, osingot ja positiot
**eräkohtaisesti** — jokainen osto omana rivinään, ryhmiteltynä tilin ja osakkeen
mukaan. Sivu toimii myös paperilla: mukana on tulostusasettelu ja skripti, joka tekee
siitä A4-PDF:n.

## Tämä repo ei sisällä lukuja

Repossa on **vain sivun runko** — asettelu, laskenta ja piirtokoodi. Siinä ei ole
yhtäkään salkkulukua, osakkeen nimeä, päiväystä eikä valuuttakurssia. Kaikki sellainen
on erillisessä `data.js`-tiedostossa, joka tehdään ajokohtaisesti eikä kuulu tähän
repoon (`.gitignore`). `data-malli.js` näyttää rakenteen keksityillä luvuilla.

Jako on tehty tarkoituksella: runko muuttuu harvoin ja voi siksi olla julkinen, data
muuttuu joka päivä ja on yksityistä.

## Käyttö

```sh
python3 kokoa.py data.js paivansivu.html      # runko + data -> valmis sivu + tarkistuslaskut
node tee_pdf.mjs paivansivu.html 21.12.2026   # -> Paivan-sivu-21.12.2026.pdf
```

`kokoa.py` tulostaa joka ajolla kaksi tarkistusta salkkua kohti:

- **erien summa vs. raportin positioiden arvo** — näiden on täsmättävä sentilleen,
  muuten jokin erä on jäsennetty väärin;
- **erien päivämuutosten summa vs. päivän tulos** — erotus on se osa päivän tuloksesta,
  joka ei ole avointa osakepositiota (valuutta, osingot, kulut, suljetut kaupat). Sivu
  näyttää sen omana rivinään, jotta mikään tapahtuma ei voi kadota huomaamatta.

Vaatimukset: Python 3, Node ja Playwright (Chromium) PDF:ää varten.

## Rakenne

| Tiedosto | Mitä |
|---|---|
| `runko.html` | koko sivu ilman lukuja; datalohkon paikka on merkitty kommenteilla |
| `kokoa.py` | yhdistää rungon ja datan, ajaa tarkistuslaskut |
| `tee_pdf.mjs` | A4-PDF Playwrightilla, fontit upotettuna |
| `fontit/` | IBM Plex Sans, IBM Plex Mono, Source Serif 4 (OFL 1.1) |
| `data-malli.js` | datalohkon rakenne esimerkkiluvuilla |

## Muutama suunnitteluratkaisu, jotka kannattaa tietää

- **Positiot ovat oikea `<table>`**, eivät CSS-ruudukko. Aiemmassa versiossa positiorivi
  ja erärivit olivat kaksi eri ruudukkoa, eivätkä sarakeotsikot vastanneet positioriviä.
- **Eräpalkki on prosenttiasteikolla ±50 %**, ei euroissa: yksi iso voittaja litisti
  euroasteikolla kaikki muut näkymättömiksi.
- **Päivän tulos ja osakerivien summa eivät lähtökohtaisesti täsmää**, koska osingot,
  kulut ja johdannaiset eivät ole avoimia positioita. Erotus lasketaan jäännöksenä ja
  näytetään, eikä sitä piiloteta.
- **Sarjavärit (sininen/oranssi) on valittu värinäkö- ja kirkkaustarkistuksen läpi.**
  Vihreä ja punainen ovat varattuja tuotolle ja tappiolle.
- **Tuloste tehdään skriptillä, ei sivun sisältä.** Kotivalikkoon tallennetussa
  webapissa ei ole jakovalikkoa eikä tulostusta, eikä `window.print()` toimi
  hiekkalaatikoidussa kehyksessä.
