import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useCallback, useState, useEffect } from 'react';
import { Node } from '@tiptap/core';
import { Plugin, PluginKey } from 'prosemirror-state';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { Tag } from '../../common/types.js';

type TiptapTagState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
  searchTerm: string;
  range: { from: number; to: number } | null;
};

// Tag mention node
const TagMention = Node.create({
  name: 'tagMention',
  group: 'inline',
  inline: true,
  atom: true,
  addAttributes() {
    return {
      id: {
        default: null,
      },
      label: {
        default: null,
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'span[data-type="tag-mention"]',
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'span',
      {
        ...HTMLAttributes,
        'data-type': 'tag-mention',
        class: 'text-blue-600 underline cursor-pointer hover:text-blue-800 bg-blue-50 px-1 rounded',
      },
      `#${HTMLAttributes.label}`,
    ];
  },
});

export const TiptapEditor = () => {
  const [tagState, setTagState] = useState<TiptapTagState>({
    suggestions: [],
    selectedIndex: 0,
    isOpen: false,
    searchTerm: '',
    range: null,
  });

  const handleMentionClick = useCallback((attrs: any) => {
    console.log('Tag clicked:', attrs.label);
  }, []);

  const insertTag = useCallback(
    (tag: Tag) => {
      if (!editor || !tagState.range) return;

      editor
        .chain()
        .focus()
        .deleteRange(tagState.range)
        .insertContent({
          type: 'tagMention',
          attrs: {
            id: tag.id,
            label: tag.name,
          },
        })
        .insertContent(' ')
        .run();

      setTagState({
        suggestions: [],
        selectedIndex: 0,
        isOpen: false,
        searchTerm: '',
        range: null,
      });
    },
    [tagState.range],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!tagState.isOpen) return false;

      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setTagState(prev => ({
            ...prev,
            selectedIndex: (prev.selectedIndex + 1) % prev.suggestions.length,
          }));
          return true;
        case 'ArrowUp':
          event.preventDefault();
          setTagState(prev => ({
            ...prev,
            selectedIndex: prev.selectedIndex === 0 ? prev.suggestions.length - 1 : prev.selectedIndex - 1,
          }));
          return true;
        case 'Enter':
        case 'Tab':
          event.preventDefault();
          const selectedTag = tagState.suggestions[tagState.selectedIndex];
          if (selectedTag) {
            insertTag(selectedTag);
          }
          return true;
        case 'Escape':
          event.preventDefault();
          setTagState({
            suggestions: [],
            selectedIndex: 0,
            isOpen: false,
            searchTerm: '',
            range: null,
          });
          return true;
      }
      return false;
    },
    [tagState, insertTag],
  );

  // Tag suggestion plugin
  const tagSuggestionPlugin = new Plugin({
    key: new PluginKey('tagSuggestion'),
    view() {
      return {
        update: (view) => {
          const { state } = view;
          const { selection } = state;
          const { $from } = selection;
          
          if (selection.empty && $from.parent.type.name === 'paragraph') {
            const textBefore = $from.parent.textBetween(0, $from.parentOffset);
            const match = textBefore.match(/#(\w*)$/);
            
            if (match) {
              const searchTerm = match[1] || '';
              const suggestions = AVAILABLE_TAGS.filter(tag =>
                tag.name.toLowerCase().startsWith(searchTerm.toLowerCase())
              );
              
              if (suggestions.length > 0) {
                const from = $from.pos - match[0].length;
                const to = $from.pos;
                
                setTagState({
                  suggestions,
                  selectedIndex: 0,
                  isOpen: true,
                  searchTerm,
                  range: { from, to },
                });
                return;
              }
            }
          }
          
          setTagState(prev => {
            if (prev.isOpen) {
              return {
                suggestions: [],
                selectedIndex: 0,
                isOpen: false,
                searchTerm: '',
                range: null,
              };
            }
            return prev;
          });
        },
      };
    },
  });

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
        listItem: false,
        orderedList: false,
        bulletList: false,
      }),
      TagMention,
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'focus:outline-none min-h-32 p-4',
      },
      handleClickOn: (_view, _pos, node, _nodePos, event) => {
        if (node.type.name === 'tagMention') {
          event.preventDefault();
          handleMentionClick(node.attrs);
          return true;
        }
        return false;
      },
      handleKeyDown: (_view, event) => {
        return handleKeyDown(event);
      },
    },
    onUpdate: () => {
      // This will trigger the plugin's update method
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    if (editor && !editor.isDestroyed) {
      editor.registerPlugin(tagSuggestionPlugin);
    }
    return () => {
      if (editor && !editor.isDestroyed) {
        editor.unregisterPlugin('tagSuggestion');
      }
    };
  }, [editor]);

  if (!editor) {
    return <div>Loading...</div>;
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white relative">
        <EditorContent
          editor={editor}
          className="tiptap-editor"
          style={{
            minHeight: '128px',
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
                onClick={() => insertTag(tag)}
              >
                #{tag.name}
              </div>
            ))}
          </div>
        )}
        <div className="px-4 pb-2 text-xs text-gray-500">
          #でタグを入力できます（Tiptap実装）
        </div>
      </div>
      <style>{`
        .tiptap-editor .ProseMirror {
          outline: none;
        }
        .tiptap-editor .ProseMirror p {
          margin: 0;
          padding: 8px 0;
        }
      `}</style>
    </div>
  );
};
