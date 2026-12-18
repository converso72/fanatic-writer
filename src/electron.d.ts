interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

interface TyporaCloneBridge {
  openFile: () => Promise<{ path: string; name: string; content: string } | null>;
  saveFile: (
    filePath: string | null,
    content: string,
  ) => Promise<{ path: string; name: string } | null>;
  openFolder: () => Promise<{
    path: string;
    name: string;
    tree: FileNode[];
  } | null>;
  readFile: (filePath: string) => Promise<{ path: string; name: string; content: string }>;
  exportPdf: (suggestedName: string) => Promise<{ path: string; name: string } | null>;
  exportDocument: (
    markdown: string,
    format: 'odt' | 'docx',
    suggestedName: string,
  ) => Promise<{ path: string; name: string } | null>;
  onMenuAction: (callback: (action: string) => void) => () => void;
}

interface Window {
  typoraClone?: TyporaCloneBridge;
  showOpenFilePicker: (options?: unknown) => Promise<FileSystemFileHandle[]>;
  showSaveFilePicker: (options?: unknown) => Promise<FileSystemFileHandle>;
}
