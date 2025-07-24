export type EditorType =
  | 'vanilla'
  | 'tiptap'
  | 'quill'
  | 'slate'
  | 'editorjs'
  | 'lexical'
  | 'plate';

export type Tag = {
  id: string;
  name: string;
};

export type TagSuggestion = {
  tag: Tag;
  matched: boolean;
};

export const AVAILABLE_TAGS: Tag[] = [
  { id: '1', name: 'javascript' },
  { id: '2', name: 'typescript' },
  { id: '3', name: 'react' },
  { id: '4', name: 'vue' },
  { id: '5', name: 'angular' },
  { id: '6', name: 'svelte' },
];

export const EDITOR_OPTIONS: { value: EditorType; label: string }[] = [
  { value: 'vanilla', label: 'Vanilla React' },
  { value: 'tiptap', label: 'Tiptap' },
  { value: 'quill', label: 'Quill' },
  { value: 'slate', label: 'Slate' },
  { value: 'editorjs', label: 'Editor.js' },
  { value: 'lexical', label: 'Lexical' },
  { value: 'plate', label: 'Plate' },
];
