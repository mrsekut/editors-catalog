import type { Tag } from '../../common/types.js';

export type QuillEditorState = {
  content: string;
  mentions: Tag[];
};
