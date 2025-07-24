import { useCallback, useState, useEffect } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getSelection,
  $isRangeSelection,
  $createTextNode,
  COMMAND_PRIORITY_LOW,
  KEY_ARROW_DOWN_COMMAND,
  KEY_ARROW_UP_COMMAND,
  KEY_ENTER_COMMAND,
  KEY_ESCAPE_COMMAND,
  KEY_TAB_COMMAND,
  TextNode,
} from 'lexical';
import { $insertNodes } from 'lexical';
import { MentionNode, $createMentionNode } from './plugins.js';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { LexicalEditorState } from './types.js';

const MentionPlugin = () => {
  const [editor] = useLexicalComposerContext();
  const [state, setState] = useState<LexicalEditorState>({
    suggestions: [],
    selectedIndex: 0,
    queryString: '',
    isOpen: false,
  });

  const hideSuggestions = useCallback(() => {
    setState(prev => ({
      ...prev,
      isOpen: false,
      suggestions: [],
      selectedIndex: 0,
      queryString: '',
    }));
  }, []);

  const insertMention = useCallback(
    (tagName: string) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          const mentionNode = $createMentionNode(tagName);
          $insertNodes([mentionNode]);

          // Add space after mention
          const spaceNode = $createTextNode(' ');
          $insertNodes([spaceNode]);
        }
      });
      hideSuggestions();
    },
    [editor, hideSuggestions],
  );

  useEffect(() => {
    const removeTransformListener = editor.registerNodeTransform(
      TextNode,
      (textNode: TextNode) => {
        const text = textNode.getTextContent();
        const mentionMatch = text.match(/#(\w+)$/);

        if (mentionMatch) {
          const query = mentionMatch[1];
          const suggestions = AVAILABLE_TAGS.filter(tag =>
            tag.name.toLowerCase().startsWith(query.toLowerCase()),
          ).slice(0, 10);

          if (suggestions.length > 0) {
            setState(prev => ({
              ...prev,
              isOpen: true,
              suggestions,
              queryString: query,
              selectedIndex: 0,
            }));
          } else {
            hideSuggestions();
          }
        } else if (state.isOpen) {
          hideSuggestions();
        }
      },
    );

    const removeKeyDownListener = editor.registerCommand(
      KEY_ARROW_DOWN_COMMAND,
      () => {
        if (state.isOpen) {
          setState(prev => ({
            ...prev,
            selectedIndex:
              prev.selectedIndex < prev.suggestions.length - 1
                ? prev.selectedIndex + 1
                : 0,
          }));
          return true;
        }
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const removeKeyUpListener = editor.registerCommand(
      KEY_ARROW_UP_COMMAND,
      () => {
        if (state.isOpen) {
          setState(prev => ({
            ...prev,
            selectedIndex:
              prev.selectedIndex > 0
                ? prev.selectedIndex - 1
                : prev.suggestions.length - 1,
          }));
          return true;
        }
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const removeEnterListener = editor.registerCommand(
      KEY_ENTER_COMMAND,
      () => {
        if (state.isOpen && state.suggestions[state.selectedIndex]) {
          const selectedTag = state.suggestions[state.selectedIndex];
          editor.update(() => {
            const selection = $getSelection();
            if ($isRangeSelection(selection)) {
              const anchor = selection.anchor;
              const node = anchor.getNode();
              if (node instanceof TextNode) {
                const text = node.getTextContent();
                const hashIndex = text.lastIndexOf('#');
                if (hashIndex !== -1) {
                  const beforeHash = text.substring(0, hashIndex);
                  node.setTextContent(beforeHash);

                  const mentionNode = $createMentionNode(selectedTag.name);
                  $insertNodes([mentionNode]);

                  const spaceNode = $createTextNode(' ');
                  $insertNodes([spaceNode]);
                }
              }
            }
          });
          hideSuggestions();
          return true;
        }
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const removeTabListener = editor.registerCommand(
      KEY_TAB_COMMAND,
      () => {
        if (state.isOpen && state.suggestions[state.selectedIndex]) {
          const selectedTag = state.suggestions[state.selectedIndex];
          insertMention(selectedTag.name);
          return true;
        }
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    const removeEscapeListener = editor.registerCommand(
      KEY_ESCAPE_COMMAND,
      () => {
        if (state.isOpen) {
          hideSuggestions();
          return true;
        }
        return false;
      },
      COMMAND_PRIORITY_LOW,
    );

    return () => {
      removeTransformListener();
      removeKeyDownListener();
      removeKeyUpListener();
      removeEnterListener();
      removeTabListener();
      removeEscapeListener();
    };
  }, [editor, state, insertMention, hideSuggestions]);

  return (
    <>
      {state.isOpen && state.suggestions.length > 0 && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto z-10 w-full">
          {state.suggestions.map((suggestion, index) => (
            <div
              key={suggestion.id}
              className={`px-3 py-2 cursor-pointer text-sm ${
                index === state.selectedIndex
                  ? 'bg-blue-100 text-blue-900'
                  : 'hover:bg-gray-100'
              }`}
              onClick={() => insertMention(suggestion.name)}
            >
              #{suggestion.name}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

const initialConfig = {
  namespace: 'LexicalEditor',
  nodes: [MentionNode],
  onError: (error: Error) => {
    console.error('Lexical error:', error);
  },
};

export const LexicalEditor = () => {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white relative">
        <LexicalComposer initialConfig={initialConfig}>
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className="min-h-32 p-4 outline-none"
                style={{ minHeight: '128px' }}
              />
            }
            placeholder={
              <div className="absolute top-4 left-4 text-gray-400 pointer-events-none">
                テキストを入力してください。#でタグを入力できます。
              </div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
          <HistoryPlugin />
          <MentionPlugin />
        </LexicalComposer>
      </div>
    </div>
  );
};
