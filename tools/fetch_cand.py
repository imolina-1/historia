#!/usr/bin/env python3
"""Segunda pasada: para los cromos cuya primera foto no servía, busca en Wikimedia Commons y descarga hasta 4 candidatas
a img/cand/<id>-<n>.webp, con su nombre de fichero, autor y licencia en tools/cand.json."""
import io, json, os, re, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fetch_fotos as F
from PIL import Image

Q = {
 "prisciliano": ["Prisciliano obispo", "Priscillian of Avila", "Prisciliano Ávila"],
 "luis-de-lacy": ["Luis Roberto de Lacy", "Luis Lacy general", "Luis de Lacy y Gautier"],
 "dionisio-ridruejo": ["Dionisio Ridruejo", "Ridruejo poeta"],
 "samuel-ibn-nagrela": ["Samuel ibn Naghrillah", "Samuel ha-Nagid", "Samuel ibn Nagrela"],
 "h055-virreinato-de-nueva-granada": ["Virreinato de Nueva Granada mapa", "Viceroyalty of New Granada map", "Nueva Granada 1810 mapa"],
 "h059-virreinato-del-rio-de-la-plata": ["Virreinato del Río de la Plata mapa", "Viceroyalty of the Río de la Plata map", "Buenos Aires 1800 virreinato"],
 "h092-desamortizacion-de-madoz-y-ley": ["Pascual Madoz", "Madoz retrato", "Desamortización Madoz"],
 "h074-pragmatica-sancion": ["Pragmática Sanción 1830", "Fernando VII Pragmática Sanción", "Fernando VII retrato Goya"],
 "h115-contubernio-de-munich": ["Contubernio de Múnich", "Congreso de Múnich 1962 Movimiento Europeo", "Gil-Robles Múnich 1962"],
 "h122-estatutos-de-cataluna-y-pais-v": ["Estatuto de Guernica 1979", "Estatuto de Gernika", "Estatut de Sau 1979"],
 "h127-matrimonio-entre-personas-del-": ["primer matrimonio homosexual España 2005", "matrimonio igualitario España 2005 boda", "Ley matrimonio homosexual 2005 Congreso"],
 "h129-eta-anuncia-su-disolucion": ["ETA disolución 2018", "ETA comunicado 2018", "ETA desarme Bayona 2017"],
}
EXT = (".jpg", ".jpeg", ".png", ".webp")

def csearch(q):
    r = json.loads(F.get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        dict(action="query", list="search", srsearch=q, srnamespace="6", srlimit="10", format="json", formatversion="2"))))
    return [h["title"][5:] for h in r["query"]["search"] if h["title"].lower().endswith(EXT)]

def info(fichero):
    r = json.loads(F.get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        dict(action="query", titles="File:" + fichero, prop="imageinfo", iiprop="url|extmetadata", iiurlwidth=str(F.W), format="json", formatversion="2"))))
    ii = r["query"]["pages"][0]["imageinfo"][0]
    lim = lambda s: re.sub(r"<[^>]+>", "", s or "").strip()
    m = ii.get("extmetadata", {})
    return ii["thumburl"], lim(m.get("Artist", {}).get("value"))[:100], lim(m.get("LicenseShortName", {}).get("value"))

def main():
    os.makedirs("img/cand", exist_ok=True); out = {}
    for id_, qs in Q.items():
        vistos = []
        for q in qs:
            try:
                for f in csearch(q):
                    if f not in vistos: vistos.append(f)
            except Exception as e: print("ERR búsqueda", q, e)
            time.sleep(0.4)
        out[id_] = []
        for f in vistos[:4]:
            try:
                url, a, l = info(f)
                n = len(out[id_]) + 1; ruta = f"img/cand/{id_}-{n}.webp"
                F.guardar(F.get(url), ruta)
                out[id_].append({"n": n, "fichero": f, "autor": a, "licencia": l}); print("OK", id_, n, f)
            except Exception as e: print("ERR", id_, f, e)
            time.sleep(0.4)
    json.dump(out, open("tools/cand.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main()
