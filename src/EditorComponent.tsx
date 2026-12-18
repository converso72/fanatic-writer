import React from 'react';
import { Milkdown, useEditor } from '@milkdown/react';
import { Editor, rootCtx, defaultValueCtx } from '@milkdown/core';
import { commonmark } from '@milkdown/preset-commonmark';
import { gfm } from '@milkdown/preset-gfm';
import { listener, listenerCtx } from '@milkdown/plugin-listener';

export const EditorComponent: React.FC<{
  initialMarkdown: string;
  onChange: (markdown: string) => void;
}> = ({ initialMarkdown, onChange }) => {
  useEditor((root) =>
    Editor.make()
      .config((ctx) => {
        ctx.set(rootCtx, root);
        ctx.set(defaultValueCtx, initialMarkdown);
        

        const listenerPlugin = ctx.get(listenerCtx);
        listenerPlugin.markdownUpdated((_ctx, markdown) => {
          onChange(markdown);
        });
      })
      .use(commonmark)
      .use(gfm)
      .use(listener)
  , []); // IMPORTANTE: array vacío para evitar que el editor se destruya y recree en cada tecla

  return <Milkdown />;
};
