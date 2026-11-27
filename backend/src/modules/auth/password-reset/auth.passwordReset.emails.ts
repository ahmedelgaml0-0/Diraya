// The two emails the password reset flow sends. Each builder returns a
// plain-text and an HTML version of the same message.

import type { EmailLocale } from '../../../utils/emailLocale';
import {
  escapeHtml,
  wrapHtml,
  buttonHtml,
  noteHtml,
  type EmailContent,
} from '../shared/auth.emailTemplates';

const GREETING = {
  en: (name: string) => `Hi ${name},`,
  ar: (name: string) => `مرحبًا ${name}،`,
};

const RESET_COPY = {
  en: {
    subject: 'Reset your Diraya password',
    intro:
      'We received a request to reset your Diraya password. Open this link to choose a new one:',
    introHtml:
      'We received a request to reset your Diraya password. Click the button to choose a new one.',
    button: 'Reset password',
    expiry: (minutes: number) => `The link works once and expires in ${minutes} minutes.`,
    notYou: "If you didn't ask for this, you can ignore this email. Your password stays the same.",
  },
  ar: {
    subject: 'إعادة تعيين كلمة مرور دراية',
    intro: 'وصلنا طلب لإعادة تعيين كلمة مرورك في دراية. افتح هذا الرابط لاختيار كلمة جديدة:',
    introHtml: 'وصلنا طلب لإعادة تعيين كلمة مرورك في دراية. اضغط الزر لاختيار كلمة جديدة.',
    button: 'إعادة تعيين كلمة المرور',
    expiry: (minutes: number) => `يعمل الرابط مرة واحدة وتنتهي صلاحيته خلال ${minutes} دقيقة.`,
    notYou: 'إن لم تطلب ذلك، يمكنك تجاهل هذه الرسالة. ستبقى كلمة مرورك كما هي.',
  },
};

const CHANGED_COPY = {
  en: {
    subject: 'Your Diraya password was changed',
    body: 'Your Diraya password was just changed, and you were signed out on all devices.',
    notYou:
      "If this was you, there is nothing more to do. If it wasn't, reset your password right away from the sign-in page.",
  },
  ar: {
    subject: 'تم تغيير كلمة مرورك في دراية',
    body: 'تم تغيير كلمة مرورك في دراية للتو، وتم تسجيل خروجك من كل الأجهزة.',
    notYou:
      'إن كنت أنت، فلا شيء آخر عليك. وإن لم تكن أنت، فأعد تعيين كلمة مرورك فورًا من صفحة تسجيل الدخول.',
  },
};

export function buildPasswordResetEmail(input: {
  fullName: string;
  resetLink: string;
  expiresInMinutes: number;
  locale?: EmailLocale;
}): EmailContent {
  const { fullName, resetLink, expiresInMinutes, locale = 'en' } = input;
  const copy = RESET_COPY[locale];
  const greeting = GREETING[locale];

  return {
    subject: copy.subject,

    text: [
      greeting(fullName),
      '',
      copy.intro,
      '',
      resetLink,
      '',
      copy.expiry(expiresInMinutes),
      '',
      copy.notYou,
    ].join('\n'),

    html: wrapHtml(
      `
  <p>${greeting(escapeHtml(fullName))}</p>
  <p>${copy.introHtml}</p>${buttonHtml(copy.button, resetLink)}${noteHtml(copy.expiry(expiresInMinutes))}${noteHtml(copy.notYou)}`,
      locale
    ),
  };
}

export function buildPasswordChangedEmail(input: {
  fullName: string;
  locale?: EmailLocale;
}): EmailContent {
  const { fullName, locale = 'en' } = input;
  const copy = CHANGED_COPY[locale];
  const greeting = GREETING[locale];

  return {
    subject: copy.subject,

    text: [greeting(fullName), '', copy.body, '', copy.notYou].join('\n'),

    html: wrapHtml(
      `
  <p>${greeting(escapeHtml(fullName))}</p>
  <p>${copy.body}</p>${noteHtml(copy.notYou)}`,
      locale
    ),
  };
}
