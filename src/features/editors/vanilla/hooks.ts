import { useState, useCallback } from 'react';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { VanillaEditorState } from './types.js';

export const useVanillaEditor = () => {
  const [state, setState] = useState<VanillaEditorState>({
    content: '',
    isTagMode: false,
    tagQuery: '',
    caretPosition: 0,
    suggestions: [],
    selectedSuggestionIndex: 0,
  });

  const searchTags = useCallback((query: string) => {
    if (!query) return AVAILABLE_TAGS;
    return AVAILABLE_TAGS.filter(tag =>
      tag.name.toLowerCase().startsWith(query.toLowerCase()),
    );
  }, []);

  const handleInput = useCallback(
    (value: string, caretPos: number) => {
      const beforeCaret = value.slice(0, caretPos);
      const lastHashIndex = beforeCaret.lastIndexOf('#');

      if (lastHashIndex !== -1) {
        const textAfterHash = beforeCaret.slice(lastHashIndex + 1);
        // タグモードの条件: #の後にスペースがない
        if (!textAfterHash.includes(' ')) {
          const suggestions = searchTags(textAfterHash);
          setState(prev => ({
            ...prev,
            content: value,
            caretPosition: caretPos,
            isTagMode: true,
            tagQuery: textAfterHash,
            suggestions,
            selectedSuggestionIndex: 0,
          }));
          return;
        }
      }

      setState(prev => ({
        ...prev,
        content: value,
        caretPosition: caretPos,
        isTagMode: false,
        tagQuery: '',
        suggestions: [],
        selectedSuggestionIndex: 0,
      }));
    },
    [searchTags],
  );

  const selectTag = useCallback(
    (tagName: string) => {
      const beforeCaret = state.content.slice(0, state.caretPosition);
      const afterCaret = state.content.slice(state.caretPosition);
      const lastHashIndex = beforeCaret.lastIndexOf('#');

      const newContent =
        state.content.slice(0, lastHashIndex + 1) + tagName + afterCaret;

      const newCaretPos = lastHashIndex + 1 + tagName.length;

      setState(prev => ({
        ...prev,
        content: newContent,
        caretPosition: newCaretPos,
        isTagMode: false,
        tagQuery: '',
        suggestions: [],
        selectedSuggestionIndex: 0,
      }));
    },
    [state.content, state.caretPosition],
  );

  const navigateSuggestions = useCallback((direction: 'up' | 'down') => {
    setState(prev => {
      const maxIndex = prev.suggestions.length - 1;
      let newIndex = prev.selectedSuggestionIndex;

      if (direction === 'up') {
        newIndex = newIndex > 0 ? newIndex - 1 : maxIndex;
      } else {
        newIndex = newIndex < maxIndex ? newIndex + 1 : 0;
      }

      return { ...prev, selectedSuggestionIndex: newIndex };
    });
  }, []);

  const selectCurrentSuggestion = useCallback(() => {
    if (state.suggestions.length > 0) {
      const selectedTag = state.suggestions[state.selectedSuggestionIndex];
      if (selectedTag) {
        selectTag(selectedTag.name);
      }
    }
  }, [state.suggestions, state.selectedSuggestionIndex, selectTag]);

  return {
    state,
    handleInput,
    selectTag,
    navigateSuggestions,
    selectCurrentSuggestion,
  };
};
