import React, { useMemo, useState } from 'react';
import { FolderOpen, FileText, ChevronRight, ChevronDown } from 'lucide-react';

interface FileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileNode[];
}

interface SidebarProps {
  markdown: string;
  isOpen: boolean;
  currentFilePath: string | null;
  onOpenFilePath: (path: string) => void;
}

const FileTree: React.FC<{
  nodes: FileNode[];
  currentFilePath: string | null;
  onOpenFilePath: (path: string) => void;
  depth: number;
}> = ({ nodes, currentFilePath, onOpenFilePath, depth }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <ul className="space-y-0.5">
      {nodes.map((node) => {
        if (node.isDirectory) {
          const isExpanded = expanded[node.path] ?? depth === 0;
          return (
            <li key={node.path}>
              <div
                className="cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/50 rounded py-1 text-sm text-slate-700 dark:text-slate-300 truncate flex items-center gap-1"
                style={{ paddingLeft: `${depth * 0.75 + 0.25}rem` }}
                onClick={() => setExpanded((prev) => ({ ...prev, [node.path]: !isExpanded }))}
                title={node.path}
              >
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span className="font-medium">{node.name}</span>
              </div>
              {isExpanded && node.children && (
                <FileTree
                  nodes={node.children}
                  currentFilePath={currentFilePath}
                  onOpenFilePath={onOpenFilePath}
                  depth={depth + 1}
                />
              )}
            </li>
          );
        }
        const isCurrent = node.path === currentFilePath;
        return (
          <li
            key={node.path}
            className={`cursor-pointer rounded py-1 text-sm truncate flex items-center gap-1.5 ${
              isCurrent
                ? 'bg-slate-300/70 dark:bg-slate-600/60 text-slate-900 dark:text-white'
                : 'hover:bg-slate-200/60 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-300'
            }`}
            style={{ paddingLeft: `${depth * 0.75 + 1.1}rem` }}
            onClick={() => onOpenFilePath(node.path)}
            title={node.path}
          >
            <FileText size={14} className="shrink-0 opacity-60" />
            <span>{node.name}</span>
          </li>
        );
      })}
    </ul>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  markdown,
  isOpen,
  currentFilePath,
  onOpenFilePath,
}) => {
  const [tab, setTab] = useState<'archivos' | 'esquema'>('archivos');
  const [folder, setFolder] = useState<{ path: string; name: string; tree: FileNode[] } | null>(
    null,
  );

  const headings = useMemo(() => {
    const regex = /^(#{1,6})\s+(.+)$/gm;
    const items = [];
    let match;
    while ((match = regex.exec(markdown)) !== null) {
      items.push({
        level: match[1].length,
        text: match[2].trim(),
      });
    }
    return items;
  }, [markdown]);

  const scrollToHeading = (text: string) => {
    const editor = document.querySelector('.prose');
    if (!editor) return;
    const headerElements = editor.querySelectorAll('h1, h2, h3, h4, h5, h6');
    for (let i = 0; i < headerElements.length; i++) {
      if (headerElements[i].textContent === text) {
        headerElements[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      }
    }
  };

  const openFolder = async () => {
    if (!window.typoraClone) return;
    const result = await window.typoraClone.openFolder();
    if (result) setFolder(result);
  };

  if (!isOpen) return null;

  return (
    <div className="w-64 bg-slate-50 dark:bg-slate-800/50 border-r border-slate-200 dark:border-slate-800 h-[calc(100vh-3rem)] overflow-y-auto shrink-0 transition-colors duration-300">
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setTab('archivos')}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
            tab === 'archivos'
              ? 'text-slate-800 dark:text-slate-100 border-b-2 border-slate-500'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
          }`}
        >
          Archivos
        </button>
        <button
          onClick={() => setTab('esquema')}
          className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
            tab === 'esquema'
              ? 'text-slate-800 dark:text-slate-100 border-b-2 border-slate-500'
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600'
          }`}
        >
          Esquema
        </button>
      </div>

      {tab === 'archivos' && (
        <div className="p-2">
          <button
            onClick={openFolder}
            className="w-full flex items-center gap-2 px-2 py-1.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700/50 rounded transition-colors"
          >
            <FolderOpen size={16} />
            {folder ? folder.name : 'Abrir carpeta…'}
          </button>
          {folder ? (
            <div className="mt-1">
              <FileTree
                nodes={folder.tree}
                currentFilePath={currentFilePath}
                onOpenFilePath={onOpenFilePath}
                depth={0}
              />
              {folder.tree.length === 0 && (
                <div className="text-slate-400 dark:text-slate-500 text-sm px-2 py-2">
                  Sin archivos Markdown
                </div>
              )}
            </div>
          ) : (
            <div className="text-slate-400 dark:text-slate-500 text-sm px-2 py-2">
              {window.typoraClone
                ? 'Elige una carpeta para ver tus documentos'
                : 'Solo disponible en la app de escritorio'}
            </div>
          )}
        </div>
      )}

      {tab === 'esquema' && (
        <ul className="px-2 space-y-1 py-2">
          {headings.map((heading, index) => (
            <li
              key={index}
              className="cursor-pointer hover:bg-slate-200/60 dark:hover:bg-slate-700/50 rounded py-1 text-sm text-slate-700 dark:text-slate-300 truncate transition-colors"
              style={{ paddingLeft: `${(heading.level - 1) * 0.75 + 0.5}rem`, paddingRight: '0.5rem' }}
              onClick={() => scrollToHeading(heading.text)}
              title={heading.text}
            >
              {heading.text}
            </li>
          ))}
          {headings.length === 0 && (
            <div className="text-slate-400 dark:text-slate-500 text-sm px-2">Sin esquema</div>
          )}
        </ul>
      )}
    </div>
  );
};
