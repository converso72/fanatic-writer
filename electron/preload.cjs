const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('typoraClone', {
  openFile: () => ipcRenderer.invoke('dialog:openFile'),
  saveFile: (filePath, content) => ipcRenderer.invoke('dialog:saveFile', { filePath, content }),
  openFolder: () => ipcRenderer.invoke('dialog:openFolder'),
  readFile: (filePath) => ipcRenderer.invoke('file:read', filePath),
  exportPdf: (suggestedName) => ipcRenderer.invoke('dialog:exportPdf', suggestedName),
  exportDocument: (markdown, format, suggestedName) =>
    ipcRenderer.invoke('dialog:exportDocument', { markdown, format, suggestedName }),
  onMenuAction: (callback) => {
    const listener = (_event, action) => callback(action);
    ipcRenderer.on('menu-action', listener);
    return () => ipcRenderer.removeListener('menu-action', listener);
  },
});
