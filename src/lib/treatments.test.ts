import { describe, expect, it } from 'vitest';
import { formatTreatmentPrice, priceListValidFrom, treatmentOfferings } from './treatments';
import { salon, whatsappUrl } from './salon';

describe('Treatment price list', () => {
  it('is valid from 1 February 2026', () => {
    expect(priceListValidFrom).toBe('2026-02-01');
  });

  it.each([
    ['Powderbrows', 'Nieuwe behandeling', 32500],
    ['Powderbrows', 'Bijwerken na 6 maanden', 5000],
    ['Powderbrows', 'Bijwerken na 1 jaar', 10000],
    ['Powderbrows', 'Bijwerken na 1,5 jaar', 15000],
    ['Powderbrows', 'Bijwerken na 2 jaar', 20000],
    ['Cupping', 'Benen en billen', 5000],
    ['Cupping', 'Armen los', 3000],
    ['Cupping', 'Buik en zijrolletjes', 3000],
    ['Cupping', 'Rug', 5000],
    ['Schoonheidsbehandeling', '45 minuten', 4500],
    ['Schoonheidsbehandeling', '60 minuten', 5500],
    ['Massage', 'Massage van 25 minuten', 3000],
    ['Massage', 'Massage van 50 minuten', 5500],
    ['Wenkbrauw shaping', 'Wenkbrauwen verven en shapen', 1250],
    ['Wimperlifting', 'Wimperlifting inclusief verven', 3750],
  ])('%s: %s costs %i cents', (name, label, cents) => {
    expect(treatmentOfferings.find(item => item.name === name)?.prices.find(price => price.label === label)?.cents).toBe(cents);
  });

  it('charges the new-treatment price after 2.5 years', () => {
    expect(treatmentOfferings.find(item => item.name === 'Powderbrows')?.note).toBe('Na 2,5 jaar geldt de prijs van een nieuwe behandeling.');
  });

  it('offers 45 minutes including eyebrow tinting and shaping', () => {
    const option = treatmentOfferings.find(item => item.name === 'Schoonheidsbehandeling')?.prices.find(price => price.minutes === 45);
    expect(option?.cents).toBe(4500);
    expect(option?.includes).toEqual(['wenkbrauwen verven', 'wenkbrauwen shapen']);
  });

  it('offers 60 minutes including eyebrows and a face and décolleté massage', () => {
    const option = treatmentOfferings.find(item => item.name === 'Schoonheidsbehandeling')?.prices.find(price => price.minutes === 60);
    expect(option?.cents).toBe(5500);
    expect(option?.includes).toEqual(['wenkbrauwen verven', 'wenkbrauwen shapen', 'massage van het gezicht en decolleté']);
  });

  it('includes one free treatment in the six-treatment cupping course', () => {
    expect(treatmentOfferings.find(item => item.name === 'Cupping')?.note).toBe('Kuur van 6 behandelingen, 1 gratis.');
  });

  it.each([[32500, '€ 325'], [1250, '€ 12,50'], [3750, '€ 37,50']])('formats %i cents in Dutch', (cents, formatted) => {
    expect(formatTreatmentPrice(cents).replace(/\u00a0/g, ' ')).toBe(formatted);
  });

  it.each(treatmentOfferings)('books $name with the central WhatsApp number and chosen treatment', ({ name }) => {
    const url = new URL(whatsappUrl(salon.whatsapp, name) || 'https://invalid.example');
    expect(url.origin + url.pathname).toBe('https://wa.me/31622863731');
    expect(url.searchParams.get('text')).toBe(`Hallo Michele! Ik wil graag een afspraak maken voor ${name}.`);
  });
});