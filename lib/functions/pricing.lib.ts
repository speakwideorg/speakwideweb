/**
 * Client-facing rate helpers.
 *
 * Plan prices from the API are interpreter base rates. Clients pay the base
 * rate plus a 20% service markup (backend RateModel.CLIENT_MARKUP), and the
 * platform fee is added on top of that at checkout. These helpers are for
 * display only: checkout totals always come from the backend.
 */
export const clientRateMarkup = 1.2;

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const toClientHourlyRate = (rate?: number | string | null): number => {
  const value = Number(rate);
  if (!Number.isFinite(value) || value <= 0) return 0;
  return round2(value * clientRateMarkup);
};

export const formatHourlyRate = (amount?: number | null): string => {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return '';
  return `$${Number.isInteger(value) ? value : value.toFixed(2)}/hr`;
};

export const platformFeeNote = 'A 5% platform fee is added at checkout.';
