/* Historia de España — «Temario»: los 48 epígrafes del programa PAU, con cuatro modos por epígrafe
   (estudiar, recordar, test y escribir). Contenido: temario-data.js, generado por herramientas/temario/construir.py.
   Usa las utilidades de index.html ($, $$, esc, LS, ST, EPM, DOCS, PEOPLE…). */
(function () {
"use strict";
var T = window.TMR || {}, MODES = [["est", "Estudiar"], ["rec", "Recordar"], ["test", "Test"], ["esc", "Escribir"]];
var mode = "est", tm = null;
var N = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
var ids = function () { return EPS.map(function (e) { return e.id; }); };
var EV = [["Evaluación 1", "1.ª ev."], ["Evaluación 2", "2.ª ev."], ["Evaluación 3", "3.ª ev."], ["Todo el temario", "Todo"]];

/* ---------- progreso: ST.ep[id] = {v: visita, r: % recordado, q: % en test, w: % escrito, n: veces escrito, t} ---------- */
function P(id) { return (ST.ep && ST.ep[id]) || {}; }
function put(id, o) { ST.ep = ST.ep || {}; ST.ep[id] = Object.assign({}, ST.ep[id], o, { t: Date.now() }); act(1); saveST(); }
function level(id) {
  var p = P(id), n = 0; if (!p.v && !p.r && !p.q && !p.w) return 0;
  if ((p.r || 0) >= 70) n++; if ((p.q || 0) >= 70) n++; if ((p.w || 0) >= 60) n += 2;
  return n >= 3 ? 3 : n >= 1 ? 2 : 1;
}
var LVN = ["Sin empezar", "Visto", "En marcha", "Dominado"];
function xp(n) { try { AL().xp = (AL().xp || 0) + n; } catch (e) {} }
function pauN(id) { return window.pauStat ? pauStat(id) : { n: 0, last: 0 }; }

/* evaluación en curso: la elige el alumno; si no, la da el calendario */
function evDef() { var m = new Date().getMonth() + 1; return m >= 9 && m <= 11 ? "Evaluación 1" : (m === 12 || m <= 2) ? "Evaluación 2" : m <= 5 ? "Evaluación 3" : "Todo el temario"; }
function ev() { var e = LS.get("ev", null); return D.presets[e] ? e : evDef(); }
function epsOf(k) { var s = new Set(D.presets[k]); return EPS.filter(function (e) { return s.has(e.tema); }); }
/* siguiente epígrafe: lo que está a medias; si no, el siguiente sin empezar */
function next(k) {
  var L = epsOf(k || ev()), by = function (a, b) { return (P(b.id).t || 0) - (P(a.id).t || 0); };
  var open = L.filter(function (e) { var l = level(e.id); return l === 1 || l === 2; }).sort(by);
  if (open.length && Date.now() - (P(open[0].id).t || 0) < 6 * 864e5) return { e: open[0], why: "Lo dejaste a medias" };
  var z = L.filter(function (e) { return level(e.id) === 0; }); if (z.length) return { e: z[0], why: "Siguiente del temario" };
  if (open.length) return { e: open[open.length - 1], why: "Hace tiempo que no lo tocas" };
  return { e: L.slice().sort(by).pop(), why: "Repaso" };
}
function prog(L) { return { d: L.filter(function (e) { return level(e.id) === 3; }).length, s: L.filter(function (e) { return level(e.id) > 0; }).length, n: L.length }; }
function bar(p) { return '<span class="tbarx" role="img" aria-label="' + p.d + " de " + p.n + ' dominados"><i class="d" style="width:' + (100 * p.d / p.n) + '%"></i><i class="s" style="width:' + (100 * (p.s - p.d) / p.n) + '%"></i></span>'; }

/* ---------- lista ---------- */
function list(V) {
  var k = ev(), L = epsOf(k), p = prog(L), by = {};
  L.forEach(function (e) { (by[e.tema] = by[e.tema] || []).push(e); });
  V.innerHTML = '<div class="vh"><h1>Temario</h1></div>' +
 '<div class="tmtop"><div class="tmseg" role="group" aria-label="Evaluación">' + EV.map(function (e) { return '<button type="button" data-ev="' + e[0] + '" aria-pressed="' + (e[0] === k) + '">' + e[1] + "</button>"; }).join("") + "</div>" +
    (p.s ? '<div class="tmpr"><span>' + (p.d ? "Dominas <b>" + p.d + "</b> de " + p.n : "Has empezado <b>" + p.s + "</b> de " + p.n) + "</span>" + bar(p) + "</div>" : "") + "</div>" +
    Object.keys(by).map(function (t) {
      var tt = TEMAS.find(function (x) { return x.n === +t; }), pp = prog(by[t]);
      return '<section class="tmt" id="tema' + t + '" style="' + tsty(+t) + '"><div class="tmi"><figure><a href="#temario?e=' + by[t][0].id + '" tabindex="-1" aria-hidden="true"><img src="' + tlam(+t) + '" alt="" loading="lazy" decoding="async"></a><figcaption>' + pieT(+t) + "</figcaption></figure><h2><span>Tema " + t + "</span> " + esc(tt.nombre) + '</h2><a class="lk" href="#taller?t=' + t + '">Hoja de repaso</a></div><ul>' + by[t].map(function (e) {
        var l = level(e.id), s = pauN(e.id);
        return '<li><a href="#temario?e=' + e.id + '"><i class="lv l' + l + '" title="' + LVN[l] + '"></i><b>' + e.id + "</b><span>" + esc(e.nombre) + '<span class="sr">. ' + LVN[l] + "</span></span>" + (s.n ? "<em>" + s.n + (s.n === 1 ? " vez" : " veces") + "</em>" : "<em></em>") + "</a></li>";
      }).join("") + "</ul></section>";
    }).join("") +
    '<p class="note tmley"><i class="lv l1"></i> visto <i class="lv l2"></i> en marcha <i class="lv l3"></i> dominado: escrito con un 60 % o más y con el test superado. A la derecha, cuántas veces ha salido en la PAU de Madrid desde 2018.</p>';
  V.style.cssText = tsty(+Object.keys(by)[0]);
  $$("[data-id]", V).forEach(function (b) { b.onclick = function () { openDoc(b.dataset.id); }; });
  $$("[data-ev]", V).forEach(function (b) { b.onclick = function () { LS.set("ev", b.dataset.ev); list(V); }; });
}

/* ---------- página de un epígrafe ---------- */
/* los enunciados oficiales son largos: lo que va tras el primer punto o los dos puntos baja a una segunda línea */
function tit(s) { var m = /^(.{12,70}?[a-záéíóúñA-Z0-9)»])[.:]\s+(\S.{8,})$/.exec(s); return m ? esc(m[1]) + "<small>" + esc(m[2].charAt(0).toUpperCase() + m[2].slice(1)) + "</small>" : esc(s); }
function how(e) { return e.bloque === "A" ? { t: "Cuestión corta: 1,5 puntos, unas 15 líneas", pts: 1.5, li: 15, min: 13 } : { t: "Desarrollo: 3 puntos y unas 50 líneas, o 1,5 si va con otro epígrafe", pts: 3, li: 50, min: 27 }; }
function tick(id, m) { var p = P(id), v = m === "rec" ? p.r : m === "test" ? p.q : m === "esc" ? p.w : null; return v == null ? "" : " <small>" + v + " %</small>"; }
function to(id, m) { page($("#v-temario"), id, m); scrollTo({ top: 0 }); }
function page(V, id, m) {
  var e = EPM[id], x = T[id], tt = TEMAS.find(function (t) { return t.n === e.tema; }), h = how(e), s = pauN(id), L = ids(), i = L.indexOf(id);
  V.style.cssText = tsty(e.tema);
  mode = m && MODES.some(function (z) { return z[0] === m; }) ? m : "est"; clearInterval(tm);
  if (!P(id).v) put(id, { v: Date.now() });
  V.innerHTML = '<nav class="tmnav" aria-label="Epígrafes"><a href="#temario">Temario</a><span>' + (i ? '<a href="#temario?e=' + L[i - 1] + '" aria-label="Epígrafe anterior, ' + L[i - 1] + '">Anterior</a>' : "") + (i < L.length - 1 ? '<a href="#temario?e=' + L[i + 1] + '" aria-label="Epígrafe siguiente, ' + L[i + 1] + '">Siguiente</a>' : "") + "</span></nav>" +
    '<header class="tmhd"><img src="' + tlam(e.tema) + '" alt="" decoding="async"><div><span class="tmk">Tema ' + e.tema + ". " + esc(tt.nombre) + "</span><h1><b>" + id + "</b> " + tit(e.nombre) + "</h1><p>" + h.t + "." + (s.n ? ' <button type="button" class="lnk" id="tmrad">Ha salido en ' + s.n + (s.n === 1 ? " convocatoria" : " convocatorias") + " desde 2018</button>" : "") + "</p></div></header>" +
    '<div class="tmtabs" role="tablist">' + MODES.map(function (z) { return '<button type="button" role="tab" data-m="' + z[0] + '" aria-selected="' + (z[0] === mode) + '">' + z[1] + tick(id, z[0]) + "</button>"; }).join("") + '</div><div id="tmb"></div>';
  var r = $("#tmrad"); if (r) r.onclick = function () { pauOpen(id); };
  $$("[data-m]", V).forEach(function (b) { b.onclick = function () { stopSpeak(); page(V, id, b.dataset.m); }; });
  ({ est: study, rec: recall, test: quiz, esc: write })[mode]($("#tmb"), id, x, e);
}
function refreshTabs(id) { $$("#v-temario [data-m]").forEach(function (b) { var z = MODES.find(function (m) { return m[0] === b.dataset.m; }); b.innerHTML = z[1] + tick(id, z[0]); }); }

/* estudiar */
/* pl: fuentes del epígrafe con imagen; se intercalan tras el segundo y el quinto punto, como en un libro */
function points(x, pl) { pl = pl || []; return '<ol class="tmp">' + x.p.map(function (p, i) { var d = i === 1 ? pl[0] : i === 4 ? pl[1] : null; return "<li><h3>" + esc(p[0]) + "</h3><p>" + esc(p[1]) + "</p>" + (d ? '<figure class="lm"><button type="button" data-doc="' + d.id + '"><img src="' + dth(d.imgs[0].f) + '" alt="" loading="lazy" decoding="async"></button><figcaption>' + esc(d.titulo) + "</figcaption></figure>" : "") + "</li>"; }).join("") + "</ol>"; }
function study(B, id, x, e) {
  var ds = DOCS.filter(function (d) { return d.ep === id; }), ps = PEOPLE.filter(function (p) { return p.eps.indexOf(id) >= 0; }), qs = window.pauList ? pauList(id) : [];
  var uq = {}; qs.forEach(function (q) { var k = N(q.s).replace(/[^a-z0-9]+/g, " ").trim(); (uq[k] = uq[k] || { s: q.s, l: [] }).l.push(q.l); }); qs = Object.keys(uq).map(function (k) { return uq[k]; });
  var sec = function (h, c) { return "<section><h2>" + h + "</h2>" + c + "</section>"; };
  var FE = '<dl class="tmf">' + x.f.map(function (f) { return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("") + "</dl>",
    CO = '<dl class="tmv">' + x.v.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl>",
    PR = '<ul class="tmq">' + qs.slice(0, 5).map(function (q) { return "<li>" + esc(q.s) + " <small>" + esc(q.l.slice(0, 4).join(", ")) + (q.l.length > 4 ? " y " + (q.l.length - 4) + " más" : "") + "</small></li>"; }).join("") + "</ul>";
  B.innerHTML = '<div class="tmc"><div class="tmm"><div class="tmx"><small>Para abrir la respuesta</small><p>' + esc(x.x) + '</p></div><div class="tmo"><b>Ojo</b><p>' + esc(x.o) + "</p></div>" +
    '<div class="tmm3">' + [["Fechas", x.f.length, FE], ["Conceptos", x.v.length, CO], qs.length ? ["Así lo han preguntado", qs.length, PR] : 0].filter(Boolean).map(function (z) { return '<details class="more"><summary>' + z[0] + " <small>" + z[1] + '</small></summary><div class="more-b">' + z[2] + "</div></details>"; }).join("") + "</div>" +
    '<div class="row tmac"><button class="btn small" id="tme" type="button" aria-pressed="false">Ver solo el esquema</button><button class="btn small" id="tmv" type="button">Escuchar</button><button class="btn small" id="tmi" type="button">Imprimir</button></div>' + points(x, ds.filter(function (d) { return d.imgs && d.imgs.length; }).sort(function (a, b) { return /mapa|gr[aá]f/i.test(a.tipo + a.titulo) - /mapa|gr[aá]f/i.test(b.tipo + b.titulo); })) +
    '<div class="row"><button class="btn primary" type="button" data-rec>Recordar sin mirar</button></div></div>' +
    '<aside class="tms"><div class="tmesc">' + sec("Fechas", FE) + sec("Conceptos", CO) + (qs.length ? sec("Así lo han preguntado", PR) : "") + "</div>" +
    (ds.length ? sec("Documentos", '<div class="tmd">' + ds.slice(0, 8).map(function (d) { return '<button type="button" data-doc="' + d.id + '">' + (d.imgs && d.imgs.length ? '<img src="' + dth(d.imgs[0].f) + '" alt="" loading="lazy" decoding="async">' : '<i class="tq" aria-hidden="true">«</i>') + '<span><small>' + (d.kind === "texto" ? "Texto" : esc((d.tipo || "Fuente").replace(/ \(.*/, ""))) + "</small>" + esc(d.titulo) + "</span></button>"; }).join("") + "</div>" + (ds.length > 8 ? '<button type="button" class="lnk" id="tmall">Ver todos los del tema</button>' : "")) : "") +
    (ps.length ? sec("Personajes", '<ul class="tmpp">' + ps.slice(0, 12).map(function (p) { return '<li><button type="button" data-per="' + p.id + '"><span class="ret">' + (p.img ? '<img src="' + cimg(p.img) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : "") + "</span>" + esc(clean(p.nombre)) + "</button></li>"; }).join("") + "</ul>") : "") + "</aside></div>";
  $("#tme").onclick = function () { var o = B.classList.toggle("esq"); this.setAttribute("aria-pressed", o); this.textContent = o ? "Ver el texto completo" : "Ver solo el esquema"; };
  $("#tmv").onclick = function () { speakText(e.nombre + ". " + x.x + " " + x.p.map(function (p) { return p[0] + ". " + p[1]; }).join(" "), this); };
  $("#tmi").onclick = function () { printEp(id); };
  $("[data-rec]", B).onclick = function () { to(id, "rec"); };
  $$("[data-doc]", B).forEach(function (b) { b.onclick = function () { openDoc(b.dataset.doc); }; });
  $$("[data-per]", B).forEach(function (b) { b.onclick = function () { openPers(b.dataset.per); }; });
  var a = $("#tmall"); if (a) a.onclick = function () { openTemaDocs(e.tema); };
}
function printEp(id) {
  var e = EPM[id], x = T[id];
  printHTML('<!doctype html><html lang="es"><meta charset="utf-8"><title>' + id + " " + esc(e.nombre) + "</title><style>@page{size:A4;margin:15mm}body{font:11pt/1.42 Georgia,serif;color:#111}h1{font:700 16pt/1.2 Arial,sans-serif;margin:0 0 6px}h2{font:700 11pt Arial,sans-serif;margin:14px 0 4px;border-bottom:1.5px solid #111}h3{font:700 10.5pt Arial,sans-serif;margin:9px 0 1px}p{margin:0 0 3px}.x{border:1.5px solid #111;padding:7px 10px;margin:8px 0}ol{padding-left:18px;margin:0}li{break-inside:avoid}dl{margin:0;columns:2;font-size:10pt}dt{font-weight:700}dd{margin:0 0 4px}</style><h1>" + id + ". " + esc(e.nombre) + '</h1><p class="x">' + esc(x.x) + "</p>" + points(x) + "<h2>Fechas</h2><dl>" + x.f.map(function (f) { return "<dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd>"; }).join("") + "</dl><h2>Conceptos</h2>" + x.v.map(function (f) { return "<p><b>" + esc(f[0]) + ".</b> " + esc(f[1]) + "</p>"; }).join("") + "<h2>Ojo</h2><p>" + esc(x.o) + "</p></html>");
}

/* recordar: solo los títulos; el alumno se lo cuenta y luego comprueba */
function recall(B, id, x) {
  var st = x.p.map(function () { return null; });
  function draw() {
    var ok = st.filter(Boolean).length, all = st.every(function (v) { return v != null; });
    B.innerHTML = '<p class="tml">Di en voz alta lo que sabes de cada punto y después destápalo.</p><ol class="tmp tmr">' + x.p.map(function (p, i) {
      return '<li class="' + (st[i] == null ? "" : st[i] ? "ok" : "ko") + '" data-i="' + i + '"><h3>' + esc(p[0]) + '</h3><button type="button" class="btn small" data-show' + (st[i] == null ? "" : " hidden") + ">Destapar</button><div" + (st[i] == null ? " hidden" : "") + "><p>" + esc(p[1]) + '</p><div class="row"><button type="button" class="btn small" data-g="0">No me acordaba</button><button type="button" class="btn small primary" data-g="1">Lo sabía</button></div></div></li>';
    }).join("") + "</ol>" + (all ? '<div class="tmres"><b>' + ok + " de " + st.length + "</b><p>" + (ok === st.length ? "Te lo sabes entero." : "Repasa: " + x.p.filter(function (p, i) { return !st[i]; }).map(function (p) { return esc(p[0]); }).join(", ") + ".") + '</p><div class="row"><button class="btn" data-again type="button">Repetir</button><button class="btn primary" data-t type="button">Hacer el test</button></div></div>' : "");
    $$("li", B).forEach(function (li) {
      var i = +li.dataset.i, sh = $("[data-show]", li);
      sh.onclick = function () { sh.hidden = true; $("div", li).hidden = false; };
      $$("[data-g]", li).forEach(function (b) { b.onclick = function () {
        var was = st.every(function (v) { return v != null; }); st[i] = b.dataset.g === "1"; li.className = st[i] ? "ok" : "ko";
        if (st.every(function (v) { return v != null; })) { var y = scrollY; put(id, { r: Math.round(100 * st.filter(Boolean).length / st.length) }); if (!was) xp(3); draw(); refreshTabs(id); scrollTo(0, y); if (!was) $(".tmres", B).scrollIntoView({ block: "center", behavior: "smooth" }); }
      }; });
    });
    if (all) { $("[data-again]", B).onclick = function () { st = st.map(function () { return null; }); draw(); scrollTo({ top: 0 }); }; $("[data-t]", B).onclick = function () { to(id, "test"); }; }
  }
  draw();
}

/* ---------- test: fechas, conceptos y puntos; los distractores salen de epígrafes vecinos ---------- */
var R = Math.random, shuf = function (a) { return shuffle(a.slice(), R); };
/* primeras frases de un punto, hasta unas 60 letras */
function short(s) { var a = s.replace(/([a-záéíóúñ»)0-9]\.)\s+(?=[A-ZÁÉÍÓÚÑ¿«0-9])/g, "$1\u0001").split("\u0001"), r = a[0], i = 1; while (r.length < 60 && i < a.length) r += " " + a[i++]; return r; }
function nk(id) { var a = id.split("."); return +a[0] * 10 + +a[1]; }
function near(id) { var k = nk(id), b = EPM[id].bloque, d = function (z) { return (EPM[z].bloque === b ? 0 : 500) + Math.abs(nk(z) - k); }; return ids().filter(function (z) { return z !== id; }).sort(function (a, c) { return d(a) - d(c); }); }
function take(pool, n, bad) { var o = []; pool.forEach(function (v) { if (o.length < n && !bad(v) && o.indexOf(v) < 0) o.push(v); }); return o; }
function yearOf(s) { var m = String(s).match(/\d{3,4}/); return m ? m[0] : String(s); }
function kin(a, b) { var x = N(a).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 4; }).map(function (w) { return w.slice(0, 6); }); return x.some(function (w) { return N(b).indexOf(w) >= 0; }); }
function makeQs(id, n) {
  var x = T[id], nb = near(id).slice(0, 7), fs = [], vs = [], ps = [], Q = [], ys = x.f.map(function (f) { return yearOf(f[0]); });
  nb.forEach(function (z, i) { fs = fs.concat(T[z].f); vs = vs.concat(T[z].v); if (i < 5) ps = ps.concat(T[z].p); });
  x.f.forEach(function (f) {
    var y = yearOf(f[0]); if (f[1].indexOf(y) >= 0) return;
    var mine = x.f.filter(function (g) { return g !== f; }).map(function (g) { return g[0]; }), far = shuf(fs).filter(function (g) { return ys.indexOf(yearOf(g[0])) < 0; }).map(function (g) { return g[0]; });
    Q.push({ k: "f", h: "¿Cuándo ocurrió?", q: f[1], ok: f[0], op: take(shuf(mine).slice(0, 2).concat(far), 3, function (v) { return yearOf(v) === y; }), why: f[0] + ": " + f[1] + "." });
  });
  x.v.forEach(function (v) { Q.push({ k: "v", h: "¿Qué concepto es?", q: v[1], ok: v[0], op: take(shuf(vs.concat(x.v)).map(function (g) { return g[0]; }), 3, function (o) { return o === v[0] || kin(o, v[0]) || kin(o, v[1]); }), why: v[0] + ": " + v[1] }); });
  x.p.forEach(function (p) {
    var s = short(p[1]), mine = shuf(x.p.filter(function (g) { return g !== p; })).slice(0, 2), pool = mine.concat(shuf(ps).filter(function (g) { return !kin(g[0], p[0]); }));
    Q.push({ k: "p", h: "¿Qué afirmación corresponde a este punto?", q: p[0], ok: s, op: take(pool.map(function (g) { return short(g[1]); }), 3, function (o) { return o === s; }), why: p[0] + ". " + p[1], long: 1 });
  });
  Q = shuf(Q.filter(function (q) { return q.op.length === 3; }));
  var a = Q.filter(function (q) { return q.k === "f"; }).slice(0, 3), b = Q.filter(function (q) { return q.k === "v"; }).slice(0, 2), c = Q.filter(function (q) { return q.k === "p"; }).slice(0, n - a.length - b.length);
  return shuf(a.concat(b, c));
}
function quiz(B, id, x, e) {
  var Q = makeQs(id, 8), i = 0, ok = 0, bad = [];
  function end() {
    var pc = Math.round(100 * ok / Q.length), prev = P(id).q; put(id, { q: Math.max(pc, prev || 0) }); xp(ok); refreshTabs(id);
    B.innerHTML = '<div class="tmres"><b>' + ok + " de " + Q.length + "</b><p>" + (pc >= 70 ? "Superado." : "Necesitas un 70 % para superarlo.") + (prev > pc ? " Tu mejor resultado sigue siendo un " + prev + " %." : "") + "</p></div>" + (bad.length ? '<h2 class="tmh2">Para repasar</h2><ul class="tmbad">' + bad.map(function (q) { return "<li>" + esc(q.why) + "</li>"; }).join("") + "</ul>" : "") + '<div class="row"><button class="btn" data-a type="button">Otro test</button><button class="btn primary" data-w type="button">Escribir la respuesta</button></div>';
    $("[data-a]", B).onclick = function () { quiz(B, id, x, e); }; $("[data-w]", B).onclick = function () { to(id, "esc"); };
  }
  function draw() {
    if (i >= Q.length) return end();
    var q = Q[i], op = shuf([q.ok].concat(q.op));
    B.innerHTML = '<div class="tmqz"><div class="tmqp"><span>' + (i + 1) + " / " + Q.length + '</span><u><i style="width:' + (100 * i / Q.length) + '%"></i></u></div><p class="tmqk">' + q.h + '</p><p class="tmqq">' + esc(q.q) + '</p><div class="tmop' + (q.long ? " long" : "") + '">' + op.map(function (o) { return '<button type="button">' + esc(o) + "</button>"; }).join("") + '</div><div class="tmfb" aria-live="polite"></div></div>';
    var bs = $$(".tmop button", B);
    bs.forEach(function (b, k) { b.onclick = function () {
      var g = op[k] === q.ok; bs.forEach(function (c, j) { c.disabled = true; if (op[j] === q.ok) c.className = "ok"; else if (c === b) c.className = "ko"; });
      if (g) ok++; else bad.push(q); try { statRec({ kind: "epi", tema: e.tema }, g); } catch (z) {}
      $(".tmfb", B).innerHTML = "<p><b>" + (g ? "Bien." : "No.") + "</b> " + esc(q.why) + '</p><button type="button" class="btn primary" data-n>' + (i === Q.length - 1 ? "Ver resultado" : "Siguiente") + "</button>";
      var nx = $("[data-n]", B); nx.onclick = function () { i++; draw(); }; nx.focus({ preventScroll: true });
      if (nx.getBoundingClientRect().bottom > innerHeight - 20) nx.scrollIntoView({ block: "center", behavior: "smooth" });
    }; });
  }
  draw();
}

/* ---------- escribir y corregir ---------- */
function hits(p, txt) { return p[2].filter(function (g) { return g.some(function (a) { return new RegExp("(^|[^a-z0-9])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(txt); }); }).length; }
function grade(id, text, pts) {
  var t = N(text), ds = text.match(/\b(1[0-9]{3}|20[0-2][0-9]|[2-9][0-9]{2})\b/g) || [];
  return { pts: pts, words: (text.match(/\S+/g) || []).length, lines: Math.ceil(text.length / 95), dates: new Set(ds).size,
    it: T[id].p.map(function (p) { var h = hits(p, t), need = Math.max(2, Math.ceil(p[2].length * .4)); return { t: p[0], s: p[1], v: h >= need ? 1 : h ? .5 : 0 }; }) };
}
/* los criterios oficiales no exigen tratar todos los aspectos: con el 75 % de los puntos se llega al máximo de contenido */
function mark(g) {
  var c = g.it.reduce(function (s, i) { return s + i.v; }, 0) / g.it.length, k = Math.min(1, c / .75) * Math.min(1, g.words / 40);
  return { cov: Math.round(100 * c), n: Math.round(g.pts * k * (.9 + .1 * Math.min(1, g.dates / 3)) * 10) / 10 };
}
function f1(n) { return n.toFixed(1).replace(".", ","); }
function gradeHTML(g) {
  var m = mark(g), long = g.pts > 1.5, adv = [];
  if (g.dates < 2) adv.push("Apenas citas fechas, y los criterios oficiales valoran las referencias cronológicas.");
  if (g.lines < (long ? 30 : 9)) adv.push("Se queda corta: " + g.lines + " líneas de las " + (long ? 50 : 15) + " recomendadas.");
  return '<div class="tmres"><b><span data-nota>' + f1(m.n) + "</span> / " + f1(g.pts) + "</b><p>Nota orientativa: detecta contenidos, no juzga la redacción. Si has explicado un punto con otras palabras, márcalo.</p>" + (adv.length ? "<ul>" + adv.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>" : "") + "</div>" +
    '<ul class="tmchk">' + g.it.map(function (i, k) { return '<li class="v' + (i.v * 2) + '"><label><input type="checkbox" data-c="' + k + '"' + (i.v === 1 ? " checked" : "") + "><span><b>" + esc(i.t) + "</b>" + (i.v === .5 ? " <em>a medias</em>" : "") + "<small>" + esc(i.s) + "</small></span></label></li>"; }).join("") + "</ul>";
}
function wireGrade(B, g, cb) { $$("[data-c]", B).forEach(function (c) { c.onchange = function () { var i = g.it[+c.dataset.c], li = c.closest("li"), em = $("em", li); i.v = c.checked ? 1 : 0; li.className = "v" + (i.v * 2); if (em) em.remove(); var m = mark(g); $("[data-nota]", B).textContent = f1(m.n); cb(m); }; }); }
function mmss(s) { s = Math.max(0, s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
function write(B, id, x, e) {
  var h = how(e), qs = (window.pauList ? pauList(id) : []).filter(function (q) { return q.solo && q.k === (e.bloque === "A" ? "c" : "t") && q.s.length > 12 && !/…$/.test(q.s); });
  var q = qs.length ? qs[Math.floor(R() * Math.min(4, qs.length))] : null, dr = (LS.get("epd", {}) || {})[id], left = h.min * 60, run = false, sv = null;
  B.innerHTML = '<div class="tmw"><p class="tmqk">' + (q ? "PAU de Madrid, " + esc(q.l) : "Enunciado del programa") + '</p><p class="tmqq">' + esc(q ? q.s : e.nombre) + '</p><div class="tmwt"><span>' + h.li + " líneas, " + f1(h.pts).replace(",0", "") + ' puntos</span><button class="btn small" id="tmck" type="button">Cronómetro: ' + h.min + ' min</button></div><textarea id="tmta" rows="12" spellcheck="true" lang="es" aria-label="Tu respuesta" placeholder="Empieza por la idea central y sigue el orden de los hechos."></textarea><div class="tmwf"><span id="tmln"></span><button class="btn primary" id="tmgo" type="button">Corregir</button></div><div id="tmg"></div></div>';
  var ta = $("#tmta"), ck = $("#tmck"), ln = function () { var n = Math.ceil(ta.value.length / 95); $("#tmln").textContent = n ? (n === 1 ? "Una línea" : "Unas " + n + " líneas") : ""; };
  if (dr && dr.x) ta.value = dr.x; ln();
  ta.oninput = function () { ln(); clearTimeout(sv); sv = setTimeout(function () { var d = LS.get("epd", {}) || {}; d[id] = { x: ta.value, t: Date.now() }; Object.keys(d).sort(function (a, b) { return d[b].t - d[a].t; }).slice(15).forEach(function (k) { delete d[k]; }); LS.set("epd", d); }, 500); };
  ck.onclick = function () {
    run = !run; clearInterval(tm); if (!run) { ck.textContent = "Seguir, " + mmss(left); return; } ck.textContent = "Pausa, " + mmss(left);
    tm = setInterval(function () { if (!ck.isConnected) { clearInterval(tm); return; } left--; ck.textContent = "Pausa, " + mmss(left); if (left <= 0) { clearInterval(tm); run = false; ck.textContent = "Tiempo agotado"; toast("Se acabó el tiempo"); } }, 1000);
  };
  $("#tmgo").onclick = function () {
    if ((ta.value.match(/\S+/g) || []).length < 15) { toast("Escribe al menos unas líneas"); ta.focus(); return; }
    clearInterval(tm); run = false; var g = grade(id, ta.value, h.pts), G = $("#tmg"), prev = P(id).w || 0;
    G.innerHTML = gradeHTML(g) + '<div class="row"><button class="btn" data-s type="button">Volver a la ficha</button><button class="btn primary" data-n type="button">Siguiente epígrafe</button></div>';
    put(id, { w: Math.max(mark(g).cov, prev), n: (P(id).n || 0) + 1 }); refreshTabs(id); xp(10);
    wireGrade(G, g, function (m) { put(id, { w: Math.max(m.cov, prev) }); refreshTabs(id); });
    $("[data-s]", G).onclick = function () { to(id, "est"); };
    $("[data-n]", G).onclick = function () { var L = ids(), i = L.indexOf(id); location.hash = "temario?e=" + (L[i + 1] || L[0]); };
    G.scrollIntoView({ behavior: "smooth", block: "start" });
  };
}

/* ---------- para el resto de la web ---------- */
window.renderTemario = function (qs) {
  var V = $("#v-temario"), q = new URLSearchParams(qs || ""), e = q.get("e"); clearInterval(tm);
  if (e && T[e] && EPM[e]) { page(V, e, q.get("m")); return; }
  var t = +q.get("t"), pe = t && ["Evaluación 1", "Evaluación 2", "Evaluación 3"].filter(function (k) { return D.presets[k].indexOf(t) >= 0; })[0];
  if (pe && D.presets[ev()].indexOf(t) < 0) LS.set("ev", pe);
  list(V); if (t) setTimeout(function () { var x = $("#tema" + t); if (x) x.scrollIntoView({ block: "start" }); }, 60);
};
window.TEMA = {
  data: T, evs: EV, ev: ev, level: level, next: next, prog: prog, epsOf: epsOf, bar: bar, grade: grade, mark: mark, gradeHTML: gradeHTML, wireGrade: wireGrade, f1: f1,
  open: function (id, m) { var h = "temario?e=" + id + (m ? "&m=" + m : ""); if (location.hash === "#" + h) { renderTemario(h.split("?")[1]); scrollTo({ top: 0 }); } else location.hash = h; },
  sol: function (id) { var x = T[id]; return x ? "<p>" + esc(x.x) + "</p><ul>" + x.p.map(function (p) { return "<li><b>" + esc(p[0]) + ".</b> " + esc(p[1]) + "</li>"; }).join("") + "</ul>" : ""; },
  cards: function () { var o = []; ids().forEach(function (id) { if (T[id]) T[id].v.forEach(function (v) { o.push({ key: "v:" + id + ":" + N(v[0]).replace(/\W+/g, "").slice(0, 20), type: "v", id: id, tema: EPM[id].tema, t: v[0], d: v[1] }); }); }); return o; },
  text: function (id) { var x = T[id]; return x ? x.x + " " + x.p.map(function (p) { return p[0] + " " + p[1]; }).join(" ") : ""; },
  doneId: function (t0) { return Object.keys(ST.ep || {}).filter(function (k) { var p = ST.ep[k]; return EPM[k] && (p.t || 0) >= t0 && (p.r != null || p.q != null || p.w != null); }).sort(function (a, b) { return ST.ep[b].t - ST.ep[a].t; })[0]; },
  doneSince: function (t0) { return Object.keys(ST.ep || {}).some(function (k) { var p = ST.ep[k]; return (p.t || 0) >= t0 && (p.r != null || p.q != null || p.w != null); }); }
};
})();
