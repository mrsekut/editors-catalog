import type { BaseEditor } from 'slate';
import type { ReactEditor } from 'slate-react';
import type { HistoryEditor } from 'slate-history';

export type TagElement = {
  type: 'tag';
  name: string;
  children: [{ text: '' }];
};

export type MentionElement = {
  type: 'mention';
  character: string;
  children: [{ text: '' }];
};

export type ParagraphElement = {
  type: 'paragraph';
  children: CustomText[];
};

export type CustomElement = ParagraphElement | MentionElement | TagElement;

export type CustomText = {
  text: string;
};

export type CustomEditor = BaseEditor & ReactEditor & HistoryEditor;


declare module 'slate' {
  interface CustomTypes {
    Editor: CustomEditor;
    Element: CustomElement;
    Text: CustomText;
  }
}
