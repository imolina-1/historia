# Historia de España · 2.º de Bachillerato (PAU)

Web de estudio para Historia de España de 2.º de Bachillerato (Comunidad de Madrid): textos y fuentes históricas con clave de corrección, personajes, línea del tiempo, generador de exámenes tipo PAU, juegos, álbum de cromos de personajes con sobres, hojas de repaso y progreso personal.

No necesita servidor ni compilación: es una página estática (`index.html` + `data.json` + `img/` + `fonts/`).

## Publicar con GitHub Pages

1. Crea un repositorio nuevo (por ejemplo `historia`). Con la cuenta gratuita debe ser **público**.
2. Sube todo el contenido de esta carpeta a la raíz del repositorio. Con la web de GitHub solo se pueden subir 100 archivos cada vez, así que es más cómodo usar **GitHub Desktop** o `git`:
   ```
   git init
   git add .
   git commit -m "Historia de España PAU"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/historia.git
   git push -u origin main
   ```
3. En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)` → Save**.
4. En uno o dos minutos la web estará en `https://TU_USUARIO.github.io/historia/`.

El archivo `.nojekyll` evita que GitHub procese la carpeta con Jekyll.

## Privacidad

- No hay cuentas, cookies, analítica ni servidores propios. El progreso, las notas, los exámenes guardados y las partidas se guardan **en el navegador de cada alumno** (`localStorage`).
- Las tipografías están incluidas en `fonts/` (licencia SIL OFL): la web no hace peticiones a Google.
- Cada alumno puede descargar y recuperar una copia de su progreso desde «Mi estudio».
- El «Informe para el profesor» es un archivo que el alumno decide descargar y entregar; no incluye sus notas ni lo que escribe en los comentarios. El panel del profesor (`#profe`) lo procesa en el navegador, sin subir nada.
- La página lleva `noindex`, para pedir a los buscadores que no la indexen. No es una garantía: una web de GitHub Pages es pública para quien tenga el enlace.

## Derechos y revisión antes de hacerla pública

- Cada fuente conserva su procedencia (campo `src`/`ref` en `data.json`). Las marcadas en «Lo que falta» y las de la lista `verificar` conviene revisarlas antes de difundir la web.
- Las claves de corrección («Con los apuntes») proceden de los apuntes del centro. Si la web es pública, conviene contar con el visto bueno del colegio.

## Diseño

Cartel impreso a dos tintas sobre blanco. Las dos webs comparten sistema y cambian la tinta: almagre `#a1241c` en Historia de España, verde de sala de museo `#0c5a44` en Historia del Arte.

- Archivo (ancho 62-125 por ciento) para todo; Ibarra Real Nova solo para textos históricos, títulos de obra y cartelas. Ambas con licencia SIL OFL, en `fonts/`.
- La portada dibuja el examen a escala: cada parte ocupa el ancho de sus puntos.
- No se usan sombras duras, inclinaciones, rótulos en mayúsculas encima de los títulos, emojis de adorno ni tarjetas donde basta una lista. Los cromos y los sobres son la excepción.
- `estilo.css` es la hoja de cada web y **se edita a mano**. `cartel.css` se carga después, con lo común a las dos, y **no se edita a mano**: se cambia `herramientas/diseno/` (`comun.css`, `es.css`, `ar.css`, y los colores en `tok.py`) y se ejecuta `python3 tok.py` desde esa carpeta. La carpeta es idéntica en los dos repositorios: un cambio en `comun.css` hay que copiarlo al otro.
- Siete tamaños de letra (`--t1` a `--t7`), tres pesos (400, 600, 800) y una altura de control (`--ctl`, 44 px). No se añaden tamaños sueltos.
- Rejilla de doce columnas: en `section.s` el título ocupa las cuatro primeras y el contenido las ocho restantes. Las listas son `ul.rows`, las tablas `table.tt`, las cifras `dl.nums` y los filtros `.filters>.field`.
- Antes de añadir una función o un texto de ayuda: ¿lo hace ya otra página?, ¿se entiende el control sin explicarlo?

## Contenido

- `temario-data.js`: resumen de los 48 epígrafes (idea central, puntos, fechas, conceptos). **No se edita a mano**: se cambia el texto en `herramientas/temario/{a,b,c,d}.txt` y se ejecuta `python3 herramientas/temario/construir.py`.
- `temario.js`: sección Temario (estudiar, recordar, test y escribir con corrección). La corrección busca palabras clave por punto; es orientativa y el alumno puede corregirla.

- `data.json`: documentos, epígrafes, temas, personajes, hitos y claves. Se edita con cualquier editor de texto.
- `img/`: una imagen por fuente (`A01a.jpg`, `B83.jpg`…) y retratos (`p-nombre.jpg`).

## Código de clase y panel del profesor

- **Exámenes → Código de clase:** al generar un examen se puede copiar un código; quien lo pegue obtiene exactamente el mismo examen.
- **Mi estudio → Informe para el profesor** y **`#profe`:** el alumno descarga su informe en `.json`; el profesor carga varios en el panel y ve el mapa de calor por temas.
