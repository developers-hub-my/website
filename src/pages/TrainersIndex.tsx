import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import PageShell from '../components/PageShell';
import TrainerPhoto from '../components/TrainerPhoto';
import { useSeo } from '../hooks/useSeo';
import { canonicalUrl } from '../data/site';
import { TRAINERS, trainerPath } from '../data/people';
import {
  breadcrumbNode,
  logoNode,
  organizationNode,
  personNode,
  webPageNode,
  webSiteNode,
} from '../lib/schema';

// The trainers hub: people registered with DevHub to teach its courses.
//
// Only people with a `trainer` block in people.ts appear, and a person is only
// added there once they have agreed to a public profile (Rule 06) — so this
// list can be short, but it is never padded.

const TITLE = 'Our Trainers | DevHub Malaysia';
const DESCRIPTION =
  'The trainers who teach Developers Hub courses, with the production work and track record behind each of them.';

const TrainersIndex = () => {
  const canonical = canonicalUrl('/trainings/trainers');
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Trainings', path: '/trainings/' },
    { name: 'Our Trainers' },
  ];

  useSeo({
    title: TITLE,
    description: DESCRIPTION,
    path: '/trainings/trainers/',
    crumbs,
    nodes: [
      organizationNode(),
      logoNode(),
      webSiteNode(),
      webPageNode({ canonical, type: 'CollectionPage', name: TITLE, description: DESCRIPTION }),
      ...TRAINERS.map(personNode),
      breadcrumbNode(canonical, crumbs),
    ],
  });

  return (
    <PageShell
      crumbs={crumbs}
      title="Our Trainers"
      lede="Developers Hub courses are taught by practitioners registered with DevHub, people who build and run production software themselves. Each profile lists the courses they teach and the work that qualifies them to teach it."
    >
      <ul className="grid gap-6 sm:grid-cols-2">
        {TRAINERS.map((person) => (
          <li key={person.slug}>
            <Link
              to={trainerPath(person)}
              className="group flex h-full flex-col p-6 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:shadow-lg transition-all"
            >
              <TrainerPhoto person={person} className="w-20 h-20 rounded-full text-2xl" />
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{person.name}</h2>
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">{person.jobTitle}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {person.trainer.headline}
              </p>
              <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400">
                View profile
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
};

export default TrainersIndex;
