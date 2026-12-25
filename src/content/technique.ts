// The three technique screens of the site plan. The plan has no text on them
// yet: each shows its title and its engraving.

export interface TechniqueTopic {
  slug: 'histoire' | 'specificites' | 'procede';
  title: string;
  image: string;
  alt: string;
  width: number;
  height: number;
}

export const TECHNIQUE_TOPICS: readonly TechniqueTopic[] = [
  {
    slug: 'histoire',
    title: 'Histoire',
    image: '/images/technique-histoire.webp',
    alt: 'Gravure : une pile de vieux livres, le premier ouvert.',
    width: 893,
    height: 833,
  },
  {
    slug: 'specificites',
    title: 'Spécificités',
    image: '/images/technique-specificites.webp',
    alt: 'Gravure : un entonnoir de filtration posé sur une fiole, comme un sablier.',
    width: 567,
    height: 1085,
  },
  {
    slug: 'procede',
    title: 'Procédé',
    image: '/images/technique-procede.webp',
    alt: 'Gravure : un alambic de laboratoire, un ballon et une fiole sur leur support.',
    width: 800,
    height: 992,
  },
];

export function findTopic(slug: string | undefined) {
  return TECHNIQUE_TOPICS.find((topic) => topic.slug === slug);
}
