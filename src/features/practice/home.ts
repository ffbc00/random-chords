import { byId } from '../../ui/dom';
import { putText } from '../../ui/text';
import { t } from './i18n';
import { PRACTICES, currentPractice, pace, summary } from './practices';
import { S } from './state';

const $cards = byId('practiceCards');

function span(className: string, text: string): HTMLElement {
  const el = document.createElement('span');
  el.className = className;
  putText(el, text);
  return el;
}

/** Writes the home screen from the settings as they stand. */
export function renderHome(): void {
  const last = currentPractice();
  byId('continueLabel').textContent = t(S.practiced ? 'continueLast' : 'startNow');
  byId('continueName').textContent  = t(last.title);
  byId('continueInfo').textContent  = `${summary(last)} · ${pace()}`;

  $cards.innerHTML = '';
  for (const group of new Set(PRACTICES.map(p => p.group))) {
    const title = document.createElement('h2');
    title.className = 'home-group';
    title.textContent = t(group);
    const grid = document.createElement('div');
    grid.className = 'card-grid';
    PRACTICES.filter(p => p.group === group).forEach(p => {
      const card = document.createElement('button');
      card.className = 'card';
      card.dataset.practice = p.id;
      card.append(span('card-sample', p.sample()), span('card-title', t(p.title)), span('card-info', summary(p)));
      grid.appendChild(card);
    });
    $cards.append(title, grid);
  }
}
