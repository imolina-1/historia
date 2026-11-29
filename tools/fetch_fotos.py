#!/usr/bin/env python3
"""Descarga una foto de Wikipedia/Commons para cada cromo sin imagen y la guarda como img/f-<id>.webp (480 px).
Escribe tools/fotos_manifest.json (con autor y licencia de cada foto) y tools/fotos_missing.json (los que no se encontraron).
No modifica data.json: la revisión se hace a mano antes de enlazar las fotos."""
import io, json, os, re, sys, time, urllib.parse, urllib.request
from PIL import Image

UA = "HistoriaPAU-fotos/1.0 (https://github.com/imolina-1/historia; web educativa de Historia de España)"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = 480

# Títulos de Wikipedia cuando el nombre del cromo no basta (o es ambiguo)
TITULO = {
 "Duque de Medina Sidonia": "Alonso Pérez de Guzmán, VII duque de Medina Sidonia",
 "Luis de Lacy": "Luis Roberto de Lacy",
 "José Díaz": "José Díaz Ramos",
 "Francisco Suárez": "Francisco Suárez (teólogo)",
 "Alfonso XI": "Alfonso XI de Castilla",
 "Pedro IV el Ceremonioso": "Pedro IV de Aragón",
 "Teodosio I el Grande": "Teodosio I",
 "Leandro de Sevilla": "Leandro de Sevilla",
 "Alejandro Farnesio": "Alejandro Farnesio",
 "Leopoldo Alas «Clarín»": "Leopoldo Alas «Clarín»",
 "Francisco Silvela": "Francisco Silvela",
 "Calcolítico: Los Millares": "Los Millares",
 "Desembarco romano en Ampurias": "Ampurias",
 "Caída de Numancia": "Numancia",
 "Fin de las guerras cántabras": "Guerras cántabras",
 "Derecho latino de Vespasiano": "Vespasiano",
 "III Concilio de Toledo": "Concilio III de Toledo",
 "Covadonga (según la tradición)": "Batalla de Covadonga",
 "Comienza Madinat al-Zahra": "Medina Azahara",
 "Muere Averroes": "Averroes",
 "Inquisición en Castilla": "Inquisición española",
 "Primera parte del Quijote": "Don Quijote de la Mancha",
 "Paz de los Pirineos": "Tratado de los Pirineos",
 "Expulsión de los jesuitas": "Expulsión de los jesuitas de España",
 "Tratado de Fontainebleau": "Tratado de Fontainebleau (1807)",
 "Pragmática Sanción": "Pragmática Sanción de 1830",
 "Estatuto Real": "Estatuto Real de 1834",
 "Semana Trágica": "Semana Trágica de Barcelona",
 "Crisis de 1917": "Crisis de 1917 (España)",
 "Estatuto de Cataluña y Reforma Agraria": "Estatuto de Autonomía de Cataluña de 1932",
 "Revolución de Asturias": "Revolución de Asturias de 1934",
 "Plan de Estabilización": "Plan de Estabilización de 1959",
 "Desamortización de Madoz y ley de ferrocarriles": "Desamortización de Madoz",
 "Proclamación de la Segunda República (14 de abril)": "Proclamación de la Segunda República Española",
 "«Contubernio de Múnich»": "Contubernio de Múnich",
}

def get(url):
    for k in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            return urllib.request.urlopen(req, timeout=30).read()
        except Exception as e:
            err = e; time.sleep(1.5 * (k + 1))
    raise err

def api(lang, **p):
    p.update(format="json", formatversion="2")
    return json.loads(get(f"https://{lang}.wikipedia.org/w/api.php?" + urllib.parse.urlencode(p)))

def por_titulo(lang, titulo):
    r = api(lang, action="query", titles=titulo, redirects="1", prop="pageimages|pageprops", piprop="thumbnail|name", pithumbsize=str(W), ppprop="disambiguation")
    for pg in r.get("query", {}).get("pages", []):
        if pg.get("missing") or "disambiguation" in (pg.get("pageprops") or {}):
            continue
        t = pg.get("thumbnail")
        if t and pg.get("pageimage"):
            return {"lang": lang, "title": pg["title"], "src": t["source"], "pageimage": pg["pageimage"]}
    return None

def buscar(lang, q):
    r = api(lang, action="query", list="search", srsearch=q, srlimit="4", srnamespace="0")
    for h in r.get("query", {}).get("search", []):
        x = por_titulo(lang, h["title"])
        if x:
            return x
    return None

def creditos(fichero):
    try:
        r = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
            dict(action="query", titles="File:" + fichero, prop="imageinfo", iiprop="extmetadata", format="json", formatversion="2"))))
        m = r["query"]["pages"][0]["imageinfo"][0]["extmetadata"]
        limpio = lambda s: re.sub(r"<[^>]+>", "", s or "").strip()
        return limpio(m.get("Artist", {}).get("value"))[:120], limpio(m.get("LicenseShortName", {}).get("value"))
    except Exception:
        return "", ""

def guardar(datos, ruta):
    im = Image.open(io.BytesIO(datos))
    if im.mode in ("RGBA", "LA", "P"):   # transparencias sobre blanco (si no, salen en negro)
        im = im.convert("RGBA"); fondo = Image.new("RGB", im.size, (255, 255, 255)); fondo.paste(im, mask=im.split()[-1]); im = fondo
    else:
        im = im.convert("RGB")
    if im.width > W:
        im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    im.save(ruta, "WEBP", quality=82, method=6)

def main():
    d = json.load(open(os.path.join(ROOT, "data.json"), encoding="utf-8"))
    pend = [x for x in d["people"] + d["hechos"] if not x.get("img")]
    print(len(pend), "cromos sin foto")
    man, falta = {}, []
    os.makedirs(os.path.join(ROOT, "img"), exist_ok=True)
    for x in pend:
        nombre = x["nombre"]; res = None
        titulo = TITULO.get(nombre) or x.get("wk") or re.sub(r"[«»]", "", nombre)
        titulo = titulo.replace("_", " ")
        try:
            res = por_titulo("es", titulo) or buscar("es", re.sub(r"\(.*?\)|[«»]", "", titulo) + (" historia de España" if x.get("t") == "h" else "")) or por_titulo("en", titulo)
            if res:
                datos = get(res["src"])
                f = f"img/f-{x['id']}.webp"; guardar(datos, os.path.join(ROOT, f))
                a, l = creditos(res["pageimage"])
                man[x["id"]] = {"nombre": nombre, "img": f, "pagina": res["title"], "wiki": res["lang"], "fichero": res["pageimage"], "autor": a, "licencia": l}
                print("OK ", nombre, "->", res["title"], "|", res["pageimage"])
            else:
                falta.append(nombre); print("--- sin foto:", nombre)
        except Exception as e:
            falta.append(nombre); print("ERR", nombre, e)
        time.sleep(0.5)
    json.dump(man, open(os.path.join(ROOT, "tools", "fotos_manifest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(falta, open(os.path.join(ROOT, "tools", "fotos_missing.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(man), "descargadas;", len(falta), "sin foto")

if __name__ == "__main__":
    main()
