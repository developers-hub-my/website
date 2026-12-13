import { Link, useParams } from 'react-router';
import { ArrowRight, CheckCircle2, ExternalLink } from 'lucide-react';
import PageShell, { Section } from '../components/PageShell';
import TrainerPhoto from '../components/TrainerPhoto';
import NotFound from './NotFound';
import { useSeo } from '../hooks/useSeo';
import { canonicalUrl, pageTitle, ID } from '../data/site';
import { isAuthor, trainerBySlug, trainerPath } from '../data/people';
import { STAGES, trainings, trainingPath } from '../data/trainings';
import { technologyBySlug } from '../data/technologies';
import { blogPath, posts } from '../data/blog';
import {
  breadcrumbNode,
  logoNode,
  organizationNode,
  personNode,
  webPageNode,
  webSiteNode,
} from '../lib/schema';

// A trainer profile: why this person is credible to teach.
//
// Same Person entity as /authors/<slug>/ (one @id, from ID.person), shown
// from the trainer's side: the courses they teach, a checkable track record,
// and the expertise evidence. Nothing here is restated from elsewhere — it
// all reads from people.ts, trainings.ts and the blog.

const TrainerProfile = () => {
  const { slug } = useParams<{ slug: string }>();
  const person = slug ? trainerBySlug(slug) : undefined;

  const path = person ? trainerPath(person) : `/trainings/trainers/${slug ?? ''}/`;
  const canonical = canonicalUrl(path);
  const title = person ? pageTitle(`${person.name}, Trainer`) : '';
  const crumbs = person
    ? [
        { name: 'Home', path: '/' },
        { name: 'Trainings', path: '/trainings/' },
        { name: 'Our Trainers', path: '/trainings/trainers/' },
        { name: person.name },
      ]
    : [];

  const taught = person
    ? trainings
        .filter((training) => person.trainer.trainingSlugs.includes(training.slug))
        .sort((a, b) => STAGES[a.stage].order - STAGES[b.stage].order)
    : [];
  const written = person ? posts.filter((post) => post.author === person.name) : [];
  const description = person ? `${person.name}, ${person.jobTitle}. ${person.trainer.headline}` : '';

  useSeo(
    person
      ? {
          title,
          description,
          path,
          image: person.trainer.photo?.src,
          crumbs,
          nodes: [
            organizationNode(),
            logoNode(),
            webSiteNode(),
            webPageNode({
              canonical,
              type: 'ProfilePage',
              name: title,
              description,
              mainEntityId: ID.person(person.slug),
            }),
            personNode(person),
            breadcrumbNode(canonical, crumbs),
          ],
        }
      : {
          title: 'Trainer not found — Developers Hub',
          description: 'That trainer profile does not exist or may have been moved.',
          path,
          noindex: true,
        },
  );

  if (!person) return <NotFound />;

  const { trainer } = person;

  return (
    <PageShell crumbs={crumbs} title={person.name} lede={person.bio}>
      <div className="-mt-2 flex flex-col sm:flex-row sm:items-center gap-6">
        <TrainerPhoto person={person} className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl text-4xl shrink-0" />
        <div>
          <p className="text-base font-semibold text-blue-600 dark:text-blue-400">{person.jobTitle}</p>
          <p className="mt-2 text-slate-600 dark:text-slate-300 leading-relaxed">{trainer.headline}</p>
          {trainer.links && trainer.links.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {trainer.links.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    rel="noopener"
                    target="_blank"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {link.label}
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <Section title="Track record">
        <ul className="space-y-3">
          {trainer.trackRecord.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-slate-700 dark:text-slate-300">{item}</p>
            </li>
          ))}
        </ul>
      </Section>

      {taught.length > 0 && (
        <Section title="Courses taught">
          <ul className="grid gap-3 sm:grid-cols-2">
            {taught.map((training) => (
              <li key={training.slug}>
                <Link
                  to={trainingPath(training)}
                  className="group flex h-full items-start gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors"
                >
                  <training.icon className="w-5 h-5 mt-0.5 text-blue-600 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="block text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Stage {STAGES[training.stage].order} · {STAGES[training.stage].label}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {training.title}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Expertise, and the evidence for it">
        <ul className="space-y-4">
          {person.knowsAbout.map((entry) => {
            const technology = technologyBySlug(entry.technologySlug);
            if (!technology) return null;

            return (
              <li key={entry.technologySlug} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <Link
                  to={`/technologies/${technology.slug}/`}
                  className="font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {technology.name}
                </Link>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{entry.evidence}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      {written.length > 0 && (
        <Section title="Published work">
          <ul className="space-y-3">
            {written.map((post) => (
              <li key={post.slug}>
                <Link
                  to={blogPath(post)}
                  className="group flex items-start gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 transition-colors"
                >
                  <ArrowRight
                    className="w-4 h-4 mt-1 text-blue-600 shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="font-semibold text-slate-900 dark:text-white block">{post.title}</span>
                    <span className="text-sm text-slate-600 dark:text-slate-400">{post.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <p className="mt-12 text-sm text-slate-600 dark:text-slate-400">
        See also{' '}
        {isAuthor(person) && (
          <>
            <Link to={`/authors/${person.slug}/`} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
              {person.name}’s author profile
            </Link>{' '}
            and{' '}
          </>
        )}
        <Link to="/trainings/trainers/" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
          all DevHub trainers
        </Link>
        .
      </p>
    </PageShell>
  );
};

export default TrainerProfile;
