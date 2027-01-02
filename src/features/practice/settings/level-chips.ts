import { LEVELS, levelMatches } from '../../../engine/levels';
import { all } from '../../../ui/dom';
import { S } from '../state';

export function syncLevelChips(): void {
  all('#levelRow .chip').forEach(b => {
    const lv = LEVELS.find(l => l.id === b.dataset.level);
    b.classList.toggle('on', !!lv && levelMatches(lv, S));
  });
}
