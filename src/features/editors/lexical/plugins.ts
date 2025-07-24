import { DecoratorNode } from 'lexical';
import type {
  EditorConfig,
  LexicalNode,
  NodeKey,
  SerializedLexicalNode,
  Spread,
} from 'lexical';
import React from 'react';

export type SerializedMentionNode = Spread<
  {
    mentionName: string;
  },
  SerializedLexicalNode
>;

export class MentionNode extends DecoratorNode<React.ReactElement> {
  __mention: string;

  static getType(): string {
    return 'mention';
  }

  static clone(node: MentionNode): MentionNode {
    return new MentionNode(node.__mention, node.__key);
  }

  constructor(mentionName: string, key?: NodeKey) {
    super(key);
    this.__mention = mentionName;
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = document.createElement('span');
    dom.className =
      'text-blue-600 underline cursor-pointer hover:text-blue-800';
    dom.addEventListener('click', () => {
      console.log('Tag clicked:', this.__mention);
    });
    return dom;
  }

  updateDOM(): false {
    return false;
  }

  static importJSON(serializedNode: SerializedMentionNode): MentionNode {
    const { mentionName } = serializedNode;
    const node = $createMentionNode(mentionName);
    return node;
  }

  exportJSON(): SerializedMentionNode {
    return {
      mentionName: this.__mention,
      type: 'mention',
      version: 1,
    };
  }

  getTextContent(): string {
    return `#${this.__mention}`;
  }

  decorate(): React.ReactElement {
    return React.createElement('span', {}, '#' + this.__mention);
  }
}

export function $createMentionNode(mentionName: string): MentionNode {
  const mentionNode = new MentionNode(mentionName);
  return mentionNode;
}

export function $isMentionNode(
  node: LexicalNode | null | undefined,
): node is MentionNode {
  return node instanceof MentionNode;
}
