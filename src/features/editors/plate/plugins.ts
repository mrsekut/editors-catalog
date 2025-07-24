import { createMentionPlugin } from '@udecode/plate-mention';
import { AVAILABLE_TAGS } from '../../common/types.js';

export const createPlateMentionPlugin = () => {
  return createMentionPlugin({
    options: {
      triggerQuery: '#',
      showTrigger: true,
      maxSuggestions: 10,
    },
  });
};

export const mentionOnSelectItem = ({ editor, item }: any) => {
  console.log('Tag selected:', item.text);
};

export const getMentionItems = (search: string) => {
  return AVAILABLE_TAGS.filter(tag =>
    tag.name.toLowerCase().includes(search.toLowerCase()),
  ).map(tag => ({
    key: tag.id,
    text: tag.name,
    data: tag,
  }));
};
