import { useCallback, useEffect, useRef, useState } from 'react';
import ReactQuill from 'react-quill';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { Tag } from '../../common/types.js';

type QuillTagState = {
  suggestions: Tag[];
  selectedIndex: number;
  isOpen: boolean;
  searchTerm: string;
  position: { top: number; left: number };
};

export const QuillEditor = () => {
  const quillRef = useRef<ReactQuill>(null);
  const [isReady, setIsReady] = useState(false);
  const [tagState, setTagState] = useState<QuillTagState>({
    suggestions: [],
    selectedIndex: 0,
    isOpen: false,
    searchTerm: '',
    position: { top: 0, left: 0 },
  });

  useEffect(() => {
    setIsReady(true);
  }, []);

  const basicModules = {
    toolbar: false,
  };

  const basicFormats: string[] = [];

  const handleTextChange = useCallback((content: string, delta: any, source: string, editor: any) => {
    if (source !== 'user') return;

    const selection = editor.getSelection();
    if (!selection) return;

    const text = editor.getText();
    const cursorPos = selection.index;
    const textBeforeCursor = text.slice(0, cursorPos);
    
    // #の位置を探す
    const lastHashIndex = textBeforeCursor.lastIndexOf('#');
    
    if (lastHashIndex !== -1) {
      const textAfterHash = textBeforeCursor.slice(lastHashIndex + 1);
      
      // #の後にスペースがなく、カーソルが#の直後にある場合
      if (!textAfterHash.includes(' ') && !textAfterHash.includes('\n')) {
        const searchTerm = textAfterHash;
        const filteredTags = AVAILABLE_TAGS.filter(tag =>
          tag.name.toLowerCase().startsWith(searchTerm.toLowerCase())
        );

        if (filteredTags.length > 0) {
          // カーソル位置を取得してポップアップの位置を計算
          const bounds = quillRef.current?.getEditor().getBounds(selection.index);
          
          setTagState({
            suggestions: filteredTags,
            selectedIndex: 0,
            isOpen: true,
            searchTerm,
            position: {
              top: (bounds?.top || 0) + 25,
              left: bounds?.left || 0,
            },
          });
          return;
        }
      }
    }

    // タグモードを終了
    setTagState(prev => ({ ...prev, isOpen: false, suggestions: [], searchTerm: '' }));
  }, []);

  const insertTag = useCallback((tagName: string) => {
    if (!quillRef.current) return;

    const editor = quillRef.current.getEditor();
    const selection = editor.getSelection();
    if (!selection) return;

    const text = editor.getText();
    const cursorPos = selection.index;
    const textBeforeCursor = text.slice(0, cursorPos);
    const lastHashIndex = textBeforeCursor.lastIndexOf('#');

    if (lastHashIndex !== -1) {
      // #から現在位置までを削除してタグを挿入
      editor.deleteText(lastHashIndex, cursorPos - lastHashIndex);
      editor.insertText(lastHashIndex, `#${tagName}`, {
        color: 'rgb(37 99 235)',
        underline: true,
        'tag-name': tagName,
      });
      editor.setSelection(lastHashIndex + tagName.length + 1);
    }

    setTagState(prev => ({ ...prev, isOpen: false, suggestions: [], searchTerm: '' }));
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!tagState.isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setTagState(prev => ({
          ...prev,
          selectedIndex: (prev.selectedIndex + 1) % prev.suggestions.length,
        }));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setTagState(prev => ({
          ...prev,
          selectedIndex: prev.selectedIndex === 0 ? prev.suggestions.length - 1 : prev.selectedIndex - 1,
        }));
        break;
      case 'Enter':
      case 'Tab':
        e.preventDefault();
        if (tagState.suggestions[tagState.selectedIndex]) {
          insertTag(tagState.suggestions[tagState.selectedIndex].name);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setTagState(prev => ({ ...prev, isOpen: false, suggestions: [], searchTerm: '' }));
        break;
    }
  }, [tagState, insertTag]);

  const handleTagClick = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    const tagName = target.getAttribute('data-tag-name');
    if (tagName) {
      console.log('Tag clicked:', tagName);
    }
  }, []);

  useEffect(() => {
    const editor = quillRef.current?.getEditor();
    if (!editor) return;

    const container = editor.container;
    container.addEventListener('keydown', handleKeyDown);
    container.addEventListener('click', handleTagClick);

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
      container.removeEventListener('click', handleTagClick);
    };
  }, [handleKeyDown, handleTagClick]);

  if (!isReady) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="border rounded-lg bg-white">
          <div className="p-4 text-center text-gray-500">Loading Quill editor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white overflow-hidden relative">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          modules={basicModules}
          formats={basicFormats}
          onChange={handleTextChange}
          placeholder="テキストを入力してください。#でタグを入力できます。"
          style={{
            minHeight: '128px',
          }}
        />
        
        {/* タグ候補ポップアップ */}
        {tagState.isOpen && tagState.suggestions.length > 0 && (
          <div
            className="absolute bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto z-10"
            style={{
              top: tagState.position.top,
              left: tagState.position.left,
              minWidth: '200px',
            }}
          >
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
      </div>
      <div className="px-4 pb-2 text-xs text-gray-500">
        #でタグを入力できます（Quill実装）
      </div>
      <style>{`
        .ql-container {
          font-size: 14px;
          min-height: 128px;
        }
        .ql-editor {
          min-height: 96px;
          padding: 16px;
        }
        .ql-toolbar {
          display: none;
        }
        .ql-editor [data-tag-name] {
          cursor: pointer;
        }
        .ql-editor [data-tag-name]:hover {
          color: rgb(30 64 175) !important;
        }
      `}</style>
    </div>
  );
};
