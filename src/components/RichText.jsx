import { Fragment } from 'react';
import { splitCode } from '../lib/text.js';

/** Shows `code` in a sentence. React escapes the text, so HTML in it is inert. */
export function RichText({ text }) {
  return splitCode(text).map((part, index) =>
    part.isCode ? (
      <code key={index}>{part.text}</code>
    ) : (
      <Fragment key={index}>{part.text}</Fragment>
    ),
  );
}
