// Indicative savings model used by the landing calculator.
// Replace the rates with pilot data before going live.

export const EU_BUSINESS_PRICE_EUR_KWH = 0.184; // Eurostat, non-household, H2 2025
export const GRID_INTENSITY_KG_KWH = 0.25;

export type SavingsInput = {
  monthlyBill: number;
  sites: number;
  battery: boolean;
  solar: boolean;
  ev: boolean;
};

export function computeSavings({ monthlyBill, sites, battery, solar, ev }: SavingsInput) {
  const annualSpend = monthlyBill * 12;
  const rate = Math.min(
    0.3,
    0.08 + (battery ? 0.05 : 0) + (solar ? 0.04 : 0) + (ev ? 0.03 : 0) + Math.min(sites - 1, 10) * 0.003,
  );
  const annualSavings = annualSpend * rate;
  const kwh = annualSpend / EU_BUSINESS_PRICE_EUR_KWH;
  const co2Tonnes = (kwh * GRID_INTENSITY_KG_KWH * (rate + 0.04)) / 1000;
  return { annualSavings, fiveYear: annualSavings * 5, co2Tonnes, rate };
}
