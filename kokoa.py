#!/usr/bin/env python3
"""Kokoaa Päivän sivun: runko.html + data.js -> paivansivu.html.

Runko on tämän repon julkinen osa eikä sisällä yhtään salkkulukua. Data.js tehdään
joka aamu Mandatumin raporteista eikä sitä koskaan viedä tähän repoon (.gitignore).

Ajo:  python3 kokoa.py data.js paivansivu.html
"""
import json, re, subprocess, sys, tempfile, os

ALKU  = "  /* === DATA ALKAA — kokoa.py korvaa tämän välin data.js:n sisällöllä === */"
LOPPU = "  /* === DATA LOPPUU === */"


def kokoa(runko_polku, data_polku, ulos_polku):
    runko = open(runko_polku, encoding="utf-8").read()
    data = open(data_polku, encoding="utf-8").read()
    if runko.count(ALKU) != 1 or runko.count(LOPPU) != 1:
        sys.exit("runko.html: DATA-markkereita ei löytynyt tasan kerran")
    a = runko.index(ALKU)
    b = runko.index(LOPPU) + len(LOPPU)
    sivu = runko[:a] + data.rstrip("\n") + runko[b:]
    open(ulos_polku, "w", encoding="utf-8").write(sivu)
    return sivu


def tarkista(sivu):
    """Jäsentää sivun JS:n Nodella ja tulostaa tarkistuslaskut."""
    skripti = re.search(r"<script>([\s\S]*)</script>", sivu).group(1)
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
        f.write(skripti + "\n")
        nimi = f.name
    # 1. Jäsentyykö koodi?
    r = subprocess.run(["node", "--check", nimi], capture_output=True, text=True)
    if r.returncode:
        sys.exit("JS EI JÄSENNY:\n" + r.stderr)
    print("JS jäsentyy")
    os.unlink(nimi)

    # 2. Erien summat vs. SALKUT.osakkeet
    a = skripti.index("var SALKUT")
    b = skripti.index("\n  ];", skripti.index("var ERAT")) + len("\n  ];")
    poiminta = """
      %s
      var ulos = {};
      ["henkilo","yhtio"].forEach(function(id){
        var o = ERAT.filter(function(e){ return e.s===id; });
        ulos[id] = { eria:o.length,
          summa:o.reduce(function(x,e){ return x+e.v; },0),
          raportti:SALKUT[id].osakkeet,
          sigma_e:o.reduce(function(x,e){ return x+(e.e||0); },0),
          paiva:SALKUT[id].paiva };
      });
      console.log(JSON.stringify(ulos));
    """ % skripti[a:b]
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
        f.write(poiminta)
        nimi = f.name
    r = subprocess.run(["node", nimi], capture_output=True, text=True)
    os.unlink(nimi)
    if r.returncode:
        sys.exit("Tarkistus ei onnistunut:\n" + r.stderr)
    for id, d in json.loads(r.stdout).items():
        ero = d["summa"] - d["raportti"]
        lippu = "OK" if abs(ero) < 0.02 else "!! TARKISTA"
        print("%-8s %2d erää · erien summa %12.2f vs raportti %12.2f · ero %6.2f  %s"
              % (id, d["eria"], d["summa"], d["raportti"], ero, lippu))
        print("%-8s Sigma(e) %10.2f · päivän tulos %10.2f · muut erät %8.2f"
              % ("", d["sigma_e"], d["paiva"], d["paiva"] - d["sigma_e"]))


if __name__ == "__main__":
    data = sys.argv[1] if len(sys.argv) > 1 else "data.js"
    ulos = sys.argv[2] if len(sys.argv) > 2 else "paivansivu.html"
    runko = os.path.join(os.path.dirname(os.path.abspath(__file__)), "runko.html")
    tarkista(kokoa(runko, data, ulos))
    print("valmis:", ulos)
