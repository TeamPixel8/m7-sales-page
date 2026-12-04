/**
 * Lead validation shared by the browser (src/scripts/form.ts) and the server
 * (src/pages/api/lead.ts), so both always apply the same rules.
 */
export interface LeadFields {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
}

export type LeadErrors = Partial<Record<keyof LeadFields, string>>;

export const FIELD_LIMITS: Record<keyof LeadFields, number> = {
  fullName: 100,
  businessName: 120,
  email: 254,
  phone: 32,
};

export const MESSAGES: Record<keyof LeadFields, string> = {
  fullName: 'Enter your full name.',
  businessName: 'Enter your business name.',
  email: 'Enter an email address, like name@business.com.',
  phone: 'Enter a 10-digit phone number, including the area code.',
};

/** Trim, collapse whitespace, drop control characters and cap the length. */
export function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Returns a North American number as +1XXXXXXXXXX, or null if it is not one. */
export function normalizePhone(value: string): string | null {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  // Area code and exchange cannot start with 0 or 1.
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return null;
  return `+1${digits}`;
}

export function isEmail(value: string): boolean {
  if (value.length > FIELD_LIMITS.email || value.includes('..')) return false;
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(value);
}

export function validateLead(input: Partial<Record<keyof LeadFields, unknown>>): {
  values: LeadFields;
  errors: LeadErrors;
} {
  const values: LeadFields = {
    fullName: clean(input.fullName, FIELD_LIMITS.fullName),
    businessName: clean(input.businessName, FIELD_LIMITS.businessName),
    email: clean(input.email, FIELD_LIMITS.email).toLowerCase(),
    phone: clean(input.phone, FIELD_LIMITS.phone),
  };
  const errors: LeadErrors = {};

  if (values.fullName.length < 2 || !/\p{L}/u.test(values.fullName)) errors.fullName = MESSAGES.fullName;
  if (values.businessName.length < 2) errors.businessName = MESSAGES.businessName;
  if (!isEmail(values.email)) errors.email = MESSAGES.email;
  if (!normalizePhone(values.phone)) errors.phone = MESSAGES.phone;

  return { values, errors };
}

export function validateField(name: keyof LeadFields, value: unknown): string | undefined {
  return validateLead({ [name]: value }).errors[name];
}
