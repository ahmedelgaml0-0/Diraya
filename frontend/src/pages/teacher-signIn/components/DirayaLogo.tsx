import DirayaMark from '../../../components/DirayaMark';
import { t } from '../../../i18n/t';

function DirayaLogo() {
  return (
    <div
      className="
    w-auto h-auto grid grid-cols-[40px_auto] items-center gap-x-3 absolute top-5 start-5 end-5 z-10
    sm:start-[calc(50%-270px)] sm:end-8
    md:start-[max(2.5rem,calc(50%-352px))] md:end-10
    lg:start-8 lg:end-auto lg:top-9
    xl:start-10
  "
    >
      <DirayaMark className="h-10 w-10 text-primary-solid dark:text-white" />

      <div className="flex flex-col gap-1">
        <span className="text-[28px] font-bold leading-none">{t('Diraya')}</span>
        {/* Phones hide it: the top-right buttons need the room, and the headline says what Diraya is */}
        <span className="hidden text-sm text-ink-muted leading-none sm:block">{t('For private tutors')}</span>
      </div>
    </div>
  );
}

export default DirayaLogo;
