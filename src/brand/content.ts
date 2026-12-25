// The words of BRANDBOOK_APHRA.pdf (Clément Lalay), with its few misspellings
// corrected. Left out on purpose: "C'est bon pour la santé" (forbidden for an
// alcohol), the dates and restaurants of the sample posters, the invented
// figures of the sample Instagram account, and the "Confidentiel" mention.

export const LOGOTYPE = [
  'Le logotype Aphra s’inspire directement de l’époque d’Aphra Behn, prolifique dramaturge et romancière anglaise. Ce logotype est fabriqué à partir d’une typographie du XVIIe siècle, Broadsheet Family.',
  'De légères modifications sont apportées pour que celle-ci se transforme en logotype. Une approche réduite pour que celui-ci soit plus compact. Les angles sont affinés, arrondis davantage.',
] as const;

export const LOGOMARK =
  'Le logomark d’Aphra représente une illustration simplifiée d’Aphra Behn. Un visage, un symbole permettant à la marque d’être reconnaissable. Aphra Behn a été pionnière dans la découverte du Milk Punch. N’en est pas l’inventrice mais celle qui l’a déployé.';

export const PROTECTION =
  'En principe, cette zone est délimitée pour qu’aucun autre élément n’entre dans cette zone. Elle permet de respecter la lisibilité du logotype. Dans le cas présent elle correspond à la moitié de la surface du logomark.';

export const VARIANTS =
  'Un symbole qui va pouvoir se déployer au sein de pas mal de déclinaisons du logotype.';

export const OPACITIES = [
  'Ce logomark, pouvant s’apparenter à un visage « lunaire », pourra aussi être utilisé selon différentes opacités.',
  'Ces opacités sont définies par différentes intensités gustatives, une échelle de puissance en bouche. On pourra les retrouver sur différents supports de communication, tel que le packaging.',
] as const;

export const COLOURS = [
  { hex: '#000000', cmyk: '91 79 62 97', rgb: '0 0 0', token: 'black' },
  { hex: '#374036', cmyk: '68 49 63 61', rgb: '55 64 54', token: 'ink' },
  { hex: '#29896f', cmyk: '80 24 63 7', rgb: '41 137 111', token: 'green' },
  { hex: '#f59e14', cmyk: '0 44 94 0', rgb: '246 159 20', token: 'yellow' },
  { hex: '#a35b1a', cmyk: '27 65 98 21', rgb: '164 92 26', token: 'brown' },
  { hex: '#dd2414', cmyk: '4 95 100 1', rgb: '221 37 20', token: 'red' },
] as const;

export const TYPE_MAIN =
  'Typographie qui reprend les codes de l’identité graphique de la marque. Choisir une mono donne sens à moderniser de vieilles références. Elle apporte un côté digital mais elle nous donne également une dimension littéraire.';

export const TYPE_TEXT =
  'On choisira la même typographie pour le texte courant, la différence est que l’on utilisera celle du texte courant uniquement en bas de casse. À l’image de son produit, cette identité graphique est une complexité simple.';

export const FACES_TEXT = [
  'Reprise du visage d’Aphra Behn et déclinaison dans plusieurs expressions de visage.',
  'Référence humoristique à plusieurs expressions que peuvent provoquer l’ingestion de nouveaux goûts.',
  'Ces visages font également référence aux illustrations du XVIIe siècle, on représentait des plantes avec des visages humains, sous plusieurs expressions.',
] as const;

export const ELEMENTS =
  'Quelques éléments graphiques permettant d’enrichir davantage l’identité visuelle. Des éléments faisant référence au domaine du laboratoire. Quelques schémas, prises de note et diverses formes.';

export const CELERY =
  'Ceci est une branche de céleri branche, ingrédient essentiel pour l’élaboration de la recette Vodka/tomate. Le céleri branche est apparu dans les années 1800 lorsque le printemps a sonné. On peut superposer la typographie manuscrite sur la typographie machine à écrire pour créer un contraste graphique intéressant, vous ne pensez pas ?';

export const THEMES = {
  botanique: {
    title: 'Botanique',
    text: 'Un univers visuel de plante, de botanique très marqué. Montrer l’importance qu’ont les plantes à travers ce produit, et vice versa.',
    photos: [
      'Des feuilles et des fleurs en suspension dans l’eau.',
      'Du céleri derrière une vitre embuée.',
      'Un arum vert sur fond noir.',
      'Une fleur d’ail à la tige enroulée.',
    ],
  },
  hedonisme: {
    title: 'Hédonisme',
    text: 'Partager, créer et comprendre le plaisir qu’offre la marque. Éviter toute forme de souffrance.',
    photos: [
      'Quatre mains tiennent des petites tasses.',
      'Une longue tablée dans l’herbe, vue de haut.',
      'Un homme penché dans un massif de grandes feuilles.',
      'Une grappe de raisin approchée d’une bouche.',
    ],
  },
  naturel: {
    title: 'Naturel',
    text: 'Des angles naturels venant faire ressortir toute la puissance visuelle que la nature peut offrir. Permettant d’imaginer une odeur rien qu’au sens visuel.',
    photos: [
      'Des algues dans la lumière.',
      'Une eau verte pleine de bulles.',
      'Du romarin en gros plan.',
      'Une feuille de nénuphar géant.',
    ],
  },
  artistique: {
    title: 'Artistique',
    text: 'Une présence humaine qui vient s’emparer de cette ambiance naturelle pour la digitaliser, la sublimer par une touche de fantaisie.',
    photos: [
      'Des raisins pris dans des bulles.',
      'Un bouquet derrière un verre strié.',
      'Des feuilles déformées par un verre cannelé.',
      'Des fleurs rouges dans une boîte de verre.',
    ],
  },
} as const;

export type ThemeName = keyof typeof THEMES;

export const LAYOUT =
  'Proposition de mise en page, avec reprise de couleur, imagerie, ajout d’éléments graphiques.';

export const SOCIAL =
  'Mises en situation de tous les éléments sur un canal de diffusion et de communication. Sous forme de post, évènement, story.';
