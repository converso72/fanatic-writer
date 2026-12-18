import React, { useState, useCallback } from 'react';
import {
  FolderOpen,
  Save,
  FilePlus,
  Sidebar as SidebarIcon,
  Sun,
  Moon,
  Columns2,
  X,
  FileDown,
} from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Editor } from './Editor';

interface PaneState {
  markdown: string;
  initialMarkdown: string;
  fileHandle: FileSystemFileHandle | null;
  filePath: string | null;
  fileName: string | null;
  documentId: number;
  isDirty: boolean;
  zoom: number;
}

const welcomePane = (): PaneState => ({
  markdown: '# Bienvenido a Fanatic Writer\n\nEmpieza a escribir aquí...',
  initialMarkdown: '# Bienvenido a Fanatic Writer\n\nEmpieza a escribir aquí...',
  fileHandle: null,
  filePath: null,
  fileName: null,
  documentId: 0,
  isDirty: false,
  zoom: 1,
});

function App() {
  const [panes, setPanes] = useState<PaneState[]>([welcomePane()]);
  const [activePane, setActivePane] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchMode, setSearchMode] = useState<'find' | 'replace'>('find');
  const [searchText, setSearchText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchInfo, setMatchInfo] = useState('');

  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const updatePane = useCallback((index: number, patch: Partial<PaneState>) => {
    setPanes((prev) => prev.map((pane, i) => (i === index ? { ...pane, ...patch } : pane)));
  }, []);

  const loadIntoPane = useCallback(
    (index: number, content: string, path: string | null, name: string | null, handle: FileSystemFileHandle | null) => {
      setPanes((prev) =>
        prev.map((pane, i) =>
          i === index
            ? {
                ...pane,
                markdown: content,
                initialMarkdown: content,
                filePath: path,
                fileName: name,
                fileHandle: handle,
                documentId: pane.documentId + 1,
                isDirty: false,
              }
            : pane,
        ),
      );
    },
    [],
  );

  const openFile = async () => {
    if (window.typoraClone) {
      const result = await window.typoraClone.openFile();
      if (!result) return;
      loadIntoPane(activePane, result.content, result.path, result.name, null);
      return;
    }
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [
          {
            description: 'Markdown Files',
            accept: {
              'text/markdown': ['.md'],
              'text/plain': ['.txt'],
            },
          },
        ],
      });
      const file = await handle.getFile();
      const content = await file.text();
      loadIntoPane(activePane, content, null, handle.name, handle);
    } catch (error) {
      console.error('Error opening file:', error);
    }
  };

  const saveFile = async () => {
    const pane = panes[activePane];
    if (window.typoraClone) {
      const result = await window.typoraClone.saveFile(pane.filePath, pane.markdown);
      if (!result) return;
      updatePane(activePane, { filePath: result.path, fileName: result.name, isDirty: false });
      return;
    }
    try {
      let handle = pane.fileHandle;
      if (!handle) {
        handle = await window.showSaveFilePicker({
          types: [
            {
              description: 'Markdown Files',
              accept: {
                'text/markdown': ['.md'],
              },
            },
          ],
        });
      }
      const writable = await handle.createWritable();
      await writable.write(pane.markdown);
      await writable.close();
      updatePane(activePane, { fileHandle: handle, fileName: handle.name, isDirty: false });
    } catch (error) {
      console.error('Error saving file:', error);
    }
  };

  const newFile = () => {
    loadIntoPane(activePane, '# Nuevo Documento\n\n', null, null, null);
  };

  const openFilePath = async (path: string) => {
    if (!window.typoraClone) return;
    const result = await window.typoraClone.readFile(path);
    loadIntoPane(activePane, result.content, result.path, result.name, null);
  };

  const exportPdf = async () => {
    if (!window.typoraClone) return;
    const pane = panes[activePane];
    document.body.classList.add('printing');
    try {
      const base = (pane.fileName ?? 'documento').replace(/\.[^.]+$/, '');
      await window.typoraClone.exportPdf(`${base}.pdf`);
    } finally {
      document.body.classList.remove('printing');
    }
  };

  const exportDocument = async (format: 'odt' | 'docx') => {
    if (!window.typoraClone) return;
    const pane = panes[activePane];
    const base = (pane.fileName ?? 'documento').replace(/\.[^.]+$/, '');
    await window.typoraClone.exportDocument(pane.markdown, format, `${base}.${format}`);
  };

  const splitPane = () => {
    if (panes.length >= 2) return;
    setPanes((prev) => [...prev, { ...welcomePane(), documentId: 1 }]);
    setActivePane(1);
  };

  const closePane = (index: number) => {
    if (panes.length <= 1) return;
    setPanes((prev) => prev.filter((_, i) => i !== index));
    setActivePane(0);
  };

  const adjustZoom = useCallback((index: number, delta: number) => {
    setPanes((prev) =>
      prev.map((pane, i) =>
        i === index
          ? { ...pane, zoom: Math.min(3, Math.max(0.5, Math.round((pane.zoom + delta) * 10) / 10)) }
          : pane,
      ),
    );
  }, []);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        if (event.key === '+' || event.key === '=' || event.code === 'NumpadAdd') {
          event.preventDefault();
          adjustZoom(activePane, 0.1);
          return;
        }
        if (event.key === '-' || event.code === 'NumpadSubtract') {
          event.preventDefault();
          adjustZoom(activePane, -0.1);
          return;
        }
        if (event.key === '0' || event.code === 'Numpad0') {
          event.preventDefault();
          updatePane(activePane, { zoom: 1 });
          return;
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        setSearchMode('find');
        setSearchOpen(true);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'h') {
        event.preventDefault();
        setSearchMode('replace');
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePane, adjustZoom, updatePane]);

  React.useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      adjustZoom(activePane, event.deltaY < 0 ? 0.1 : -0.1);
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [activePane, adjustZoom]);

  React.useEffect(() => {
    if (!window.typoraClone) return;
    return window.typoraClone.onMenuAction((action) => {
      if (action === 'new') newFile();
      if (action === 'open') void openFile();
      if (action === 'save') void saveFile();
      if (action === 'split') splitPane();
      if (action === 'exportPdf') void exportPdf();
      if (action === 'exportOdt') void exportDocument('odt');
      if (action === 'exportDocx') void exportDocument('docx');
      if (action === 'zoomIn') adjustZoom(activePane, 0.1);
      if (action === 'zoomOut') adjustZoom(activePane, -0.1);
      if (action === 'zoomReset') updatePane(activePane, { zoom: 1 });
    });
  });

  const active = panes[activePane] ?? panes[0];

  React.useEffect(() => {
    const timer = setInterval(() => {
      if (!window.typoraClone) return;
      panes.forEach((pane, index) => {
        if (pane.isDirty && pane.filePath) {
          void window.typoraClone
            ?.saveFile(pane.filePath, pane.markdown)
            .then(() => updatePane(index, { isDirty: false }));
        }
      });
    }, 30000);
    return () => clearInterval(timer);
  }, [panes, updatePane]);

  const findInEditor = (forward: boolean) => {
    if (!searchText) return;
    const editor = document.querySelectorAll('.prose')[activePane];
    if (!editor) return;
    const text = editor.textContent ?? '';
    const lower = text.toLowerCase();
    const needle = searchText.toLowerCase();
    const total = lower.split(needle).length - 1;
    setMatchInfo(total > 0 ? `${total} coincidencia${total === 1 ? '' : 's'}` : 'Sin resultados');
    const found = forward
      ? window.find(searchText, false, false, true)
      : window.find(searchText, false, true, true);
    if (!found) setMatchInfo('Sin resultados');
  };

  const replaceAll = () => {
    if (!searchText) return;
    const pane = panes[activePane];
    const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    const count = (pane.markdown.match(regex) ?? []).length;
    if (count === 0) {
      setMatchInfo('Sin resultados');
      return;
    }
    const updated = pane.markdown.replace(regex, replaceText);
    loadIntoPane(activePane, updated, pane.filePath, pane.fileName, pane.fileHandle);
    updatePane(activePane, { isDirty: true });
    setMatchInfo(`${count} reemplazo${count === 1 ? '' : 's'}`);
  };

  const wordCount = React.useMemo(() => {
    const text = active.markdown.replace(/[#>*`_~\[\]()!-]/g, ' ').trim();
    return text ? text.split(/\s+/).length : 0;
  }, [active.markdown]);
  const charCount = active.markdown.length;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 transition-colors">
      <header className="h-12 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-center px-4 justify-between shrink-0 select-none transition-colors z-10">
        <div className="flex items-center space-x-3">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Alternar panel lateral">
            <SidebarIcon size={18} />
          </button>
          <div className="flex items-center space-x-2">
            <span className="font-medium text-slate-600 dark:text-slate-300 text-sm">Fanatic Writer</span>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              — {active.fileName ?? 'Sin guardar'}{active.isDirty ? ' ●' : ''}
            </span>
          </div>
        </div>
        <div className="flex space-x-1">
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Modo Oscuro">
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1 self-center" />
          <button onClick={splitPane} disabled={panes.length >= 2} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors disabled:opacity-30" title="Dividir vista">
            <Columns2 size={18} />
          </button>
          <button onClick={newFile} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Nuevo">
            <FilePlus size={18} />
          </button>
          <button onClick={openFile} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Abrir">
            <FolderOpen size={18} />
          </button>
          <button onClick={saveFile} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Guardar">
            <Save size={18} />
          </button>
          <button onClick={exportPdf} className="p-1.5 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors" title="Exportar a PDF">
            <FileDown size={18} />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          markdown={active.markdown}
          isOpen={isSidebarOpen}
          currentFilePath={active.filePath}
          onOpenFilePath={openFilePath}
        />
        {panes.map((pane, index) => (
          <React.Fragment key={index}>
            {index > 0 && <div className="w-px bg-slate-300 dark:bg-slate-700 shrink-0" />}
            <main
              data-pane={index}
              className={`flex-1 overflow-y-auto bg-white dark:bg-slate-900 flex justify-center scroll-smooth transition-colors relative ${
                panes.length > 1 && index === activePane
                  ? 'shadow-[inset_0_2px_0_0] shadow-slate-400 dark:shadow-slate-500'
                  : ''
              }`}
              onMouseDown={() => setActivePane(index)}
            >
              {panes.length > 1 && (
                <div className="absolute top-2 right-3 z-10 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500 select-none">
                  <span>
                    {pane.fileName ?? 'Sin guardar'}
                    {pane.isDirty ? ' ●' : ''}
                  </span>
                  <button
                    onClick={() => closePane(index)}
                    className="p-0.5 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
                    title="Cerrar panel"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
              <div className="w-full max-w-4xl pb-32">
                <Editor
                  key={pane.documentId}
                  zoom={pane.zoom}
                  initialMarkdown={pane.initialMarkdown}
                  onChange={(newMarkdown) =>
                    updatePane(index, { markdown: newMarkdown, isDirty: true })
                  }
                />
              </div>
            </main>
          </React.Fragment>
        ))}
      </div>

      {searchOpen && (
        <div className="bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 px-4 py-2 shrink-0">
          <input
            autoFocus
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') findInEditor(!e.shiftKey);
              if (e.key === 'Escape') setSearchOpen(false);
            }}
            placeholder="Buscar"
            className="px-2 py-1 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 w-56"
          />
          {searchMode === 'replace' && (
            <input
              value={replaceText}
              onChange={(e) => setReplaceText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') replaceAll();
                if (e.key === 'Escape') setSearchOpen(false);
              }}
              placeholder="Reemplazar por"
              className="px-2 py-1 text-sm rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 w-56"
            />
          )}
          <button onClick={() => findInEditor(false)} className="px-2 py-1 text-sm rounded hover:bg-slate-200 dark:hover:bg-slate-700">Anterior</button>
          <button onClick={() => findInEditor(true)} className="px-2 py-1 text-sm rounded hover:bg-slate-200 dark:hover:bg-slate-700">Siguiente</button>
          {searchMode === 'replace' && (
            <button onClick={replaceAll} className="px-2 py-1 text-sm rounded hover:bg-slate-200 dark:hover:bg-slate-700">Reemplazar todo</button>
          )}
          <span className="text-xs text-slate-400 dark:text-slate-500">{matchInfo}</span>
          <button onClick={() => setSearchOpen(false)} className="ml-auto p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700" title="Cerrar">
            <X size={16} />
          </button>
        </div>
      )}

      <footer className="h-7 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end px-4 shrink-0 select-none text-xs text-slate-400 dark:text-slate-500 space-x-4">
        <span>{Math.round(active.zoom * 100)} %</span>
        <span>{wordCount} palabras</span>
        <span>{charCount} caracteres</span>
      </footer>
    </div>
  );
}

export default App;
