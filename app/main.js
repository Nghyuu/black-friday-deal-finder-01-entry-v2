// main.js — one job: wire the page together. It owns the filter state, the
// hash router (#/, #/deal/<id>, #/category/<slug>, #/store/<slug>) and the
// search box; rendering lives in render.js, filtering in filters.js.
import { CATEGORIES, DEALS } from './data.js';
import { DEFAULT_FILTERS, applyFilters, discountPct } from './filters.js';
import { categoryChips, dealDetail, dealList } from './render.js';

const app = document.getElementById("app");
const countLine = document.getElementById("count-line");
const storeSelect = document.getElementById("store");
const catSelect = document.getElementById("category");
const pctSelect = document.getElementById("discount");
const signalSelect = document.getElementById("signal");
const sortSelect = document.getElementById("sort");
const searchInput = document.getElementById("search");

const STORES = [...new Set(DEALS.map((d) => d.store))].sort();
for (const s of STORES) {
  const o = document.createElement("option");
  o.value = s;
  o.textContent = s;
  storeSelect.appendChild(o);
}
for (const [slug, label] of Object.entries(CATEGORIES)) {
  const o = document.createElement("option");
  o.value = slug;
  o.textContent = label;
  catSelect.appendChild(o);
}

let filters = { ...DEFAULT_FILTERS };

function syncControls() {
  searchInput.value = filters.q;
  catSelect.value = filters.cat;
  storeSelect.value = filters.store;
  pctSelect.value = String(filters.minPct);
  signalSelect.value = filters.signal;
  sortSelect.value = filters.sort;
}

function readControls() {
  filters = {
    q: searchInput.value,
    cat: catSelect.value,
    store: storeSelect.value,
    minPct: Number(pctSelect.value),
    signal: signalSelect.value,
    sort: sortSelect.value
  };
}

function renderHome() {
  const list = applyFilters(filters);
  const top = applyFilters({ ...DEFAULT_FILTERS, sort: "signal" }).slice(0, 3);
  const newLows = DEALS.filter((d) => d.signal === "new-low").length;
  const best = top.map((d) => d.name + " at " + d.store + " (" + discountPct(d) + "% off)").join("; ");
  countLine.innerHTML = "<strong>" + DEALS.length + " deals tracked</strong> &middot; showing <strong>" +
    list.length + "</strong> &middot; <strong>" + newLows + "</strong> new lows. Best right now: " + best + ".";
  app.innerHTML = '<p class="chips-label">Browse by category:</p><p class="chips">' +
    categoryChips(filters.cat === "all" ? "" : filters.cat) + "</p>" + dealList(list);
  document.title = "DealHound — Black Friday 2026 Deal Finder";
}

function renderDeal(id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) {
    app.innerHTML = '<div class="empty"><h2>Deal not found</h2><p><a class="btn" href="#/">Back to all deals</a></p></div>';
    countLine.textContent = "";
    return;
  }
  countLine.textContent = d.store + " \u00b7 checked " + d.checked;
  app.innerHTML = dealDetail(d);
  document.title = d.name + " — " + d.store + " | DealHound";
  window.scrollTo(0, 0);
}

function route() {
  const hash = location.hash || "#/";
  const parts = hash.slice(2).split("/");
  if (parts[0] === "deal" && parts[1]) { renderDeal(decodeURIComponent(parts[1])); return; }
  if (parts[0] === "category" && parts[1] && CATEGORIES[parts[1]]) {
    filters = { ...DEFAULT_FILTERS, cat: parts[1] };
    syncControls();
    renderHome();
    return;
  }
  if (parts[0] === "store" && parts[1]) {
    const name = decodeURIComponent(parts[1]);
    if (STORES.includes(name)) {
      filters = { ...DEFAULT_FILTERS, store: name };
      syncControls();
      renderHome();
      return;
    }
  }
  filters = { ...filters };
  renderHome();
}

for (const el of [searchInput, catSelect, storeSelect, pctSelect, signalSelect, sortSelect]) {
  el.addEventListener("input", () => {
    readControls();
    if ((location.hash || "#/").startsWith("#/deal/")) location.hash = "#/";
    else renderHome();
  });
}

document.getElementById("clear-filters").addEventListener("click", () => {
  filters = { ...DEFAULT_FILTERS };
  syncControls();
  location.hash = "#/";
  renderHome();
});

window.addEventListener("hashchange", route);
syncControls();
route();
