import { useState, useSyncExternalStore } from 'react';
import { ChevronRight } from 'lucide-react';
import PageShell, { Section } from '../components/PageShell';
import CalEmbed, { type BookedSlot } from '../components/consultation/CalEmbed';
import PaymentPanel from '../components/consultation/PaymentPanel';
import { useSeo } from '../hooks/useSeo';
import { useDarkModeContext } from '../context/DarkModeContext';
import { SITE, canonicalUrl, ID } from '../data/site';
import { CAL_LINK, CONSULTATION, formatRinggit, totalFor } from '../data/consultation';
import { breadcrumbNode, logoNode, organizationNode, webPageNode, webSiteNode } from '../lib/schema';

// /consultation/ — book and pay for a paid IT consultation.
//
// Cal.com takes the slot (unconfirmed), this page then shows the bank-transfer
// step. A returning visitor lands on the same step with ?booking=<uid>, which
// is read in an effect so the prerendered HTML never depends on the query.

const TITLE = 'Book an IT Consultation | Developers Hub';
const DESCRIPTION = `Book a paid IT consultation with ${SITE.legalName}: ${formatRinggit(CONSULTATION.ratePerHour)} an hour plus SST, minimum one hour, on Google Meet, paid by bank transfer.`;

const EXPECT = [
  'From one hour on Google Meet, with a DevHub consultant. Book longer for a deeper review.',
  'Bring the problem, the repository or the proposal you were handed.',
  'You leave with a written next step within two working days.',
  'A consultation can conclude that no work is needed.',
];

const subscribeNever = () => () => {};

function slotFromQuery(search: string): BookedSlot | null {
  const params = new URLSearchParams(search);
  const uid = params.get('booking');
  if (!uid || !/^[A-Za-z0-9_-]{6,64}$/.test(uid)) return null;
  return { uid, start: params.get('start') ?? undefined, end: params.get('end') ?? undefined };
}

const ConsultationPage = () => {
  const canonical = canonicalUrl('/consultation');
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services/' },
    { name: 'IT Consultation', path: '/services/it-consultation/' },
    { name: 'Book' },
  ];
  const { isDark } = useDarkModeContext();
  const [justBooked, setJustBooked] = useState<BookedSlot | null>(null);
  // '' on the server and during hydration, the real query after it, so the
  // prerendered markup always matches and a returning visitor still lands on
  // the payment step.
  const search = useSyncExternalStore(subscribeNever, () => window.location.search, () => '');
  const slot = justBooked ?? slotFromQuery(search);

  useSeo({
    title: TITLE,
    description: DESCRIPTION,
    path: '/consultation',
    crumbs,
    nodes: [
      organizationNode(),
      logoNode(),
      webSiteNode(),
      webPageNode({ canonical, name: TITLE, description: DESCRIPTION, mainEntityId: ID.service('it-consultation') }),
      breadcrumbNode(canonical, crumbs),
    ],
  });

  const booked = (next: BookedSlot) => {
    setJustBooked(next);
    // Keep the step on reload and in the back button without a second page.
    const query = new URLSearchParams({ booking: next.uid });
    if (next.start) query.set('start', next.start);
    if (next.end) query.set('end', next.end);
    window.history.replaceState(null, '', `${window.location.pathname}?${query}`);
    window.scrollTo({ top: 0 });
  };

  return (
    <PageShell
      crumbs={crumbs}
      title="Book an IT Consultation"
      lede={`A paid working session to review a system, choose between technical options, or assess a build someone else delivered. ${formatRinggit(CONSULTATION.ratePerHour)} an hour plus ${CONSULTATION.sstRate * 100}% SST, minimum one hour, on Google Meet, paid by bank transfer.`}
    >
      {slot ? (
        <PaymentPanel slot={slot} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-6">
              <h2 className="font-semibold text-slate-900 dark:text-white">What to expect</h2>
              <ul className="mt-3 space-y-2.5">
                {EXPECT.map((line) => (
                  <li key={line} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    <ChevronRight className="w-4 h-4 mt-0.5 flex-none text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-6">
              <h2 className="font-semibold text-slate-900 dark:text-white">Fee</h2>
              <table className="mt-3 w-full text-sm">
                <caption className="sr-only">Consultation fee by length</caption>
                <tbody>
                  {CONSULTATION.lengths.map((hours) => (
                    <tr key={hours} className="border-b border-slate-200 dark:border-slate-700 last:border-b-0">
                      <th scope="row" className="py-2 text-left font-normal text-slate-600 dark:text-slate-300">
                        {hours} {hours === 1 ? 'hour' : 'hours'}
                        {hours === CONSULTATION.minHours && <span className="text-slate-500 dark:text-slate-400"> (minimum)</span>}
                      </th>
                      <td className="py-2 text-right font-semibold text-slate-900 dark:text-white">{formatRinggit(totalFor(hours))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Includes {CONSULTATION.sstRate * 100}% SST. Paid by bank transfer within {CONSULTATION.holdHours} hours of booking. Reschedule and your payment carries over.
              </p>
            </div>
          </div>

          <Section title="Choose a time">
            {CAL_LINK ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md overflow-hidden">
                <CalEmbed calLink={CAL_LINK} dark={isDark} onBooked={booked} />
              </div>
            ) : (
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Online booking is not open yet. Email{' '}
                <a href={`mailto:${SITE.email}?subject=IT%20Consultation`} className="text-blue-600 dark:text-blue-400 hover:underline">
                  {SITE.email}
                </a>{' '}
                with two or three times that suit you, and we will reply with a slot and payment details.
              </p>
            )}
          </Section>
        </>
      )}
    </PageShell>
  );
};

export default ConsultationPage;
