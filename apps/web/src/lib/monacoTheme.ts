import type { Monaco } from '@monaco-editor/react';

export const REQO_DARK_THEME = 'reqo-dark';
export const REQO_LIGHT_THEME = 'reqo-light';

let themesRegistered = false;

export function registerReqoMonacoThemes(monaco: Monaco): void {
  if (themesRegistered) return;
  themesRegistered = true;

  monaco.editor.defineTheme(REQO_DARK_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: '', foreground: 'D4D4D8', background: '09090B' },
      { token: 'string.key.json', foreground: 'C4B5FD' },
      { token: 'string.value.json', foreground: 'A5D6A7' },
      { token: 'number', foreground: 'FBBF24' },
      { token: 'keyword.json', foreground: 'C4B5FD' },
      { token: 'delimiter', foreground: 'D4D4D8' },
      { token: 'tag', foreground: 'C4B5FD' },
      { token: 'attribute.name', foreground: '60A5FA' },
      { token: 'attribute.value', foreground: 'A5D6A7' },
      { token: 'comment', foreground: '52525B', fontStyle: 'italic' },
    ],
    colors: {
      'editor.background': '#09090B',
      'editor.foreground': '#E4E4E7',
      'editorLineNumber.foreground': '#3F3F46',
      'editorLineNumber.activeForeground': '#A1A1AA',
      'editor.lineHighlightBackground': '#141417',
      'editor.selectionBackground': '#A78BFA33',
      'editor.inactiveSelectionBackground': '#A78BFA1A',
      'editorCursor.foreground': '#A78BFA',
      'editorIndentGuide.background1': '#1E1E22',
      'editorIndentGuide.activeBackground1': '#3F3F46',
      'editorWidget.background': '#111113',
      'editorWidget.border': '#27272A',
      'scrollbarSlider.background': '#27272A80',
      'scrollbarSlider.hoverBackground': '#3F3F46B3',
      'editor.findMatchBackground': '#A78BFA44',
      'editor.findMatchHighlightBackground': '#A78BFA22',
    },
  });

  monaco.editor.defineTheme(REQO_LIGHT_THEME, {
    base: 'vs',
    inherit: true,
    rules: [
      { token: '', foreground: '18181B', background: 'FAFAFA' },
      { token: 'string.key.json', foreground: '7C3AED' },
      { token: 'string.value.json', foreground: '15803D' },
      { token: 'number', foreground: 'B45309' },
      { token: 'keyword.json', foreground: '1D4ED8' },
      { token: 'delimiter', foreground: '71717A' },
      { token: 'tag', foreground: '7C3AED' },
      { token: 'attribute.name', foreground: '1D4ED8' },
      { token: 'attribute.value', foreground: '15803D' },
      { token: 'comment', foreground: 'A1A1AA', fontStyle: 'italic' },
    ],
    colors: {
      'editor.background': '#FAFAFA',
      'editor.foreground': '#18181B',
      'editorLineNumber.foreground': '#A1A1AA',
      'editorLineNumber.activeForeground': '#52525B',
      'editor.lineHighlightBackground': '#F4F4F5',
      'editor.selectionBackground': '#7C3AED28',
      'editor.inactiveSelectionBackground': '#7C3AED14',
      'editorCursor.foreground': '#7C3AED',
      'editorIndentGuide.background1': '#E4E4E7',
      'editorIndentGuide.activeBackground1': '#A1A1AA',
      'editorWidget.background': '#FFFFFF',
      'editorWidget.border': '#E4E4E7',
      'scrollbarSlider.background': '#D4D4D880',
      'scrollbarSlider.hoverBackground': '#A1A1AAB3',
      'editor.findMatchBackground': '#7C3AED33',
      'editor.findMatchHighlightBackground': '#7C3AED1A',
    },
  });
}
