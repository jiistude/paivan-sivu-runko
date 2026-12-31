/* MALLITIEDOSTO. Näyttää datalohkon rakenteen keksityillä luvuilla.
   Oikea data.js tehdään joka aamu raporteista eikä sitä viedä tähän repoon. */

  var SALKUT = {
    henkilo: { nimi:"Henkilökohtainen salkku", arvo:100000.00, kateinen:10000.00,
               osakkeet:90000.00, tulos:5000.00, tuotto:5.00, paiva:250.00 },
    yhtio:   { nimi:"Yhtiön salkku", arvo:50000.00, kateinen:20000.00,
               osakkeet:30000.00, tulos:-1000.00, tuotto:-2.00, paiva:-120.00 }
  };
  var JARJESTYS = ["henkilo","yhtio"];

  /* Vapaat tekstit, jotka kuvaavat päivän tapahtumia. Tyhjennä ja kirjoita joka päivä. */
  var TAPAHTUMAT = [ "Esimerkkikappale päivän tapahtumista." ];

  /* Päivän suljetut positiot. Rivi: [instrumentti, suunta, avaushinta, sulkemishinta, tulos €].
     Tyhjä rivit-lista piilottaa lohkon. */
  var KAUPAT = { salkku:"yhtio", lohko:"Päivän kaupat", otsikko:"Esimerkki Oyj (osake)",
                 seli:"Selitys siitä, missä valuutassa hinnat ovat.",
                 rivit: [ ["Esimerkki Oyj (osake)", "Myynti", 10.00, 11.00, 100.00] ] };

  /* Viikkoyhteenveto vain lauantain päivityksessä; arkipäivinä null. */
  var VIIKKO = null;

  var JOHDANNAISET = { henkilo: [["Optiot", 0.00]],
                       yhtio:   [["CFD", 0.00], ["Valuuttakauppa", 0.00], ["Optiot", 0.00]] };

  /* Rivi: [tilin nimi, brutto, vero, netto] */
  var OSINGOT = { henkilo: [["Osakesäästötili", 100.00, 0.00, 100.00]],
                  yhtio:   [["Arvopaperitili, EUR", 50.00, -10.00, 40.00]] };
  var OSINKO_MAKSAJAT = { henkilo: [["Esimerkki Oyj", 100.00]],
                          yhtio:   [["Esimerkki Oyj", 50.00]] };

  var TANAAN = "2026-01-02";   /* sivun lukujen päivä, ISO-muodossa */
  var EILEN  = "31.12.";       /* edellinen pörssipäivä, näyttömuodossa */

  /* Erä: s=salkku, t=tili, n=nimi, k=tikkeri, c=valuutta, d=avauspäivä, q=määrä,
     a=avaushinta, h=markkinahinta, p=hinnanmuutos-%, v=arvo €, w=tuotto €,
     e=muutos edellisestä pörssipäivästä € */
  var ERAT = [
    {s:"henkilo",t:"Osakesäästötili",n:"Esimerkki Oyj",k:"ESIM:xhel",c:"EUR",
     d:"2025-01-02",q:1000,a:80.00,h:90.00,p:12.50,v:90000,w:10000,e:250},
    {s:"yhtio",t:"Arvopaperitili",n:"Esimerkki Oyj",k:"ESIM:xhel",c:"EUR",
     d:"2025-06-01",q:333,a:95.00,h:90.09,p:-5.17,v:30000,w:-1634,e:-120}
  ];

  var TEKSTIT = {
    kurssi: "0,90000",
    edellinenKurssi: "0,90000",
    siirrot: "0 €",
    lahteet: "Mistä raportit on haettu ja miltä jaksolta.",
    poikkeus: "",            /* HTML; tyhjä piilottaa kappaleen */
    johdannaiset: "Virke johdannaislukujen muutoksesta.",
    osingot: "Virke päivän osingoista."
  };

  /* Kehityskäyrän kuukausisarja (siirretty rungosta datalohkoon 31.12.2026).
     Ensimmäinen piste on edellisen vuoden viimeinen päivä ja sen tuotto on aina 0.
     Viimeinen piste on kuluva päivä, ei kuun loppu — runko piirtää sen katkoviivalla
     ja renkaalla. KESKEN lasketaan rungossa: KUUKAUDET.length-1. */
  var KUUKAUDET = ["31.12.","tammi","helmi","maalis"];

  var SARJA = {
    henkilo: {
      lyhyt:"Henkilö", vari:"--sarja-1",      /* selitteen nimi ja viivan väri */
      pros: [0, 1.50, 3.00, 2.40],            /* aikapainotettu tuotto-% raportista */
      tulos:[0, 1500.00, 3000.00, 2400.00],   /* vuoden tulos euroina */
      arvo: [100000.00, 101500.00, 103000.00, 102400.00]
    },
    yhtio: {
      lyhyt:"Yhtiö", vari:"--sarja-2",
      pros: [0, -1.00, -2.00, -1.60],
      tulos:[0, -500.00, -1000.00, -800.00],
      arvo: [50000.00, 49500.00, 49000.00, 49200.00]
    }
  };
