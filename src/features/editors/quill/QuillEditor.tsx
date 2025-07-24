import { useCallback, useEffect, useRef } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import 'quill-mention/dist/quill.mention.css';
import { quillModules, quillFormats } from './modules.js';

// Quill mention module を動的にインポート
let QuillMention: any = null;
if (typeof window !== 'undefined') {
  import('quill-mention').then(module => {
    QuillMention = (module as any).default || module;
    const Quill = require('quill');
    if (QuillMention && !Quill.imports['modules/mention']) {
      Quill.register('modules/mention', QuillMention);
    }
  });
}

export const QuillEditor = () => {
  const quillRef = useRef<ReactQuill>(null);

  const handleMentionClick = useCallback((e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('mention')) {
      const mentionText = target.textContent;
      if (mentionText) {
        const tagName = mentionText.replace('#', '');
        console.log('Tag clicked:', tagName);
      }
    }
  }, []);

  useEffect(() => {
    if (quillRef.current) {
      const editor = quillRef.current.getEditor();
      const container = editor.container;
      container.addEventListener('click', handleMentionClick);

      return () => {
        container.removeEventListener('click', handleMentionClick);
      };
    }
  }, [handleMentionClick]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white overflow-hidden">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          modules={quillModules}
          formats={quillFormats}
          placeholder="テキストを入力してください。#でタグを入力できます。"
          style={{
            minHeight: '128px',
          }}
        />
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
        .mention {
          color: rgb(37 99 235);
          text-decoration: underline;
          cursor: pointer;
        }
        .mention:hover {
          color: rgb(30 64 175);
        }
        .ql-mention-list-container {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 6px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
          max-height: 160px;
          overflow-y: auto;
        }
        .ql-mention-list-item {
          padding: 8px 12px;
          cursor: pointer;
          font-size: 14px;
        }
        .ql-mention-list-item:hover {
          background-color: #f3f4f6;
        }
        .ql-mention-list-item.selected {
          background-color: #dbeafe;
          color: #1e40af;
        }
      `}</style>
    </div>
  );
};
