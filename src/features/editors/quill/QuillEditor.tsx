import { useEffect, useRef, useState } from 'react';
import ReactQuill from 'react-quill';

export const QuillEditor = () => {
  const quillRef = useRef<ReactQuill>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Mention機能なしの基本的なQuillエディタとしてセットアップ
    setIsReady(true);
  }, []);

  const basicModules = {
    toolbar: false,
  };

  const basicFormats: string[] = [];

  if (!isReady) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="border rounded-lg bg-white">
          <div className="p-4 text-center text-gray-500">
            Loading Quill editor...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white overflow-hidden">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          modules={basicModules}
          formats={basicFormats}
          placeholder="テキストを入力してください（基本的なQuillエディタ）。"
          style={{
            minHeight: '128px',
          }}
        />
      </div>
      <div className="px-4 pb-2 text-xs text-gray-500">
        基本的なQuillエディタです（タグ機能は未実装）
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
      `}</style>
    </div>
  );
};
