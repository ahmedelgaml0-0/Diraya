import { useId } from 'react';

import MonitorIcon from '../../../../components/icons/MonitorIcon';
import MoonIcon from '../../../../components/icons/MoonIcon';
import SunIcon from '../../../../components/icons/SunIcon';
import { useTheme } from '../../../../context/ThemeContext';
import type { ThemePreference } from '../../../../utils/theme';
import SectionCard from '../../students/profile/components/SectionCard';
import { useLocale } from '../../../../i18n/LocaleContext';
import type { Locale } from '../../../../i18n/locale.ts';
import { t, type MessageKey } from '../../../../i18n/t.ts';

const OPTIONS: { value: ThemePreference; label: MessageKey; Icon: typeof SunIcon }[] = [
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
  { value: 'system', label: 'System', Icon: MonitorIcon },
];

// Each language is named in itself, so either reader can find theirs.
const LANGUAGES: { value: Locale; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'العربية' },
];

const tileClasses = `
  flex cursor-pointer flex-col items-center gap-2
  rounded-xl border border-border bg-surface px-3 py-4
  text-sm font-semibold text-ink-secondary
  transition-colors
  hover:border-ink-muted/40 hover:text-ink
  has-[:checked]:border-primary has-[:checked]:bg-primary-tint has-[:checked]:text-primary
  has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary
`;

// Applies on click, with no Save button: it's a preference on this device,
// not data on the server. Real radio inputs, so arrow keys and screen
// readers work without extra code.
function AppearanceCard() {
  const { preference, setPreference } = useTheme();
  const { locale, setLocale } = useLocale();
  const name = useId();
  const hintId = useId();
  const languageName = useId();
  const languageHintId = useId();

  return (
    <SectionCard title={t('Appearance')}>
      <fieldset aria-describedby={hintId}>
        <legend className="text-sm font-semibold text-ink">{t('Theme')}</legend>

        <div className="mt-2.5 grid max-w-[480px] grid-cols-3 gap-2.5">
          {OPTIONS.map(({ value, label, Icon }) => (
            <label
              key={value}
              className={tileClasses}
            >
              <input
                type="radio"
                name={name}
                value={value}
                checked={preference === value}
                onChange={() => setPreference(value)}
                className="sr-only"
              />
              <Icon className="h-5 w-5" />
              {t(label)}
            </label>
          ))}
        </div>

        <p
          id={hintId}
          className="mt-2.5 text-[13px] text-ink-secondary"
        >
          {t('Saved on this device. System follows your device’s light or dark setting.')}
        </p>
      </fieldset>

      <fieldset
        aria-describedby={languageHintId}
        className="mt-6"
      >
        <legend className="text-sm font-semibold text-ink">{t('Language')}</legend>

        <div className="mt-2.5 grid max-w-[320px] grid-cols-2 gap-2.5">
          {LANGUAGES.map(({ value, label }) => (
            <label
              key={value}
              lang={value}
              className={tileClasses}
            >
              <input
                type="radio"
                name={languageName}
                value={value}
                checked={locale === value}
                onChange={() => setLocale(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>

        <p
          id={languageHintId}
          className="mt-2.5 text-[13px] text-ink-secondary"
        >
          {t('Saved on this device. Arabic also turns the layout right to left.')}
        </p>
      </fieldset>
    </SectionCard>
  );
}

export default AppearanceCard;
