# Plataforma de Trabajadores del CNIO · CGT

Web estática de la candidatura de la Plataforma de Trabajadores del CNIO (CGT) a las elecciones al Comité de Empresa del CNIO.

## Estructura del proyecto

- `index.html`: estructura principal (portada, presentación, programa, contacto y pie de página).
- `styles.css`: estilos y diseño adaptable.
- `script.js`: conversor ligero de Markdown a HTML sin dependencias, generación automática de tarjetas para el programa, menú móvil y animaciones al hacer scroll.
- `content/presentacion.md`: contenido de la sección «Presentación».
- `content/programa.md`: contenido de la sección «Programa» (cada encabezado `##` se convierte automáticamente en una tarjeta).
- `content/Programa_completo.pdf`: versión descargable del programa completo enlazada desde `content/programa.md`.
- `logo_round.png` y `logo_horizontal.png`: logotipos utilizados en la web.

## Edición de contenidos

- Los textos de `content/presentacion.md` y `content/programa.md` se cargan dinámicamente en el navegador, así que basta con editar estos archivos para actualizar las secciones correspondientes.
- Sintaxis Markdown soportada por `script.js`:
  - Encabezados (`#` a `######`).
  - Párrafos.
  - Listas (`-`, `*`, `+` y `1.`).
  - Citas (`>`).
  - Separadores (`---`).
  - **Negrita**, *cursiva* y `` `código` ``.
  - Enlaces `[texto](url)` e imágenes `![texto](url)`.
- En `content/programa.md`, el texto anterior al primer `##` aparece como introducción. Cada sección `##` se renderiza como una tarjeta.
- Los textos de portada, los enlaces de contacto y el pie de página se editan directamente en `index.html`.

## Vista previa en local

Como `script.js` carga los archivos `.md` mediante `fetch`, abrir `index.html` directamente desde disco (`file://`) no mostrará el contenido Markdown. Para previsualizarlo, sirve la carpeta con un servidor local:

```bash
python -m http.server 8765
```

Después, abre `http://localhost:8765` en el navegador.

## Despliegue

Es un sitio estático sin paso de compilación ni dependencias. Está listo para publicarse en GitHub Pages (desde la rama `main`, carpeta raíz `/`) o en cualquier alojamiento estático.
