import type { Tag } from '../../common/types.js';

export type VanillaEditorState = {
  content: string;
  isTagMode: boolean;
  tagQuery: string;
  caretPosition: number;
  suggestions: Tag[];
  selectedSuggestionIndex: number;
};
