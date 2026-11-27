// Run with: npm test

import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { ar } from './ar.ts';
import { formatMoney, formatNumber, toLatinDigits } from './format.ts';
import { setCurrentLocale } from './locale.ts';
import { plural } from './plurals.ts';
import { t, tText, translateServerText } from './t.ts';

afterEach(() => setCurrentLocale('en'));

describe('t', () => {
  it('shows the English key in English and its entry in Arabic', () => {
    assert.equal(t('Diraya'), 'Diraya');
    setCurrentLocale('ar');
    assert.equal(t('Diraya'), 'دراية');
  });

  it('fills {placeholders} in both languages', () => {
    assert.equal(t('The highest mark is {max}.', { max: 20 }), 'The highest mark is 20.');
    assert.equal(t('The highest mark is {max}.', { max: 20 }, 'ar'), 'أعلى درجة هي 20.');
  });
});

describe('isolating English values in Arabic', () => {
  const FSI = '\u2068';
  const PDI = '\u2069';

  it('fences off values with English letters on screen, in Arabic only', () => {
    assert.equal(t('Marks for {group}', { group: 'Group A' }, 'ar'), `درجات ${FSI}Group A${PDI}`);
    assert.equal(t('Marks for {group}', { group: 'مجموعة أ' }, 'ar'), 'درجات مجموعة أ');
    assert.equal(t('Marks for {group}', { group: 'Group A' }), 'Marks for Group A');
  });

  it('leaves numbers alone', () => {
    assert.equal(t('The highest mark is {max}.', { max: '20' }, 'ar'), 'أعلى درجة هي 20.');
  });

  it('adds nothing to plain text that leaves the app', () => {
    assert.equal(tText('Marks for {group}', { group: 'Group A' }, 'ar'), 'درجات Group A');
  });
});

describe('the Arabic dictionary', () => {
  it('has no empty entries', () => {
    for (const [key, value] of Object.entries(ar)) {
      assert.ok(value.trim().length > 0, key);
    }
  });

  // A typo in a placeholder would show "{nmae}" to the teacher.
  it('uses exactly the same {placeholders} as the English text', () => {
    const names = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, value] of Object.entries(ar)) {
      assert.deepEqual(names(value), names(key), key);
    }
  });
});

describe('translateServerText', () => {
  it('passes server messages through in English', () => {
    assert.equal(
      translateServerText('Email or password is incorrect.'),
      'Email or password is incorrect.'
    );
  });

  it('translates known messages and keeps unknown ones as they came', () => {
    setCurrentLocale('ar');
    assert.equal(
      translateServerText('Email or password is incorrect.'),
      'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
    );
    assert.equal(
      translateServerText('Something new from the server'),
      'Something new from the server'
    );
  });

  it('rebuilds messages that carry a value, month names included', () => {
    setCurrentLocale('ar');
    assert.equal(translateServerText('The highest mark is 50.'), 'أعلى درجة هي 50.');
    assert.equal(
      translateServerText('This student hadn’t joined yet in October.'),
      'لم يكن هذا الطالب قد انضم بعد في أكتوبر.'
    );
  });
});

describe('plural', () => {
  it('uses one and other in English', () => {
    assert.equal(plural(1, 'student'), '1 student');
    assert.equal(plural(2, 'student'), '2 students');
    assert.equal(plural(1200, 'student'), '1,200 students');
  });

  // Arabic changes the noun with the number: 1, 2, 3–10, 11–99 and 100+ differ.
  it('uses the Arabic forms for each count', () => {
    setCurrentLocale('ar');
    assert.equal(plural(0, 'student'), '0 طالب');
    assert.equal(plural(1, 'student'), 'طالب واحد');
    assert.equal(plural(2, 'student'), 'طالبان');
    assert.equal(plural(5, 'student'), '5 طلاب');
    assert.equal(plural(11, 'student'), '11 طالبًا');
    assert.equal(plural(100, 'student'), '100 طالب');
  });

  // The dual reads as one word with no number: "بعد يومين", not "بعد 2 أيام".
  it('uses the dual for two, in the case the sentences need', () => {
    setCurrentLocale('ar');
    assert.equal(plural(2, 'day'), 'يومين');
    assert.equal(plural(2, 'point'), 'نقطتين');
    assert.equal(plural(2, 'character'), 'حرفين');
    assert.equal(plural(80, 'character'), '80 حرفًا');
    assert.equal(plural(100, 'character'), '100 حرف');
  });
});

describe('formatMoney and formatNumber', () => {
  it('keeps the English formats', () => {
    assert.equal(formatMoney(1050), 'EGP 1,050');
    assert.equal(formatMoney(350, { unitFirst: false }), '350 EGP');
  });

  // Western digits on purpose: the same digits teachers type into the forms.
  it('uses Western digits and the Egyptian pound sign in Arabic', () => {
    setCurrentLocale('ar');
    assert.equal(formatMoney(1050), '1,050 ج.م');
    assert.equal(formatNumber(31.5), '31.5');
  });
});

describe('toLatinDigits', () => {
  it('turns Arabic-Indic and Persian digits, and the Arabic decimal mark, into 0-9', () => {
    assert.equal(toLatinDigits('٣١٫٥'), '31.5');
    assert.equal(toLatinDigits('٠١٠ ١٢٣٤ ٥٦٧٨'), '010 1234 5678');
    assert.equal(toLatinDigits('۳۵۰'), '350');
  });

  it('leaves everything else as it is', () => {
    assert.equal(toLatinDigits('31.5'), '31.5');
    assert.equal(toLatinDigits('abc'), 'abc');
  });
});
