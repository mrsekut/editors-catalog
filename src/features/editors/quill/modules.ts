import { AVAILABLE_TAGS } from '../../common/types.js';

export const quillModules = {
  toolbar: false,
  mention: {
    allowedChars: /^[A-Za-z\sÅÄÖåäö]*$/,
    mentionDenotationChars: ['#'],
    source: (searchTerm: string, renderList: any) => {
      const values = AVAILABLE_TAGS.filter(
        tag => tag.name.toLowerCase().includes(searchTerm.toLowerCase())
      ).map(tag => ({
        id: tag.id,
        value: tag.name,
      }));
      
      renderList(values, searchTerm);
    },
    renderItem: (item: any) => {
      return `<li data-id="${item.id}" data-value="${item.value}">
        #${item.value}
      </li>`;
    },
    onSelect: (item: any, insertItem: any) => {
      insertItem(item);
    },
  },
};

export const quillFormats = [
  'mention',
];