import React from 'react';
import { MilkdownProvider } from '@milkdown/react';
import { EditorComponent } from './EditorComponent';

export const Editor: React.FC<{
  initialMarkdown: string;
  onChange: (markdown: string) => void;
  zoom?: number;
}> = ({ initialMarkdown, onChange, zoom = 1 }) => {
  return (
    <div
      className="prose prose-slate dark:prose-invert prose-img:rounded-md max-w-[800px] mx-auto w-full px-8 py-16 md:px-12 lg:px-16 min-h-full transition-all duration-300"
      style={{ fontSize: `${zoom}rem` }}
    >
      <MilkdownProvider>
        <EditorComponent initialMarkdown={initialMarkdown} onChange={onChange} />
      </MilkdownProvider>
    </div>
  );
};
