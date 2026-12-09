import { salon, openingHours } from './salon';
import { treatmentOfferings } from './treatments';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Structured data is derived only from the salon and price-list modules, so search
// engines never see a price, hour or address that the page itself does not show.
export function salonSchema(description: string) {
  const homepage = salon.website;
  const address = `${salon.address}, ${salon.postalCode} ${salon.city}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BeautySalon',
    '@id': new URL('#salon', homepage).href,
    name: salon.name,
    description,
    url: homepage,
    image: new URL(salon.shareImage, homepage).href,
    telephone: `+${salon.whatsapp}`,
    sameAs: [salon.instagram],
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: salon.address,
      postalCode: salon.postalCode,
      addressLocality: salon.city,
      addressCountry: 'NL',
    },
    openingHoursSpecification: openingHours.flatMap(({ hours }, index) => {
      if (hours === 'Gesloten') return [];
      return hours.split(' en ').map(interval => {
        const [opens, closes] = interval.split(' – ');
        return { '@type': 'OpeningHoursSpecification', dayOfWeek: weekdays[index], opens, closes };
      });
    }),
    potentialAction: {
      '@type': 'ReserveAction',
      target: salon.booking,
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Behandelingen en prijzen',
      itemListElement: treatmentOfferings.flatMap(offering => offering.prices.map(price => ({
        '@type': 'Offer',
        name: price.label.startsWith(offering.name) ? price.label : `${offering.name}: ${price.label}`,
        price: (price.cents / 100).toFixed(2),
        priceCurrency: 'EUR',
        itemOffered: { '@type': 'Service', name: offering.name, description: offering.description },
      }))),
    },
  };
}
