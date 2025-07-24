import { useCallback } from 'react';
import {
  createPlateEditor,
  Plate,
  PlateProvider,
  usePlateEditor,
} from '@udecode/plate-common/react';
import {
  createParagraphPlugin,
  ParagraphElement,
} from '@udecode/plate-basic-elements/react';
import {
  createMentionPlugin,
  MentionElement,
  MentionInputElement,
} from '@udecode/plate-mention/react';
import { PlateEditor as PlateEditorType } from '@udecode/plate-common';
import { AVAILABLE_TAGS } from '../../common/types.js';

const MentionElementComponent = ({ attributes, children, element }: any) => {
  const handleClick = useCallback(() => {
    console.log('Tag clicked:', element.value);
  }, [element.value]);

  return (
    <span
      {...attributes}
      className="text-blue-600 underline cursor-pointer hover:text-blue-800 bg-blue-50 px-1 rounded"
      onClick={handleClick}
      contentEditable={false}
    >
      #{element.value}
      {children}
    </span>
  );
};

const plugins = [
  createParagraphPlugin(),
  createMentionPlugin({
    options: {
      triggerQuery: '#',
      maxSuggestions: 10,
    },
  }),
];

const components = {
  p: ParagraphElement,
  mention: MentionElementComponent,
  mention_input: MentionInputElement,
};

export const PlateEditor = () => {
  const editor = usePlateEditor({
    plugins,
    value: [
      {
        type: 'p',
        children: [{ text: '' }],
      },
    ],
  });

  const mentionItems = useCallback((search: string) => {
    return AVAILABLE_TAGS.filter(tag =>
      tag.name.toLowerCase().includes(search.toLowerCase()),
    ).map(tag => ({
      key: tag.id,
      text: tag.name,
      value: tag.name,
      data: tag,
    }));
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="border rounded-lg bg-white">
        <PlateProvider>
          <Plate
            editor={editor}
            plugins={plugins}
            components={components}
            renderElement={({ attributes, children, element }) => {
              const Component =
                components[element.type as keyof typeof components];
              if (Component) {
                return (
                  <Component attributes={attributes} element={element}>
                    {children}
                  </Component>
                );
              }
              return <div {...attributes}>{children}</div>;
            }}
          >
            <div
              className="min-h-32 p-4 outline-none"
              style={{ minHeight: '128px' }}
              data-plate-editor
            />
          </Plate>
        </PlateProvider>
        <div className="px-4 pb-2 text-xs text-gray-500">
          #でタグを入力できます（Plate実装）
        </div>
      </div>
    </div>
  );
};
