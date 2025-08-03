'use client';

import * as React from 'react';
import type { PlateElementProps } from 'platejs/react';
import type { TComboboxInputElement } from 'platejs';
import { PlateElement } from 'platejs/react';
import { getMentionOnSelectItem } from '@platejs/mention';
import {
  InlineCombobox,
  InlineComboboxContent,
  InlineComboboxEmpty,
  InlineComboboxGroup,
  InlineComboboxInput,
  InlineComboboxItem,
} from '@/components/ui/inline-combobox';
import { tags } from '../../../common/data.js';

const onSelectItem = getMentionOnSelectItem();

export function MentionInputElement(
  props: PlateElementProps<TComboboxInputElement>,
) {
  const { editor, element } = props;
  const [search, setSearch] = React.useState('');

  // Filter tags based on search
  const filteredTags = React.useMemo(() => {
    if (!search) return tags;
    const searchLower = search.toLowerCase();
    return tags.filter(tag => tag.name.toLowerCase().includes(searchLower));
  }, [search]);

  return (
    <PlateElement {...props} as="span">
      <InlineCombobox
        value={search}
        element={element}
        setValue={setSearch}
        showTrigger={false}
        trigger="#"
      >
        <span className="inline-block rounded-md bg-muted px-1.5 py-0.5 align-baseline text-sm ring-ring focus-within:ring-2">
          <InlineComboboxInput />
        </span>

        <InlineComboboxContent className="my-1.5">
          <InlineComboboxEmpty>タグが見つかりません</InlineComboboxEmpty>

          <InlineComboboxGroup>
            {filteredTags.map(tag => (
              <InlineComboboxItem
                key={tag.id}
                value={tag.name}
                onClick={() =>
                  onSelectItem(editor, { key: tag.id, text: tag.name }, search)
                }
              >
                #{tag.name}
              </InlineComboboxItem>
            ))}
          </InlineComboboxGroup>
        </InlineComboboxContent>
      </InlineCombobox>

      {props.children}
    </PlateElement>
  );
}
