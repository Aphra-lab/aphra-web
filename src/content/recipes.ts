// Recipe copy as written in Clément's site plan (PLAN_SITE.pdf, 4 December
// 2026). Draft content: the final texts will replace it.

export interface Marker {
  label: string;
  value: number;
}

export interface SiteRecipe {
  slug: string;
  name: string;
  tagline: string;
  volume: string;
  degree: string;
  ingredients: readonly string[];
  clarification: string;
  markersTitle: string;
  markers: readonly Marker[];
  bottle: string;
  face: string;
}

const markers = (values: readonly number[]): Marker[] =>
  ['Acidité', 'Sucrosité', 'Amertume', 'Rondeur', 'Fraîcheur'].map(
    (label, i) => ({ label, value: values[i] }),
  );

export const MARKER_MAX = 5;

export const SITE_RECIPES: readonly SiteRecipe[] = [
  {
    slug: 'gin-concombre',
    name: 'Gin concombre',
    tagline: 'fraîcheur végétale',
    volume: '0,75L',
    degree: '14% vol.',
    ingredients: [
      'gin',
      'liqueur de plantes',
      'concombre',
      'menthe',
      'citron vert',
    ],
    clarification: 'lait de coco',
    markersTitle: 'végétal, herbacé',
    markers: markers([4, 2, 2, 3, 5]),
    bottle: '/images/bouteille-gin-concombre.webp',
    face: '/images/visage-1.webp',
  },
  {
    slug: 'rhum-ananas',
    name: 'Rhum ananas',
    tagline: 'gourmandise exotique',
    volume: '0,75L',
    degree: '15% vol.',
    ingredients: ['rhum', 'ananas', 'mangue', 'citron vert', "sirop d'épices"],
    clarification: 'lait de coco',
    markersTitle: 'végétal, herbacé',
    markers: markers([4, 2, 2, 3, 5]),
    bottle: '/images/bouteille-rhum-ananas.webp',
    face: '/images/visage-2.webp',
  },
  {
    slug: 'calva-cafe',
    name: 'Calva café',
    tagline: 'réconfort torréfié',
    volume: '0,75L',
    degree: '14% vol.',
    ingredients: [
      'vodka',
      'calvados',
      'orange',
      'citron',
      'café',
      "sirop d'épices",
    ],
    clarification: 'lait de soja',
    markersTitle: 'végétal, herbacé',
    markers: markers([4, 2, 2, 3, 5]),
    bottle: '/images/bouteille-calva-cafe.webp',
    face: '/images/visage-3.webp',
  },
  {
    slug: 'vodka-tomate',
    name: 'Vodka tomate',
    tagline: 'curiosité épicée',
    volume: '0,75L',
    degree: '13% vol.',
    ingredients: [
      'vodka',
      'tomate',
      'poivron',
      'céleri',
      'piment',
      'condiments',
    ],
    clarification: 'lait de soja',
    markersTitle: 'sapide, piquant',
    markers: markers([3, 1, 1, 3, 3]),
    bottle: '/images/bouteille-vodka-tomate.webp',
    face: '/images/visage-4.webp',
  },
];

export function findRecipe(slug: string | undefined) {
  return SITE_RECIPES.find((recipe) => recipe.slug === slug);
}
