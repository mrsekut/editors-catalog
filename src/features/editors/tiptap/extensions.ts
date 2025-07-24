import { Mention } from '@tiptap/extension-mention';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { SuggestionOptions, SuggestionProps } from '@tiptap/suggestion';
import { ReactRenderer } from '@tiptap/react';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import type { ReactNode } from 'react';
import type { TiptapEditorState } from './types.js';

const MentionList = forwardRef<
  { onKeyDown: (props: { event: KeyboardEvent }) => boolean },
  SuggestionProps & { items: typeof AVAILABLE_TAGS }
>((props, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = props.items[index];
    if (item) {
      props.command({ id: item.id, label: item.name });
    }
  };

  const upHandler = () => {
    setSelectedIndex(
      (selectedIndex + props.items.length - 1) % props.items.length,
    );
  };

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length);
  };

  const enterHandler = () => {
    selectItem(selectedIndex);
  };

  useEffect(() => setSelectedIndex(0), [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        upHandler();
        return true;
      }

      if (event.key === 'ArrowDown') {
        downHandler();
        return true;
      }

      if (event.key === 'Enter') {
        enterHandler();
        return true;
      }

      return false;
    },
  }));

  return (
    <div className="bg-white border border-gray-200 rounded-md shadow-lg max-h-40 overflow-y-auto">
      {props.items.length ? (
        props.items.map((item, index) => (
          <button
            className={`block w-full text-left px-3 py-2 text-sm ${
              index === selectedIndex
                ? 'bg-blue-100 text-blue-900'
                : 'hover:bg-gray-100'
            }`}
            key={item.id}
            onClick={() => selectItem(index)}
          >
            #{item.name}
          </button>
        ))
      ) : (
        <div className="px-3 py-2 text-sm text-gray-500">候補なし</div>
      )}
    </div>
  );
});

MentionList.displayName = 'MentionList';

export const createMentionExtension = () => {
  return Mention.configure({
    HTMLAttributes: {
      class: 'text-blue-600 underline cursor-pointer hover:text-blue-800',
    },
    renderText({ node }) {
      return `#${node.attrs.label}`;
    },
    suggestion: {
      items: ({ query }) => {
        return AVAILABLE_TAGS.filter(tag =>
          tag.name.toLowerCase().startsWith(query.toLowerCase()),
        ).slice(0, 10);
      },
      render: () => {
        let component: ReactRenderer;
        let popup: any;

        return {
          onStart: (props: SuggestionProps) => {
            component = new ReactRenderer(MentionList, {
              props,
              editor: props.editor,
            });

            if (!props.clientRect) {
              return;
            }

            const rect = props.clientRect();
            if (!rect) return;

            popup = {
              getBoundingClientRect: () => rect,
            };
          },

          onUpdate(props: SuggestionProps) {
            component.updateProps(props);

            if (!props.clientRect) {
              return;
            }

            const rect = props.clientRect();
            if (!rect) return;

            popup = {
              getBoundingClientRect: () => rect,
            };
          },

          onKeyDown(props: { event: KeyboardEvent }) {
            if (props.event.key === 'Escape') {
              popup = null;
              component.destroy();
              return true;
            }

            return component.ref?.onKeyDown(props) || false;
          },

          onExit() {
            popup = null;
            component.destroy();
          },
        };
      },
    },
  });
};