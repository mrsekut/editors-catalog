import { useEffect, useRef } from 'react';
import EditorJS from '@editorjs/editorjs';
import { editorJsTools } from './tools.js';

export const EditorJsEditor = () => {
  const ejInstance = useRef<EditorJS | null>(null);
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ejInstance.current && holderRef.current) {
      ejInstance.current = new EditorJS({
        holder: holderRef.current,
        tools: editorJsTools,
        data: {
          blocks: [
            {
              type: 'paragraph',
              data: {
                text: 'Editor.jsでタグ機能を試してみましょう。+ ボタンからTagブロックを追加できます。',
              },
            },
          ],
        },
        placeholder: 'テキストを入力するか、+ ボタンでブロックを追加',
        onChange: async api => {
          const data = await api.saver.save();

          // タグブロックのクリックイベント処理
          const tagBlocks = data.blocks.filter(block => block.type === 'tag');
          tagBlocks.forEach(block => {
            if (block.data.tag) {
              console.log('Tag block found:', block.data.tag);
            }
          });
        },
      });
    }

    return () => {
      if (ejInstance.current && ejInstance.current.destroy) {
        ejInstance.current.destroy();
        ejInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // タグリンクのクリックイベント処理
    const handleTagClick = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('tag-link')) {
        const tagName = target.textContent?.replace('#', '');
        if (tagName) {
          console.log('Tag clicked:', tagName);
        }
      }
    };

    document.addEventListener('click', handleTagClick);
    return () => {
      document.removeEventListener('click', handleTagClick);
    };
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white">
        <div
          ref={holderRef}
          className="min-h-32 p-4"
          style={{ minHeight: '128px' }}
        />
        <div className="px-4 pb-2 text-xs text-gray-500">
          + ボタンから「Tag」ブロックを追加してタグ機能を試せます
        </div>
      </div>
      <style jsx global>{`
        .codex-editor {
          font-family: inherit;
        }
        .codex-editor__redactor {
          padding: 0 !important;
        }
        .ce-block__content {
          margin: 0 !important;
          padding: 8px 0 !important;
        }
        .ce-toolbar__plus {
          color: #6b7280;
        }
        .ce-toolbar__plus:hover {
          color: #374151;
        }
        .tag-tool input {
          font-family: inherit;
        }
        .tag-suggestions {
          margin-top: 4px;
        }
      `}</style>
    </div>
  );
};
