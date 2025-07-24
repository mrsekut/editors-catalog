import Header from '@editorjs/header';
import Paragraph from '@editorjs/paragraph';
import { AVAILABLE_TAGS } from '../../common/types.js';

// カスタムTagブロックツール
class TagTool {
  data: { tag: string };
  wrapper: HTMLElement | null;

  static get toolbox() {
    return {
      title: 'Tag',
      icon: '#',
    };
  }

  static get isReadOnlySupported() {
    return true;
  }

  constructor({ data }: any) {
    this.data = {
      tag: data.tag || '',
    };
    this.wrapper = null;
  }

  render() {
    this.wrapper = document.createElement('div');
    this.wrapper.classList.add('tag-tool');

    const input = document.createElement('input');
    input.placeholder = 'タグを入力... (例: javascript)';
    input.value = this.data.tag;
    input.classList.add(
      'w-full',
      'p-2',
      'border',
      'border-gray-300',
      'rounded',
      'text-sm',
    );

    const suggestions = document.createElement('div');
    suggestions.classList.add('tag-suggestions', 'hidden');
    suggestions.style.cssText = `
      position: absolute;
      background: white;
      border: 1px solid #e5e7eb;
      border-radius: 6px;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      max-height: 160px;
      overflow-y: auto;
      z-index: 10;
      width: 100%;
    `;

    const showSuggestions = (query: string) => {
      const filtered = AVAILABLE_TAGS.filter(tag =>
        tag.name.toLowerCase().includes(query.toLowerCase()),
      );

      suggestions.innerHTML = '';
      if (filtered.length > 0 && query) {
        filtered.forEach(tag => {
          const item = document.createElement('div');
          item.textContent = `#${tag.name}`;
          item.classList.add(
            'px-3',
            'py-2',
            'cursor-pointer',
            'hover:bg-gray-100',
            'text-sm',
          );
          item.addEventListener('click', () => {
            input.value = tag.name;
            this.data.tag = tag.name;
            suggestions.classList.add('hidden');
            console.log('Tag selected:', tag.name);
          });
          suggestions.appendChild(item);
        });
        suggestions.classList.remove('hidden');
      } else {
        suggestions.classList.add('hidden');
      }
    };

    input.addEventListener('input', e => {
      const target = e.target as HTMLInputElement;
      this.data.tag = target.value;
      showSuggestions(target.value);
    });

    input.addEventListener('focus', () => {
      if (input.value) {
        showSuggestions(input.value);
      }
    });

    input.addEventListener('blur', () => {
      // 少し遅らせてクリックイベントを処理
      setTimeout(() => {
        suggestions.classList.add('hidden');
      }, 200);
    });

    this.wrapper.style.position = 'relative';
    this.wrapper.appendChild(input);
    this.wrapper.appendChild(suggestions);

    return this.wrapper;
  }

  save() {
    return {
      tag: this.data.tag,
    };
  }

  static get sanitize() {
    return {
      tag: false,
    };
  }
}

export const editorJsTools = {
  header: {
    class: Header,
    inlineToolbar: false,
    config: {
      placeholder: 'ヘッダーを入力...',
      levels: [1, 2, 3],
      defaultLevel: 2,
    },
  },
  paragraph: {
    class: Paragraph,
    inlineToolbar: false,
    config: {
      placeholder: 'テキストを入力...',
    },
  },
  tag: {
    class: TagTool,
  },
};
