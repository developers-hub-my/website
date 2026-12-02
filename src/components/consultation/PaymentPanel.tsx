import { useState, type FormEvent } from 'react';
import { Check, Copy } from 'lucide-react';
import { BANK, BOOKING_API, CONSULTATION, feeFor, formatRinggit, paymentReference, sstOn } from '../../data/consultation';
import { checkSlip, uploadSlip } from '../../lib/booking';
import type { BookedSlot } from './CalEmbed';

// Step after booking: bank details, the reference to quote, and the slip
// upload. The booking stays unconfirmed in Cal.com until the team sees the
// money and confirms it from g8crm.

function hoursOf(slot: BookedSlot): number {
  if (!slot.start || !slot.end) return CONSULTATION.defaultHours;
  const minutes = (Date.parse(slot.end) - Date.parse(slot.start)) / 60000;
  return Number.isFinite(minutes) && minutes > 0 ? minutes / 60 : CONSULTATION.defaultHours;
}

function whenOf(slot: BookedSlot): string | null {
  if (!slot.start) return null;
  const date = new Date(slot.start);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('en-MY', {
    timeZone: 'Asia/Kuala_Lumpur',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const CopyButton = ({ value, label }: { value: string; label: string }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => setCopied(true));
      }}
      aria-label={`Copy ${label}`}
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
};

const PaymentPanel = ({ slot }: { slot: BookedSlot }) => {
  const reference = paymentReference(slot.uid);
  const hours = hoursOf(slot);
  const fee = feeFor(hours);
  const sst = sstOn(fee);
  const amount = fee + sst;
  const when = whenOf(slot);
  const hasBank = Boolean(BANK.bankName && BANK.accountNumber);

  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [received, setReceived] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Choose the slip file first.');
      return;
    }
    const problem = checkSlip(file);
    if (problem) {
      setError(problem);
      return;
    }
    setSending(true);
    setError(null);
    const result = await uploadSlip(slot.uid, file);
    setSending(false);
    if (result.status === 'received') setReceived(true);
    else setError(result.message);
  };

  const row = 'flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-700 last:border-b-0';

  return (
    <section
      aria-labelledby="pay-title"
      className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-3">
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 dark:bg-amber-900/40 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber-200">
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-amber-600" />
          {received ? 'Slip received, checking payment' : 'Awaiting payment'}
        </p>
        <h2 id="pay-title" className="text-2xl font-semibold text-slate-900 dark:text-white">
          {received ? 'Thanks, we are checking your payment' : 'Pay by bank transfer to confirm'}
        </h2>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          {when ? <>Your slot on <strong className="text-slate-900 dark:text-white">{when}</strong> is held </> : 'Your slot is held '}
          for {CONSULTATION.holdHours} hours. Transfer the fee and send the slip before then; we confirm within one working day.
        </p>
      </div>

      <dl className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-sm">
        <div className={`${row} bg-slate-50 dark:bg-slate-900/40`}>
          <dt className="text-slate-600 dark:text-slate-300">Amount</dt>
          <dd className="text-right">
            <span className="block text-xl font-bold text-slate-900 dark:text-white">{formatRinggit(amount)}</span>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              {formatRinggit(fee)} + {formatRinggit(sst)} SST ({CONSULTATION.sstRate * 100}%)
            </span>
          </dd>
        </div>
        {hasBank ? (
          <>
            <div className={row}>
              <dt className="text-slate-600 dark:text-slate-300">Account name</dt>
              <dd className="font-semibold text-slate-900 dark:text-white">{BANK.accountName}</dd>
            </div>
            <div className={row}>
              <dt className="text-slate-600 dark:text-slate-300">Bank</dt>
              <dd className="font-semibold text-slate-900 dark:text-white">{BANK.bankName}</dd>
            </div>
            <div className={row}>
              <dt className="text-slate-600 dark:text-slate-300">Account number</dt>
              <dd className="flex items-center gap-3">
                <span className="font-mono font-semibold text-slate-900 dark:text-white">{BANK.accountNumber}</span>
                <CopyButton value={BANK.accountNumber!} label="account number" />
              </dd>
            </div>
          </>
        ) : (
          <div className={row}>
            <dt className="text-slate-600 dark:text-slate-300">Bank details</dt>
            <dd className="text-slate-700 dark:text-slate-300">Sent to you by email</dd>
          </div>
        )}
        <div className={row}>
          <dt className="text-slate-600 dark:text-slate-300">Payment reference</dt>
          <dd className="flex items-center gap-3">
            <span className="font-mono font-semibold text-slate-900 dark:text-white">{reference}</span>
            <CopyButton value={reference} label="payment reference" />
          </dd>
        </div>
      </dl>
      <p className="-mt-3 text-xs text-slate-500 dark:text-slate-400">
        Put the reference in the transfer so we can match it. DuitNow, IBG or a counter deposit all work.
      </p>

      {received ? (
        <div role="status" className="flex gap-3 rounded-xl border border-blue-200 dark:border-blue-500/40 bg-blue-50 dark:bg-blue-900/30 p-5">
          <Check className="w-6 h-6 flex-none text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <p className="text-sm text-slate-700 dark:text-slate-300">
            <strong className="block text-slate-900 dark:text-white">Slip received</strong>
            We will check it against our account and email you the Google Meet link once the booking is confirmed.
          </p>
        </div>
      ) : BOOKING_API ? (
        <form onSubmit={submit} className="space-y-3 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/40 p-5" noValidate>
          <label htmlFor="slip" className="block font-semibold text-slate-900 dark:text-white">
            Upload your transfer slip
          </label>
          <p id="slip-help" className="text-xs text-slate-500 dark:text-slate-400">
            PDF, JPG or PNG, up to 5 MB. A screenshot from your banking app is fine.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="slip"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              aria-describedby={error ? 'slip-help slip-error' : 'slip-help'}
              aria-invalid={error ? true : undefined}
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setError(null);
              }}
              className="text-sm text-slate-600 dark:text-slate-300"
            />
            <button
              type="submit"
              disabled={sending}
              className="h-11 px-6 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {sending ? 'Sending…' : 'Send Slip'}
            </button>
          </div>
          {error && (
            <p id="slip-error" role="alert" className="text-sm text-red-700 dark:text-red-400">
              {error}
            </p>
          )}
        </form>
      ) : (
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Email the slip to{' '}
          <a href={`mailto:${CONSULTATION.financeEmail}?subject=${encodeURIComponent(`Payment ${reference}`)}`} className="text-blue-600 dark:text-blue-400 hover:underline">
            {CONSULTATION.financeEmail}
          </a>{' '}
          with the reference {reference} in the subject.
        </p>
      )}
    </section>
  );
};

export default PaymentPanel;
