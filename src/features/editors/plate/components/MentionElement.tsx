'use client';

import type { PlateElementProps } from 'platejs/react';
import type { TMentionElement } from 'platejs';
import { MentionElement as BaseMentionElement } from '@/components/ui/mention-node';

export function MentionElement(props: PlateElementProps<TMentionElement>) {
  return <BaseMentionElement {...props} prefix="#" />;
}