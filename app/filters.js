// filters.js — one job: turn the raw deal list into the list the page shows.
// Discount % is always computed from sale and was, so a card can never
// show a % that disagrees with its two prices.
import { DEALS } from './data.js';

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.sale) return 0;
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.was - deal.sale);
}

export const SIGNAL_RANK = { "new-low": 0, "strong": 1, "routine": 2 };

export const DEFAULT_FILTERS = {
  q: "",
  cat: "all",
  store: "all",
  minPct: 0,
  signal: "all",
  sort: "signal"
};

export function applyFilters(filters) {
  const q = (filters.q || "").trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (filters.cat !== "all" && d.cat !== filters.cat) return false;
    if (filters.store !== "all" && d.store !== filters.store) return false;
    if (filters.signal !== "all" && d.signal !== filters.signal) return false;
    if (discountPct(d) < (filters.minPct || 0)) return false;
    if (q) {
      const hay = (d.name + " " + d.brand + " " + d.store + " " + d.cat).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = filters.sort || "signal";
  const sorted = list.slice();
  if (by === "pct") sorted.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  else if (by === "saved") sorted.sort((a, b) => savedAmount(b) - savedAmount(a) || discountPct(b) - discountPct(a));
  else if (by === "price") sorted.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
  else if (by === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
  else sorted.sort((a, b) => SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] || discountPct(b) - discountPct(a));
  return sorted;
}

export function storesIn(list) {
  return [...new Set(list.map((d) => d.store))].sort();
}

export function sameProduct(deal) {
  // Other stores selling the same product name, for the cross-store
  // comparison on a deal page. The MacBook Air appears at two stores.
  return DEALS.filter((d) => d.name === deal.name && d.id !== deal.id);
}

export function bestDeals(n) {
  return applyFilters({ ...DEFAULT_FILTERS, sort: "signal" }).slice(0, n);
}
