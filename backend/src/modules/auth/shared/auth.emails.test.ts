// The auth emails in both languages, and how the language is picked.
// Pure functions: no database, no network.

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { emailLocaleFrom } from '../../../utils/emailLocale';
import { buildVerificationEmail } from '../email-verification/auth.emailVerification.emails';
import {
  buildPasswordChangedEmail,
  buildPasswordResetEmail,
} from '../password-reset/auth.passwordReset.emails';

describe('emailLocaleFrom', () => {
  it('picks Arabic when the first language is Arabic', () => {
    assert.equal(emailLocaleFrom('ar'), 'ar');
    assert.equal(emailLocaleFrom('ar-EG,en;q=0.8'), 'ar');
    assert.equal(emailLocaleFrom(' AR '), 'ar');
  });

  it('falls back to English for anything else', () => {
    assert.equal(emailLocaleFrom(undefined), 'en');
    assert.equal(emailLocaleFrom(''), 'en');
    assert.equal(emailLocaleFrom('en'), 'en');
    assert.equal(emailLocaleFrom('fr-FR,ar;q=0.9'), 'en');
    // "arn" is Mapudungun, not Arabic.
    assert.equal(emailLocaleFrom('arn'), 'en');
  });
});

const verification = (locale: 'en' | 'ar' = 'en') =>
  buildVerificationEmail({
    fullName: 'Omar <b>Adel</b>',
    verificationLink: 'https://diraya.test/verify?token=abc',
    expiresInHours: 24,
    locale,
  });

describe('verification email', () => {
  it('stays in English by default', () => {
    const email = verification();
    assert.equal(email.subject, 'Confirm your email for Diraya');
    assert.match(email.html, /dir="ltr"/);
    assert.match(email.text, /expires in 24 hours/);
  });

  it('is fully Arabic and right to left in Arabic', () => {
    const email = verification('ar');
    assert.equal(email.subject, 'أكّد بريدك الإلكتروني في دراية');
    assert.match(email.html, /dir="rtl"/);
    assert.match(email.html, /lang="ar"/);
    assert.match(email.text, /24 ساعة/);
    assert.doesNotMatch(email.text, /Welcome|expires/);
  });

  it('keeps the link and escapes the name in both languages', () => {
    for (const locale of ['en', 'ar'] as const) {
      const email = verification(locale);
      assert.ok(email.text.includes('https://diraya.test/verify?token=abc'));
      assert.ok(email.html.includes('href="https://diraya.test/verify?token=abc"'));
      assert.ok(email.html.includes('Omar &lt;b&gt;Adel&lt;/b&gt;'));
      assert.ok(!email.html.includes('<b>Adel</b>'));
    }
  });
});

describe('password emails', () => {
  it('builds the reset email in Arabic', () => {
    const email = buildPasswordResetEmail({
      fullName: 'Salma',
      resetLink: 'https://diraya.test/reset?token=xyz',
      expiresInMinutes: 30,
      locale: 'ar',
    });
    assert.equal(email.subject, 'إعادة تعيين كلمة مرور دراية');
    assert.match(email.html, /dir="rtl"/);
    assert.match(email.text, /30 دقيقة/);
    assert.ok(email.text.includes('https://diraya.test/reset?token=xyz'));
  });

  it('builds the password-changed email in both languages', () => {
    assert.equal(
      buildPasswordChangedEmail({ fullName: 'Salma' }).subject,
      'Your Diraya password was changed'
    );
    const arabic = buildPasswordChangedEmail({ fullName: 'Salma', locale: 'ar' });
    assert.equal(arabic.subject, 'تم تغيير كلمة مرورك في دراية');
    assert.match(arabic.html, /dir="rtl"/);
  });
});
