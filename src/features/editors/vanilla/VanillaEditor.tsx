import { useRef, useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import { useVanillaEditor } from './hooks.js';

export const VanillaEditor = () => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    state,
    handleInput,
    selectTag,
    navigateSuggestions,
    selectCurrentSuggestion,
  } = useVanillaEditor();

  const handleChange = useCallback(() => {
    if (textareaRef.current) {
      const value = textareaRef.current.value;
      const caretPos = textareaRef.current.selectionStart;
      handleInput(value, caretPos);
    }
  }, [handleInput]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (!state.isTagMode) return;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          navigateSuggestions('up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          navigateSuggestions('down');
          break;
        case 'Enter':
        case 'Tab':
          e.preventDefault();
          selectCurrentSuggestion();
          break;
        case 'Escape':
          e.preventDefault();
          // タグモードを終了
          if (textareaRef.current) {
            const caretPos = textareaRef.current.selectionStart;
            handleInput(state.content, caretPos);
          }
          break;
      }
    },
    [
      state.isTagMode,
      state.content,
      navigateSuggestions,
      selectCurrentSuggestion,
      handleInput,
    ],
  );

  const handleTagClick = useCallback((tagName: string) => {
    console.log('Tag clicked:', tagName);
  }, []);

  const renderContent = useCallback(() => {
    const parts = state.content.split(/(#\w+)/g);
    return parts.map((part, index) => {
      if (part.startsWith('#') && part.length > 1) {
        const tagName = part.slice(1);
        return (
          <span
            key={index}
            className="text-blue-600 underline cursor-pointer hover:text-blue-800"
            onClick={() => handleTagClick(tagName)}
          >
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  }, [state.content, handleTagClick]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg p-4 bg-white">
        <div className="relative">
          {/* 表示用レイヤー */}
          <div
            className="absolute inset-0 p-2 pointer-events-none whitespace-pre-wrap break-words font-mono text-transparent"
            style={{
              fontSize: '14px',
              lineHeight: '1.5',
              border: '1px solid transparent',
            }}
          >
            <div className="text-gray-900">{renderContent()}</div>
          </div>

          {/* 入力用textarea */}
          <textarea
            ref={textareaRef}
            value={state.content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onInput={handleChange}
          onKeyUp={handleChange}
          onSelect={handleChange}
            className="w-full h-32 p-2 border border-gray-300 rounded font-mono text-sm leading-6 resize-none bg-transparent relative z-10"
            style={{
              fontSize: '14px',
              lineHeight: '1.5',
              color: 'transparent',
              caretColor: 'black',
            }}
            placeholder="テキストを入力してください。#でタグを入力できます。"
          />
        </div>

        {/* タグ候補表示 */}
        {state.isTagMode && state.suggestions.length > 0 && (
          <div className="mt-2 border border-gray-200 rounded-md bg-white shadow-lg max-h-40 overflow-y-auto">
            {state.suggestions.map((tag, index) => (
              <div
                key={tag.id}
                className={`px-3 py-2 cursor-pointer ${
                  index === state.selectedSuggestionIndex
                    ? 'bg-blue-100 text-blue-900'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => selectTag(tag.name)}
              >
                #{tag.name}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
