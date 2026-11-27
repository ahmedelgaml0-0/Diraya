// The rules for the sign-in, sign-up and password forms, in one place.
//
// They match the backend (signUpSchema and resetPasswordSchema in
// auth.validation.ts). The server is what actually protects the data; these
// give a quick message before the request is sent. Change both together, or
// the form will accept values the server then rejects.

import { t } from '../i18n/t.ts';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const NAME_LENGTH = { min: 2, max: 100 } as const;
export const PASSWORD_LENGTH = { min: 8, max: 128 } as const;

// Each check returns the message to show, or undefined when the value is fine.

export function emailError(email: string): string | undefined {
  const trimmed = email.trim();

  if (!trimmed) return t('Email is required');
  if (!EMAIL_PATTERN.test(trimmed)) return t('Enter a valid email');
  return undefined;
}

export function fullNameError(fullName: string): string | undefined {
  const trimmed = fullName.trim();

  if (!trimmed) return t('Full name is required');
  if (trimmed.length < NAME_LENGTH.min) {
    return t('Full name must be at least {min} characters', { min: NAME_LENGTH.min });
  }
  if (trimmed.length > NAME_LENGTH.max) {
    return t('Full name must be {max} characters or fewer', { max: NAME_LENGTH.max });
  }
  if (/\p{N}/u.test(trimmed)) return t('Full name cannot contain numbers');
  return undefined;
}

// For a password being chosen (sign-up, reset). Signing in only needs one.
export function newPasswordError(password: string): string | undefined {
  if (!password) return t('Password is required');
  if (password.length < PASSWORD_LENGTH.min) {
    return t('Password must be at least {min} characters', { min: PASSWORD_LENGTH.min });
  }
  if (password.length > PASSWORD_LENGTH.max) {
    return t('Password must be {max} characters or fewer', { max: PASSWORD_LENGTH.max });
  }
  return undefined;
}
