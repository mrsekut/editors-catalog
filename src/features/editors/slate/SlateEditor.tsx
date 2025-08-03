import React, { useCallback, useMemo, useState } from 'react';
import { createEditor, Editor, Transforms, Text, Range } from 'slate';
import type { Descendant } from 'slate';
import { Slate, Editable, withReact } from 'slate-react';
import { withHistory } from 'slate-history';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { Tag } from '../../common/types.js';

type SlateTagState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
  searchTerm: string;
};

const withTags = (editor: any) => {
  const { isInline, isVoid } = editor;

  editor.isInline = (element: any) => {
    return element.type === 'tag' ? true : isInline(element);
  };

  editor.isVoid = (element: any) => {
    return element.type === 'tag' ? true : isVoid(element);
  };

  return editor;
};

const TagElement = ({ attributes, children, element }: any) => (
  <span
    {...attributes}
    contentEditable={false}
    className="text-blue-600 underline cursor-pointer hover:text-blue-800 bg-blue-50 px-1 rounded"
    onClick={() => console.log('Tag clicked:', element.name)}
  >
    #{element.name}
    {children}
  </span>
);

const Element = ({ attributes, children, element }: any) => {
  switch (element.type) {
    case 'tag':
      return (
        <TagElement
          attributes={attributes}
          children={children}
          element={element}
        />
      );
    default:
      return <p {...attributes}>{children}</p>;
  }
};

const Leaf = ({ attributes, children }: any) => {
  return <span {...attributes}>{children}</span>;
};

export const SlateEditor = () => {
  const editor = useMemo(
    () => withTags(withHistory(withReact(createEditor()))),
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
  });

  const renderElement = useCallback((props: any) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);

  const insertTag = useCallback(
    (tagName: string) => {
      const { selection } = editor;
      if (!selection) return;

      const [start] = Range.edges(selection);
      const wordBefore = Editor.before(editor, start, { unit: 'word' });
      const before = wordBefore && Editor.before(editor, wordBefore);
      const beforeRange = before && Editor.range(editor, before, start);
      const beforeText = beforeRange && Editor.string(editor, beforeRange);

      if (beforeText && beforeText.includes('#')) {
        // #を含む範囲を削除
        const hashIndex = beforeText.lastIndexOf('#');
        const hashPoint = Editor.point(editor, before!, { offset: hashIndex });
        Transforms.delete(editor, { at: { anchor: hashPoint, focus: start } });

        // タグ要素を挿入
        const tagElement = {
          type: 'tag',
          name: tagName,
          children: [{ text: '' }],
        };
        Transforms.insertNodes(editor, tagElement);
        Transforms.move(editor);
      }

      setTagState({
        suggestions: [],
        selectedIndex: 0,
        isOpen: false,
        searchTerm: '',
      });
    },
    [editor],
  );

  const onChange = useCallback(
    (value: Descendant[]) => {
      setValue(value);

      const { selection } = editor;
      if (selection && Range.isCollapsed(selection)) {
        const [start] = Range.edges(selection);
        const wordBefore = Editor.before(editor, start, { unit: 'word' });
        const before = wordBefore && Editor.before(editor, wordBefore);
        const beforeRange = before && Editor.range(editor, before, start);
        const beforeText = beforeRange && Editor.string(editor, beforeRange);

        if (beforeText) {
          const match = beforeText.match(/#(\w*)$/);
          if (match) {
            const searchTerm = match[1];
            const suggestions = AVAILABLE_TAGS.filter(tag =>
              tag.name.toLowerCase().startsWith(searchTerm.toLowerCase()),
            );

            if (suggestions.length > 0) {
              setTagState({
                suggestions,
                selectedIndex: 0,
                isOpen: true,
                searchTerm,
              });
              return;
            }
          }
        }

        setTagState({
          suggestions: [],
          selectedIndex: 0,
          isOpen: false,
          searchTerm: '',
        });
      }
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
          if (tagState.suggestions[tagState.selectedIndex]) {
            insertTag(tagState.suggestions[tagState.selectedIndex].name);
          }
          break;
        case 'Escape':
          event.preventDefault();
          setTagState({
            suggestions: [],
            selectedIndex: 0,
            isOpen: false,
            searchTerm: '',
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
            renderElement={renderElement}
            renderLeaf={renderLeaf}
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
