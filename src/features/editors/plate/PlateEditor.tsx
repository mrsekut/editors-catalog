import { Plate, PlateContent, usePlateEditor } from 'platejs/react';
import { MentionPlugin, MentionInputPlugin } from '@platejs/mention/react';
import { createPlatePlugin } from 'platejs/react';
import { MentionElement } from './components/MentionElement.js';
import { MentionInputElement } from './components/MentionInputElement.js';

// Create a simple paragraph plugin
const ParagraphPlugin = createPlatePlugin({
  key: 'p',
  node: {
    type: 'p',
    isElement: true,
  },
});

export const PlateEditor = () => {
  const editor = usePlateEditor({
    plugins: [
      ParagraphPlugin,
      MentionPlugin.configure({
        options: {
          trigger: '#',
          triggerPreviousCharPattern: /^\s?$/,
          insertSpaceAfterMention: false,
          createComboboxInput: () => ({
            children: [{ text: '' }],
            type: 'mention_input',
          }),
        },
      }).withComponent(MentionElement),
      MentionInputPlugin.withComponent(MentionInputElement),
    ],
    value: [
      {
        type: 'p',
        children: [
          {
            text: 'テキストを入力してください。#でタグを入力できます。',
          },
        ],
      },
    ],
  });

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white relative">
        <Plate editor={editor}>
          <PlateContent
            className="min-h-32 p-4 outline-none"
            style={{ minHeight: '128px' }}
            placeholder="テキストを入力してください..."
          />
        </Plate>
        <div className="px-4 pb-2 text-xs text-gray-500">
          #でタグを入力できます（Plate実装）
        </div>
      </div>
    </div>
  );
};