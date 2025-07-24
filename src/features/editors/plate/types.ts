import type { Tag } from '../../common/types.js';

export type PlateEditorState = {
  suggestions: Tag[];
  selectedIndex: number;
};
