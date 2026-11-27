import type { StudentProfile } from '../../../../../api/students/profile';
import type { PaymentStatus } from '../../../../../api/students/students';
import { getLocale, intlLocale, type Locale } from '../../../../../i18n/locale.ts';
import { plural } from '../../../../../i18n/plurals.ts';
import { tText, type MessageKey } from '../../../../../i18n/t.ts';

// The WhatsApp message a teacher sends a parent: the profile's four summary
// tiles, in plain words. *Stars* are WhatsApp's bold.
//
// No imports at run time (types only), so it's tested as plain functions.

// The message has its own language (picked in the share dialog), so these
// take the locale instead of following the screen's.
const monthName = (month: string, locale: Locale) =>
  new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', timeZone: 'UTC' }).format(
    new Date(`${month}-01T00:00:00Z`)
  );
const sessionDay = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Africa/Cairo',
  })
    .format(new Date(iso))
    .replace(',', '');

const number = (value: number, locale: Locale) => value.toLocaleString(intlLocale(locale));
const money = (amount: number, locale: Locale) =>
  locale === 'ar' ? `${number(amount, locale)} ج.م` : `${number(amount, locale)} EGP`;

const SESSION_STATUS = {
  present: 'Present',
  late: 'Late',
  absent: 'Absent',
  excused: 'Excused absence',
} as const satisfies Record<string, MessageKey>;

function feeText(
  fee: NonNullable<StudentProfile['summary']['currentFee']>,
  locale: Locale
): string {
  const texts: Record<PaymentStatus, string> = {
    paid: tText('Paid ({amount})', { amount: money(fee.amountPaid, locale) }, locale),
    partly: tText(
      'Partly paid, {paid} of {due}',
      { paid: number(fee.amountPaid, locale), due: money(fee.amountDue, locale) },
      locale
    ),
    unpaid: tText('Not paid yet ({amount})', { amount: money(fee.amountDue, locale) }, locale),
    skipped: tText('Skipped this month', undefined, locale),
    'not-due': tText('Nothing due', undefined, locale),
  };

  return texts[fee.status];
}

export function buildParentMessage(
  profile: StudentProfile,
  teacherName: string,
  locale: Locale = getLocale()
): string {
  const { attendance, marks, currentFee, lastSession } = profile.summary;
  const firstName = profile.name.split(' ')[0];
  const lines: string[] = [];

  // Only what has data: a parent shouldn't read "no data yet" four times.
  if (attendance.rate !== null) {
    lines.push(
      tText(
        '*Attendance:* {rate}% ({attended} of {sessions})',
        {
          rate: attendance.rate,
          attended: attendance.attended,
          sessions: plural(attendance.total, 'session', locale),
        },
        locale
      )
    );
  }

  if (marks.average !== null) {
    const change = marks.changeSinceLastMonth;
    const trend =
      change === null || change === 0
        ? ''
        : tText(
            change > 0 ? ', up {points} from last month' : ', down {points} from last month',
            { points: plural(Math.abs(change), 'point', locale) },
            locale
          );
    lines.push(
      tText(
        '*Average mark:* {average}% across {exams}{trend}',
        { average: marks.average, exams: plural(marks.examCount, 'exam', locale), trend },
        locale
      )
    );
  }

  if (currentFee) {
    // "2026-10" -> "October"; UTC on both sides so the month can't shift.
    lines.push(
      tText(
        '*{month} fee:* {status}',
        { month: monthName(currentFee.month, locale), status: feeText(currentFee, locale) },
        locale
      )
    );
  }

  if (lastSession) {
    lines.push(
      tText(
        '*Last session:* {status} on {day}',
        {
          status: tText(SESSION_STATUS[lastSession.status], undefined, locale),
          day: sessionDay(lastSession.heldAt, locale),
        },
        locale
      )
    );
  }

  return [
    tText(
      'Hello! This is {teacher}, {first}’s teacher. Here is a quick update on {name}:',
      { teacher: teacherName, first: firstName ?? '', name: profile.name },
      locale
    ),
    lines.length > 0
      ? lines.join('\n')
      : tText('Nothing has been recorded yet; I’ll share more soon.', undefined, locale),
    tText('Feel free to reply here with any questions.', undefined, locale),
  ].join('\n\n');
}
