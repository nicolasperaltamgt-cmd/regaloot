import type { Costs, Finance } from "./types";

export type Split = ReturnType<typeof split>;
const pct = (n: number, p: number) => Math.round((n * p) / 100);

/** Reparto de una operación. Los porcentajes son supuestos editables, no condiciones comerciales cerradas. */
export function split(f: Finance, price: number, commissionPct: number, sponsorPays = 0) {
  const service = pct(price, f.service);
  const gross = price + f.shipCharge + service;
  const sponsor = Math.min(sponsorPays, price);
  const costs: Costs = { price, ship: f.shipCharge, service, sponsor, total: gross - sponsor };
  const commission = pct(price, commissionPct);
  const processing = pct(gross, f.processing);
  const income = commission + service + f.sponsorship;
  const tax = pct(income, f.tax);
  const returns = pct(price, f.returns);
  const margin = income + f.shipCharge - f.shipCost - processing - tax - returns;
  return { costs, commission, merchantNet: price - commission, logistics: f.shipCost, processing, tax, returns, sponsorship: f.sponsorship, income, margin };
}

export const ars = (n: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n).replace(/\s/g, "\u00a0");
export const num = (n: number) => new Intl.NumberFormat("es-AR").format(n);
export const compact = (n: number) => new Intl.NumberFormat("es-AR", { notation: "compact", maximumFractionDigits: 1 }).format(n);
