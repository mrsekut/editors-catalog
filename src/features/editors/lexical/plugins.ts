import { DecoratorNode } from 'lexical';
import type {
  LexicalNode,
  NodeKey,
  SerializedLexicalNode,
  Spread,
} from 'lexical';
import React from 'react';

export type SerializedTagNode = Spread<
  {
    tagName: string;
  },
  SerializedLexicalNode
>;

export class TagNode extends DecoratorNode<React.ReactElement> {
  __tag: string;

  static override getType(): string {
    return 'tag';
  }

  static override clone(node: TagNode): TagNode {
    return new TagNode(node.__tag, node.__key);
  }

  constructor(tagName: string, key?: NodeKey) {
    super(key);
    this.__tag = tagName;
  }

  override createDOM(): HTMLElement {
    const dom = document.createElement('span');
    dom.className = 'text-blue-600 underline cursor-pointer hover:text-blue-800 bg-blue-50 px-1 rounded';
    dom.addEventListener('click', () => {
      console.log('Tag clicked:', this.__tag);
    });
    return dom;
  }

  override updateDOM(): false {
    return false;
  }

  static override importJSON(serializedNode: SerializedTagNode): TagNode {
    const { tagName } = serializedNode;
    const node = $createTagNode(tagName);
    return node;
  }

  override exportJSON(): SerializedTagNode {
    return {
      tagName: this.__tag,
      type: 'tag',
      version: 1,
    };
  }

  override getTextContent(): string {
    return `#${this.__tag}`;
  }

  override decorate(): React.ReactElement {
    return React.createElement('span', {
      className: 'text-blue-600 underline cursor-pointer hover:text-blue-800 bg-blue-50 px-1 rounded',
      onClick: () => console.log('Tag clicked:', this.__tag),
    }, '#' + this.__tag);
  }
}

export function $createTagNode(tagName: string): TagNode {
  const tagNode = new TagNode(tagName);
  return tagNode;
}

export function $isTagNode(
  node: LexicalNode | null | undefined,
): node is TagNode {
  return node instanceof TagNode;
}
