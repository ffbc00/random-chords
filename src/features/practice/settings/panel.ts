import { byId } from '../../../ui/dom';
import { t } from '../i18n';

const $overlay = byId('overlay');
const $panel   = byId('panel');
const $title   = byId('panelTitle');
const $options = byId('practiceOptions');
const $app     = byId('appSettings');

let opener: HTMLElement | null = null;

export function syncPanelTitle(): void {
  $title.textContent = t($app.hidden ? 'options' : 'appSettings');
}

function openPanel(app: boolean, from: HTMLElement): void {
  opener = from;
  $app.hidden     = !app;
  $options.hidden = app;
  syncPanelTitle();
  $panel.scrollTop = 0;
  $overlay.classList.add('open');
  $panel.classList.add('open');
}

export function closePanel(): void {
  if (!$panel.classList.contains('open')) return;
  $overlay.classList.remove('open');
  $panel.classList.remove('open');
  opener?.focus({ preventScroll: true });
}

for (const [id, app] of [['optionsBtn', false], ['appSettingsBtn', true]] as const) {
  const btn = byId(id);
  btn.addEventListener('click', () => openPanel(app, btn));
}
byId('closeBtn').addEventListener('click', closePanel);
$overlay.addEventListener('click', closePanel);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });
