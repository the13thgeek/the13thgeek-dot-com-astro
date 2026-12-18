// Small helpers shared by the Markdown plugins in this folder.
// "hast" is the HTML tree that Markdown becomes before Astro writes the page:
// every tag is an Element ({ tagName, properties, children }) and every bit of text is a Text node.
import type { Element, ElementContent, Properties } from 'hast';

/** Build an element: h('figure', { className: ['x'] }, [child, child]) */
export const h = (tagName: string, properties: Properties = {}, children: ElementContent[] = []): Element => ({
  type: 'element',
  tagName,
  properties,
  children,
});

export const text = (value: string): ElementContent => ({ type: 'text', value });

/** True for whitespace-only text nodes (Markdown leaves "\n" between tags). */
export const isBlank = (node: ElementContent) => node.type === 'text' && node.value.trim() === '';

/** The children that matter, without the whitespace between them. */
export const realChildren = (el: Element) => el.children.filter((c) => !isBlank(c));

/** If `el` holds exactly one element child (ignoring whitespace), return it. */
export function onlyChild(el: Element, tagName?: string): Element | undefined {
  const kids = realChildren(el);
  if (kids.length !== 1 || kids[0].type !== 'element') return undefined;
  return !tagName || kids[0].tagName === tagName ? kids[0] : undefined;
}

/** All the text inside a node, e.g. a link's label. */
export function textOf(node: ElementContent): string {
  if (node.type === 'text') return node.value;
  if (node.type === 'element') return node.children.map(textOf).join('');
  return '';
}

/** An icon from the site's sprite, like the Icon.astro component (decorative). */
export const icon = (id: string) =>
  h('svg', { width: '24', height: '24', ariaHidden: 'true', className: ['icon'] }, [
    h('use', { href: `/assets/global/icons.svg?id=68#${id}` }),
  ]);
