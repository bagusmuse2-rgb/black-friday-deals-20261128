// HTML for the deal finder pages, built from the deal data in data.js.
// Every value is escaped before it goes into the page.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const usd = (n) => `$${Number(n).toLocaleString('en-US')}`;

const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

const savedDollars = (d) => d.was - d.price;

const checkedText = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }) + ' UTC';

const VERDICTS = {
  'new-low': 'New low',
  strong: 'Strong deal',
  routine: 'Routine sale',
  inflated: 'Inflated',
};

function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}">${VERDICTS[d.verdict] || d.verdict}</span>`;
}

function card(d, compareGroups) {
  const group = compareGroups.find((g) => g.deals.includes(d.id));
  return `<li class="card">
  ${verdictBadge(d)}
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store-line"><strong>${escape(d.store)}</strong> · ${escape(d.category)}</p>
  <p class="price-row"><span class="price">${usd(d.price)}</span> <span class="was">${usd(d.was)}</span> <span class="off">${percentOff(d)}% off</span></p>
  <p class="saved">You save ${usd(savedDollars(d))}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="meta">Checked ${checkedText(d.checked)} · ${escape(d.source)}</p>
  <span class="spacer"></span>
  <a class="store-btn" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a>
  ${group ? `<a class="compare-link" href="#/compare/${encodeURIComponent(group.id)}">Compare ${group.deals.length} stores for this →</a>` : ''}
</li>`;
}

export function listView(state, shown, allDeals, compareGroups) {
  const cats = ['All', ...new Set(allDeals.map((c) => c.category))];
  const stores = ['All stores', ...new Set(allDeals.map((c) => c.store))];
  const newLow = allDeals.filter((d) => d.verdict === 'new-low').length;
  const chips = cats
    .map(
      (c) =>
        `<button type="button" class="chip" data-category="${escape(c)}" aria-pressed="${state.category === c}">${escape(c)}</button>`,
    )
    .join('');
  const storeOptions = stores
    .map(
      (s) =>
        `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`,
    )
    .join('');
  const rows = shown.length
    ? shown.map((d) => card(d, compareGroups)).join('')
    : '<p class="empty">No deal matches those filters. Try clearing the search or lowering the discount.</p>';
  return `
<section class="controls" aria-label="Find deals">
  <label>Search <input id="q" type="search" placeholder="Try “AirPods”, “TV”, “vacuum”…" value="${escape(state.q)}"></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>At least <select id="minoff">
    <option value="0"${state.minOff === 0 ? ' selected' : ''}>Any discount</option>
    <option value="25"${state.minOff === 25 ? ' selected' : ''}>25% off</option>
    <option value="40"${state.minOff === 40 ? ' selected' : ''}>40% off</option>
    <option value="50"${state.minOff === 50 ? ' selected' : ''}>50% off</option>
  </select></label>
  <label>Sort by <select id="sort">
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Biggest saving ($)</option>
    <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="newlow"${state.sort === 'newlow' ? ' selected' : ''}>New lows first</option>
  </select></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
</section>
<p class="result-line">Showing <strong>${shown.length}</strong> of ${allDeals.length} deals · ${newLow} new lows · sorted by ${state.sort === 'discount' ? 'biggest discount' : state.sort === 'saved' ? 'biggest saving' : state.sort === 'price' ? 'lowest price' : 'new lows first'}</p>
<ul class="grid">${rows}</ul>`;
}

export function dealView(d, siblings, compareGroups) {
  const group = compareGroups.find((g) => g.deals.includes(d.id));
  const rows = group
    ? group.deals
        .map((id) => siblings.find((x) => x.id === id))
        .filter(Boolean)
        .sort((a, b) => a.price - b.price)
        .map(
          (x, i) =>
            `<tr><td>${escape(x.store)}</td><td>${i === 0 ? `<span class="best">${usd(x.price)} — lowest</span>` : usd(x.price)}</td><td>${usd(x.was)}</td><td>${percentOff(x)}% off</td><td><a href="${escape(x.url)}" rel="noopener">View ↗</a></td></tr>`,
        )
        .join('')
    : '';
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  ${verdictBadge(d)}
  <h1>${escape(d.title)}</h1>
  <p class="store-line"><strong>${escape(d.store)}</strong> · ${escape(d.category)}</p>
  <p><span class="big-price">${usd(d.price)}</span> <span class="was">${usd(d.was)}</span> <span class="off">${percentOff(d)}% off</span></p>
  <p class="saved">You save ${usd(savedDollars(d))} off the usual price.</p>
  <dl class="facts">
    <dt>Verdict</dt><dd><strong>${VERDICTS[d.verdict] || d.verdict}</strong> — ${escape(d.evidence)}</dd>
    <dt>Checked</dt><dd>${checkedText(d.checked)}</dd>
    <dt>Price read at</dt><dd>${escape(d.source)}</dd>
    ${d.note ? `<dt>Note</dt><dd>${escape(d.note)}</dd>` : ''}
  </dl>
  <p><a class="store-btn" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} ↗</a></p>
  ${
    group
      ? `<section class="compare"><h2>Same product, ${group.deals.length} stores</h2>
  <p class="note">${escape(group.name)} — prices checked ${checkedText(d.checked)}.</p>
  <table><thead><tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Discount</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>`
      : ''
  }
</article>`;
}

export function compareView(group, deals) {
  const rows = group.deals
    .map((id) => deals.find((x) => x.id === id))
    .filter(Boolean)
    .sort((a, b) => a.price - b.price)
    .map(
      (x, i) =>
        `<tr><td><a href="#/deal/${encodeURIComponent(x.id)}">${escape(x.title)}</a><br><span class="meta">${escape(x.store)} · ${escape(x.category)}</span></td><td>${i === 0 ? `<span class="best">${usd(x.price)} — lowest</span>` : usd(x.price)}</td><td>${usd(x.was)}</td><td>${percentOff(x)}% off</td><td>${VERDICTS[x.verdict] || x.verdict}</td><td><a href="${escape(x.url)}" rel="noopener">View ↗</a></td></tr>`,
    )
    .join('');
  return `<article class="detail">
  <p><a class="back" href="#/">&larr; All deals</a></p>
  <h1>${escape(group.name)}</h1>
  <p class="note">The same product at ${group.deals.length} stores, all prices checked ${checkedText(group.deals.map((id) => deals.find((x) => x.id === id)).filter(Boolean)[0].checked)}. The lowest price is marked.</p>
  <table><thead><tr><th>Product · store</th><th>Sale price</th><th>Usual</th><th>Discount</th><th>Verdict</th><th></th></tr></thead><tbody>${rows}</tbody></table>
</article>`;
}

export function missingView() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
