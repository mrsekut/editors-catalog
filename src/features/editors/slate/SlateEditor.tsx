import React, { useCallback, useMemo, useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { createEditor, Editor, Range, Transforms } from 'slate';
import type { Descendant } from 'slate';
import { Slate, Editable, withReact, useSlate, ReactEditor } from 'slate-react';
import { withHistory } from 'slate-history';
import {
  withMentions,
  insertMention,
  getMentionRange,
  getMentionSuggestions,
} from './plugins.js';
import type { CustomElement, SlateEditorState } from './types.js';

const Portal = ({ children }: { children: React.ReactNode }) => {
  return typeof document !== 'undefined'
    ? ReactDOM.createPortal(children, document.body)
    : null;
};

const MentionElement = ({ attributes, children, element }: any) => {
  const selected = useSlate().selection;
  return (
    <span
      {...attributes}
      contentEditable={false}
      className="text-blue-600 underline cursor-pointer hover:text-blue-800"
      onClick={() => console.log('Tag clicked:', element.character)}
      style={{
        padding: '3px 3px 2px',
        margin: '0 1px',
        verticalAlign: 'baseline',
        display: 'inline-block',
        borderRadius: '4px',
        backgroundColor: selected ? '#B4D5FF' : '#E1F5FE',
        fontSize: '0.9em',
      }}
    >
      #{element.character}
      {children}
    </span>
  );
};

const Element = (props: any) => {
  const { attributes, children, element } = props;
  switch (element.type) {
    case 'mention':
      return <MentionElement {...props} />;
    default:
      return <p {...attributes}>{children}</p>;
  }
};

const Leaf = ({ attributes, children, leaf }: any) => {
  return <span {...attributes}>{children}</span>;
};

export const SlateEditor = () => {
  const editor = useMemo(
    () => withMentions(withHistory(withReact(createEditor()))),
    [],
  );

  const [state, setState] = useState<SlateEditorState>({
    suggestions: [],
    target: null,
    search: '',
    index: 0,
  });

  const [value, setValue] = useState<Descendant[]>([
    {
      type: 'paragraph',
      children: [{ text: '' }],
    },
  ]);

  const renderElement = useCallback((props: any) => <Element {...props} />, []);
  const renderLeaf = useCallback((props: any) => <Leaf {...props} />, []);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (state.target) {
        switch (event.key) {
          case 'ArrowDown':
            event.preventDefault();
            const prevIndex =
              state.index >= state.suggestions.length - 1 ? 0 : state.index + 1;
            setState(prev => ({ ...prev, index: prevIndex }));
            break;
          case 'ArrowUp':
            event.preventDefault();
            const nextIndex =
              state.index <= 0 ? state.suggestions.length - 1 : state.index - 1;
            setState(prev => ({ ...prev, index: nextIndex }));
            break;
          case 'Tab':
          case 'Enter':
            event.preventDefault();
            Transforms.select(editor, state.target);
            insertMention(editor, state.suggestions[state.index].name);
            setState(prev => ({
              ...prev,
              target: null,
              search: '',
              index: 0,
              suggestions: [],
            }));
            break;
          case 'Escape':
            event.preventDefault();
            setState(prev => ({
              ...prev,
              target: null,
              search: '',
              index: 0,
              suggestions: [],
            }));
            break;
        }
      }
    },
    [state.index, state.suggestions, state.target, editor],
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
        const beforeMatch = beforeText && beforeText.match(/^#(\w*)$/);
        const after = Editor.after(editor, start);
        const afterRange = Editor.range(editor, start, after);
        const afterText = Editor.string(editor, afterRange);
        const afterMatch = afterText.match(/^(\s|$)/);

        if (beforeMatch && afterMatch) {
          const target = beforeRange;
          const search = beforeMatch[1];
          const suggestions = getMentionSuggestions(search);

          if (suggestions.length > 0) {
            setState(prev => ({
              ...prev,
              target,
              search,
              suggestions,
              index: 0,
            }));
          } else {
            setState(prev => ({
              ...prev,
              target: null,
              search: '',
              suggestions: [],
              index: 0,
            }));
          }
        } else {
          setState(prev => ({
            ...prev,
            target: null,
            search: '',
            suggestions: [],
            index: 0,
          }));
        }
      }
    },
    [editor],
  );

  const ref = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.target && state.suggestions.length > 0) {
      const el = ref.current;
      const domRange = ReactEditor.toDOMRange(editor, state.target);
      const rect = domRange.getBoundingClientRect();
      if (el) {
        el.style.top = `${rect.top + window.pageYOffset + 24}px`;
        el.style.left = `${rect.left + window.pageXOffset}px`;
      }
    }
  }, [state.suggestions.length, state.target, editor]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg p-4 bg-white">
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
          {state.target && state.suggestions.length > 0 && (
            <Portal>
              <div
                ref={ref}
                style={{
                  top: '-9999px',
                  left: '-9999px',
                  position: 'absolute',
                  zIndex: 1,
                }}
                className="bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto"
              >
                {state.suggestions.map((suggestion, i) => (
                  <div
                    key={suggestion.id}
                    className={`px-3 py-2 cursor-pointer text-sm ${
                      i === state.index
                        ? 'bg-blue-100 text-blue-900'
                        : 'hover:bg-gray-100'
                    }`}
                    onClick={() => {
                      Transforms.select(editor, state.target);
                      insertMention(editor, suggestion.name);
                      setState(prev => ({
                        ...prev,
                        target: null,
                        search: '',
                        index: 0,
                        suggestions: [],
                      }));
                    }}
                  >
                    #{suggestion.name}
                  </div>
                ))}
              </div>
            </Portal>
          )}
        </Slate>
      </div>
    </div>
  );
};
