import { DEPOSIT_RATE, DEPOSIT_THRESHOLD, TAX_RATE, getAddon, getService, getSize, selectableAddons } from '@/data/catalog';
import { DEFAULT_PRICES, type SizeTier } from '@/data/prices';

export interface PriceBook {
  get: (key: string) => number;
  pkg: (serviceId: string, sizeId: string) => number;
  from: (serviceId: string) => number;
  tier: (serviceId: string, tier: SizeTier) => number;
  addon: (addonId: string) => number | null;
  member: (sizeId: string) => number;
}

export function makePriceBook(overrides: Record<string, number>): PriceBook {
  const get = (key: string) => overrides[key] ?? DEFAULT_PRICES[key] ?? 0;
  const tier = (serviceId: string, t: SizeTier) => (getService(serviceId) ? get(`pkg.${serviceId}.${t}`) : 0);
  return {
    get,
    tier,
    pkg: (serviceId, sizeId) => tier(serviceId, getSize(sizeId).tier),
    from: (serviceId) => tier(serviceId, 'sedan'),
    addon: (addonId) => (getAddon(addonId)?.pricing === 'starting' ? get(`addon.${addonId}`) : null),
    member: (sizeId) => get(`member.${getSize(sizeId).tier}`),
  };
}

export const DEFAULT_PRICE_BOOK = makePriceBook({});

export interface EstimateLine {
  label: string;
  amount: number;
  note?: string;
}

export interface Estimate {
  lines: EstimateLine[];
  base: number;
  /** Add-ons the customer chose that are priced now (starting prices). */
  paidAddonIds: string[];
  /** Add-ons that need an assessment and custom quote; not included in the total. */
  quoteAddonIds: string[];
  addonSubtotal: number;
  subtotal: number;
  discount: number;
  taxEstimate: number;
  total: number;
  totalWithTax: number;
  deposit: number;
  includedAddons: string[];
}

const cents = (dollars: number) => Math.round(dollars * 100);
const dollars = (c: number) => c / 100;

const EMPTY: Estimate = {
  lines: [],
  base: 0,
  paidAddonIds: [],
  quoteAddonIds: [],
  addonSubtotal: 0,
  subtotal: 0,
  discount: 0,
  taxEstimate: 0,
  total: 0,
  totalWithTax: 0,
  deposit: 0,
  includedAddons: [],
};

export function buildEstimate(input: { serviceId: string; sizeId: string; addonIds: string[] }, book: PriceBook): Estimate {
  const service = getService(input.serviceId);
  if (!service) return EMPTY;
  const size = getSize(input.sizeId);
  const allowed = new Set(selectableAddons(service).map((a) => a.id));
  const chosen = [...new Set(input.addonIds)].filter((id) => allowed.has(id) && !service.includedAddons.includes(id));
  const paid = chosen.filter((id) => book.addon(id) !== null);
  const quoted = chosen.filter((id) => book.addon(id) === null);

  const base = book.pkg(service.id, size.id);
  const lines: EstimateLine[] = [{ label: `${service.name} (${size.label.toLowerCase()})`, amount: base }];
  paid.forEach((id) => lines.push({ label: getAddon(id)?.name ?? id, amount: book.addon(id) ?? 0, note: 'Starting price' }));

  const addonC = paid.reduce((sum, id) => sum + cents(book.addon(id) ?? 0), 0);
  const totalC = cents(base) + addonC;
  const taxC = Math.round(totalC * TAX_RATE);

  return {
    lines,
    base,
    paidAddonIds: paid,
    quoteAddonIds: quoted,
    addonSubtotal: dollars(addonC),
    subtotal: dollars(totalC),
    discount: 0,
    taxEstimate: dollars(taxC),
    total: dollars(totalC),
    totalWithTax: dollars(totalC + taxC),
    deposit: totalC >= cents(DEPOSIT_THRESHOLD) ? dollars(Math.round(totalC * DEPOSIT_RATE)) : 0,
    includedAddons: service.includedAddons,
  };
}

export function money(n: number): string {
  return n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
}
