import { BOOKING_API } from '../data/consultation';

// Sends the bank-transfer slip for a consultation booking to g8crm.
// Contract: POST {BOOKING_API}/{uid}/slip, multipart field `slip`
// (pdf/jpg/png, 5 MB). 202 received, 404 unknown booking, 409 no longer
// awaiting payment, 422 invalid file, 429 throttled.

export const SLIP_MAX_BYTES = 5 * 1024 * 1024;
export const SLIP_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export type SlipResult =
  | { status: 'received'; reference: string }
  | { status: 'error'; message: string };

export function checkSlip(file: File): string | null {
  if (!SLIP_TYPES.includes(file.type)) return 'Upload a PDF, JPG or PNG file.';
  if (file.size > SLIP_MAX_BYTES) return 'The file is larger than 5 MB.';
  return null;
}

export async function uploadSlip(uid: string, file: File): Promise<SlipResult> {
  if (!BOOKING_API) {
    return { status: 'error', message: 'Uploads are not available right now. Please email the slip instead.' };
  }

  const body = new FormData();
  body.append('slip', file);

  let res: Response;
  try {
    res = await fetch(`${BOOKING_API}/${encodeURIComponent(uid)}/slip`, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
    });
  } catch {
    return { status: 'error', message: 'Could not reach the server. Check your connection and try again.' };
  }

  if (res.status === 202) {
    const data = (await res.json().catch(() => ({}))) as { reference?: string };
    return { status: 'received', reference: data.reference ?? '' };
  }
  if (res.status === 404) return { status: 'error', message: 'We could not find this booking. Please email the slip instead.' };
  if (res.status === 409) return { status: 'error', message: 'This booking is no longer awaiting payment. Check your email for its status.' };
  if (res.status === 422) {
    const data = (await res.json().catch(() => ({}))) as { message?: string };
    return { status: 'error', message: data.message ?? 'That file could not be accepted.' };
  }
  if (res.status === 429) return { status: 'error', message: 'Too many attempts. Please try again in a minute.' };
  return { status: 'error', message: 'Something went wrong on our side. Please try again later.' };
}
