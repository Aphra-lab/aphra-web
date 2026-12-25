/** Where the demonstration counter starts (see hooks/useBottlesSold.ts). */
export const BOTTLES_SOLD = 450;

/** Partenaires has no page yet: the menu shows it without a link. */
export const MENU_ITEMS = [
  { label: 'Accueil', to: '/' },
  { label: 'Technique', to: '/technique' },
  { label: 'Recettes', to: '/recettes' },
  { label: 'The Brand', to: '/the-brand' },
  { label: 'Partenaires', to: null },
  { label: 'Contact', to: '/contact' },
] as const;
