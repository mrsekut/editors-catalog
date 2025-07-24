import type { Tag } from '../../common/types.js';

export type LexicalEditorState = {
  suggestions: Tag[];
  selectedIndex: number;
  queryString: string;
  isOpen: boolean;
};
