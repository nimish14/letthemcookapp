import { createElement } from 'react';

export function Callout({ type = 'tip', children }) {
  return createElement(
    'aside',
    { className: `blog-callout blog-callout--${type}`, role: 'note' },
    createElement('p', { className: 'blog-callout__label' }, type === 'tip' ? 'Tip' : 'Note'),
    createElement('div', { className: 'blog-callout__body' }, children)
  );
}

export function BlogCta({ children }) {
  return createElement(
    'div',
    { className: 'content-cta' },
    createElement('p', null, children ?? 'Ready to cook from what you have?'),
    createElement('a', { className: 'button', href: '/waitlist/' }, 'Join the waitlist')
  );
}

export const mdxComponents = {
  Callout,
  BlogCta,
};
