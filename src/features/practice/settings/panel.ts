import { byId } from '../../../ui/dom';

const $overlay = byId('overlay');
const $panel   = byId('panel');

function openPanel()  { $overlay.classList.add('open'); $panel.classList.add('open'); }
function closePanel(): void { $overlay.classList.remove('open'); $panel.classList.remove('open'); }

byId('settingsBtn').addEventListener('click', openPanel);
byId('closeBtn').addEventListener('click', closePanel);
$overlay.addEventListener('click', closePanel);
