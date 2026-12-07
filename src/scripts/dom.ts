// Tiny DOM helpers shared by the interactive labs. No innerHTML: all text goes through textContent.

type Child = Node | string | number | null | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | undefined> | null = null,
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined) el.setAttribute(k, v);
    }
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'string' || typeof c === 'number' ? String(c) : c);
  }
  return el;
}

/** Render a tiny Markdown subset: `code`, **bold** and [label](/site/relative/link/). */
export function rich(text: string): Node[] {
  const out: Node[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push(document.createTextNode(text.slice(last, m.index)));
    if (m[1] !== undefined) out.push(h('code', null, m[1]));
    else if (m[2] !== undefined) out.push(h('strong', null, m[2]));
    else out.push(link(m[3]!, m[4]!));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(document.createTextNode(text.slice(last)));
  return out;
}

/** <p> with inline code support. */
export function p(text: string, cls?: string): HTMLParagraphElement {
  return h('p', cls ? { class: cls } : null, ...rich(text));
}

/** <ul> of rich-text items. */
export function ul(items: string[]): HTMLUListElement {
  return h('ul', null, ...items.map((t) => h('li', null, ...rich(t))));
}

export function link(label: string, href: string): HTMLAnchorElement {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return h('a', { href: href.startsWith('/') ? base + href.replace(/^\//, '') : href }, label);
}
