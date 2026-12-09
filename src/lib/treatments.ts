import brows from '@/assets/brows-lashes.jpg';
import skincare from '@/assets/skincare.jpg';
import cupping from '@/assets/cupping.jpg';

export const treatments = [
  { name: 'Powderbrows', description: 'Voor mooi gevormde wenkbrauwen met een zachte, poederachtige uitstraling.', image: brows, imageClass: 'image-brows', alt: 'Close-up van een vol gevormde, verzorgde wenkbrauw', price: '', duration: '' },
  { name: 'Wimperlifting', description: 'Voor een natuurlijke lift van de eigen wimpers en een frisse, open blik.', image: brows, imageClass: 'image-lashes', alt: 'Close-up van een oog met gelifte, donkere wimpers', price: '', duration: '' },
  { name: 'Wenkbrauw shaping', description: 'Het professioneel modelleren en verzorgen van wenkbrauwen, passend bij de gezichtsvorm.', image: brows, imageClass: 'image-shaping', alt: 'Close-up van een strak gevormde wenkbrauw boven een oog', price: '', duration: '' },
  { name: 'Skincare', description: 'Persoonlijke huidverzorgende behandelingen voor een frisse en verzorgde uitstraling.', image: skincare, imageClass: '', alt: 'Vrouw met een handdoek om het haar krijgt met een kwast een gezichtsmasker aangebracht', price: '', duration: '' },
  { name: 'Cupping', description: 'Een behandeling met cups, gericht op ontspanning en verzorging.', image: cupping, imageClass: '', alt: 'Behandelaar plaatst een glazen cup op de rug van een vrouw op een behandeltafel', price: '', duration: '' },
];

export const priceListValidFrom = '2026-02-01';

export type TreatmentPrice = { label: string; cents: number; minutes?: number; includes?: string[]; description?: string };
export type TreatmentOffering = {
  name: string;
  description: string;
  image: string;
  imageClass: string;
  alt: string;
  prices: TreatmentPrice[];
  note?: string;
};

// Keep gallery content independent of the price list so its existing filters and images stay unchanged.
export const treatmentOfferings: TreatmentOffering[] = treatments.map(item => {
  switch (item.name) {
    case 'Powderbrows':
      return { ...item, prices: [
        { label: 'Nieuwe behandeling', cents: 32500 },
        { label: 'Bijwerken na 6 maanden', cents: 5000 },
        { label: 'Bijwerken na 1 jaar', cents: 10000 },
        { label: 'Bijwerken na 1,5 jaar', cents: 15000 },
        { label: 'Bijwerken na 2 jaar', cents: 20000 },
      ], note: 'Na 2,5 jaar geldt de prijs van een nieuwe behandeling.' };
    case 'Wimperlifting':
      return { ...item, prices: [{ label: 'Wimperlifting inclusief verven', cents: 3750 }] };
    case 'Wenkbrauw shaping':
      return { ...item, prices: [{ label: 'Wenkbrauwen verven en shapen', cents: 1250 }] };
    case 'Skincare':
      return { ...item, name: 'Schoonheidsbehandeling', prices: [
        { label: '45 minuten', minutes: 45, cents: 4500, includes: ['wenkbrauwen verven', 'wenkbrauwen shapen'], description: 'Inclusief wenkbrauwen verven en shapen.' },
        { label: '60 minuten', minutes: 60, cents: 5500, includes: ['wenkbrauwen verven', 'wenkbrauwen shapen', 'massage van het gezicht en decolleté'], description: 'Inclusief wenkbrauwen verven en shapen en een massage van het gezicht en decolleté.' },
      ] };
    case 'Cupping':
      return { ...item, prices: [
        { label: 'Benen en billen', cents: 5000 },
        { label: 'Armen los', cents: 3000 },
        { label: 'Buik en zijrolletjes', cents: 3000 },
        { label: 'Rug', cents: 5000 },
      ], note: 'Kuur van 6 behandelingen, 1 gratis.' };
    default:
      return { ...item, prices: [] };
  }
});

treatmentOfferings.push({
  name: 'Massage',
  description: 'Een moment van ontspanning voor jezelf.',
  image: cupping,
  imageClass: '',
  alt: 'Vrouw ligt ontspannen op een behandeltafel terwijl haar rug wordt behandeld',
  prices: [
    { label: 'Massage van 25 minuten', cents: 3000 },
    { label: 'Massage van 50 minuten', cents: 5500 },
  ],
});

export function formatTreatmentPrice(cents: number) {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency', currency: 'EUR',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}