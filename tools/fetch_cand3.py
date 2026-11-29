import json, os, re, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_fotos as F, fetch_cand as C
Q = {
 "prisciliano": [("en", "Priscillian"), ("es", "Prisciliano"), ("q", "Priscillian Trier"), ("q", "Prisciliano Santiago de Compostela")],
 "h115-contubernio-de-munich": [("es", "IV Congreso del Movimiento Europeo"), ("en", "Munich Contubernio"), ("q", "Congreso Múnich 1962 oposición"), ("q", "Munich 1962 European Movement congress Spain")],
 "h127-matrimonio-entre-personas-del-": [("es", "Matrimonio entre personas del mismo sexo en España"), ("en", "Same-sex marriage in Spain"), ("q", "boda homosexual España 2005"), ("q", "Madrid Orgullo 2005 matrimonio")],
 "h129-eta-anuncia-su-disolucion": [("es", "Disolución de ETA"), ("es", "Desarme de ETA"), ("q", "ETA disolución"), ("q", "Bayona desarme ETA 2017"), ("q", "ETA Symbol")],
}
os.makedirs("img/cand", exist_ok=True); out = {}
for id_, items in Q.items():
    cand = []
    for kind, v in items:
        try:
            if kind == "q":
                for f in C.csearch(v): cand.append(("c", f))
            else:
                r = F.por_titulo(kind, v)
                if r: cand.append(("c", r["pageimage"]))
        except Exception as e: print("ERR", v, e)
        time.sleep(0.4)
    vistos = []
    for _, f in cand:
        if f not in vistos and f.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".svg")): vistos.append(f)
    out[id_] = []
    for f in vistos[:5]:
        try:
            url, a, l = C.info(f); n = len(out[id_]) + 1
            F.guardar(F.get(url), f"img/cand/{id_}-v3-{n}.webp"); out[id_].append({"n": n, "fichero": f, "autor": a, "licencia": l}); print("OK", id_, n, f)
        except Exception as e: print("ERR", id_, f, e)
        time.sleep(0.4)
json.dump(out, open("tools/cand3.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
