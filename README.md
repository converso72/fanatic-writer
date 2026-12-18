<div align="center">

# ✒️ Fanatic Writer

### For compulsive writers. For fiction addicts.

*A minimalist, powerful editor that does what you need.*
*Nothing more. Nothing less. Just you and the page.*

![Version](https://img.shields.io/badge/version-0.1.0-blue)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey)
![Electron](https://img.shields.io/badge/Electron-React%20%2B%20Milkdown-47848F)
![Markdown](https://img.shields.io/badge/Markdown-WYSIWYG-black)

<img src="assets/fanatic-writer.webp" alt="A fanatic writer typing at a 90s PC with a CRT monitor" width="820">

</div>

---

Some writers write when they can.
Others write because **they can't not write**.

Fanatic Writer was born for the second kind: the ones who open the document at three in the morning, who carry three novels in their head and one on their hard drive, who need the tool to disappear so the story can appear.

No endless menus. No distractions. No asking for permission.
Open, write, save. Fiction is in charge.

## 🖋️ What it does

- **WYSIWYG Markdown** — you write with formatting and you see the formatting. The syntax hides; the story doesn't.
- **Split view** — two documents side by side, separated by a line, as it should be: the chapter and your notes, the draft and the good version. `Ctrl+\`
- **Organize Files** — your folder tree in the sidebar, with expandable subfolders, plus an outline tab with the document's headings.
- **Export to PDF, ODT and DOCX** — from draft to serious document in one click. A4 PDF without the interface; ODT and DOCX via [Pandoc](https://pandoc.org), with real styles.
- **Find and replace** — `Ctrl+F` and `Ctrl+H`, with a match counter.
- **Per-document zoom** — `Ctrl +`, `Ctrl −` (numpad included) and `Ctrl` + mouse wheel. Each pane remembers its font size.
- **Autosave** — every 30 seconds, silently. A power cut shouldn't steal a chapter.
- **Word and character counter** — because every addict counts their dose.
- **Accents without drama** — detects legacy Windows-1252 files and reads them correctly; on save, they become UTF-8.
- **Dark mode** — for the night sessions, which are the best ones.

## ⌨️ Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+N` | New document |
| `Ctrl+O` | Open |
| `Ctrl+S` | Save |
| `Ctrl+\` | Split view |
| `Ctrl+F` / `Ctrl+H` | Find / Replace |
| `Ctrl +` / `Ctrl −` / `Ctrl+0` | Document zoom |
| `Ctrl` + wheel | Zoom with the mouse |
| `Ctrl+Shift+P` | Export to PDF |

## 🚀 Run it

```bash
npm install
npm run electron:dev     # development
npm run electron:build   # Windows installer in dist/
```

> ODT/DOCX export uses Pandoc if it's installed on your system.

## 🧰 Tech

Electron · React · TypeScript · Milkdown (ProseMirror) · Tailwind CSS · Vite

---

<div align="center">

*Write like you can't stop.*
*Because you can't.*

**Fanatic Writer** ✒️

</div>
