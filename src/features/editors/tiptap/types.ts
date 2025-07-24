import type { Tag } from '../../common/types.js';

export type TiptapEditorState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
};
