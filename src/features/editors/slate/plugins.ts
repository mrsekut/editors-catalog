import { Editor, Transforms, Range, Point } from 'slate';
import { AVAILABLE_TAGS } from '../../common/types.js';
import type { CustomEditor, MentionElement } from './types.js';

export const withMentions = (editor: CustomEditor) => {
  const { isInline, isVoid, markableVoid } = editor;

  editor.isInline = element => {
    return element.type === 'mention' ? true : isInline(element);
  };

  editor.isVoid = element => {
    return element.type === 'mention' ? true : isVoid(element);
  };

  editor.markableVoid = element => {
    return element.type === 'mention' || markableVoid(element);
  };

  return editor;
};

export const insertMention = (editor: CustomEditor, character: string) => {
  const mention: MentionElement = {
    type: 'mention',
    character,
    children: [{ text: '' }],
  };
  Transforms.insertNodes(editor, mention);
  Transforms.move(editor);
};

export const getMentionRange = (editor: CustomEditor) => {
  const { selection } = editor;

  if (selection && Range.isCollapsed(selection)) {
    const [start] = Range.edges(selection);
    const wordBefore = Editor.before(editor, start, { unit: 'word' });
    const before = wordBefore && Editor.before(editor, wordBefore);
    const beforeRange = before && Editor.range(editor, before, start);
    const beforeText = beforeRange && Editor.string(editor, beforeRange);
    const beforeMatch = beforeText && beforeText.match(/^#(\w+)$/);
    const after = Editor.after(editor, start);
    const afterRange = Editor.range(editor, start, after);
    const afterText = Editor.string(editor, afterRange);
    const afterMatch = afterText.match(/^(\s|$)/);

    if (beforeMatch && afterMatch) {
      return beforeRange;
    }
  }

  return null;
};

export const getMentionSuggestions = (search: string) => {
  return AVAILABLE_TAGS.filter(tag =>
    tag.name.toLowerCase().startsWith(search.toLowerCase()),
  ).slice(0, 10);
};
