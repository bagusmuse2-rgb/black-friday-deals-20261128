// DealSieve: state, search, filters, sorting and hash routing.
// The deals live in data.js, so the site needs no network to show them;
// each deal links out to its store. window.__shotReady is false while a
// page renders and true once it is on screen, so a screenshot script
// knows when to capture.
//
//   #/                 the deal list, with search and filters
//   #/deal/<id>        one deal, with its cross-store comparison
//   #/compare/<id>     one product compared across stores

import { deals, compareGroups } from './data.js';
import { listView, dealView, compareView, missingView } from './views.js';

const app = document.getElementById('app');
const countLine = document.getElementById('count-line');

const state = { q: '', category: 'All', store: 'All stores', minOff: 0, sort: 'discount' };

// Filters can also start from the URL (?q=…&cat=…&store=…&min=…&sort=…),
// so a filtered view is shareable and screenshotable.
{
  const params = new URLSearchParams(location.search);
  const q = params.get('q');
  if (q) state.q = q;
  const cat = params.get('cat');
  if (cat) state.category = cat;
  const store = params.get('store');
  if (store) state.store = store;
  const min = Number(params.get('min'));
  if ([25, 40, 50].includes(min)) state.minOff = min;
  const sort = params.get('sort');
  if (['discount', 'saved', 'price', 'newlow'].includes(sort)) state.sort = sort;
}

const pct = (d) => Math.round((1 - d.price / d.was) * 100);

const VERDICT_RANK = { 'new-low': 0, strong: 1, routine: 2, inflated: 3 };

function filtered() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (pct(d) < state.minOff) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pct(b) - pct(a) || b.was - b.price - (a.was - a.price),
    saved: (a, b) => b.was - b.price - (a.was - a.price),
    price: (a, b) => a.price - b.price,
    newlow: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || pct(b) - pct(a),
  }[state.sort];
  return shown.sort(by);
}

function render() {
  window.__shotReady = false;
  const newLow = deals.filter((d) => d.verdict === 'new-low').length;
  countLine.textContent = `${deals.length} Black Friday deals · ${newLow} new lows · checked 28 Nov 2026`;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  const compareMatch = location.hash.match(/^#\/compare\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealSieve`;
    app.innerHTML = found ? dealView(found, deals, compareGroups) : missingView();
  } else if (compareMatch) {
    const group = compareGroups.find((g) => g.id === decodeURIComponent(compareMatch[1]));
    document.title = `${group ? group.name : 'Not found'} | DealSieve`;
    app.innerHTML = group ? compareView(group, deals) : missingView();
  } else {
    document.title = 'DealSieve — Black Friday deals, checked today';
    app.innerHTML = listView(state, filtered(), deals, compareGroups);
    const q = app.querySelector('#q');
    q.addEventListener('input', () => {
      state.q = q.value;
      refreshList();
    });
    app.querySelector('#store').addEventListener('change', (e) => {
      state.store = e.target.value;
      refreshList();
    });
    app.querySelector('#minoff').addEventListener('change', (e) => {
      state.minOff = Number(e.target.value);
      refreshList();
    });
    app.querySelector('#sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      refreshList();
    });
    app.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        state.category = chip.dataset.category;
        render();
      });
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshList() {
  // Re-render the list in place, keeping focus in the search box.
  const focus = document.activeElement && document.activeElement.id;
  const pos = focus === 'q' ? app.querySelector('#q').selectionStart : null;
  render();
  if (focus === 'q') {
    const next = app.querySelector('#q');
    next.focus();
    next.setSelectionRange(pos, pos);
  }
}

window.addEventListener('hashchange', render);
render();
