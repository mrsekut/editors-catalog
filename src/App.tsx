import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EditorSelector } from './features/common/EditorSelector.js';
import { VanillaEditor } from './features/editors/vanilla/VanillaEditor.js';
import { TiptapEditor } from './features/editors/tiptap/TiptapEditor.js';
import { QuillEditor } from './features/editors/quill/QuillEditor.js';
import { SlateEditor } from './features/editors/slate/SlateEditor.js';
import { EditorJsEditor } from './features/editors/editorjs/EditorJsEditor.js';
import { LexicalEditor } from './features/editors/lexical/LexicalEditor.js';
import { PlateEditor } from './features/editors/plate/PlateEditor.js';
import type { EditorType } from './features/common/types.js';
import './index.css';

export function App() {
  const [selectedEditor, setSelectedEditor] = useState<EditorType>('vanilla');

  const renderEditor = () => {
    switch (selectedEditor) {
      case 'vanilla':
        return <VanillaEditor />;
      case 'tiptap':
        return <TiptapEditor />;
      case 'quill':
        return <QuillEditor />;
      case 'slate':
        return <SlateEditor />;
      case 'editorjs':
        return <EditorJsEditor />;
      case 'lexical':
        return <LexicalEditor />;
      case 'plate':
        return <PlateEditor />;
      default:
        return (
          <div className="text-center text-gray-500">
            このエディタはまだ実装されていません
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto p-8">
      <Card className="bg-card/50 backdrop-blur-sm border-muted">
        <CardHeader>
          <CardTitle className="text-center text-3xl font-bold">
            タグエディタ比較プロジェクト
          </CardTitle>
          <div className="flex justify-center">
            <EditorSelector
              value={selectedEditor}
              onChange={setSelectedEditor}
            />
          </div>
        </CardHeader>
        <CardContent>{renderEditor()}</CardContent>
      </Card>
    </div>
  );
}

export default App;
