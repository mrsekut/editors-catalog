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
  TextNode,
} from 'lexical';
import { $insertNodes } from 'lexical';
import { TagNode, $createTagNode } from './plugins.js';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { Tag } from '../../common/types.js';

type LexicalTagState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
  searchTerm: string;
};

const TagPlugin = () => {
  const [editor] = useLexicalComposerContext();
  const [tagState, setTagState] = useState<LexicalTagState>({
    suggestions: [],
    selectedIndex: 0,
    isOpen: false,
    searchTerm: '',
  });

  const hideSuggestions = useCallback(() => {
    setTagState({
      suggestions: [],
      selectedIndex: 0,
      isOpen: false,
      searchTerm: '',
    });
  }, []);

  const insertTag = useCallback(
    (tagName: string) => {
      editor.update(() => {
        const selection = $getSelection();
        if ($isRangeSelection(selection)) {
          const anchor = selection.anchor;
          const anchorNode = anchor.getNode();
          
          if (anchorNode instanceof TextNode) {
            const text = anchorNode.getTextContent();
            const anchorOffset = anchor.offset;
            
            // Find the # character before cursor
            const textBeforeCursor = text.slice(0, anchorOffset);
            const hashIndex = textBeforeCursor.lastIndexOf('#');
            
            if (hashIndex !== -1) {
              // Split the text node
              const beforeHash = text.slice(0, hashIndex);
              const afterCursor = text.slice(anchorOffset);
              
              // Update the text node to only contain text before #
              anchorNode.setTextContent(beforeHash);
              
              // Create and insert tag node
              const tagNode = $createTagNode(tagName);
              $insertNodes([tagNode]);
              
              // Add remaining text if any
              if (afterCursor) {
                const remainingTextNode = $createTextNode(afterCursor);
                $insertNodes([remainingTextNode]);
              } else {
                // Add a space after the tag
                const spaceNode = $createTextNode(' ');
                $insertNodes([spaceNode]);
              }
            }
          }
        }
      });
      hideSuggestions();
    },
    [editor, hideSuggestions],
  );

  const checkForTagTrigger = useCallback(() => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection) && selection.isCollapsed()) {
        const anchor = selection.anchor;
        const anchorNode = anchor.getNode();
        
        if (anchorNode instanceof TextNode) {
          const text = anchorNode.getTextContent();
          const anchorOffset = anchor.offset;
          const textBeforeCursor = text.slice(0, anchorOffset);
          
          const match = textBeforeCursor.match(/#(\w*)$/);
          if (match) {
            const searchTerm = match[1] || '';
            const suggestions = AVAILABLE_TAGS.filter(tag =>
              tag.name.toLowerCase().startsWith(searchTerm.toLowerCase())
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
          
          if (tagState.isOpen) {
            hideSuggestions();
          }
        }
      }
    });
  }, [editor, tagState.isOpen, hideSuggestions]);

  useEffect(() => {
    const removeUpdateListener = editor.registerUpdateListener(() => {
      checkForTagTrigger();
    });

    return removeUpdateListener;
  }, [editor, checkForTagTrigger]);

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
            insertTag(selectedTag.name);
          }
          break;
        case 'Escape':
          event.preventDefault();
          hideSuggestions();
          break;
      }
    },
    [tagState, insertTag, hideSuggestions],
  );

  useEffect(() => {
    const contentEditable = editor.getRootElement();
    if (contentEditable) {
      const keydownHandler = (event: Event) => {
        handleKeyDown(event as KeyboardEvent);
      };
      contentEditable.addEventListener('keydown', keydownHandler);
      return () => {
        contentEditable.removeEventListener('keydown', keydownHandler);
      };
    }
    return undefined;
  }, [editor, handleKeyDown]);

  return (
    <>
      {tagState.isOpen && tagState.suggestions.length > 0 && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto z-10 w-full">
          {tagState.suggestions.map((suggestion, index) => (
            <div
              key={suggestion.id}
              className={`px-3 py-2 cursor-pointer text-sm ${
                index === tagState.selectedIndex
                  ? 'bg-blue-100 text-blue-900'
                  : 'hover:bg-gray-100'
              }`}
              onClick={() => insertTag(suggestion.name)}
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
  nodes: [TagNode],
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
          <TagPlugin />
        </LexicalComposer>
      </div>
    </div>
  );
};
