import { posts } from './blog';

// Real people who publish under their own name on this site.
//
// Phase 11 rule 06: never invent an author. No "Editorial Team" byline stands
// in for a person, and nobody is listed here who has not agreed to appear —
// the name, photo and professional profile become public, so that is the
// person's own decision rather than a marketing one.
//
// Phase 11 step 02 also requires ONE canonical public name and title per
// person. The blog front matter currently carries two different titles for the
// same author ("Founder, Developers Hub Sdn Bhd" on two posts, "Managing
// Director" on a third). The canonical value lives here; the posts should be
// reconciled against it rather than the other way round.
//
// `sameAs` stays empty until Phase 07 verifies ownership of each profile:
// admin access, publicly visible, and genuinely the same person. Unverified
// profile links are a risk, not an identity signal.

export interface Person {
  slug: string;
  /** Canonical public name. Never varies between articles. */
  name: string;
  /** Canonical job title. One value, used everywhere. */
  jobTitle: string;
  /** Professional bio — what this person does, not a personality sketch. */
  bio: string;
  /**
   * Areas of expertise. Phase 11 step 05: every entry needs at least one piece
   * of evidence — an article written, a project worked on, training delivered,
   * or actual job responsibility. Technology slugs resolve to Technology
   * entities so `knowsAbout` can reference them by @id rather than as strings.
   */
  knowsAbout: { technologySlug: string; evidence: string }[];
  /**
   * Present only for people registered with DevHub as trainers. A trainer is
   * the SAME Person entity as an author — one @id, one canonical name and
   * title — with a second public page at /trainings/trainers/<slug>/.
   */
  trainer?: TrainerProfile;
  contentUpdated: string;
}

export interface TrainerPhoto {
  /**
   * Stable, unhashed public path: /images/trainers/<slug>.jpg.
   *
   * It lives in public/ (copied verbatim, never fingerprinted) so the URL
   * never changes between builds — campaign emails embed it by absolute URL,
   * and an email already sent cannot be edited. Replace the file in place;
   * never rename it. JPEG, because Outlook and several webmail clients render
   * neither WebP nor AVIF. Square, 800×800 where the source allows; never
   * upscaled. EXIF is stripped on export (no camera or location metadata).
   */
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface TrainerProfile {
  /** One line for the listing card: what this trainer is credible on. */
  headline: string;
  /**
   * Courses this person teaches. Stored here only; `trainersForTraining()` is
   * the reverse lookup, so the two directions cannot drift.
   */
  trainingSlugs: string[];
  /**
   * Checkable facts only — Rule 06. Each line must be something a sceptical
   * reader could verify: a repo, a package count, a system in production.
   */
  trackRecord: string[];
  /** Omitted until the person supplies one; the page shows initials instead. */
  photo?: TrainerPhoto;
  /**
   * Visible profile links. Kept OUT of the schema `sameAs` until Phase 07
   * verifies ownership; listing a link for readers is not an identity claim.
   */
  links?: { label: string; url: string }[];
}

export const PEOPLE: Person[] = [
  {
    slug: 'nasrul-hazim',
    name: 'Nasrul Hazim',
    jobTitle: 'Founder and Managing Director',
    bio:
      'Nasrul Hazim founded Developers Hub Sdn Bhd in 2020 and leads its engineering and training work. He builds Laravel systems for Malaysian businesses, maintains open-source PHP packages, and teaches the courses DevHub runs on modern PHP, Laravel and AI-augmented development.',
    knowsAbout: [
      {
        technologySlug: 'laravel',
        evidence: 'Teaches the Laravel & Livewire and Claude Code + MCP with Laravel courses; Laravel is the stack behind DevHub client work.',
      },
      {
        technologySlug: 'php',
        evidence: 'Teaches the Modern PHP course on OOP, SOLID and design patterns; maintains open-source PHP packages.',
      },
      {
        technologySlug: 'docker',
        evidence: 'Teaches the Docker & Container Fundamentals course; containerises DevHub client deployments.',
      },
      {
        technologySlug: 'claude-code',
        evidence: 'Author of "The Universal AI Coding Agent Formula"; teaches three courses covering AI-augmented development.',
      },
    ],
    trainer: {
      photo: {
        src: '/images/trainers/nasrul-hazim.jpg',
        width: 672,
        height: 672,
        alt: 'Nasrul Hazim, Founder and Managing Director of Developers Hub Sdn Bhd',
      },
      headline: 'Teaches the PHP, Laravel, Docker and AI-augmented development courses from systems he runs in production.',
      trainingSlugs: [
        'modern-php',
        'docker-fundamentals',
        'laravel-livewire',
        'augmented-developer',
        'claude-code-mcp-laravel',
        'ai-augmented-architecture',
      ],
      // Every line below is already stated elsewhere on this site (the
      // trainings catalogue proof points and the people/technology evidence).
      // Keep it that way: a new claim goes in only with its evidence.
      trackRecord: [
        'Founded Developers Hub Sdn Bhd in 2020 and leads its engineering and training work.',
        'Maintains 20+ open-source Laravel packages.',
        'Has published 30+ Claude skills; every Augmented Developer demo runs from his own production repositories.',
        'Runs 47 MCP tools in production, with agents reading real system state and writes behind a human gate.',
        'Runs Keycloak-based SSO and central identity in production on a university-scale IAM platform.',
        'Runs 60+ repositories on written architecture conventions.',
        'Wrote the three companion ebooks behind the Modern PHP course: OOP in PHP, SOLID Principles in PHP and Design Patterns in PHP.',
      ],
    },
    contentUpdated: '2026-12-13',
  },
  {
    slug: 'zulfaizal-azly',
    name: 'Zulfaizal Azly',
    jobTitle: 'Digital Marketing, Developers Hub Sdn Bhd',
    bio:
      'Zulfaizal Azly has experience in business analysis and digital marketing. He also works with Laravel and explores practical ways to use AI in software projects.',
    knowsAbout: [
      {
        technologySlug: 'claude-code',
        evidence:
          'Author of "CLAUDE.md - A Practical Framework for Building Better Claude Code Projects", on structuring project context for Claude Code.',
      },
      {
        technologySlug: 'laravel',
        evidence: 'Builds software with Laravel and has worked on projects built on it.',
      },
    ],
    contentUpdated: '2026-09-29',
  },
  {
    // Everything below is taken from Wan Amra's own site,
    // https://wanamra.laravel.cloud (read 13 Dec 2026), plus her DevHub role.
    // Nothing is added that her site does not state.
    slug: 'wan-amra',
    name: 'Wan Amra',
    jobTitle: 'Associate Trainer, Developers Hub Sdn Bhd',
    bio:
      'Wan Amra is a Laravel-focused software engineer and system integrator in Malaysia, and an associate trainer with Developers Hub. Her work covers Laravel application development, system integration and product delivery on operational platforms for parking, fuel management and business licensing.',
    knowsAbout: [
      {
        technologySlug: 'laravel',
        evidence:
          'Built the Laravel platforms in her published case studies: an enterprise parking platform, an RFID fueling integration and a multi-agency digital licensing platform.',
      },
      {
        technologySlug: 'php',
        evidence: 'Software engineer on an enterprise parking platform built with Laravel, PHP and MySQL.',
      },
    ],
    trainer: {
      photo: {
        src: '/images/trainers/wan-amra.jpg',
        width: 800,
        height: 800,
        alt: 'Wan Amra, Associate Trainer at Developers Hub Sdn Bhd',
      },
      headline:
        'Laravel engineer and system integrator who has delivered integration-heavy platforms for parking, fuel management and business licensing.',
      // Set once the course she teaches has a page in trainings.ts.
      trainingSlugs: [],
      trackRecord: [
        'Software Engineer and System Integrator on an enterprise parking platform built with Laravel, PHP, MySQL and REST APIs (2024).',
        'Software Engineer and Integration Lead on an RFID-based fueling integration for an enterprise fuel management system (2023).',
        'Software Engineer and Product Delivery Lead on a multi-module, multi-agency digital licensing platform, covering system integration, data migration and a payment gateway (2024).',
        'Publishes engineering case studies and essays on maintainable Laravel and AI-assisted development.',
      ],
      links: [
        { label: 'wanamra.laravel.cloud', url: 'https://wanamra.laravel.cloud/' },
        { label: 'Engineering case studies', url: 'https://wanamra.laravel.cloud/engineering' },
      ],
    },
    contentUpdated: '2026-12-13',
  },
];

/**
 * People with at least one published post. Only they get an /authors/ page:
 * the authors hub says everything on the site carries its writer's name, so a
 * trainer who has not written here is not listed there.
 */
export const AUTHORS = PEOPLE.filter((person) => posts.some((post) => post.author === person.name));

export const isAuthor = (person: Pick<Person, 'name'>) => AUTHORS.some((author) => author.name === person.name);

/** People registered with DevHub as trainers, in listing order. */
export const TRAINERS = PEOPLE.filter(
  (person): person is Person & { trainer: TrainerProfile } => Boolean(person.trainer),
);

export const trainerBySlug = (slug: string) => TRAINERS.find((person) => person.slug === slug);

/** Reverse lookup over `TrainerProfile.trainingSlugs`. */
export const trainersForTraining = (trainingSlug: string) =>
  TRAINERS.filter((person) => person.trainer.trainingSlugs.includes(trainingSlug));

/** Trailing slash included — rule C4 allows no redirect hops. */
export const trainerPath = (person: Pick<Person, 'slug'>) => `/trainings/trainers/${person.slug}/`;

/**
 * The page that describes a person: their author profile if they write here,
 * otherwise their trainer profile. The @id stays ID.person either way — it is
 * an identifier, and changing it would break entity identity.
 */
export const profilePath = (person: Person) =>
  isAuthor(person) || !person.trainer ? `/authors/${person.slug}/` : trainerPath(person);

export const personBySlug = (slug: string): Person | undefined =>
  PEOPLE.find((person) => person.slug === slug);

/** Matches a blog post's free-text `author` field to a Person entity. */
export const personByName = (name: string): Person | undefined =>
  PEOPLE.find((person) => person.name === name);
