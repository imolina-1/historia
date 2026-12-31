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

La web se ilustra con sus propias fuentes. Cada tema tiene una **lámina** (`img/lam/t1.webp` a `t15.webp`) y un color sacado de ella; la portada, la página de cada epígrafe, los documentos y los cromos de ese tema se tiñen con él. Cada sección tiene también su imagen (`img/lam/s-*.webp`).

- Cambiar una lámina: se edita `herramientas/diseno/lam.py` (documento, encuadre) y se ejecuta. El color y el pie están en `TCOL` y `TPIE`, en `index.html`; los colores de las secciones, al final de `es.css`.
- `NODECO` (en `index.html`) lista las fuentes que no se usan como adorno ni como fuente del día: propaganda y fotografías de víctimas.
- Archivo para la interfaz e Ibarra Real Nova para textos históricos, pies de imagen e ideas centrales. Ambas con licencia SIL OFL, en `fonts/`.
- `estilo.css` **se edita a mano**. `cartel.css` se carga después y **no**: se cambia `herramientas/diseno/` (`comun.css` y `lam.css`, compartidas; `es.css` y `ar.css`, de cada web; colores en `tok.py`) y se ejecuta `python3 tok.py` desde esa carpeta, que es idéntica en los dos repositorios.
- Siete tamaños de letra (`--t1` a `--t7`), tres pesos y una altura de control (`--ctl`, 44 px).
- En móvil y tableta (hasta 960 px) la navegación es una barra fija abajo con las mismas secciones que en el ordenador; `--bb` es su altura y la usan la barra de sesión, los avisos y la línea del tiempo.
- La portada propone «Los pasos de hoy»: cuatro tareas cortas del tema en curso. La barra `#ses` (`sesGo`, `sesDraw`) lleva de una a otra.
- El estudio va delante; el rango, las insignias y los cromos que faltan, detrás o plegados.
- Antes de añadir una función o un texto de ayuda: ¿lo hace ya otra página?, ¿se entiende sin explicarlo?

## Contenido

- `temario-data.js`: resumen de los 48 epígrafes (idea central, puntos, fechas, conceptos). **No se edita a mano**: se cambia el texto en `herramientas/temario/{a,b,c,d}.txt` y se ejecuta `python3 herramientas/temario/construir.py`.
- `temario.js`: sección Temario (estudiar, recordar, test y escribir con corrección). La corrección busca palabras clave por punto; es orientativa y el alumno puede corregirla.

- `data.json`: documentos, epígrafes, temas, personajes, hitos y claves. Se edita con cualquier editor de texto.
- `img/`: una imagen por fuente (`A01a.jpg`, `B83.jpg`…) y retratos (`p-nombre.jpg`).

## Código de clase y panel del profesor

- **Exámenes → Código de clase:** al generar un examen se puede copiar un código; quien lo pegue obtiene exactamente el mismo examen.
- **Mi estudio → Informe para el profesor** y **`#profe`:** el alumno descarga su informe en `.json`; el profesor carga varios en el panel y ve el mapa de calor por temas.
