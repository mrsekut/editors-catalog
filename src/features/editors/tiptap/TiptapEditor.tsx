import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { createMentionExtension } from './extensions.js';
import { useCallback } from 'react';

export const TiptapEditor = () => {
  const handleMentionClick = useCallback((attrs: any) => {
    console.log('Tag clicked:', attrs.label);
  }, []);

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
      createMentionExtension(),
    ],
    content: '',
    editorProps: {
      attributes: {
        class:
          'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-32 p-4',
      },
      handleClickOn: (view, pos, node, nodePos, event) => {
        if (node.type.name === 'mention') {
          event.preventDefault();
          handleMentionClick(node.attrs);
          return true;
        }
        return false;
      },
    },
    immediatelyRender: false,
  });

  if (!editor) {
    return <div>Loading...</div>;
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white">
        <EditorContent
          editor={editor}
          className="tiptap-editor"
          style={{
            minHeight: '128px',
          }}
        />
        <div className="px-4 pb-2 text-xs text-gray-500">
          #でタグを入力できます
        </div>
      </div>
      <style jsx>{`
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