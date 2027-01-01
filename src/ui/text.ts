// The triangle is drawn: the system font on an iPhone has no such glyph, and
// the one borrowed from elsewhere comes out far too big.
const TRI_HTML =
  '<svg class="tri" viewBox="-0.5 0 19 18" aria-hidden="true">' +
  // a shade taller than equilateral: height 14.2 on a base of 15.26
  '<path d="M9 2 16.63 16.2H1.37Z"/></svg><span class="drawn-t">▵</span>';

const escapeHtml = (t: string) => t.replace(/[&<>"]/g, ch =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[ch]!);

// Writes chord text into the page. The triangle is drawn; ø, which every font
// has, is only lifted into a superscript beside the font's own °.
export function putText(el: HTMLElement, text: string): void {
  if (!/[▵ø]/.test(text)) { el.textContent = text; return; }
  el.innerHTML = escapeHtml(text)
    .replace(/▵/g, TRI_HTML)
    .replace(/ø/g, '<span class="hdim">ø</span>');
}

// A one-line box that keeps its height: when the text outruns it, the text
// steps down in size rather than wrapping onto a second line.
export function fitLine(el: HTMLElement, min: number): void {
  el.style.fontSize = '';
  const avail = el.clientWidth;
  if (!avail || !el.textContent) return;
  let size = parseFloat(getComputedStyle(el).fontSize);
  while (size > min && el.scrollWidth > avail) {
    size -= 1;
    el.style.fontSize = size + 'px';
  }
}
