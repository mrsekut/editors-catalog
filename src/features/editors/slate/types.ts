import type { BaseEditor } from 'slate';
import type { ReactEditor } from 'slate-react';
import type { HistoryEditor } from 'slate-history';
import type { Tag } from '../../common/types.js';

export type MentionElement = {
  type: 'mention';
  character: string;
  children: [{ text: '' }];
};

export type ParagraphElement = {
  type: 'paragraph';
  children: CustomText[];
};

export type CustomElement = ParagraphElement | MentionElement;

export type CustomText = {
  text: string;
};

export type CustomEditor = BaseEditor & ReactEditor & HistoryEditor;

export type SlateEditorState = {
  suggestions: Tag[];
  target: any;
  search: string;
  index: number;
};

declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}
