import { useEffect, useRef } from 'react';
import { leadContext } from '../../lib/crm';

// Cal.com inline booking widget. Everything touching `window` runs in the
// effect, so the prerendered page carries only the container and a plain link.

export interface BookedSlot {
  uid: string;
  start?: string;
  end?: string;
}

type CalApi = ((...args: unknown[]) => void) & { ns?: Record<string, (...args: unknown[]) => void>; loaded?: boolean; q?: unknown[] };

declare global {
  interface Window {
    Cal?: CalApi;
  }
}

const NAMESPACE = 'consultation';

// Cal.com's documented loader snippet, kept as-is: it queues calls until
// embed.js arrives.
function loadCal(): CalApi {
  /* eslint-disable */
  (function (C: any, A: string, L: string) {
    const p = function (a: any, ar: any) { a.q.push(ar); };
    const d = C.document;
    C.Cal = C.Cal || function () {
      const cal = C.Cal; const ar = arguments;
      if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; }
      if (ar[0] === L) {
        const api: any = function () { p(api, arguments); };
        const namespace = ar[1]; api.q = api.q || [];
        if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, 'https://app.cal.com/embed/embed.js', 'init');
  /* eslint-enable */
  return window.Cal as CalApi;
}

// Cal.com's event payload has changed shape between embed versions; read the
// uid wherever it is rather than trusting one.
function bookedFrom(detail: unknown): BookedSlot | null {
  const d = (detail as { data?: Record<string, unknown> })?.data ?? {};
  const booking = (d.booking as Record<string, unknown>) ?? d;
  const uid = (booking.uid ?? d.uid) as string | undefined;
  if (!uid) return null;
  return {
    uid,
    start: (booking.startTime ?? d.startTime) as string | undefined,
    end: (booking.endTime ?? d.endTime) as string | undefined,
  };
}

interface Props {
  calLink: string;
  dark: boolean;
  onBooked: (slot: BookedSlot) => void;
}

const CalEmbed = ({ calLink, dark, onBooked }: Props) => {
  const onBookedRef = useRef(onBooked);
  useEffect(() => {
    onBookedRef.current = onBooked;
  }, [onBooked]);

  useEffect(() => {
    const Cal = loadCal();
    Cal('init', NAMESPACE, { origin: 'https://cal.com' });
    const api = Cal.ns![NAMESPACE];

    // Attribution travels as booking metadata and reaches g8crm in the webhook.
    const metadata: Record<string, string> = {};
    Object.entries(leadContext()).forEach(([key, value]) => {
      if (value) metadata[`metadata[${key}]`] = String(value);
    });

    api('inline', {
      elementOrSelector: '#cal-consultation',
      calLink,
      config: { layout: 'month_view', theme: dark ? 'dark' : 'light', ...metadata },
    });
    api('ui', {
      theme: dark ? 'dark' : 'light',
      styles: { branding: { brandColor: '#155dfc' } },
      hideEventTypeDetails: false,
      layout: 'month_view',
    });

    const handle = (e: { detail?: unknown }) => {
      const slot = bookedFrom(e.detail);
      if (slot) onBookedRef.current(slot);
    };
    api('on', { action: 'bookingSuccessfulV2', callback: handle });
    api('on', { action: 'bookingSuccessful', callback: handle });
    // The theme is read once; a toggle mid-booking keeps the widget as it was
    // rather than reloading it and losing the visitor's place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calLink]);

  return (
    <>
      <div id="cal-consultation" className="min-h-[640px] w-full overflow-auto" />
      <p className="px-6 pb-6 text-sm text-slate-500 dark:text-slate-400">
        Calendar not loading?{' '}
        <a href={`https://cal.com/${calLink}`} className="text-blue-600 dark:text-blue-400 hover:underline">
          Book on Cal.com
        </a>{' '}
        The payment instructions are in your booking email.
      </p>
    </>
  );
};

export default CalEmbed;
