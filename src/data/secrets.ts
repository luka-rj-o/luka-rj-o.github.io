export interface SecretGalleryPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface SecretTile {
  id: string;
  unlockLabel: string;
  title: string;
  image: string;
  alt: string;
  story: string;
  note?: string;
  action?: 'nema-tada';
  gallery?: SecretGalleryPhoto[];
}

export const SECRET_TILES: SecretTile[] = [
  {
    id: 'track-days',
    unlockLabel: 'STACK ×2',
    title: 'A Day at COTA',
    image: './media/personal/lmp-zignyl.webp',
    alt: 'Panning photograph of a prototype race car at Circuit of the Americas',
    story:
      'Spent a day out at Circuit of the Americas in Austin watching prototype racing and practicing panning shots from the fence. Hard to beat the sound of cars coming through the esses.',
    note: 'Circuit of the Americas · Austin, TX',
    gallery: [
      {
        src: './media/personal/lmp-zignyl.webp',
        alt: 'Black and green LMP prototype panning shot at COTA',
        caption: 'Panning shot of the #18 LMP entry along the curbing.',
      },
      {
        src: './media/personal/lmp-red.webp',
        alt: 'Red endurance prototype rounding a corner at COTA',
        caption: 'High-angle frame coming into the apex.',
      },
      {
        src: './media/personal/lmp-orange.webp',
        alt: 'Orange prototype exiting a curb at COTA',
        caption: 'Exiting the corner over the red-white-blue COTA curbing.',
      },
    ],
  },
  {
    id: 'slalom-lake',
    unlockLabel: 'STACK ×3',
    title: 'Lake Days',
    image: './media/personal/waterski.webp',
    alt: 'Lukas carving on a slalom waterski',
    story:
      'Summers in Ontario usually mean getting out on the water early before the wind picks up. Still working on getting lower through the turn on a single ski.',
    note: 'Ontario summers · Slalom waterskiing',
    gallery: [
      {
        src: './media/personal/waterski.webp',
        alt: 'Slalom waterski spray wall on calm lake water',
        caption: 'Morning run before the lake got choppy.',
      },
      {
        src: './media/about/cliff.webp',
        alt: 'Lukas overlooking blue coastal water from a trail',
        caption: 'Quick stop along a coastal trail.',
      },
    ],
  },
  {
    id: 'travel-night',
    unlockLabel: 'STACK ×4',
    title: 'Travel & 35mm',
    image: './media/personal/italy-coast.webp',
    alt: 'Italian coastal town curving around turquoise water',
    story:
      'I like bringing a digital camera and a 35mm film body along when I travel: mostly coast towns, side streets, and whatever lights up once it gets dark.',
    note: 'Italy · Digital & 35mm film',
    gallery: [
      {
        src: './media/personal/italy-coast.webp',
        alt: 'Italian coastal hillside town',
        caption: 'Late afternoon along the coast in Italy.',
      },
      {
        src: './media/personal/night-carousel.webp',
        alt: 'Slow-shutter carousel lit up at night',
        caption: 'Slow-shutter carousel after dusk.',
      },
      {
        src: './media/personal/night-hotel.webp',
        alt: 'Glowing vintage hotel signs down a narrow street',
        caption: 'Old neon signs down a side street at night.',
      },
      {
        src: './media/personal/italy-street.webp',
        alt: 'Sunlit narrow street framed by pastel buildings',
        caption: 'Evening light cutting down a narrow street.',
      },
      {
        src: './media/personal/pisa.webp',
        alt: 'Lukas beside the Leaning Tower of Pisa',
        caption: 'Obligatory photo by the Leaning Tower of Pisa.',
      },
    ],
  },
  {
    id: 'nema-tada',
    unlockLabel: 'PAIR COMBO',
    title: 'NEMA "Ta-Da!" Chime',
    action: 'nema-tada',
    image: './media/personal/harbor-forklift.webp',
    alt: 'Yellow forklift parked at a harbor',
    story:
      'On the real Hue-Dini robot, we programmed the NEMA stepper motors to vibrate at note frequencies and play the Windows Ta-Da chime whenever a sort run finished. You just triggered it here, along with a few off-duty photos from between co-ops.',
    note: 'Hue-Dini V3 · Stepper audio easter egg',
    gallery: [
      {
        src: './media/personal/harbor-forklift.webp',
        alt: 'Yellow harbor forklift next to fishing nets',
        caption: 'Beat-up yellow forklift down by the harbor.',
      },
      {
        src: './media/personal/range.webp',
        alt: 'Lukas at an indoor shooting range',
        caption: 'Off-duty weekend during co-op.',
      },
      {
        src: './media/brand/hero-e7.webp',
        alt: 'University of Waterloo Engineering 7 glass building at dusk',
        caption: 'UW Engineering 7 on 35mm film at dusk.',
      },
    ],
  },
];
