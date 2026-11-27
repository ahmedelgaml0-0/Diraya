import { useLocale } from '../i18n/LocaleContext';

// One-click language switch for the signed-out pages, beside the theme toggle.
// It shows the OTHER language in its own script, so a reader of either
// language can find it.
function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  const next = locale === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      lang={next}
      className={`
        flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-md px-3
        text-sm font-semibold text-ink-secondary
        transition-colors duration-200
        hover:bg-surface-hover hover:text-ink
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
        ${className}
      `}
    >
      {next === 'ar' ? 'العربية' : 'English'}
    </button>
  );
}

export default LanguageToggle;
