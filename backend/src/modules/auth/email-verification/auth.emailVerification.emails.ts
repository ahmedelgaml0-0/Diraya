// The email a new teacher gets after signing up with a password.

import type { EmailLocale } from '../../../utils/emailLocale';
import {
  escapeHtml,
  wrapHtml,
  buttonHtml,
  noteHtml,
  type EmailContent,
} from '../shared/auth.emailTemplates';

// Every sentence in both languages, side by side, so they can't drift apart.
const COPY = {
  en: {
    subject: 'Confirm your email for Diraya',
    greeting: (name: string) => `Hi ${name},`,
    intro:
      'Welcome to Diraya. Open this link to confirm your email address and finish creating your account:',
    introHtml:
      'Welcome to Diraya. Click the button to confirm your email address and finish creating your account.',
    button: 'Confirm my email',
    expiry: (hours: number) => `The link works once and expires in ${hours} hours.`,
    // This sentence matters for security, not just politeness. Someone can type
    // another person's email into the sign-up form; the real owner must be told
    // clearly NOT to click if they did not sign up themselves.
    notYou:
      "If you didn't create a Diraya account, don't click the link. You can ignore this email and nothing will happen.",
  },
  ar: {
    subject: 'أكّد بريدك الإلكتروني في دراية',
    greeting: (name: string) => `مرحبًا ${name}،`,
    intro: 'أهلًا بك في دراية. افتح هذا الرابط لتأكيد بريدك الإلكتروني وإكمال إنشاء حسابك:',
    introHtml: 'أهلًا بك في دراية. اضغط الزر لتأكيد بريدك الإلكتروني وإكمال إنشاء حسابك.',
    button: 'تأكيد بريدي',
    expiry: (hours: number) => `يعمل الرابط مرة واحدة وتنتهي صلاحيته خلال ${hours} ساعة.`,
    notYou: 'إن لم تُنشئ حسابًا في دراية، فلا تضغط الرابط. يمكنك تجاهل هذه الرسالة ولن يحدث شيء.',
  },
};

export function buildVerificationEmail(input: {
  fullName: string;
  verificationLink: string;
  expiresInHours: number;
  locale?: EmailLocale;
}): EmailContent {
  const { fullName, verificationLink, expiresInHours, locale = 'en' } = input;
  const copy = COPY[locale];

  return {
    subject: copy.subject,

    text: [
      copy.greeting(fullName),
      '',
      copy.intro,
      '',
      verificationLink,
      '',
      copy.expiry(expiresInHours),
      '',
      copy.notYou,
    ].join('\n'),

    html: wrapHtml(
      `
  <p>${copy.greeting(escapeHtml(fullName))}</p>
  <p>${copy.introHtml}</p>${buttonHtml(copy.button, verificationLink)}${noteHtml(copy.expiry(expiresInHours))}${noteHtml(copy.notYou)}`,
      locale
    ),
  };
}
