import json, os, re, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_fotos as F, fetch_cand as C
Q = {
 "prisciliano": [("q", "Priscilian"), ("q", "Prisciliano obispo de Ávila grabado"), ("q", "Priscillianus"), ("q", "Prisciliano decapitación Tréveris")],
 "h115-contubernio-de-munich": [("q", "Contubernio Múnich"), ("q", "Múnich 1962 Movimiento Europeo"), ("q", "IV Congreso Movimiento Europeo Múnich"), ("q", "Satrústegui Gil-Robles Múnich")],
 "h129-eta-anuncia-su-disolucion": [("c", "ETA_Symbol.svg"), ("q", "ETA Symbol"), ("q", "Euskadi Ta Askatasuna emblema")],
}
os.makedirs("img/cand", exist_ok=True); out = {}
for id_, items in Q.items():
    cand = []
    for kind, v in items:
        try:
            if kind == "c": cand.append(("c", v))
            elif kind == "q":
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
            F.guardar(F.get(url), f"img/cand/{id_}-v4-{n}.webp"); out[id_].append({"n": n, "fichero": f, "autor": a, "licencia": l}); print("OK", id_, n, f)
        except Exception as e: print("ERR", id_, f, e)
        time.sleep(0.4)
json.dump(out, open("tools/cand4.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
