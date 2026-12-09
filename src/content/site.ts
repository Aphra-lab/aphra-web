/** Bottles sold, as shown on the site plan until the real count is wired. */
export const BOTTLES_SOLD = 450;

/** Partenaires has no page yet: the menu shows it without a link. */
export const MENU_ITEMS = [
  { label: 'Accueil', to: '/' },
  { label: 'Technique', to: '/technique' },
  { label: 'Recettes', to: '/recettes' },
  { label: 'Partenaires', to: null },
  { label: 'Contact', to: '/contact' },
] as const;
