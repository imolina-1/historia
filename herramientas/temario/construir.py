#!/usr/bin/env python3
"""Convierte a.txt, b.txt, c.txt y d.txt en ../../temario-data.js.
Formato de cada epígrafe:
@1.1                     número
= idea central
# Título | clave/alternativa; otra clave   (claves sin tildes, para la corrección)
texto del punto (una o varias líneas)
~ fecha | hecho
: concepto | definición
! aviso (error frecuente o consejo)
Uso: python3 construir.py"""
import json, os, re, unicodedata
D = os.path.dirname(os.path.abspath(__file__))
def nrm(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
COM = set('entre desde tras hasta sobre primer primera segunda tercera reino reyes ley leyes estado unidos corona pacto grupos crecen crece cuatro apoyos impuestos pero otros todos fuera sigue menos'.split())
out, cur = {}, None
for f in 'abcd':
    for n, l in enumerate(open(f'{D}/{f}.txt', encoding='utf-8'), 1):
        l = l.strip()
        if not l: continue
        k, r = l[0], l[1:].strip()
        if k == '@': cur = out[r] = dict(x='', p=[], f=[], v=[], o='')
        elif k == '=': cur['x'] = r
        elif k == '#':
            t, _, ks = r.partition(' | ')
            cur['p'].append([t, '', [[nrm(a.strip()) for a in g.split('/') if a.strip()] for g in ks.split(';') if g.strip()]])
        elif k in '~:':
            a, s, b = r.partition(' | '); assert s, (f, n, l)
            cur['f' if k == '~' else 'v'].append([a, b])
        elif k == '!': cur['o'] = r
        else:
            assert cur['p'], (f, n, l)
            p = cur['p'][-1]; p[1] = (p[1] + ' ' + l).strip()
for i, e in out.items():
    assert e['x'] and e['p'] and e['f'] and e['v'] and e['o'], i
    for p in e['p']:
        assert p[1] and len(p[2]) >= 2, (i, p[0])
        t = nrm(p[0] + ' ' + p[1])
        # solo cuentan las claves que aparecen en el propio punto: quien lo reproduzca debe puntuar al completo
        g = [[a for a in alt] for alt in p[2] if any(re.search(r'(^|[^a-z0-9])' + re.escape(a), t) for a in alt)]
        if len(g) < 3:      # completa con nombres propios y años del texto
            for w in re.findall(r"\b(?:[A-ZÁÉÍÓÚÑ][a-záéíóúñü]{4,}|1[0-9]{3}|20[0-2][0-9])\b", p[1]):
                w = nrm(w)
                if len(g) >= 3: break
                if w not in COM and not any(w.startswith(a) or a.startswith(w) for alt in g for a in alt): g.append([w])
        if len(g) < 2: print('PUNTO SIN CLAVES SUFICIENTES:', i, p[0], g)
        p[2] = g
js = 'window.TMR=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(f'{D}/../../temario-data.js', 'w', encoding='utf-8').write(js)
print(len(out), 'epígrafes,', sum(len(e['p']) for e in out.values()), 'puntos,', sum(len(e['f']) for e in out.values()), 'fechas,', sum(len(e['v']) for e in out.values()), 'conceptos,', len(js), 'bytes')
