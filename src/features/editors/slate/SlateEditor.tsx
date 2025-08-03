import React, { useCallback, useMemo, useState } from 'react';
import { createEditor, Editor, Range, Transforms } from 'slate';
import type { Descendant } from 'slate';
import { Slate, Editable, withReact } from 'slate-react';
import { withHistory } from 'slate-history';
import type { Tag } from '../../common/types.js';
import {
  withMentions,
  insertMention,
  getMentionRange,
  getMentionSuggestions,
} from './plugins.js';
import type { CustomEditor } from './types.js';

type SlateTagState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
  searchTerm: string;
  range: Range | null;
};

const MentionElement = ({ attributes, children, element }: any) => (
  <span
    {...attributes}
    contentEditable={false}
    className="text-blue-600 underline cursor-pointer hover:text-blue-800 bg-blue-50 px-1 rounded"
    onClick={() => console.log('Mention clicked:', element.character)}
  >
    #{element.character}
    {children}
  </span>
);

const Element = ({ attributes, children, element }: any) => {
  switch (element.type) {
    case 'mention':
      return (
        <MentionElement
          attributes={attributes}
          children={children}
          element={element}
        />
      );
    case 'paragraph':
      return <p {...attributes}>{children}</p>;
    default:
      return <p {...attributes}>{children}</p>;
  }
};

const Leaf = ({ attributes, children }: any) => {
  return <span {...attributes}>{children}</span>;
};

export const SlateEditor = () => {
  const editor = useMemo<CustomEditor>(
    () => withMentions(withHistory(withReact(createEditor()))),
    [],
  );

  const [value, setValue] = useState<Descendant[]>([
    {
      type: 'paragraph',
      children: [{ text: '' }],
    },
  ]);

  const [tagState, setTagState] = useState<SlateTagState>({
    suggestions: [],
    selectedIndex: 0,
    isOpen: false,
    searchTerm: '',
    range: null,
  });

  const insertTag = useCallback(
    (tagName: string) => {
      if (tagState.range) {
        Transforms.select(editor, tagState.range);
        insertMention(editor, tagName);
      }

      setTagState({
        suggestions: [],
        selectedIndex: 0,
        isOpen: false,
        searchTerm: '',
        range: null,
      });
    },
    [editor, tagState.range],
  );

  const onChange = useCallback(
    (value: Descendant[]) => {
      setValue(value);

      const mentionRange = getMentionRange(editor);

      if (mentionRange) {
        const mentionText = Editor.string(editor, mentionRange);
        const searchTerm = mentionText.slice(1); // Remove #
        const suggestions = getMentionSuggestions(searchTerm);

        if (suggestions.length > 0) {
          setTagState({
            suggestions,
            selectedIndex: 0,
            isOpen: true,
            searchTerm,
            range: mentionRange,
          });
          return;
        }
      }

      setTagState({
        suggestions: [],
        selectedIndex: 0,
        isOpen: false,
        searchTerm: '',
        range: null,
      });
    },
    [editor],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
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
            selectedIndex:
              prev.selectedIndex === 0
                ? prev.suggestions.length - 1
                : prev.selectedIndex - 1,
          }));
          break;
        case 'Enter':
        case 'Tab':
          event.preventDefault();
          const selectedTag = tagState.suggestions[tagState.selectedIndex];
          if (selectedTag) {
            insertTag(selectedTag.name);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setTagState({
            suggestions: [],
            selectedIndex: 0,
            isOpen: false,
            searchTerm: '',
            range: null,
          });
          break;
      }
    },
    [tagState, insertTag],
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg p-4 bg-white relative">
        <Slate editor={editor} initialValue={value} onChange={onChange}>
          <Editable
            renderElement={props => <Element {...props} />}
            renderLeaf={props => <Leaf {...props} />}
            onKeyDown={onKeyDown}
            placeholder="テキストを入力してください。#でタグを入力できます。"
            style={{
              minHeight: '96px',
              fontSize: '14px',
              lineHeight: '1.5',
              outline: 'none',
            }}
          />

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
                  onClick={() => insertTag(tag.name)}
                >
                  #{tag.name}
                </div>
              ))}
            </div>
          )}
        </Slate>
      </div>
    </div>
  );
};
