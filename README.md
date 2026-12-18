<div align="center">

# ✒️ Fanatic Writer

### Para escritores compulsivos. Para adictos a la ficción.

*Un editor minimalista y poderoso que hace lo que necesitas.*
*Nada más. Nada menos. Solo tú y la página.*

![Version](https://img.shields.io/badge/versión-0.1.0-blue)
![Platform](https://img.shields.io/badge/plataforma-Windows-lightgrey)
![Electron](https://img.shields.io/badge/Electron-React%20%2B%20Milkdown-47848F)
![Markdown](https://img.shields.io/badge/Markdown-WYSIWYG-black)

</div>

---

Hay escritores que escriben cuando pueden.
Y hay escritores que escriben porque **no pueden no hacerlo**.

Fanatic Writer nació para los segundos: los que abren el documento a las tres de la mañana, los que llevan tres novelas en la cabeza y una en el disco duro, los que necesitan que la herramienta desaparezca para que aparezca la historia.

Sin menús infinitos. Sin distracciones. Sin pedir permiso.
Abres, escribes, guardas. La ficción manda.

## 🖋️ Lo que hace

- **Markdown WYSIWYG** — escribes con formato y ves el formato. La sintaxis se esconde, la historia no.
- **Vista dividida** — dos documentos lado a lado, separados por una línea, como debe ser: el capítulo y tus notas, el borrador y la versión buena. `Ctrl+\`
- **Organize Files** — árbol de tu carpeta en el panel lateral, con subcarpetas desplegables, y pestaña de esquema con los encabezados del documento.
- **Exportar a PDF, ODT y DOCX** — del borrador al documento serio en un clic. PDF en A4 sin interfaz; ODT y DOCX vía [Pandoc](https://pandoc.org), con estilos de verdad.
- **Buscar y reemplazar** — `Ctrl+F` y `Ctrl+H`, con contador de coincidencias.
- **Zoom por documento** — `Ctrl +`, `Ctrl −` (también en el teclado numérico) y `Ctrl` + rueda del ratón. Cada panel guarda su tamaño de letra.
- **Autoguardado** — cada 30 segundos, en silencio. Que un corte de luz no te robe un capítulo.
- **Contador de palabras y caracteres** — porque todo adicto cuenta su dosis.
- **Acentos sin drama** — detecta archivos antiguos en Windows-1252 y los lee bien; al guardar, quedan en UTF-8.
- **Modo oscuro** — para las sesiones nocturnas, que son las mejores.

## ⌨️ Atajos

| Atajo | Acción |
|---|---|
| `Ctrl+N` | Nuevo documento |
| `Ctrl+O` | Abrir |
| `Ctrl+S` | Guardar |
| `Ctrl+\` | Dividir vista |
| `Ctrl+F` / `Ctrl+H` | Buscar / Reemplazar |
| `Ctrl +` / `Ctrl −` / `Ctrl+0` | Zoom del documento |
| `Ctrl` + rueda | Zoom con el ratón |
| `Ctrl+Mayús+P` | Exportar a PDF |

## 🚀 Ejecutar

```bash
npm install
npm run electron:dev     # desarrollo
npm run electron:build   # instalador para Windows en dist/
```

> La exportación a ODT/DOCX usa Pandoc si está instalado en el sistema.

## 🧰 Tecnología

Electron · React · TypeScript · Milkdown (ProseMirror) · Tailwind CSS · Vite

---

<div align="center">

*Escribe como si no pudieras parar.*
*Porque no puedes.*

**Fanatic Writer** ✒️

</div>
