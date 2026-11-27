import { getLocale, intlLocale } from './locale.ts';

// Formatters for what people read: dates, months, numbers, money. Each one is
// built for the current locale when first used and cached, so a module can
// still keep `const longDate = dateFormat({...})` at the top and call
// longDate.format(date) as before.
//
// Not for machine values: keys like "2026-11-25" keep their fixed 'en-CA'
// formatter, so they never change with the language.

const dateCache = new Map<string, Intl.DateTimeFormat>();

export function dateFormat(options: Intl.DateTimeFormatOptions) {
  const get = () => {
    const key = `${getLocale()}|${JSON.stringify(options)}`;
    let format = dateCache.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(intlLocale(), options);
      dateCache.set(key, format);
    }
    return format;
  };

  return {
    format: (date?: Date | number) => get().format(date),
    formatToParts: (date?: Date | number) => get().formatToParts(date),
  };
}

const numberCache = new Map<string, Intl.NumberFormat>();

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
  const key = `${getLocale()}|${JSON.stringify(options)}`;
  let format = numberCache.get(key);
  if (!format) {
    format = new Intl.NumberFormat(intlLocale(), { maximumFractionDigits: 2, ...options });
    numberCache.set(key, format);
  }
  return format.format(value);
}

// Whole pounds, as tutors quote fees: "EGP 350" (or "350 EGP" where a screen
// puts the unit last) / "350 ج.م" in Arabic.
export function formatMoney(amount: number, { unitFirst = true } = {}): string {
  const value = formatNumber(amount, { maximumFractionDigits: 0 });
  if (getLocale() === 'ar') return `${value} ج.م`;
  return unitFirst ? `EGP ${value}` : `${value} EGP`;
}

// Arabic keyboards type ٣١٫٥; numbers and phones are stored with 0-9.
export function toLatinDigits(text: string): string {
  return text
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\u066b/g, '.');
}

// A list read as a sentence: "Sat, Mon and Wed" / "السبت والاثنين والأربعاء".
export function formatList(items: string[]): string {
  return new Intl.ListFormat(intlLocale(), { style: 'long', type: 'conjunction' }).format(items);
}
