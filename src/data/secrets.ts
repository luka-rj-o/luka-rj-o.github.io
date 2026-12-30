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
  gallery?: SecretGalleryPhoto[];
}

export const SECRET_TILES: SecretTile[] = [
  {
    id: 'track-days',
    unlockLabel: 'STACK ×2',
    title: 'Trackside Motorsport',
    image: './media/personal/lmp-zignyl.webp',
    alt: 'Panning trackside photograph of an LMP prototype race car',
    story:
      'Most weekends around racing mean either driving UW Formula Electric car #226 or hanging over a catch fence shooting panning frames of endurance prototypes at speed. Seeing real suspension setups and aero under load makes the FEA work click.',
    note: 'Endurance panning & UW Formula Electric · #226',
    gallery: [
      {
        src: './media/personal/lmp-zignyl.webp',
        alt: 'LMP prototype panning shot',
        caption: 'High-speed panning frame — black & green LMP entry.',
      },
      {
        src: './media/personal/lmp-red.webp',
        alt: 'Red endurance prototype rounding apex',
        caption: 'Apex elevation angle tracking braking & entry load.',
      },
      {
        src: './media/personal/lmp-orange.webp',
        alt: 'Orange prototype exiting curb',
        caption: 'Full-kerb exit at golden hour.',
      },
      {
        src: './media/about/fsae-track.webp',
        alt: 'Lukas driving UW Formula Electric car on track',
        caption: 'Behind the wheel of Waterloo Formula Electric on test day.',
      },
    ],
  },
  {
    id: 'slalom-lake',
    unlockLabel: 'STACK ×3',
    title: 'Slalom & Lake Days',
    image: './media/personal/waterski.webp',
    alt: 'Lukas carving on a slalom waterski throwing a tall spray wall',
    story:
      'When the CAD laptop shuts in the summer, the favourite place to be is behind a ski boat cutting early-morning glass. Slalom skiing scratches the exact same itch as motorsport — timing, edge grip, and committing to the turn.',
    note: 'Ontario summers · Slalom skiing & basketball',
    gallery: [
      {
        src: './media/personal/waterski.webp',
        alt: 'Slalom waterski spray wall',
        caption: 'Hard cut off the wake on calm morning water.',
      },
      {
        src: './media/about/cliff.webp',
        alt: 'Lukas overlooking bright blue ocean water from a coastal trail',
        caption: 'Coastal hike chasing clean lines off the water too.',
      },
    ],
  },
  {
    id: 'travel-night',
    unlockLabel: 'STACK ×4',
    title: 'Travel & Night Street',
    image: './media/personal/italy-coast.webp',
    alt: 'Italian coastal town curving around turquoise bay',
    story:
      'Outside engineering labs I shoot digital and 35mm film — colourful coastal towns during the day, warm neon signs and slow-shutter carousels once the sun drops. Photography keeps my eye sharp for proportion, light, and restraint.',
    note: 'Italy & 35mm dusk frames',
    gallery: [
      {
        src: './media/personal/italy-coast.webp',
        alt: 'Italian coastal hillside town',
        caption: 'Late-afternoon light across the Ligurian coast.',
      },
      {
        src: './media/personal/night-carousel.webp',
        alt: 'Slow-shutter night carousel glowing warmly',
        caption: 'Night carousel motion study.',
      },
      {
        src: './media/personal/night-hotel.webp',
        alt: 'Glowing vintage hotel signs down a narrow European alley',
        caption: 'Warm tungsten & green neon after dark.',
      },
      {
        src: './media/personal/italy-street.webp',
        alt: 'Sunlit narrow street framed by pastel facades',
        caption: 'Warm evening corridor in Italy.',
      },
      {
        src: './media/personal/pisa.webp',
        alt: 'Lukas beside the Leaning Tower of Pisa',
        caption: 'Quick structural stability inspection in Pisa.',
      },
    ],
  },
  {
    id: 'cad-mode',
    unlockLabel: 'HUE+NLK / FSAE+CNC',
    title: 'Off-Duty & Wireframe Mode',
    image: './media/personal/harbor-forklift.webp',
    alt: 'Yellow industrial forklift parked at a Mediterranean harbor',
    story:
      'You paired two flagship builds on the Target Plinth! Blueprint wireframe mode is now unlocked in the gantry toolbar above — plus a couple off-duty frames from between co-ops.',
    note: 'Design. Build. Test. Repeat.',
    gallery: [
      {
        src: './media/personal/harbor-forklift.webp',
        alt: 'Harbor forklift against masts and yellow warehouse',
        caption: 'Cannot stop taking photos of well-worn machinery.',
      },
      {
        src: './media/personal/range.webp',
        alt: 'Lukas smiling at an indoor shooting range',
        caption: 'Unwinding off-duty during co-op.',
      },
      {
        src: './media/brand/hero-e7.webp',
        alt: 'University of Waterloo Engineering 7 glass building on film at dusk',
        caption: 'UW Engineering 7 shot on 35mm film at dusk.',
      },
      {
        src: './media/huedini/outline.webp',
        alt: 'Fine-line CAD wireframe of Hue-Dini gantry robot',
        caption: 'Stripped back to the raw CAD skeleton.',
      },
    ],
  },
];
