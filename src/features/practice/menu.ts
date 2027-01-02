import { byId } from '../../ui/dom';
import { t } from './i18n';
import { PRACTICES, currentPractice, summary } from './practices';

const $menu  = byId('menu');
const $btn   = byId('menuBtn');
const $title = byId('practiceTitle');

export const syncPracticeTitle = () => { $title.textContent = t(currentPractice().title); };

export function closeMenu(): void {
  if ($menu.hidden) return;
  const hadFocus = $menu.contains(document.activeElement);
  $menu.hidden = true;
  $btn.setAttribute('aria-expanded', 'false');
  if (hadFocus) $btn.focus({ preventScroll: true });
}

function item(name: string, info: string, current: boolean, pick: () => void): HTMLElement {
  const btn = document.createElement('button');
  btn.className = 'menu-item';
  if (current) btn.setAttribute('aria-current', 'page');
  const label = document.createElement('span');
  label.textContent = name;
  const note = document.createElement('span');
  note.className = 'menu-info';
  note.textContent = info;
  btn.append(label, note);
  btn.addEventListener('click', () => { closeMenu(); pick(); });
  return btn;
}

/** The menu under the practice's name: home, then every practice. */
export function bindMenu(goHome: () => void, goTo: (id: string) => void): void {
  $btn.addEventListener('click', () => {
    if (!$menu.hidden) { closeMenu(); return; }
    const up = currentPractice();
    $menu.replaceChildren(
      item(t('home'), '', false, goHome),
      ...PRACTICES.map(p => item(t(p.title), summary(p), p === up, () => goTo(p.id))),
    );
    $menu.hidden = false;
    $btn.setAttribute('aria-expanded', 'true');
  });
  // Anywhere else closes it
  document.addEventListener('click', e => {
    const at = e.target as Node;
    if (!$menu.contains(at) && !$btn.contains(at)) closeMenu();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}
