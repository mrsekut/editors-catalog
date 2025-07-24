import { Plate, PlateContent, usePlateEditor } from '@udecode/plate/react';
import { BasicElementsPlugin } from '@udecode/plate-basic-elements/react';
import { useCallback, useState, useEffect } from 'react';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { Tag } from '../../common/types.js';

type PlateTagState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
  searchTerm: string;
};

export const PlateEditor = () => {
  const [tagState, setTagState] = useState<PlateTagState>({
    suggestions: [],
    selectedIndex: 0,
    isOpen: false,
    searchTerm: '',
  });

  const insertTag = useCallback(
    (tag: Tag) => {
      console.log('Tag selected:', tag.name);
      
      setTagState({
        suggestions: [],
        selectedIndex: 0,
        isOpen: false,
        searchTerm: '',
      });
    },
    []
  );

  const checkForTags = useCallback(() => {
    // Simple simulation for demonstration
    // In a real implementation, this would analyze the current text content
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!tagState.isOpen) return;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setTagState(prev => ({
            ...prev,
            selectedIndex: (prev.selectedIndex + 1) % prev.suggestions.length,
          }));
          break;
        case 'ArrowUp':
          event.preventDefault();
          setTagState(prev => ({
            ...prev,
            selectedIndex: prev.selectedIndex === 0 ? prev.suggestions.length - 1 : prev.selectedIndex - 1,
          }));
          break;
        case 'Enter':
        case 'Tab':
          event.preventDefault();
          const selectedTag = tagState.suggestions[tagState.selectedIndex];
          if (selectedTag) {
            insertTag(selectedTag);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setTagState(prev => ({ ...prev, isOpen: false, suggestions: [] }));
          break;
      }
    },
    [tagState, insertTag],
  );

  const editor = usePlateEditor({
    plugins: [BasicElementsPlugin],
    value: [
      {
        type: 'p',
        children: [
          {
            text: 'テキストを入力してください。#でタグを入力できます。',
          },
        ],
      },
    ],
  });

  // Simplified implementation for demonstration
  // Real Plate integration would require more complex setup

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white relative">
        <Plate editor={editor}>
          <PlateContent
            className="min-h-32 p-4 outline-none"
            style={{ minHeight: '128px' }}
            placeholder="テキストを入力してください..."
          />
        </Plate>
        {/* タグ候補ポップアップ */}
        {tagState.isOpen && tagState.suggestions.length > 0 && (
          <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto z-10 w-full">
            {tagState.suggestions.map((tag, index) => (
              <div
                key={tag.id}
                className={`px-3 py-2 cursor-pointer text-sm ${
                  index === tagState.selectedIndex
                    ? 'bg-blue-100 text-blue-900'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => insertTag(tag)}
              >
                #{tag.name}
              </div>
            ))}
          </div>
        )}
        <div className="px-4 pb-2 text-xs text-gray-500">
          #でタグを入力できます（Plate実装）
        </div>
      </div>
    </div>
  );
};
