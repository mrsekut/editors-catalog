import { Plate, PlateContent, usePlateEditor } from '@udecode/plate/react';
import { BasicElementsPlugin } from '@udecode/plate-basic-elements/react';
import { MentionPlugin } from '@udecode/plate-mention/react';
import { useCallback, useState } from 'react';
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
      // For now, just simulate tag insertion with a simple text replacement
      setTagState({
        suggestions: [],
        selectedIndex: 0,
        isOpen: false,
        searchTerm: '',
      });
      console.log('Tag selected:', tag.name);
    },
    []
  );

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
    plugins: [
      BasicElementsPlugin,
      MentionPlugin.configure({
        options: {
          trigger: '#',
        },
      }),
    ],
    value: [
      {
        type: 'p',
        children: [
          {
            text: 'テキストを入力してください。Plateのタグ機能は簡易実装です。',
          },
        ],
      },
    ],
  });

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
        <div className="px-4 pb-2 text-xs text-gray-500">
          Plateエディタ（タグ機能は基本実装）
        </div>
      </div>
    </div>
  );
};
