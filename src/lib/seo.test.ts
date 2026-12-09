import { describe, it, expect } from 'vitest';
import { salonSchema } from './seo';
import { treatmentOfferings } from './treatments';

const schema = salonSchema('test');
const offers = schema.hasOfferCatalog.itemListElement;
const priceOf = (name: string) => offers.find(offer => offer.name === name)?.price;

describe('Salon structured data', () => {
  it('lists exactly the prices shown in the price list', () => {
    expect(offers).toHaveLength(treatmentOfferings.reduce((total, item) => total + item.prices.length, 0));
    expect(priceOf('Powderbrows: Nieuwe behandeling')).toBe('325.00');
    expect(priceOf('Wenkbrauw shaping: Wenkbrauwen verven en shapen')).toBe('12.50');
    expect(priceOf('Wimperlifting inclusief verven')).toBe('37.50');
    expect(priceOf('Schoonheidsbehandeling: 60 minuten')).toBe('55.00');
  });
  it('gives the Wednesday evening its own opening interval and skips the closed weekend', () => {
    const hours = schema.openingHoursSpecification;
    expect(hours.filter(row => row.dayOfWeek === 'Wednesday').map(row => `${row.opens}-${row.closes}`)).toEqual(['09:00-14:00', '19:00-22:00']);
    expect(hours.some(row => row.dayOfWeek === 'Saturday' || row.dayOfWeek === 'Sunday')).toBe(false);
  });
  it('contains no review, rating or e-mail claims', () => {
    expect(JSON.stringify(schema)).not.toMatch(/aggregateRating|"review"|"email"/);
  });
});
