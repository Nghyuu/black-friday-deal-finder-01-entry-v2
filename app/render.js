// render.js — one job: turn deals into HTML strings for the list and the
// detail page. No fetching, no routing, no state lives here.
import { CATEGORIES, SIGNALS, SOURCES } from './data.js';
import { discountPct, savedAmount, sameProduct } from './filters.js';

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function signalBadge(signal) {
  return '<span class="signal signal-' + signal + '">' + esc(SIGNALS[signal]) + '</span>';
}

export function dealCard(d) {
  const pct = discountPct(d);
  const src = SOURCES[d.src];
  return '<article class="card">' +
    '<div class="card-top"><span class="store">' + esc(d.store) + '</span>' + signalBadge(d.signal) + '</div>' +
    '<h3><a href="#/deal/' + d.id + '">' + esc(d.name) + '</a></h3>' +
    '<p class="cat">' + esc(CATEGORIES[d.cat]) + ' &middot; ' + esc(d.brand) + '</p>' +
    '<p class="prices"><span class="sale">' + money(d.sale) + '</span> <span class="was">' + money(d.was) + '</span> <span class="pct">-' + pct + '%</span></p>' +
    '<p class="save">You save ' + money(savedAmount(d)) + '</p>' +
    '<p class="ev">' + esc(d.ev) + '</p>' +
    '<p class="meta">Checked ' + esc(d.checked) + ' &middot; Source: <a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.name) + '</a></p>' +
    '<p class="actions"><a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' &nearr;</a> <a class="btn ghost" href="#/deal/' + d.id + '">Details</a></p>' +
    '</article>';
}

export function dealList(list) {
  if (!list.length) {
    return '<div class="empty"><h2>No deals match those filters</h2><p>Try clearing the search or lowering the minimum discount.</p><p><a class="btn" href="#/">Show all deals</a></p></div>';
  }
  return '<div class="grid">' + list.map(dealCard).join("") + '</div>';
}

export function dealDetail(d) {
  const pct = discountPct(d);
  const src = SOURCES[d.src];
  const others = sameProduct(d);
  let compare = "";
  if (others.length) {
    compare = '<section class="compare"><h2>Same product at another store</h2><ul>' +
      others.map((o) => '<li><strong>' + esc(o.store) + ':</strong> ' + money(o.sale) + ' (was ' + money(o.was) + ', -' + discountPct(o) + '%) &mdash; <a href="' + esc(o.url) + '" target="_blank" rel="noopener">View at ' + esc(o.store) + '</a> &middot; <a href="#/deal/' + o.id + '">Details</a></li>').join("") +
      '</ul></section>';
  }
  const note = d.note ? '<p class="note">' + esc(d.note) + '</p>' : "";
  return '<article class="detail">' +
    '<p class="crumbs"><a href="#/">&larr; All deals</a> &middot; <a href="#/category/' + d.cat + '">' + esc(CATEGORIES[d.cat]) + '</a> &middot; <a href="#/store/' + esc(d.store) + '">' + esc(d.store) + '</a></p>' +
    '<div class="detail-head"><div><h2>' + esc(d.name) + '</h2><p class="cat">' + esc(d.brand) + ' &middot; ' + esc(CATEGORIES[d.cat]) + '</p></div>' + signalBadge(d.signal) + '</div>' +
    '<p class="prices big"><span class="sale">' + money(d.sale) + '</span> <span class="was">' + money(d.was) + '</span> <span class="pct">-' + pct + '%</span></p>' +
    '<p class="save">You save ' + money(savedAmount(d)) + ' at ' + esc(d.store) + '.</p>' +
    '<p class="ev">' + esc(d.ev) + '</p>' + note +
    '<p class="actions"><a class="btn big" href="' + esc(d.url) + '" target="_blank" rel="noopener">View at ' + esc(d.store) + ' &nearr;</a></p>' +
    '<dl class="facts">' +
    '<dt>Store</dt><dd>' + esc(d.store) + '</dd>' +
    '<dt>Sale price</dt><dd>' + money(d.sale) + '</dd>' +
    '<dt>Usual price</dt><dd>' + money(d.was) + '</dd>' +
    '<dt>Discount</dt><dd>-' + pct + '% (save ' + money(savedAmount(d)) + ')</dd>' +
    '<dt>Verdict</dt><dd>' + esc(SIGNALS[d.signal]) + ' &mdash; ' + esc(d.ev) + '</dd>' +
    '<dt>Price checked</dt><dd>' + esc(d.checked) + '</dd>' +
    '<dt>Price source</dt><dd><a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.name) + '</a></dd>' +
    '</dl>' + compare +
    '<p class="fineprint">Prices move during Black Friday week. The link opens the product at ' + esc(d.store) + ' — check the price again before you pay.</p>' +
    '</article>';
}

export function categoryChips(activeCat) {
  return Object.entries(CATEGORIES).map(([slug, label]) =>
    '<a class="chip' + (activeCat === slug ? ' active' : '') + '" href="#/category/' + slug + '">' + esc(label) + '</a>'
  ).join("");
}
