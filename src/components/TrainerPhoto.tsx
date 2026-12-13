import type { Person } from '../data/people';

// A trainer's headshot, or their initials until they supply one.
//
// The fallback is deliberate rather than a stock silhouette: a placeholder
// photo of someone else would be a fake (Rule 06), and a generic avatar reads
// as "profile not finished". Initials are honest and still lay out the same.

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

const TrainerPhoto = ({ person, className = '' }: { person: Person; className?: string }) => {
  const photo = person.trainer?.photo;

  if (photo) {
    return (
      <img
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        className={`object-cover bg-slate-200 dark:bg-slate-800 ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={`${person.name} (photo to come)`}
      className={`flex items-center justify-center bg-gradient-to-br from-blue-600 to-cyan-500 text-white font-bold select-none ${className}`}
    >
      {initials(person.name)}
    </div>
  );
};

export default TrainerPhoto;
