/** An element the page is known to hold; a missing one is a bug, said at once. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} is missing from index.html`);
  return el as T;
}

export const all = (selector: string) => document.querySelectorAll<HTMLElement>(selector);
