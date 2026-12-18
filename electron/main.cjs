const { app, BrowserWindow, Menu, dialog, ipcMain } = require('electron');
const fs = require('fs/promises');
const fsSync = require('fs');
const { execFile } = require('child_process');
const path = require('path');

const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    title: 'Typora Clone',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
    win.webContents.on('console-message', (_e, _l, message) => console.log('[renderer]', message));
  }

  const send = (action) => win.webContents.send('menu-action', action);
  const menu = Menu.buildFromTemplate([
    {
      label: 'Archivo',
      submenu: [
        { label: 'Nuevo', accelerator: 'CmdOrCtrl+N', click: () => send('new') },
        { label: 'Abrir…', accelerator: 'CmdOrCtrl+O', click: () => send('open') },
        { label: 'Guardar', accelerator: 'CmdOrCtrl+S', click: () => send('save') },
        { label: 'Exportar a PDF', accelerator: 'CmdOrCtrl+Shift+P', click: () => send('exportPdf') },
        { label: 'Exportar a ODT', click: () => send('exportOdt') },
        { label: 'Exportar a DOCX', click: () => send('exportDocx') },
        { label: 'Dividir vista', accelerator: 'CmdOrCtrl+\\', click: () => send('split') },
        { type: 'separator' },
        { role: 'quit', label: 'Salir' },
      ],
    },
    {
      label: 'Editar',
      submenu: [
        { role: 'undo', label: 'Deshacer' },
        { role: 'redo', label: 'Rehacer' },
        { type: 'separator' },
        { role: 'cut', label: 'Cortar' },
        { role: 'copy', label: 'Copiar' },
        { role: 'paste', label: 'Pegar' },
        { role: 'selectAll', label: 'Seleccionar todo' },
      ],
    },
    {
      label: 'Ver',
      submenu: [
        { role: 'reload', label: 'Recargar' },
        { role: 'toggleDevTools', label: 'Herramientas de desarrollo' },
        { type: 'separator' },
        { label: 'Acercar', accelerator: 'CmdOrCtrl+Plus', click: () => send('zoomIn') },
        { label: 'Alejar', accelerator: 'CmdOrCtrl+-', click: () => send('zoomOut') },
        { label: 'Tamaño real', accelerator: 'CmdOrCtrl+0', click: () => send('zoomReset') },
        { role: 'togglefullscreen', label: 'Pantalla completa' },
      ],
    },
  ]);
  Menu.setApplicationMenu(menu);
  return win;
}

function decodeText(buffer) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'Markdown', extensions: ['md', 'markdown', 'txt'] },
      { name: 'Todos', extensions: ['*'] },
    ],
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  const filePath = result.filePaths[0];
  const content = decodeText(await fs.readFile(filePath));
  return { path: filePath, name: path.basename(filePath), content };
});

ipcMain.handle('dialog:saveFile', async (_event, { filePath, content }) => {
  let target = filePath;
  if (!target) {
    const result = await dialog.showSaveDialog({
      filters: [{ name: 'Markdown', extensions: ['md'] }],
    });
    if (result.canceled || !result.filePath) return null;
    target = result.filePath;
  }
  await fs.writeFile(target, content, 'utf-8');
  return { path: target, name: path.basename(target) };
});

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', '.obsidian', '__pycache__']);
const TEXT_EXTENSIONS = new Set(['.md', '.markdown', '.txt']);

function readTree(dir, depth = 0) {
  if (depth > 6) return [];
  let entries;
  try {
    entries = fsSync.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const nodes = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.has(entry.name)) continue;
      const children = readTree(full, depth + 1);
      if (children.length > 0) {
        nodes.push({ name: entry.name, path: full, isDirectory: true, children });
      }
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      nodes.push({ name: entry.name, path: full, isDirectory: false });
    }
  }
  nodes.sort((a, b) =>
    a.isDirectory === b.isDirectory
      ? a.name.localeCompare(b.name)
      : a.isDirectory
        ? -1
        : 1,
  );
  return nodes;
}

ipcMain.handle('dialog:openFolder', async () => {
  const result = await dialog.showOpenDialog({ properties: ['openDirectory'] });
  if (result.canceled || result.filePaths.length === 0) return null;
  const folderPath = result.filePaths[0];
  return { path: folderPath, name: path.basename(folderPath), tree: readTree(folderPath) };
});

ipcMain.handle('file:read', async (_event, filePath) => {
  const content = decodeText(await fs.readFile(filePath));
  return { path: filePath, name: path.basename(filePath), content };
});

ipcMain.handle('dialog:exportPdf', async (event, suggestedName) => {
  const result = await dialog.showSaveDialog({
    defaultPath: suggestedName || 'documento.pdf',
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (result.canceled || !result.filePath) return null;
  const data = await event.sender.printToPDF({
    printBackground: true,
    pageSize: 'A4',
    margins: { top: 0.6, bottom: 0.6, left: 0.6, right: 0.6 },
  });
  await fs.writeFile(result.filePath, data);
  return { path: result.filePath, name: path.basename(result.filePath) };
});

ipcMain.handle('dialog:exportDocument', async (_event, { markdown, format, suggestedName }) => {
  const filters =
    format === 'odt'
      ? [{ name: 'OpenDocument Text', extensions: ['odt'] }]
      : [{ name: 'Word', extensions: ['docx'] }];
  const result = await dialog.showSaveDialog({ defaultPath: suggestedName, filters });
  if (result.canceled || !result.filePath) return null;
  await new Promise((resolve, reject) => {
    const child = execFile(
      'pandoc',
      ['-f', 'markdown', '-t', format, '-o', result.filePath],
      (error) => (error ? reject(error) : resolve()),
    );
    child.stdin.write(markdown);
    child.stdin.end();
  });
  return { path: result.filePath, name: path.basename(result.filePath) };
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
