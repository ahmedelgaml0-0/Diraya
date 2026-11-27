import { Fragment, type ReactNode } from 'react';

import { t, type MessageKey } from './t.ts';

// Like t(), but a {name} can be a piece of markup (a bold email, a link), so a
// sentence stays one translatable unit even when part of it is styled. Arabic
// often puts that part somewhere else in the sentence.
export function tRich(key: MessageKey, parts: Record<string, ReactNode>): ReactNode {
  const text = t(key);
  return text.split(/(\{\w+\})/).map((piece, index) => {
    const name = piece.match(/^\{(\w+)\}$/)?.[1];
    return <Fragment key={index}>{name && name in parts ? parts[name] : piece}</Fragment>;
  });
}
