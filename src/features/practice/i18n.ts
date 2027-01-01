import { I18N, type TextKey } from '../../i18n/strings';
import { S } from './state';

/** UI text in the reader's language. */
export function t(k: TextKey): string { return I18N[S.lang][k]; }

/** Messages that take arguments. */
export const messages = () => I18N[S.lang];

export function nm(obj: { name: string; ko?: string }): string {
  return S.lang === 'ko' && obj.ko ? obj.ko : obj.name;
}
