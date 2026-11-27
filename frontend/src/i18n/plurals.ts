import { getLocale, intlLocale, type Locale } from './locale.ts';

// Counted words. English has two forms; Arabic has six (zero, one, two, few,
// many, other), picked by Intl.PluralRules. "{n}" is replaced by the number.
type ArabicForms = {
  zero?: string;
  one: string;
  two: string;
  few: string;
  many: string;
  other: string;
};
type PluralEntry = { en: { one: string; other: string }; ar: ArabicForms };

const plurals = {
  student: {
    en: { one: '{n} student', other: '{n} students' },
    ar: { one: 'طالب واحد', two: 'طالبان', few: '{n} طلاب', many: '{n} طالبًا', other: '{n} طالب' },
  },
  grade: {
    en: { one: '{n} grade', other: '{n} grades' },
    ar: { one: 'صف واحد', two: 'صفان', few: '{n} صفوف', many: '{n} صفًا', other: '{n} صف' },
  },
  group: {
    en: { one: '{n} group', other: '{n} groups' },
    ar: {
      one: 'مجموعة واحدة',
      two: 'مجموعتان',
      few: '{n} مجموعات',
      many: '{n} مجموعة',
      other: '{n} مجموعة',
    },
  },
  session: {
    en: { one: '{n} session', other: '{n} sessions' },
    ar: { one: 'حصة واحدة', two: 'حصتان', few: '{n} حصص', many: '{n} حصة', other: '{n} حصة' },
  },
  exam: {
    en: { one: '{n} exam', other: '{n} exams' },
    ar: {
      one: 'امتحان واحد',
      two: 'امتحانان',
      few: '{n} امتحانات',
      many: '{n} امتحانًا',
      other: '{n} امتحان',
    },
  },
  day: {
    en: { one: '{n} day', other: '{n} days' },
    ar: { one: 'يوم واحد', two: 'يومين', few: '{n} أيام', many: '{n} يومًا', other: '{n} يوم' },
  },
  character: {
    en: { one: '{n} character', other: '{n} characters' },
    ar: { one: 'حرف واحد', two: 'حرفين', few: '{n} أحرف', many: '{n} حرفًا', other: '{n} حرف' },
  },
  point: {
    en: { one: '{n} point', other: '{n} points' },
    ar: { one: 'نقطة واحدة', two: 'نقطتين', few: '{n} نقاط', many: '{n} نقطة', other: '{n} نقطة' },
  },
  absence: {
    en: { one: '{n} absence', other: '{n} absences' },
    ar: {
      one: 'غياب مرة واحدة',
      two: 'غياب مرتين',
      few: '{n} مرات غياب',
      many: '{n} مرة غياب',
      other: '{n} مرة غياب',
    },
  },
} satisfies Record<string, PluralEntry>;

export type PluralKey = keyof typeof plurals;

const rulesCache = new Map<string, Intl.PluralRules>();

function rulesFor(locale: Locale) {
  const tag = intlLocale(locale);
  let rules = rulesCache.get(tag);
  if (!rules) {
    rules = new Intl.PluralRules(tag);
    rulesCache.set(tag, rules);
  }
  return rules;
}

export function plural(count: number, key: PluralKey, locale: Locale = getLocale()): string {
  const entry: PluralEntry = plurals[key];
  const category = rulesFor(locale).select(count);
  let form: string;

  if (locale === 'ar') {
    const forms = entry.ar;
    form = (category === 'zero' ? forms.zero : forms[category as keyof ArabicForms]) ?? forms.other;
  } else {
    form = category === 'one' ? entry.en.one : entry.en.other;
  }

  return form.replace('{n}', count.toLocaleString(intlLocale(locale)));
}
