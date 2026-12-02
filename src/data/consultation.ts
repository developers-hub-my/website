import { SITE } from './site';

// The paid IT consultation: the fee rule, where bookings go, and how the
// visitor pays. Cal.com holds the calendar; g8crm holds the booking record and
// confirms it once the bank transfer is in. Nothing here is secret.

/** RM per hour, with the minimum and default length the booking widget offers. */
export const CONSULTATION = {
  ratePerHour: 300,
  minHours: 1,
  defaultHours: 1,
  lengths: [1, 1.5, 2, 3],
  /** Hours an unpaid booking holds its slot before it is released. */
  holdHours: 24,
  /** Service tax charged on top of the fee; DevHub is SST-registered. */
  sstRate: 0.08,
  /** Where slips and payment questions go. */
  financeEmail: 'finance@devhub.my',
} as const;

/**
 * Cal.com event link, such as `devhub/it-consultation`. Unset, the page shows
 * the email route instead of the booking widget. Exposed VITE_-free through
 * `envPrefix`, like the CRM intake URL.
 */
export const CAL_LINK: string | undefined = import.meta.env.CAL_LINK || undefined;

/**
 * g8crm booking channel base URL, `https://crm.devhub.my/api/v1/bookings/<token>`.
 * Public by design: the token only accepts slips for a booking uid the visitor
 * already holds. Unset, the slip is sent by email instead.
 */
export const BOOKING_API: string | undefined = import.meta.env.CRM_BOOKING_API || undefined;

/**
 * Company bank account for the transfer. Kept out of the repo and set per
 * deploy; unset, the page says the details come by email rather than showing
 * a placeholder someone might pay into.
 */
export const BANK = {
  accountName: SITE.legalName,
  bankName: (import.meta.env.CONSULTATION_BANK_NAME as string | undefined) || undefined,
  accountNumber: (import.meta.env.CONSULTATION_BANK_ACCOUNT as string | undefined) || undefined,
};

/** Fee before SST. */
export function feeFor(hours: number): number {
  return CONSULTATION.ratePerHour * Math.max(hours, CONSULTATION.minHours);
}

/** SST on a fee, rounded to the sen. */
export function sstOn(fee: number): number {
  return Math.round(fee * CONSULTATION.sstRate * 100) / 100;
}

/** What the visitor transfers: fee plus SST. */
export function totalFor(hours: number): number {
  const fee = feeFor(hours);
  return fee + sstOn(fee);
}

export function formatRinggit(amount: number): string {
  return `RM ${amount.toLocaleString('en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/** Same derivation as g8crm, so the visitor and the team quote one reference. */
export function paymentReference(uid: string): string {
  return `DH-${uid.replace(/[^A-Za-z0-9]/g, '').slice(0, 8).toUpperCase()}`;
}
