/** The four moon faces Clément drew on the site plan, one per recipe. */
export const FACES = {
  sourire: { src: '/images/visage-sourire.webp', width: 391, height: 400 },
  'clin-d-oeil': {
    src: '/images/visage-clin-d-oeil.webp',
    width: 388,
    height: 398,
  },
  surprise: { src: '/images/visage-surprise.webp', width: 397, height: 405 },
  langue: { src: '/images/visage-langue.webp', width: 389, height: 424 },
} as const;

export type FaceName = keyof typeof FACES;
