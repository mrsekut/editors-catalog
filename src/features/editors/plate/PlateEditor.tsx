import { useCallback } from 'react';
import { Plate, PlateContent, usePlateEditor } from '@udecode/plate/react';
import { BasicElementsPlugin } from '@udecode/plate-basic-elements/react';
import { AVAILABLE_TAGS } from '../../common/types.js';

export const PlateEditor = () => {
  const editor = usePlateEditor({
    plugins: [BasicElementsPlugin],
    value: [
      {
        type: 'p',
        children: [
          {
            text: 'Plateエディタ（基本実装）。#でのタグ機能は今後実装予定です。',
          },
        ],
      },
    ],
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white">
        <Plate editor={editor}>
          <PlateContent
            className="min-h-32 p-4 outline-none"
            style={{ minHeight: '128px' }}
            placeholder="テキストを入力してください..."
          />
        </Plate>
        <div className="px-4 pb-2 text-xs text-gray-500">
          基本的なPlateエディタです（タグ機能は今後実装予定）
        </div>
      </div>
    </div>
  );
};
