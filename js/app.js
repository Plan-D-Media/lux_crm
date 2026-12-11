/* ===========================================================================
   Lux HQ Channel CRM — app shell, hash routing, rendering, actions
   Plain vanilla JS. No build step. Works from file:// and as a static deploy.
   =========================================================================== */
(function () {
'use strict';

/* ------------------------------------------------------------------ state */
var LS_KEY = 'lux_hq_crm_v5';
var state = null;

function clone(o) { return JSON.parse(JSON.stringify(o)); }

function freshState() {
  return {
    data: clone(LUX_SEED),
    session: { loggedIn: false, lang: 'en', mobile: '+91 98765 43210', role: 'Super Admin' },
    ui: {
      dOrderStatus: 'all', dOrderQ: '', openOrders: {},
      rOrderStatus: 'all', rOrderQ: '', rOrderDist: 'all',
      distQ: '', retQ: '', retDist: 'all', retTier: 'all',
      apprTab: 'Pending', schemeTab: 'schemes',

      /* ---- add-on modules ---- */
      mapView: 'map', mapDist: 'all', mapStatus: 'all', mapBrand: 'all',
      mapGaps: true, mapSel: null, treeOpen: { 'LX-D-78231': true },
      offerTab: 'schemes', offerSel: null, offerAud: 'all', offerQ: '',
      rewardTab: 'ledger', rewardQ: '', rewardType: 'all',
      creditKind: 'all', creditRisk: 'all', creditQ: '',
      stRole: 'all', stQ: '',
      userTab: 'users', userQ: '', userRole: 'all', permRole: 'Distributor',
      repRange: 'all', repRegion: 'all', repDist: 'all', repBrand: 'all'
    }
  };
}

function load() {
  var s = null;
  try {
    var raw = window.localStorage.getItem(LS_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.data && parsed.data.version === LUX_SEED.version) s = parsed;
    }
  } catch (e) { /* private mode / file:// — carry on in memory */ }
  state = s || freshState();
  if (!state.ui) state.ui = freshState().ui;
  if (!state.session) state.session = freshState().session;
}

function save() {
  try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)); }
  catch (e) { /* ignore quota / disabled storage */ }
}

/* ------------------------------------------------------------- formatting */
function inr(n) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  var neg = n < 0;
  n = Math.round(Math.abs(n));
  var s = String(n), out;
  if (s.length <= 3) { out = s; }
  else {
    var last3 = s.slice(-3), rest = s.slice(0, -3);
    out = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
  }
  return (neg ? '-₹' : '₹') + out;
}
function num(n) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  var s = String(Math.round(Math.abs(n))), out;
  if (s.length <= 3) out = s;
  else { var l = s.slice(-3), r = s.slice(0, -3); out = r.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + l; }
  return (n < 0 ? '-' : '') + out;
}
function lakh(n) { return '₹' + (n / 100000).toFixed(2).replace(/\.00$/, '') + 'L'; }
function esc(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function initials(name) {
  var p = String(name).trim().split(/\s+/);
  return ((p[0] || '')[0] + (p[1] || '')[0] || (p[0] || '?')[0]).toUpperCase();
}
function maskPhone(p) {
  var d = String(p).replace(/\D/g, '');
  if (d.length < 6) return p;
  return '+91 ' + d.slice(-10, -8) + '••••••' + d.slice(-2);
}

/* --------------------------------------------------------------- lookups */
function D(id) { for (var i = 0; i < state.data.distributors.length; i++) if (state.data.distributors[i].id === id) return state.data.distributors[i]; return null; }
function R(id) { for (var i = 0; i < state.data.retailers.length; i++) if (state.data.retailers[i].id === id) return state.data.retailers[i]; return null; }
function RO(id) { for (var i = 0; i < state.data.retailerOrders.length; i++) if (state.data.retailerOrders[i].id === id) return state.data.retailerOrders[i]; return null; }
function CO(id) { for (var i = 0; i < state.data.consolidated.length; i++) if (state.data.consolidated[i].id === id) return state.data.consolidated[i]; return null; }
function dName(id) { var d = D(id); return d ? d.name : id; }
function rName(id) { var r = R(id); return r ? r.shop : id; }

/* ----------------------------------------------------------- status model */
var CSTATUS = {
  pending:    { label: 'Awaiting Lux confirmation', pill: 'pill-amber',  next: 'confirmed',  action: 'Confirm',          verb: 'awaiting confirmation' },
  confirmed:  { label: 'Confirmed',                 pill: 'pill-blue',   next: 'processing', action: 'Mark Processing',  verb: 'confirmed by Lux' },
  processing: { label: 'Under Processing',          pill: 'pill-maroon', next: 'dispatched', action: 'Mark Dispatched',  verb: 'moved to processing' },
  dispatched: { label: 'Dispatched',                pill: 'pill-blue',   next: 'delivered',  action: 'Mark Delivered',   verb: 'dispatched' },
  delivered:  { label: 'Delivered',                 pill: 'pill-green',  next: null,         action: null,               verb: 'delivered' }
};
var CSTATUS_ORDER = ['pending', 'confirmed', 'processing', 'dispatched', 'delivered'];

/* Retailer order status, derived from its consolidated order so Lux actions
   cascade down to every retailer order inside the merge. */
function roStatus(o) {
  if (o.status === 'placed')   return { key: 'placed',   label: 'Placed at distributor', pill: 'pill-amber' };
  if (o.status === 'accepted') return { key: 'accepted', label: 'Accepted by distributor', pill: 'pill-blue' };
  var c = o.consolidatedId ? CO(o.consolidatedId) : null;
  if (!c) return { key: 'merged', label: 'Merged', pill: 'pill-maroon' };
  if (c.status === 'delivered')  return { key: 'delivered',  label: 'Delivered',  pill: 'pill-green' };
  if (c.status === 'dispatched') return { key: 'dispatched', label: 'Dispatched', pill: 'pill-blue' };
  return { key: 'merged', label: 'Merged into ' + c.id, pill: 'pill-maroon' };
}

function coTotals(c) {
  var v = 0, q = 0, i, o;
  for (i = 0; i < c.retailerOrderIds.length; i++) {
    o = RO(c.retailerOrderIds[i]);
    if (o) { v += o.value; q += o.qty; }
  }
  for (i = 0; i < (c.ownCart || []).length; i++) { v += c.ownCart[i].value; q += c.ownCart[i].qty; }
  return { value: v, qty: q };
}

/* ------------------------------------------------------------------ toast */
var TOAST_ICO = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-3.2-6.4"/><path d="m9 12 2.4 2.4L21 5"/></svg>';
function toast(title, body) {
  var stack = document.getElementById('toast-stack');
  var el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = '<span class="t-ico">' + TOAST_ICO + '</span><span class="t-b"><b>' +
    esc(title) + '</b>' + (body ? esc(body) : '') + '</span>';
  stack.appendChild(el);
  setTimeout(function () {
    el.classList.add('leaving');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
  }, 3600);
}

/* ------------------------------------------------------------------ modal */
function modal(opts) {
  var root = document.getElementById('modal-root');
  var back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML =
    '<div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h2>' + esc(opts.title) + '</h2>' +
        (opts.sub ? '<p>' + esc(opts.sub) + '</p>' : '') + '</div>' +
      '<div class="modal-body">' + opts.body + '</div>' +
      '<div class="modal-foot">' +
        '<button class="btn btn-ghost" data-close>' + esc(opts.cancel || 'Cancel') + '</button>' +
        '<button class="btn btn-primary" data-ok>' + esc(opts.ok || 'Save') + '</button>' +
      '</div>' +
    '</div>';
  root.appendChild(back);
  function close() { if (back.parentNode) back.parentNode.removeChild(back); }
  back.addEventListener('click', function (e) {
    if (e.target === back || e.target.hasAttribute('data-close')) close();
    if (e.target.hasAttribute('data-ok')) {
      if (!opts.onOk || opts.onOk(back) !== false) close();
    }
  });
  var first = back.querySelector('input,select,textarea');
  if (first) first.focus();
  return close;
}

/* ================================ ACTIONS ================================ */
function advanceOrder(id) {
  var c = CO(id); if (!c) return;
  var cur = CSTATUS[c.status];
  if (!cur || !cur.next) return;
  var nextKey = cur.next;
  c.status = nextKey;

  var now = new Date();
  var at = String(now.getDate()).padStart(2, '0') + ' ' +
    ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][now.getMonth()] + ' ' +
    now.getFullYear() + ', ' +
    String(((now.getHours() + 11) % 12) + 1).padStart(2, '0') + ':' +
    String(now.getMinutes()).padStart(2, '0') + ' ' + (now.getHours() < 12 ? 'AM' : 'PM');

  var labels = {
    confirmed:  { l: 'Confirmed by Lux', n: 'Credit and scheme eligibility checked' },
    processing: { l: 'Under Processing', n: 'Picking at Lux plant' },
    dispatched: { l: 'Dispatched',       n: 'Invoice ' + invNo(c) + ' generated' },
    delivered:  { l: 'Delivered',        n: 'Received at ' + (D(c.distributorId) || {}).warehouse }
  };
  c.timeline.push({ label: labels[nextKey].l, at: at, note: labels[nextKey].n });

  if (nextKey === 'dispatched' && !c.invoice) {
    c.invoice = { no: invNo(c), date: at.split(',')[0], amount: c.value };
  }

  state.data.notifications.unshift({
    id: 'N-' + Date.now(),
    title: 'Order ' + CSTATUS[nextKey].label,
    body: c.id + ' · ' + dName(c.distributorId) + ' — ' + CSTATUS[nextKey].verb + '.',
    at: at, unread: true, route: '#/distributor-orders'
  });

  save();
  toast('Distributor notified on WhatsApp',
        c.id + ' is now "' + CSTATUS[nextKey].label + '". ' + dName(c.distributorId) +
        ' and ' + c.retailerOrderIds.length + ' mapped retailer(s) updated.');
  render();
}

function invNo(c) { return 'LUX-INV-' + c.id.replace(/^LUX-D-/, ''); }

function decideApproval(id, decision) {
  var a = null, i;
  for (i = 0; i < state.data.approvals.length; i++) if (state.data.approvals[i].id === id) a = state.data.approvals[i];
  if (!a) return;
  modal({
    title: decision + ' ' + a.id,
    sub: a.type + ' · ' + a.subject,
    ok: decision,
    body:
      '<div class="note mb16">' + esc(a.detail) + '</div>' +
      '<div class="form-row"><label for="m-comment">Comment to ' + esc(a.raisedByName) + '</label>' +
      '<textarea id="m-comment" class="inp" placeholder="' +
      (decision === 'Approve' ? 'e.g. Approved for the East zone only.' : 'e.g. Outstanding above limit — reapply after settlement.') +
      '"></textarea></div>',
    onOk: function (back) {
      var c = back.querySelector('#m-comment').value.trim();
      if (decision === 'Reject' && !c) { back.querySelector('#m-comment').focus(); return false; }
      a.status = decision === 'Approve' ? 'Approved' : 'Rejected';
      a.comment = c || 'Approved.';
      a.decidedOn = 'Today';

      /* Approving a retailer sign-up activates the retailer record */
      if (a.status === 'Approved' && a.type === 'Retailer sign-up') {
        var shopName = a.subject.split('·')[0].trim();
        for (var k = 0; k < state.data.retailers.length; k++) {
          if (state.data.retailers[k].shop === shopName) {
            state.data.retailers[k].status = 'Active';
            if (state.data.retailers[k].tier === '—') state.data.retailers[k].tier = 'Silver';
          }
        }
      }
      /* Approving brand access adds the brand to the distributor */
      if (a.status === 'Approved' && a.type === 'Brand access') {
        var d = D(a.raisedBy);
        if (d && d.brands.indexOf(a.subject) === -1) d.brands.push(a.subject);
      }
      save();
      toast(a.status + ' · ' + a.id, esc(a.raisedByName) + ' notified on WhatsApp.');
      render();
    }
  });
}

function remapRetailer(rid) {
  var r = R(rid); if (!r) return;
  var opts = state.data.distributors.map(function (d) {
    return '<option value="' + d.id + '"' + (d.id === r.distributorId ? ' selected' : '') + '>' +
      esc(d.name) + ' · ' + esc(d.city) + ' (' + d.id + ')</option>';
  }).join('');
  modal({
    title: 'Remap ' + r.shop,
    sub: 'Currently mapped to ' + dName(r.distributorId),
    ok: 'Remap retailer',
    body:
      '<div class="form-row"><label for="m-dist">New distributor</label>' +
      '<select id="m-dist" class="inp">' + opts + '</select></div>' +
      '<div class="form-row"><label for="m-reason">Reason</label>' +
      '<textarea id="m-reason" class="inp" placeholder="e.g. Shop relocated to Howrah territory."></textarea></div>' +
      '<div class="note">Open orders already merged into a consolidated order stay with the original distributor. Existing ownership cannot be overwritten without this approval.</div>',
    onOk: function (back) {
      var id = back.querySelector('#m-dist').value;
      if (id === r.distributorId) { toast('No change', 'Retailer is already mapped to ' + dName(id) + '.'); return; }
      var from = dName(r.distributorId);
      r.distributorId = id;
      save();
      toast('Retailer remapped', r.shop + ' moved from ' + from + ' to ' + dName(id) + '. Both distributors notified on WhatsApp.');
      render();
    }
  });
}

function addScheme() {
  modal({
    title: 'Add scheme',
    sub: 'Published to the distributor and retailer apps under Offers & Schemes.',
    ok: 'Publish scheme',
    body:
      '<div class="form-row"><label for="s-name">Scheme name</label>' +
      '<input id="s-name" class="inp" placeholder="e.g. Winter Bonus"></div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="s-type">Type</label><select id="s-type" class="inp">' +
          '<option>Winter Offer</option><option>Summer Offer</option>' +
          '<option>Product Promotion</option><option>Brand-specific Scheme</option></select></div>' +
        '<div class="form-row"><label for="s-scope">Scope</label><select id="s-scope" class="inp">' +
          '<option>All authorised distributors</option><option>East zone</option>' +
          state.data.distributors.map(function (d) { return '<option>' + esc(d.name) + '</option>'; }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="s-from">Valid from</label><input id="s-from" class="inp" placeholder="1 Dec 2026"></div>' +
        '<div class="form-row"><label for="s-to">Valid to</label><input id="s-to" class="inp" placeholder="31 Jan 2027"></div>' +
      '</div>' +
      '<div class="form-row"><label for="s-elig">Eligible products</label>' +
      '<input id="s-elig" class="inp" placeholder="e.g. LUX thermals and winter innerwear"></div>' +
      '<div class="form-row"><label for="s-cond">Purchase condition</label>' +
      '<input id="s-cond" class="inp" placeholder="e.g. Minimum 4 eligible packs"></div>' +
      '<div class="form-row"><label for="s-ben">Applicable benefit</label>' +
      '<input id="s-ben" class="inp" placeholder="e.g. Indicative billing benefit, confirmed by Lux"></div>',
    onOk: function (back) {
      function v(id) { return back.querySelector(id).value.trim(); }
      if (!v('#s-name')) { back.querySelector('#s-name').focus(); return false; }
      state.data.schemes.unshift({
        id: 'SCH-' + Math.floor(1000 + Math.random() * 8999),
        name: v('#s-name'), type: v('#s-type'),
        from: v('#s-from') || '—', to: v('#s-to') || '—', status: 'Active',
        eligible: v('#s-elig') || 'All authorised products',
        condition: v('#s-cond') || 'No minimum',
        benefit: v('#s-ben') || 'Indicative billing benefit; confirmed by Lux at billing',
        scope: v('#s-scope'), enrolled: 0
      });
      save();
      toast('Scheme published', v('#s-name') + ' is live in the distributor and retailer apps.');
      render();
    }
  });
}

/* ================================= VIEWS ================================= */

/* ------------------------------------------------------------- dashboard */
function viewDashboard() {
  var d = state.data;
  var thisMonth = d.consolidated.filter(function (c) { return /Nov 2026/.test(c.date); });
  var monthValue = thisMonth.reduce(function (a, c) { return a + c.value; }, 0);
  var activeD = d.distributors.filter(function (x) { return x.status === 'Active'; }).length;
  var activeR = d.retailers.filter(function (x) { return x.status === 'Active'; }).length;
  var pendingAppr = d.approvals.filter(function (x) { return x.status === 'Pending'; }).length;
  var pointsIssued = d.pointsLedger.reduce(function (a, p) { return a + (p.points > 0 ? p.points : 0); }, 0);

  var counts = {};
  CSTATUS_ORDER.forEach(function (k) { counts[k] = 0; });
  d.consolidated.forEach(function (c) { counts[c.status]++; });
  var maxCount = Math.max.apply(null, CSTATUS_ORDER.map(function (k) { return counts[k]; })) || 1;

  var trend = [0, 0, 0, 0, 0, 0];
  d.distributors.forEach(function (x) { x.trend.forEach(function (v, i) { trend[i] += v; }); });
  var maxTrend = Math.max.apply(null, trend) || 1;

  var topD = d.distributors.slice().sort(function (a, b) { return b.monthSales - a.monthSales; });
  var maxSales = topD[0] ? topD[0].monthSales : 1;

  var recent = d.consolidated.slice(0, 6);

  return '' +
  '<div class="page-head"><div><h1>Dashboard</h1>' +
    '<p>Everything retailers and distributors do in their apps, as Lux head office sees it. Demo month: November 2026.</p></div></div>' +

  '<div class="kpi-grid">' +
    kpi('Orders this month', num(thisMonth.length), 'Consolidated orders received') +
    kpi('Sales value', inr(monthValue), 'Across ' + thisMonth.length + ' distributor orders') +
    kpi('Active distributors', num(activeD) + ' / ' + d.distributors.length, 'Authorised network', 'k-good') +
    kpi('Active retailers', num(activeR) + ' / ' + d.retailers.length, 'Mapped to a distributor') +
    kpi('Pending approvals', num(pendingAppr), 'Brand access &amp; sign-ups', pendingAppr ? 'k-alert' : '') +
    kpi('Points issued', num(pointsIssued), 'Retailer loyalty, this ledger') +
  '</div>' +

  LUXMOD.dashWidgets() +

  '<div class="card mb16"><div class="card-head"><h2>Orders by status</h2>' +
    '<span class="sub">Click a status to filter Distributor Orders</span></div>' +
    '<div class="card-body"><div class="statusbar">' +
    CSTATUS_ORDER.map(function (k) {
      return '<div class="sb" data-go-status="' + k + '">' +
        '<div class="sb-n">' + counts[k] + '</div>' +
        '<div class="sb-l">' + CSTATUS[k].label + '</div>' +
        '<div class="sb-track"><div class="sb-fill" style="width:' + Math.round(counts[k] / maxCount * 100) + '%"></div></div>' +
      '</div>';
    }).join('') +
    '</div></div></div>' +

  '<div class="grid mb16" style="grid-template-columns:1.35fr 1fr">' +
    '<div class="card"><div class="card-head"><h2>Network sales trend</h2>' +
      '<span class="sub">Jul – Dec, all distributors</span></div>' +
      '<div class="card-body"><div class="bars">' +
      trend.map(function (v, i) {
        return '<div class="b"><span class="b-val">' + lakh(v) + '</span>' +
          '<div class="b-col" style="height:' + Math.max(4, Math.round(v / maxTrend * 118)) + 'px"></div>' +
          '<span class="b-lab">' + d.monthLabels[i] + '</span></div>';
      }).join('') +
      '</div></div></div>' +

    '<div class="card"><div class="card-head"><h2>Top distributors</h2>' +
      '<span class="sub">This month</span></div>' +
      '<div class="card-body">' +
      topD.map(function (x) {
        return '<div class="hbar-row">' +
          '<div><div class="hbar-name"><a class="link" href="#/distributors/' + x.id + '">' + esc(x.name) + '</a></div>' +
          '<div class="hbar-sub">' + esc(x.city) + ' · ' + x.id + ' · target ' + lakh(x.monthTarget) + '</div>' +
          '<div class="hbar-track"><div class="hbar-fill" style="width:' + Math.round(x.monthSales / maxSales * 100) + '%"></div></div></div>' +
          '<div class="hbar-val">' + inr(x.monthSales) + '</div></div>';
      }).join('') +
      '</div></div>' +
  '</div>' +

  '<div class="card"><div class="card-head"><h2>Recent consolidated orders</h2><span class="spacer"></span>' +
    '<a class="btn btn-ghost btn-sm" href="#/distributor-orders">View all</a></div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Order ID</th><th>Distributor</th><th>Date</th><th class="num">Retailer orders</th>' +
    '<th class="num">Qty</th><th class="num">Value</th><th>Status</th></tr></thead><tbody>' +
    recent.map(function (c) {
      return '<tr><td><a class="t-id" href="#/distributor-orders?o=' + c.id + '">' + c.id + '</a></td>' +
        '<td><div class="t-strong">' + esc(dName(c.distributorId)) + '</div>' +
        '<div class="t-sub">' + c.distributorId + '</div></td>' +
        '<td>' + esc(c.date) + '</td>' +
        '<td class="num">' + c.retailerOrderIds.length + '</td>' +
        '<td class="num">' + num(c.qty) + '</td>' +
        '<td class="num t-strong">' + inr(c.value) + '</td>' +
        '<td><span class="pill ' + CSTATUS[c.status].pill + '">' + CSTATUS[c.status].label + '</span></td></tr>';
    }).join('') +
    '</tbody></table></div></div>';
}

function kpi(label, value, foot, cls) {
  return '<div class="kpi ' + (cls || '') + '"><div class="k-label">' + label + '</div>' +
    '<div class="k-value">' + value + '</div><div class="k-foot">' + foot + '</div></div>';
}

/* ----------------------------------------------------- distributor orders */
function viewDistributorOrders() {
  var ui = state.ui;
  var all = state.data.consolidated;
  var counts = { all: all.length };
  CSTATUS_ORDER.forEach(function (k) { counts[k] = all.filter(function (c) { return c.status === k; }).length; });

  var q = ui.dOrderQ.trim().toLowerCase();
  var rows = all.filter(function (c) {
    if (ui.dOrderStatus !== 'all' && c.status !== ui.dOrderStatus) return false;
    if (!q) return true;
    var hay = (c.id + ' ' + c.appRef + ' ' + dName(c.distributorId) + ' ' + c.distributorId + ' ' +
      c.retailerOrderIds.join(' ') + ' ' + (c.invoice ? c.invoice.no : '')).toLowerCase();
    return hay.indexOf(q) !== -1;
  });

  var chips = '<button class="chip' + (ui.dOrderStatus === 'all' ? ' is-active' : '') + '" data-dstatus="all">All<span class="c-n">' + counts.all + '</span></button>' +
    CSTATUS_ORDER.map(function (k) {
      return '<button class="chip' + (ui.dOrderStatus === k ? ' is-active' : '') + '" data-dstatus="' + k + '">' +
        CSTATUS[k].label + '<span class="c-n">' + counts[k] + '</span></button>';
    }).join('');

  return '' +
  '<div class="page-head"><div><h1>Distributor Orders</h1>' +
    '<p>Consolidated orders sent to Lux. Expand a row to see the retailer orders it was merged from.</p></div>' +
    '<span class="spacer"></span>' +
    '<input class="inp" id="dorder-q" type="search" placeholder="Search order, distributor, retailer order…" value="' + esc(ui.dOrderQ) + '" style="min-width:300px">' +
  '</div>' +

  '<div class="card"><div class="card-head"><div class="filters">' + chips + '</div></div>' +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th style="width:38px"></th><th>Consolidated order</th><th>Distributor</th><th>Placed</th>' +
    '<th class="num">Retailer orders</th><th class="num">Qty</th><th class="num">Value</th>' +
    '<th>Status</th><th class="num">Action</th></tr></thead><tbody>' +
  (rows.length ? rows.map(renderCORow).join('') :
    '<tr><td colspan="9"><div class="empty">No consolidated orders match this filter.</div></td></tr>') +
  '</tbody></table></div></div>';
}

function renderCORow(c) {
  var open = !!state.ui.openOrders[c.id];
  var st = CSTATUS[c.status];
  var rowsHtml =
    '<tr class="' + (open ? 'row-open' : '') + '">' +
      '<td><button class="caret' + (open ? ' open' : '') + '" data-toggle="' + c.id + '" aria-label="Expand">' + (open ? '▾' : '▸') + '</button></td>' +
      '<td><a class="t-id" href="#/distributor-orders?o=' + c.id + '" data-toggle-link="' + c.id + '">' + c.id + '</a>' +
        (LUXMOD.isOnHold(c.distributorId) ? ' <span class="pill pill-red">Credit hold</span>' : '') +
        '<div class="t-sub">App ref ' + esc(c.appRef) + (c.invoice ? ' · Invoice ' + esc(c.invoice.no) : '') + '</div></td>' +
      '<td><div class="t-strong">' + esc(dName(c.distributorId)) + '</div>' +
        '<div class="t-sub">' + esc((D(c.distributorId) || {}).city || '') + ' · ' + c.distributorId + '</div></td>' +
      '<td>' + esc(c.date) + '<div class="t-sub">' + esc(c.time) + '</div></td>' +
      '<td class="num">' + c.retailerOrderIds.length + (c.ownCart && c.ownCart.length ? ' + ' + c.ownCart.length + ' own' : '') + '</td>' +
      '<td class="num">' + num(c.qty) + '</td>' +
      '<td class="num t-strong">' + inr(c.value) + '</td>' +
      '<td><span class="pill ' + st.pill + '">' + st.label + '</span></td>' +
      '<td class="num"><div class="t-actions">' +
        (st.action ? '<button class="btn btn-primary btn-sm" data-advance="' + c.id + '">' + st.action + '</button>' :
                     '<span class="pill pill-green pill-plain">Closed</span>') +
      '</div></td>' +
    '</tr>';

  if (!open) return rowsHtml;

  var merged = c.retailerOrderIds.map(function (id) { return RO(id); }).filter(Boolean);
  var t = coTotals(c);

  var sub =
    '<div class="expander-inner">' +
      '<div class="grid" style="grid-template-columns:1.6fr 1fr">' +
        '<div>' +
          '<div class="exp-title">Merged from ' + merged.length + ' retailer order' + (merged.length === 1 ? '' : 's') + '</div>' +
          '<table class="sub-tbl"><thead><tr><th>Retailer order</th><th>Retailer</th><th>Area</th>' +
            '<th>Items</th><th class="num">Qty</th><th class="num">Value</th><th>Status</th></tr></thead><tbody>' +
          merged.map(function (o) {
            var r = R(o.retailerId) || {};
            var s = roStatus(o);
            return '<tr><td><a class="t-id" href="#/retailer-orders?q=' + o.id + '">' + esc(o.id) + '</a>' +
              '<div class="t-sub">' + esc(o.date) + ' · ' + esc(o.time) + '</div></td>' +
              '<td><a class="link" href="#/retailers/' + o.retailerId + '">' + esc(r.shop || o.retailerId) + '</a></td>' +
              '<td>' + esc(r.area || '—') + '</td>' +
              '<td>' + o.items.map(function (it) {
                  return esc(it.name) + ' <span class="t-sub">' + esc(it.sku) + ' · ' + esc(it.size) + ' · ' + num(it.qty) + ' pcs</span>';
                }).join('<br>') + '</td>' +
              '<td class="num">' + num(o.qty) + '</td>' +
              '<td class="num t-strong">' + inr(o.value) + '</td>' +
              '<td><span class="pill ' + s.pill + '">' + esc(s.label) + '</span></td></tr>';
          }).join('') +
          ((c.ownCart || []).length ?
            c.ownCart.map(function (l) {
              return '<tr><td><span class="t-id">Own cart</span><div class="t-sub">Distributor top-up</div></td>' +
                '<td>' + esc(dName(c.distributorId)) + '</td><td>—</td>' +
                '<td>' + esc(l.name) + ' <span class="t-sub">' + esc(l.sku) + ' · Size ' + esc(l.size) + ' · ' + num(l.qty) + ' pcs</span></td>' +
                '<td class="num">' + num(l.qty) + '</td><td class="num t-strong">' + inr(l.value) + '</td>' +
                '<td><span class="pill pill-grey">Distributor line</span></td></tr>';
            }).join('') : '') +
          '</tbody></table>' +
          '<div class="exp-total">' +
            '<div>Retailer orders<strong>' + merged.length + '</strong></div>' +
            '<div>Own-cart lines<strong>' + (c.ownCart || []).length + '</strong></div>' +
            '<div>Total quantity<strong>' + num(t.qty) + ' pcs</strong></div>' +
            '<div>Total order value<strong>' + inr(t.value) + '</strong></div>' +
            (c.invoice ? '<div>Invoice<strong>' + esc(c.invoice.no) + ' · ' + inr(c.invoice.amount) + '</strong></div>' : '') +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="exp-title">Status timeline</div>' +
          '<ul class="tline">' +
          c.timeline.map(function (t2) {
            return '<li class="done"><div class="tl-t">' + esc(t2.label) + '</div>' +
              '<div class="tl-s">' + esc(t2.at) + (t2.note ? ' · ' + esc(t2.note) : '') + '</div></li>';
          }).join('') +
          remainingSteps(c).map(function (lbl) {
            return '<li class="pending"><div class="tl-t">' + esc(lbl) + '</div><div class="tl-s">Pending</div></li>';
          }).join('') +
          '</ul>' +
          '<div class="note">Each status change sends the distributor a WhatsApp update and cascades to every mapped retailer order inside this consolidation.</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  return rowsHtml + '<tr class="expander"><td colspan="9">' + sub + '</td></tr>';
}

function remainingSteps(c) {
  var names = { confirmed: 'Confirmed by Lux', processing: 'Under Processing', dispatched: 'Dispatched', delivered: 'Delivered' };
  var idx = CSTATUS_ORDER.indexOf(c.status);
  return CSTATUS_ORDER.slice(idx + 1).map(function (k) { return names[k]; });
}

/* --------------------------------------------------------- retailer orders */
function viewRetailerOrders() {
  var ui = state.ui;
  var all = state.data.retailerOrders;
  var q = ui.rOrderQ.trim().toLowerCase();

  var rows = all.filter(function (o) {
    var s = roStatus(o);
    if (ui.rOrderStatus !== 'all' && s.key !== ui.rOrderStatus) return false;
    if (ui.rOrderDist !== 'all' && o.distributorId !== ui.rOrderDist) return false;
    if (!q) return true;
    var hay = (o.id + ' ' + rName(o.retailerId) + ' ' + dName(o.distributorId) + ' ' +
      (o.consolidatedId || '') + ' ' + o.items.map(function (i) { return i.sku + ' ' + i.name; }).join(' ')).toLowerCase();
    return hay.indexOf(q) !== -1;
  });

  var keys = ['placed', 'accepted', 'merged', 'dispatched', 'delivered'];
  var lbl = { placed: 'Placed at distributor', accepted: 'Accepted', merged: 'Merged', dispatched: 'Dispatched', delivered: 'Delivered' };
  var counts = {}; keys.forEach(function (k) { counts[k] = all.filter(function (o) { return roStatus(o).key === k; }).length; });

  var chips = '<button class="chip' + (ui.rOrderStatus === 'all' ? ' is-active' : '') + '" data-rstatus="all">All<span class="c-n">' + all.length + '</span></button>' +
    keys.map(function (k) {
      return '<button class="chip' + (ui.rOrderStatus === k ? ' is-active' : '') + '" data-rstatus="' + k + '">' +
        lbl[k] + '<span class="c-n">' + counts[k] + '</span></button>';
    }).join('');

  return '' +
  '<div class="page-head"><div><h1>Retailer Orders</h1>' +
    '<p>Every bulk order a retailer placed with its mapped distributor, and the consolidated order it rolled into.</p></div>' +
    '<span class="spacer"></span>' +
    '<select class="inp" id="rorder-dist">' +
      '<option value="all">All distributors</option>' +
      state.data.distributors.map(function (d) {
        return '<option value="' + d.id + '"' + (ui.rOrderDist === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>';
      }).join('') +
    '</select>' +
    '<input class="inp" id="rorder-q" type="search" placeholder="Search order, retailer, SKU…" value="' + esc(ui.rOrderQ) + '" style="min-width:270px">' +
  '</div>' +

  '<div class="card"><div class="card-head"><div class="filters">' + chips + '</div></div>' +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Order ID</th><th>Retailer</th><th>Distributor</th><th>Placed</th>' +
    '<th class="num">Qty</th><th class="num">Value</th><th>Payment</th><th>Status</th><th>Consolidated order</th>' +
  '</tr></thead><tbody>' +
  (rows.length ? rows.map(function (o) {
    var r = R(o.retailerId) || {};
    var s = roStatus(o);
    return '<tr><td><span class="t-id">' + esc(o.id) + '</span>' +
      '<div class="t-sub">' + o.items.length + ' item' + (o.items.length === 1 ? '' : 's') + '</div></td>' +
      '<td><a class="link" href="#/retailers/' + o.retailerId + '">' + esc(r.shop || o.retailerId) + '</a>' +
        '<div class="t-sub">' + esc(r.area || '') + '</div></td>' +
      '<td><a class="link" href="#/distributors/' + o.distributorId + '">' + esc(dName(o.distributorId)) + '</a>' +
        '<div class="t-sub">' + o.distributorId + '</div></td>' +
      '<td>' + esc(o.date) + '<div class="t-sub">' + esc(o.time) + '</div></td>' +
      '<td class="num">' + num(o.qty) + '</td>' +
      '<td class="num t-strong">' + inr(o.value) + '</td>' +
      '<td>' + esc(o.payment) + '</td>' +
      '<td><span class="pill ' + s.pill + '">' + esc(s.label) + '</span></td>' +
      '<td>' + (o.consolidatedId ?
        '<a class="t-id" href="#/distributor-orders?o=' + o.consolidatedId + '">' + esc(o.consolidatedId) + '</a>' :
        '<span class="t-sub">Not merged yet</span>') + '</td></tr>';
  }).join('') : '<tr><td colspan="9"><div class="empty">No retailer orders match this filter.</div></td></tr>') +
  '</tbody></table></div></div>';
}

/* ------------------------------------------------------------ distributors */
function viewDistributors() {
  var q = state.ui.distQ.trim().toLowerCase();
  var rows = state.data.distributors.filter(function (d) {
    if (!q) return true;
    return (d.id + ' ' + d.name + ' ' + d.city + ' ' + d.state + ' ' + d.brands.join(' ')).toLowerCase().indexOf(q) !== -1;
  });

  return '' +
  '<div class="page-head"><div><h1>Distributors</h1>' +
    '<p>' + state.data.distributors.length + ' authorised distributors. Credit, brand authorisation and mapped retailer network.</p></div>' +
    '<span class="spacer"></span>' +
    '<input class="inp" id="dist-q" type="search" placeholder="Search distributor, city, brand…" value="' + esc(state.ui.distQ) + '" style="min-width:290px">' +
  '</div>' +
  '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Distributor</th><th>City</th><th class="num">Retailers mapped</th><th class="num">This-month sales</th>' +
    '<th class="num">Credit limit</th><th class="num">Outstanding</th><th>Authorised brands</th><th>Status</th><th class="num"></th>' +
  '</tr></thead><tbody>' +
  (rows.length ? rows.map(function (d) {
    var mapped = state.data.retailers.filter(function (r) { return r.distributorId === d.id; });
    var util = d.creditLimit ? Math.round(d.outstanding / d.creditLimit * 100) : 0;
    return '<tr><td><div class="t-strong"><a class="link" href="#/distributors/' + d.id + '">' + esc(d.name) + '</a></div>' +
      '<div class="t-sub">' + d.id + ' · ' + esc(d.owner) + '</div></td>' +
      '<td>' + esc(d.city) + '<div class="t-sub">' + esc(d.state) + '</div></td>' +
      '<td class="num">' + mapped.length + '<div class="t-sub">' + d.appNetwork.active + ' active in app</div></td>' +
      '<td class="num t-strong">' + inr(d.monthSales) + '<div class="t-sub">target ' + lakh(d.monthTarget) + '</div></td>' +
      '<td class="num">' + inr(d.creditLimit) + '</td>' +
      '<td class="num"><span class="' + (util > 85 ? 'pill pill-red' : util > 60 ? 'pill pill-amber' : 'pill pill-green') + '">' + inr(d.outstanding) + '</span>' +
        '<div class="t-sub">' + util + '% used</div></td>' +
      '<td>' + d.brands.map(function (b) { return '<span class="tag tag-on">' + esc(b) + '</span>'; }).join('') + '</td>' +
      '<td><span class="pill ' + (d.status === 'Active' ? 'pill-green' : 'pill-amber') + '">' + esc(d.status) + '</span></td>' +
      '<td class="num"><a class="btn btn-ghost btn-sm" href="#/distributors/' + d.id + '">View</a></td></tr>';
  }).join('') : '<tr><td colspan="9"><div class="empty">No distributors match that search.</div></td></tr>') +
  '</tbody></table></div></div>';
}

function viewDistributorDetail(id) {
  var d = D(id);
  if (!d) return '<div class="card"><div class="empty">Distributor ' + esc(id) + ' not found.</div></div>';
  var mapped = state.data.retailers.filter(function (r) { return r.distributorId === d.id; });
  var orders = state.data.consolidated.filter(function (c) { return c.distributorId === d.id; });
  var rOrders = state.data.retailerOrders.filter(function (o) { return o.distributorId === d.id; });
  var maxT = Math.max.apply(null, d.trend) || 1;
  var util = Math.round(d.outstanding / d.creditLimit * 100);

  return '' +
  '<div class="crumb"><a href="#/distributors">Distributors</a> › ' + esc(d.name) + '</div>' +
  '<div class="page-head"><div><h1>' + esc(d.name) + '</h1>' +
    '<p>' + d.id + ' · ' + esc(d.city) + ', ' + esc(d.state) + ' · distributor since ' + esc(d.since) + '</p></div></div>' +

  '<div class="detail-grid">' +
    '<div>' +
      '<div class="id-card mb16">' +
        '<div class="id-top"><div class="id-av">' + initials(d.name) + '</div>' +
          '<h2>' + esc(d.name) + '</h2><div class="id-sub">' + d.id + ' · Authorised Lux distributor</div></div>' +
        '<div class="stat-row">' +
          '<div class="st"><div class="st-n">' + mapped.length + '</div><div class="st-l">Retailers</div></div>' +
          '<div class="st"><div class="st-n">' + orders.length + '</div><div class="st-l">Orders</div></div>' +
          '<div class="st"><div class="st-n">#' + d.zoneRank + '</div><div class="st-l">' + esc(d.zone) + ' rank</div></div>' +
        '</div>' +
        '<div class="kv">' +
          kv('Owner', esc(d.owner)) +
          kv('Registered mobile', esc(d.mobile)) +
          kv('Shown in distributor app as', esc(maskPhone(d.mobile))) +
          kv('GSTIN', esc(d.gstin)) +
          kv('Warehouse', esc(d.warehouse)) +
          kv('Account status', '<span class="pill ' + (d.status === 'Active' ? 'pill-green' : 'pill-amber') + '">' + esc(d.status) + '</span>') +
          kv('Distributor tier', '<span class="tier tier-' + esc(d.tier) + '">' + esc(d.tier) + '</span> ' + num(d.points) + ' pts') +
          kv('Points to next tier', num(d.pointsToNextTier)) +
        '</div>' +
      '</div>' +

      '<div class="card mb16"><div class="card-head"><h2>Credit</h2></div><div class="card-body">' +
        '<div class="hbar-row"><div><div class="hbar-name">Credit used</div>' +
        '<div class="hbar-sub">' + inr(d.outstanding) + ' of ' + inr(d.creditLimit) + '</div>' +
        '<div class="hbar-track"><div class="hbar-fill" style="width:' + util + '%"></div></div></div>' +
        '<div class="hbar-val">' + util + '%</div></div>' +
        '<div class="kv" style="padding-left:0;padding-right:0">' +
          kv('Credit limit', inr(d.creditLimit)) +
          kv('Outstanding', inr(d.outstanding)) +
          kv('Available credit', inr(d.creditLimit - d.outstanding)) +
        '</div></div></div>' +

      '<div class="card"><div class="card-head"><h2>Invite stats</h2>' +
        '<span class="sub">' + esc(d.invites.channel) + '</span></div>' +
        '<div class="stat-row">' +
          '<div class="st"><div class="st-n">' + d.invites.sent + '</div><div class="st-l">Sent</div></div>' +
          '<div class="st"><div class="st-n">' + d.invites.accepted + '</div><div class="st-l">Accepted</div></div>' +
          '<div class="st"><div class="st-n">' + d.invites.pending + '</div><div class="st-l">Pending</div></div>' +
        '</div>' +
        '<div class="card-body"><div class="note">App network reported by the distributor app: ' +
          d.appNetwork.total + ' retailers · ' + d.appNetwork.active + ' active · ' +
          d.appNetwork.lowActivity + ' low activity · ' + d.appNetwork.pending + ' pending. ' +
          'The list on the right is the Lux HQ master extract.</div></div>' +
      '</div>' +
    '</div>' +

    '<div>' +
      '<div class="card mb16"><div class="card-head"><h2>Authorised brands</h2></div>' +
        '<div class="card-body">' +
          state.data.brands.map(function (b) {
            var on = d.brands.indexOf(b) !== -1;
            return '<span class="tag ' + (on ? 'tag-on' : '') + '">' + esc(b) + (on ? ' ✓' : ' — not authorised') + '</span>';
          }).join('') +
        '</div></div>' +

      '<div class="card mb16"><div class="card-head"><h2>Monthly purchase trend</h2>' +
        '<span class="sub">Jul – Dec</span></div><div class="card-body"><div class="bars">' +
        d.trend.map(function (v, i) {
          return '<div class="b"><span class="b-val">' + lakh(v) + '</span>' +
            '<div class="b-col" style="height:' + Math.max(4, Math.round(v / maxT * 118)) + 'px"></div>' +
            '<span class="b-lab">' + state.data.monthLabels[i] + '</span></div>';
        }).join('') + '</div></div></div>' +

      '<div class="card mb16"><div class="card-head"><h2>Consolidated orders to Lux</h2>' +
        '<span class="sub">' + orders.length + ' orders</span></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order ID</th><th>Date</th>' +
        '<th class="num">Retailer orders</th><th class="num">Value</th><th>Invoice</th><th>Status</th></tr></thead><tbody>' +
        (orders.length ? orders.map(function (c) {
          return '<tr><td><a class="t-id" href="#/distributor-orders?o=' + c.id + '">' + c.id + '</a></td>' +
            '<td>' + esc(c.date) + '</td><td class="num">' + c.retailerOrderIds.length + '</td>' +
            '<td class="num t-strong">' + inr(c.value) + '</td>' +
            '<td>' + (c.invoice ? esc(c.invoice.no) : '<span class="t-sub">—</span>') + '</td>' +
            '<td><span class="pill ' + CSTATUS[c.status].pill + '">' + CSTATUS[c.status].label + '</span></td></tr>';
        }).join('') : '<tr><td colspan="6"><div class="empty">No orders yet.</div></td></tr>') +
        '</tbody></table></div></div>' +

      '<div class="card"><div class="card-head"><h2>Mapped retailers</h2>' +
        '<span class="sub">' + mapped.length + ' in the Lux HQ master · ' + rOrders.length + ' retailer orders received</span></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Shop</th><th>Area</th><th>Phone (Lux HQ)</th>' +
        '<th>Tier</th><th class="num">Points</th><th>Last order</th><th>Status</th></tr></thead><tbody>' +
        (mapped.length ? mapped.map(function (r) {
          return '<tr><td><a class="link" href="#/retailers/' + r.id + '">' + esc(r.shop) + '</a>' +
            '<div class="t-sub">' + r.id + '</div></td>' +
            '<td>' + esc(r.area) + '</td>' +
            '<td>' + esc(r.phone) + '<div class="t-sub">app: ' + esc(maskPhone(r.phone)) + '</div></td>' +
            '<td><span class="tier tier-' + (r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier) + '</span></td>' +
            '<td class="num">' + num(r.points) + '</td><td>' + esc(r.lastOrder) + '</td>' +
            '<td>' + retailerPill(r) + '</td></tr>';
        }).join('') : '<tr><td colspan="7"><div class="empty">No mapped retailers.</div></td></tr>') +
        '</tbody></table></div></div>' +
    '</div>' +
  '</div>';
}

function kv(k, v) { return '<div class="kv-row"><span class="kv-k">' + k + '</span><span class="kv-v">' + v + '</span></div>'; }
function retailerPill(r) {
  var m = { Active: 'pill-green', Pending: 'pill-amber', 'Low activity': 'pill-grey', Inactive: 'pill-red' };
  return '<span class="pill ' + (m[r.status] || 'pill-grey') + '">' + esc(r.status) + '</span>';
}

/* ---------------------------------------------------------------- retailers */
function viewRetailers() {
  var ui = state.ui, q = ui.retQ.trim().toLowerCase();
  var rows = state.data.retailers.filter(function (r) {
    if (ui.retDist !== 'all' && r.distributorId !== ui.retDist) return false;
    if (ui.retTier !== 'all' && r.tier !== ui.retTier) return false;
    if (!q) return true;
    return (r.id + ' ' + r.shop + ' ' + r.area + ' ' + r.phone + ' ' + r.owner + ' ' + dName(r.distributorId)).toLowerCase().indexOf(q) !== -1;
  });

  return '' +
  '<div class="page-head"><div><h1>Retailers</h1>' +
    '<p>Retailer master. <strong>Only Lux HQ sees full phone numbers</strong> — distributors see them masked in their app.</p></div>' +
    '<span class="spacer"></span>' +
    '<select class="inp" id="ret-dist"><option value="all">All distributors</option>' +
      state.data.distributors.map(function (d) {
        return '<option value="' + d.id + '"' + (ui.retDist === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>';
      }).join('') + '</select>' +
    '<select class="inp" id="ret-tier" style="min-width:140px"><option value="all">All tiers</option>' +
      ['Silver', 'Gold', 'Platinum'].map(function (t) {
        return '<option value="' + t + '"' + (ui.retTier === t ? ' selected' : '') + '>' + t + '</option>';
      }).join('') + '</select>' +
    '<input class="inp" id="ret-q" type="search" placeholder="Search shop, area, phone…" value="' + esc(ui.retQ) + '" style="min-width:260px">' +
  '</div>' +
  '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Shop</th><th>Area</th><th>Phone</th><th>Mapped distributor</th><th>Tier</th>' +
    '<th class="num">Points</th><th>Last order</th><th>Status</th><th class="num"></th>' +
  '</tr></thead><tbody>' +
  (rows.length ? rows.map(function (r) {
    return '<tr><td><div class="t-strong"><a class="link" href="#/retailers/' + r.id + '">' + esc(r.shop) + '</a></div>' +
      '<div class="t-sub">' + r.id + ' · ' + esc(r.owner) + '</div></td>' +
      '<td>' + esc(r.area) + '</td>' +
      '<td>' + esc(r.phone) + '<div class="t-sub">app: ' + esc(maskPhone(r.phone)) + '</div></td>' +
      '<td><a class="link" href="#/distributors/' + r.distributorId + '">' + esc(dName(r.distributorId)) + '</a></td>' +
      '<td><span class="tier tier-' + (r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier) + '</span></td>' +
      '<td class="num">' + num(r.points) + '</td>' +
      '<td>' + esc(r.lastOrder) + '</td>' +
      '<td>' + retailerPill(r) + '</td>' +
      '<td class="num"><a class="btn btn-ghost btn-sm" href="#/retailers/' + r.id + '">View</a></td></tr>';
  }).join('') : '<tr><td colspan="9"><div class="empty">No retailers match that filter.</div></td></tr>') +
  '</tbody></table></div></div>';
}

function viewRetailerDetail(id) {
  var r = R(id);
  if (!r) return '<div class="card"><div class="empty">Retailer ' + esc(id) + ' not found.</div></div>';
  var orders = state.data.retailerOrders.filter(function (o) { return o.retailerId === r.id; });
  var totalValue = orders.reduce(function (a, o) { return a + o.value; }, 0);
  var totalQty = orders.reduce(function (a, o) { return a + o.qty; }, 0);
  var pts = state.data.pointsLedger.filter(function (p) { return p.retailerId === r.id; });

  return '' +
  '<div class="crumb"><a href="#/retailers">Retailers</a> › ' + esc(r.shop) + '</div>' +
  '<div class="page-head"><div><h1>' + esc(r.shop) + '</h1>' +
    '<p>' + r.id + ' · ' + esc(r.area) + ' · retailer since ' + esc(r.joined) + '</p></div>' +
    '<span class="spacer"></span>' +
    '<button class="btn btn-primary" data-remap="' + r.id + '">Remap to another distributor</button>' +
  '</div>' +

  '<div class="detail-grid">' +
    '<div>' +
      '<div class="id-card mb16">' +
        '<div class="id-top"><div class="id-av">' + initials(r.shop) + '</div>' +
          '<h2>' + esc(r.shop) + '</h2><div class="id-sub">' + r.id + ' · ' + esc(r.status) + ' retailer</div></div>' +
        '<div class="stat-row">' +
          '<div class="st"><div class="st-n">' + orders.length + '</div><div class="st-l">Orders</div></div>' +
          '<div class="st"><div class="st-n">' + num(totalQty) + '</div><div class="st-l">Pieces</div></div>' +
          '<div class="st"><div class="st-n">' + num(r.points) + '</div><div class="st-l">Points</div></div>' +
        '</div>' +
        '<div class="kv">' +
          kv('Owner', esc(r.owner)) +
          kv('Phone (Lux HQ only)', '<strong style="color:var(--maroon)">' + esc(r.phone) + '</strong>') +
          kv('Seen by distributor as', esc(maskPhone(r.phone))) +
          kv('Area', esc(r.area)) +
          kv('City', esc(r.city)) +
          kv('Mapped distributor', '<a class="link" href="#/distributors/' + r.distributorId + '">' + esc(dName(r.distributorId)) + '</a>') +
          kv('Loyalty tier', '<span class="tier tier-' + (r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier) + '</span>') +
          kv('Lifetime order value', inr(totalValue)) +
          kv('Last order', esc(r.lastOrder)) +
          kv('Status', retailerPill(r)) +
        '</div>' +
      '</div>' +
      (r.note ? '<div class="note mb16">' + esc(r.note) + '</div>' : '') +
      '<div class="note">Phone numbers are visible in full only at Lux head office. The distributor app shows ' +
        esc(maskPhone(r.phone)) + ' for this retailer.</div>' +
    '</div>' +

    '<div>' +
      '<div class="card mb16"><div class="card-head"><h2>Orders</h2>' +
        '<span class="sub">' + orders.length + ' orders · ' + inr(totalValue) + '</span></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Order ID</th><th>Date</th><th>Items</th>' +
        '<th class="num">Qty</th><th class="num">Value</th><th>Status</th><th>Consolidated</th></tr></thead><tbody>' +
        (orders.length ? orders.map(function (o) {
          var s = roStatus(o);
          return '<tr><td><span class="t-id">' + esc(o.id) + '</span></td><td>' + esc(o.date) + '</td>' +
            '<td>' + o.items.map(function (it) { return esc(it.name) + ' <span class="t-sub">(' + esc(it.sku) + ')</span>'; }).join('<br>') + '</td>' +
            '<td class="num">' + num(o.qty) + '</td><td class="num t-strong">' + inr(o.value) + '</td>' +
            '<td><span class="pill ' + s.pill + '">' + esc(s.label) + '</span></td>' +
            '<td>' + (o.consolidatedId ? '<a class="t-id" href="#/distributor-orders?o=' + o.consolidatedId + '">' + esc(o.consolidatedId) + '</a>' : '<span class="t-sub">—</span>') + '</td></tr>';
        }).join('') : '<tr><td colspan="7"><div class="empty">No orders yet.</div></td></tr>') +
        '</tbody></table></div></div>' +

      '<div class="card"><div class="card-head"><h2>Points ledger</h2>' +
        '<span class="sub">Balance ' + num(r.points) + ' pts</span></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Entry</th><th>Date</th><th>Reference</th>' +
        '<th>Type</th><th class="num">Points</th><th>Note</th></tr></thead><tbody>' +
        (pts.length ? pts.map(function (p) {
          return '<tr><td class="t-id">' + esc(p.id) + '</td><td>' + esc(p.date) + '</td><td>' + esc(p.ref) + '</td>' +
            '<td><span class="pill ' + (p.points > 0 ? 'pill-green' : 'pill-amber') + '">' + esc(p.type) + '</span></td>' +
            '<td class="num t-strong">' + (p.points > 0 ? '+' : '') + num(p.points) + '</td>' +
            '<td class="t-sub">' + esc(p.note) + '</td></tr>';
        }).join('') : '<tr><td colspan="6"><div class="empty">No points activity.</div></td></tr>') +
        '</tbody></table></div></div>' +
    '</div>' +
  '</div>';
}

/* ---------------------------------------------------------------- approvals */
function viewApprovals() {
  var tab = state.ui.apprTab;
  var all = state.data.approvals;
  var counts = {
    Pending: all.filter(function (a) { return a.status === 'Pending'; }).length,
    Approved: all.filter(function (a) { return a.status === 'Approved'; }).length,
    Rejected: all.filter(function (a) { return a.status === 'Rejected'; }).length
  };
  var rows = all.filter(function (a) { return tab === 'All' ? true : a.status === tab; });
  var pillFor = { Pending: 'pill-amber', Approved: 'pill-green', Rejected: 'pill-red' };

  return '' +
  '<div class="page-head"><div><h1>Approvals</h1>' +
    '<p>Brand access requests from distributors, retailer sign-ups raised through invite links, and credit limit requests.</p></div></div>' +
  '<div class="card"><div class="card-head"><div class="filters">' +
    ['Pending', 'Approved', 'Rejected', 'All'].map(function (t) {
      return '<button class="chip' + (tab === t ? ' is-active' : '') + '" data-appr="' + t + '">' + t +
        (counts[t] !== undefined ? '<span class="c-n">' + counts[t] + '</span>' : '<span class="c-n">' + all.length + '</span>') + '</button>';
    }).join('') + '</div></div>' +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Request</th><th>Type</th><th>Raised by</th><th>Date</th><th>Detail</th><th>Status</th><th class="num">Decision</th>' +
  '</tr></thead><tbody>' +
  (rows.length ? rows.map(function (a) {
    return '<tr><td><span class="t-id">' + esc(a.id) + '</span>' +
      '<div class="t-strong">' + esc(a.subject) + '</div></td>' +
      '<td><span class="pill pill-grey pill-plain">' + esc(a.type) + '</span></td>' +
      '<td><a class="link" href="#/distributors/' + a.raisedBy + '">' + esc(a.raisedByName) + '</a>' +
        '<div class="t-sub">' + esc(a.raisedBy) + '</div></td>' +
      '<td>' + esc(a.date) + '</td>' +
      '<td style="max-width:360px"><div class="t-sub">' + esc(a.detail) + '</div>' +
        (a.comment ? '<div class="t-sub" style="margin-top:5px;color:var(--maroon)"><strong>Lux comment:</strong> ' + esc(a.comment) + '</div>' : '') + '</td>' +
      '<td><span class="pill ' + pillFor[a.status] + '">' + esc(a.status) + '</span></td>' +
      '<td class="num"><div class="t-actions">' +
        (a.status === 'Pending' ?
          '<button class="btn btn-primary btn-sm" data-approve="' + a.id + '">Approve</button>' +
          '<button class="btn btn-danger btn-sm" data-reject="' + a.id + '">Reject</button>' :
          '<span class="t-sub">Closed' + (a.decidedOn ? ' · ' + esc(a.decidedOn) : '') + '</span>') +
      '</div></td></tr>';
  }).join('') : '<tr><td colspan="7"><div class="empty">Nothing here.</div></td></tr>') +
  '</tbody></table></div></div>';
}

/* --------------------------------------------------------- schemes & loyalty */
function viewSchemes() {
  var d = state.data;
  var tab = state.ui.schemeTab;
  var tierCounts = {};
  ['Silver', 'Gold', 'Platinum'].forEach(function (t) {
    tierCounts[t] = d.retailers.filter(function (r) { return r.tier === t; }).length;
  });
  var issued = d.pointsLedger.reduce(function (a, p) { return a + (p.points > 0 ? p.points : 0); }, 0);
  var redeemed = d.pointsLedger.reduce(function (a, p) { return a + (p.points < 0 ? -p.points : 0); }, 0);

  var body;
  if (tab === 'schemes') {
    body = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>Scheme</th><th>Type</th><th>Validity</th><th>Eligible products</th><th>Purchase condition</th>' +
      '<th>Benefit</th><th>Scope</th><th class="num">Distributors</th><th>Status</th></tr></thead><tbody>' +
      d.schemes.map(function (s) {
        return '<tr><td><span class="t-id">' + esc(s.id) + '</span><div class="t-strong">' + esc(s.name) + '</div></td>' +
          '<td><span class="pill pill-grey pill-plain">' + esc(s.type) + '</span></td>' +
          '<td>' + esc(s.from) + '<div class="t-sub">to ' + esc(s.to) + '</div></td>' +
          '<td class="t-sub">' + esc(s.eligible) + '</td>' +
          '<td class="t-sub">' + esc(s.condition) + '</td>' +
          '<td class="t-sub">' + esc(s.benefit) + '</td>' +
          '<td class="t-sub">' + esc(s.scope) + '</td>' +
          '<td class="num">' + s.enrolled + '</td>' +
          '<td><span class="pill ' + (s.status === 'Active' ? 'pill-green' : 'pill-blue') + '">' + esc(s.status) + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
  } else if (tab === 'tiers') {
    body = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>Tier</th><th>Qualifying purchase (per quarter)</th><th>Earn rate</th><th>Benefits</th>' +
      '<th class="num">Retailers</th></tr></thead><tbody>' +
      d.tiers.map(function (t) {
        return '<tr><td><span class="tier tier-' + esc(t.name) + '">' + esc(t.name) + '</span></td>' +
          '<td>' + inr(t.from) + (t.to ? ' – ' + inr(t.to) : ' and above') + '</td>' +
          '<td class="t-strong">' + esc(t.earn) + '</td>' +
          '<td class="t-sub">' + esc(t.perks) + '</td>' +
          '<td class="num t-strong">' + tierCounts[t.name] + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="card-body"><div class="note">Distributors carry their own incentive wallet and tier, shown on each distributor detail page. ' +
      'It is separate from retailer loyalty points, exactly as the distributor app states.</div></div>';
  } else {
    body = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>Entry</th><th>Date</th><th>Retailer</th><th>Distributor</th><th>Reference</th>' +
      '<th>Type</th><th class="num">Points</th><th>Note</th></tr></thead><tbody>' +
      d.pointsLedger.map(function (p) {
        var r = R(p.retailerId) || {};
        return '<tr><td class="t-id">' + esc(p.id) + '</td><td>' + esc(p.date) + '</td>' +
          '<td><a class="link" href="#/retailers/' + p.retailerId + '">' + esc(r.shop || p.retailerId) + '</a>' +
            '<div class="t-sub"><span class="tier tier-' + (r.tier === '—' || !r.tier ? 'none' : esc(r.tier)) + '">' + esc(r.tier || '—') + '</span></div></td>' +
          '<td class="t-sub">' + esc(dName(r.distributorId)) + '</td>' +
          '<td>' + esc(p.ref) + '</td>' +
          '<td><span class="pill ' + (p.points > 0 ? 'pill-green' : 'pill-amber') + '">' + esc(p.type) + '</span></td>' +
          '<td class="num t-strong">' + (p.points > 0 ? '+' : '') + num(p.points) + '</td>' +
          '<td class="t-sub">' + esc(p.note) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  return '' +
  '<div class="page-head"><div><h1>Schemes &amp; Loyalty</h1>' +
    '<p>Schemes published to the distributor and retailer apps, retailer tier rules and the points ledger.</p></div>' +
    '<span class="spacer"></span>' +
    '<button class="btn btn-primary" id="btn-add-scheme">+ Add scheme</button>' +
  '</div>' +

  '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
    kpi('Active schemes', num(d.schemes.filter(function (s) { return s.status === 'Active'; }).length), 'Live in both apps', 'k-good') +
    kpi('Points issued', num(issued), 'Across ' + d.pointsLedger.length + ' ledger entries') +
    kpi('Points redeemed', num(redeemed), 'Against scheme rewards') +
    kpi('Retailers by tier', tierCounts.Silver + ' / ' + tierCounts.Gold + ' / ' + tierCounts.Platinum, 'Silver / Gold / Platinum') +
  '</div>' +

  '<div class="card"><div class="card-head"><div class="filters">' +
    [['schemes', 'Active schemes'], ['tiers', 'Tier rules'], ['ledger', 'Points ledger']].map(function (t) {
      return '<button class="chip' + (tab === t[0] ? ' is-active' : '') + '" data-scheme-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div></div>' + body + '</div>';
}

/* =============================== ROLE DEMO =============================== */
var ROLE_PROFILE = {
  'Super Admin':   { name: 'Swapan Mukherjee', sub: 'Super Admin · Head Office', av: 'SM' },
  'HQ Admin':      { name: 'Lux HQ Admin',     sub: 'Head Office · Kolkata',     av: 'LH' },
  'RSM':           { name: 'Sujata Mitra',     sub: 'RSM · West Bengal',         av: 'SM' },
  'Sales Officer': { name: 'Pritam Dey',       sub: 'Sales Officer · Kolkata N', av: 'PD' },
  'Finance':       { name: 'Anjali Chatterjee',sub: 'Finance · Head Office',     av: 'AC' },
  'Distributor':   { name: 'Eastern Distributors', sub: 'Distributor · LX-D-78231', av: 'ED' },
  'Retailer':      { name: 'Rahul Stores',     sub: 'Retailer · R-10025',        av: 'RS' }
};

function paintRole() {
  var role = state.session.role;
  var p = ROLE_PROFILE[role] || ROLE_PROFILE['HQ Admin'];
  document.getElementById('profile-name').textContent = p.name;
  document.getElementById('profile-sub').textContent = p.sub;
  document.getElementById('profile-av').textContent = p.av;
  var sel = document.getElementById('role-switch');
  if (sel && sel.value !== role) sel.value = role;
  document.body.classList.toggle('role-limited', role !== 'Super Admin' && role !== 'HQ Admin');
}

function noAccess(route) {
  var role = state.session.role;
  var mod = null;
  state.data.modules.forEach(function (m) { if (m.key === route) mod = m; });
  return '<div class="card"><div class="card-body"><div class="empty">' +
    '<div class="noacc-ico"></div>' +
    '<h2 style="margin:10px 0 6px">No access</h2>' +
    '<p>The <strong>' + esc(role) + '</strong> role cannot view ' +
    '<strong>' + esc(mod ? mod.name : route) + '</strong>.</p>' +
    '<p class="t-sub">Change the role in “Viewing as” at the top right, or adjust the matrix in ' +
    '<a class="link" href="#/users">User Management → Roles &amp; Permissions</a>.</p>' +
    '</div></div></div>';
}

/* ================================ ROUTING ================================ */
function parseHash() {
  var h = (location.hash || '#/dashboard').replace(/^#/, '');
  var qi = h.indexOf('?');
  var query = {};
  if (qi !== -1) {
    h.slice(qi + 1).split('&').forEach(function (kv2) {
      var p = kv2.split('=');
      query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
    });
    h = h.slice(0, qi);
  }
  var parts = h.split('/').filter(Boolean);
  return { route: parts[0] || 'dashboard', id: parts[1] || null, query: query };
}

function render() {
  if (!state.session.loggedIn) {
    document.getElementById('login-screen').hidden = false;
    document.getElementById('app-shell').hidden = true;
    return;
  }
  document.getElementById('login-screen').hidden = true;
  document.getElementById('app-shell').hidden = false;

  var r = parseHash();
  var view = document.getElementById('view');
  var np0 = document.getElementById('notif-panel'); if (np0) np0.hidden = true;
  var sr0 = document.getElementById('search-results'); if (sr0) sr0.hidden = true;
  var html = '';

  switch (r.route) {
    case 'dashboard':          html = viewDashboard(); break;
    case 'distributor-orders':
      if (r.query.o) { state.ui.openOrders[r.query.o] = true; state.ui.dOrderStatus = 'all'; }
      html = viewDistributorOrders(); break;
    case 'retailer-orders':
      if (r.query.q) { state.ui.rOrderQ = r.query.q; state.ui.rOrderStatus = 'all'; }
      html = viewRetailerOrders(); break;
    case 'distributors':       html = r.id ? viewDistributorDetail(r.id) : viewDistributors(); break;
    case 'retailers':          html = r.id ? viewRetailerDetail(r.id) : viewRetailers(); break;
    case 'approvals':          html = viewApprovals(); break;
    case 'schemes':            html = viewSchemes(); break;
    default:
      html = LUXMOD.renderRoute(r.route, r.id);
      if (html === null) html = viewDashboard();
  }

  /* role gate (demo only) */
  if (!LUXMOD.can(r.route === 'dashboard' ? 'dashboard' : r.route, 'view')) {
    html = noAccess(r.route);
  }

  view.innerHTML = html;
  window.scrollTo(0, 0);
  LUXMOD.mount(r.route);

  /* sidebar active state, role visibility + badges */
  var links = document.querySelectorAll('#sidebar-nav a');
  for (var i = 0; i < links.length; i++) {
    var rt = links[i].getAttribute('data-route');
    links[i].classList.toggle('is-active', rt === r.route);
    links[i].hidden = !LUXMOD.can(rt, 'view');
  }
  var groups = document.querySelectorAll('#sidebar-nav .nav-group');
  for (var g = 0; g < groups.length; g++) {
    var node = groups[g].nextElementSibling, any = false;
    while (node && node.tagName === 'A') { if (!node.hidden) any = true; node = node.nextElementSibling; }
    groups[g].hidden = !any;
  }

  var pending = state.data.consolidated.filter(function (c) { return c.status === 'pending'; }).length;
  var apr = state.data.approvals.filter(function (a) { return a.status === 'Pending'; }).length;
  var credAl = LUXMOD.creditAlerts().length;
  var redeem = state.data.redemptions.filter(function (x) { return x.status === 'Pending'; }).length;
  document.getElementById('nav-badge-dorders').textContent = pending ? String(pending) : '';
  document.getElementById('nav-badge-approvals').textContent = apr ? String(apr) : '';
  document.getElementById('nav-badge-credit').textContent = credAl ? String(credAl) : '';
  document.getElementById('nav-badge-rewards').textContent = redeem ? String(redeem) : '';
  var unread = state.data.notifications.filter(function (n) { return n.unread; }).length;
  document.getElementById('notif-dot').textContent = unread ? ' ' : '';
  paintRole();

  /* clean the ?o= / ?q= off the URL so refresh is tidy */
  if (r.query.o || r.query.q) {
    try { history.replaceState(null, '', '#/' + r.route); } catch (e) { /* file:// */ }
  }
}

/* ========================= EVENT WIRING (delegated) ====================== */
function onClick(e) {
  var t = e.target;
  function up(attr) {
    var n = t;
    while (n && n !== document.body) { if (n.getAttribute && n.hasAttribute(attr)) return n; n = n.parentNode; }
    return null;
  }
  var n;

  if (LUXMOD.handleClick(e, up)) return;

  if ((n = up('data-toggle'))) {
    e.preventDefault();
    var id = n.getAttribute('data-toggle');
    state.ui.openOrders[id] = !state.ui.openOrders[id];
    render(); return;
  }
  if ((n = up('data-toggle-link'))) {
    e.preventDefault();
    var id2 = n.getAttribute('data-toggle-link');
    state.ui.openOrders[id2] = !state.ui.openOrders[id2];
    render(); return;
  }
  if ((n = up('data-advance'))) { e.preventDefault(); advanceOrder(n.getAttribute('data-advance')); return; }
  if ((n = up('data-dstatus'))) { state.ui.dOrderStatus = n.getAttribute('data-dstatus'); render(); return; }
  if ((n = up('data-rstatus'))) { state.ui.rOrderStatus = n.getAttribute('data-rstatus'); render(); return; }
  if ((n = up('data-appr'))) { state.ui.apprTab = n.getAttribute('data-appr'); render(); return; }
  if ((n = up('data-scheme-tab'))) { state.ui.schemeTab = n.getAttribute('data-scheme-tab'); render(); return; }
  if ((n = up('data-approve'))) { e.preventDefault(); decideApproval(n.getAttribute('data-approve'), 'Approve'); return; }
  if ((n = up('data-reject'))) { e.preventDefault(); decideApproval(n.getAttribute('data-reject'), 'Reject'); return; }
  if ((n = up('data-remap'))) { e.preventDefault(); remapRetailer(n.getAttribute('data-remap')); return; }
  if ((n = up('data-go-status'))) {
    state.ui.dOrderStatus = n.getAttribute('data-go-status');
    location.hash = '#/distributor-orders';
    render(); return;
  }
  if (t.id === 'btn-add-scheme') { e.preventDefault(); addScheme(); return; }

  /* close popovers on outside click */
  var np = document.getElementById('notif-panel');
  if (np && !np.hidden && !up('data-keep-notif') && t.id !== 'btn-notif' && !document.getElementById('btn-notif').contains(t)) np.hidden = true;
  var sr = document.getElementById('search-results');
  if (sr && !sr.hidden && t.id !== 'global-search' && !sr.contains(t)) sr.hidden = true;
}

function onInput(e) {
  var t = e.target;
  var mod = LUXMOD.handleInput(t);
  if (mod) { rerenderKeepFocus(mod); return; }
  if (t.id === 'dorder-q') { state.ui.dOrderQ = t.value; rerenderKeepFocus(t.id); return; }
  if (t.id === 'rorder-q') { state.ui.rOrderQ = t.value; rerenderKeepFocus(t.id); return; }
  if (t.id === 'dist-q')   { state.ui.distQ  = t.value; rerenderKeepFocus(t.id); return; }
  if (t.id === 'ret-q')    { state.ui.retQ   = t.value; rerenderKeepFocus(t.id); return; }
  if (t.id === 'global-search') { globalSearch(t.value); return; }
}

function onChange(e) {
  var t = e.target;
  if (t.id === 'role-switch') {
    state.session.role = t.value;
    save();
    toast('Viewing as ' + t.value, 'Sidebar modules are filtered to this role (demo only).');
    if (!LUXMOD.can(parseHash().route, 'view')) location.hash = '#/dashboard';
    render();
    return;
  }
  if (LUXMOD.handleChange(t)) return;
  if (t.id === 'rorder-dist') { state.ui.rOrderDist = t.value; render(); }
  if (t.id === 'ret-dist')    { state.ui.retDist   = t.value; render(); }
  if (t.id === 'ret-tier')    { state.ui.retTier   = t.value; render(); }
}

function rerenderKeepFocus(inputId) {
  render();
  var el = document.getElementById(inputId);
  if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}

/* ---------------------------------------------------------- global search */
function globalSearch(q) {
  var box = document.getElementById('search-results');
  q = q.trim().toLowerCase();
  if (!q) { box.hidden = true; box.innerHTML = ''; return; }
  var out = [];

  state.data.consolidated.forEach(function (c) {
    if ((c.id + ' ' + c.appRef + ' ' + dName(c.distributorId)).toLowerCase().indexOf(q) !== -1)
      out.push({ h: '#/distributor-orders?o=' + c.id, t: c.id, s: 'Consolidated order · ' + dName(c.distributorId) + ' · ' + inr(c.value) });
  });
  state.data.retailerOrders.forEach(function (o) {
    if ((o.id + ' ' + rName(o.retailerId)).toLowerCase().indexOf(q) !== -1)
      out.push({ h: '#/retailer-orders?q=' + o.id, t: o.id, s: 'Retailer order · ' + rName(o.retailerId) + ' · ' + inr(o.value) });
  });
  state.data.distributors.forEach(function (d) {
    if ((d.id + ' ' + d.name + ' ' + d.city).toLowerCase().indexOf(q) !== -1)
      out.push({ h: '#/distributors/' + d.id, t: d.name, s: 'Distributor · ' + d.id + ' · ' + d.city });
  });
  state.data.retailers.forEach(function (r) {
    if ((r.id + ' ' + r.shop + ' ' + r.area + ' ' + r.phone).toLowerCase().indexOf(q) !== -1)
      out.push({ h: '#/retailers/' + r.id, t: r.shop, s: 'Retailer · ' + r.id + ' · ' + r.area });
  });
  state.data.schemes.forEach(function (s) {
    if ((s.id + ' ' + s.name).toLowerCase().indexOf(q) !== -1)
      out.push({ h: '#/schemes', t: s.name, s: 'Scheme · ' + s.type });
  });

  box.hidden = false;
  box.innerHTML = out.length
    ? out.slice(0, 12).map(function (x) {
        return '<a href="' + x.h + '"><div class="sr-t">' + esc(x.t) + '</div><div class="sr-s">' + esc(x.s) + '</div></a>';
      }).join('')
    : '<div class="sr-empty">Nothing found for “' + esc(q) + '”.</div>';
}

/* ------------------------------------------------------------ notifications */
function renderNotifications() {
  var p = document.getElementById('notif-panel');
  var list = state.data.notifications;
  p.innerHTML =
    '<div class="notif-head"><strong>Notifications</strong>' +
      '<button class="btn btn-link" id="mark-read" style="margin:0">Mark all read</button></div>' +
    '<div class="notif-list">' +
    (list.length ? list.slice(0, 12).map(function (n) {
      return '<a class="notif-item' + (n.unread ? ' unread' : '') + '" href="' + n.route + '" data-keep-notif>' +
        '<div class="nt">' + esc(n.title) + '</div>' +
        '<div class="nb">' + esc(n.body) + '</div>' +
        '<div class="na">' + esc(n.at) + '</div></a>';
    }).join('') : '<div class="empty">Nothing new.</div>') +
    '</div>';
}

/* ================================== LOGIN ================================ */
function wireLogin() {
  var stepM = document.getElementById('login-step-mobile');
  var stepO = document.getElementById('login-step-otp');

  document.getElementById('btn-send-otp').addEventListener('click', function () {
    var v = document.getElementById('login-mobile').value.trim();
    if (v.replace(/\D/g, '').length < 10) {
      toast('Enter a 10-digit mobile number', 'Any number works in this prototype.');
      return;
    }
    state.session.mobile = '+91 ' + v;
    document.getElementById('otp-target').textContent = '+91 ' + v;
    stepM.hidden = true; stepO.hidden = false;
    document.getElementById('login-otp').focus();
    toast('OTP sent', 'Prototype — any 6-digit code works.');
  });

  document.getElementById('btn-verify-otp').addEventListener('click', function () {
    var v = document.getElementById('login-otp').value.replace(/\D/g, '');
    if (v.length !== 6) { toast('Enter the 6-digit OTP', 'Any 6 digits will do.'); return; }
    state.session.loggedIn = true;
    save();
    if (!location.hash || location.hash === '#') location.hash = '#/dashboard';
    render();
    toast('Signed in as Lux HQ Admin', 'Welcome back.');
  });

  document.getElementById('btn-resend-otp').addEventListener('click', function () {
    toast('OTP resent', 'Prototype — any 6-digit code works.');
  });
  document.getElementById('btn-back-mobile').addEventListener('click', function () {
    stepO.hidden = true; stepM.hidden = false;
  });
  document.getElementById('login-otp').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('btn-verify-otp').click();
  });
  document.getElementById('login-mobile').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('btn-send-otp').click();
  });

  var langs = document.querySelectorAll('.lang-btn');
  for (var i = 0; i < langs.length; i++) {
    langs[i].addEventListener('click', function () {
      for (var j = 0; j < langs.length; j++) langs[j].classList.remove('is-active');
      this.classList.add('is-active');
      state.session.lang = this.getAttribute('data-lang');
      save();
      toast('Language set to ' + this.textContent, 'Labels only in this prototype.');
    });
  }
}

/* ===================== shared surface for js/modules.js =================== */
function publishApi() {
  window.LUXAPP = {
    get state() { return state; },
    inr: inr, num: num, lakh: lakh, esc: esc, initials: initials, maskPhone: maskPhone,
    D: D, R: R, RO: RO, CO: CO, dName: dName, rName: rName,
    roStatus: roStatus, CSTATUS: CSTATUS, CSTATUS_ORDER: CSTATUS_ORDER,
    kpi: kpi, kv: kv, retailerPill: retailerPill,
    toast: toast, modal: modal, save: save, render: render
  };
}

/* ================================== BOOT ================================= */
function boot() {
  load();
  publishApi();
  wireLogin();

  /* role switcher */
  var rs = document.getElementById('role-switch');
  rs.innerHTML = state.data.roles.map(function (r) {
    return '<option value="' + esc(r) + '"' + (state.session.role === r ? ' selected' : '') + '>' + esc(r) + '</option>';
  }).join('');

  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  window.addEventListener('hashchange', render);

  document.getElementById('btn-notif').addEventListener('click', function (e) {
    e.stopPropagation();
    var p = document.getElementById('notif-panel');
    if (p.hidden) { renderNotifications(); p.hidden = false; } else { p.hidden = true; }
  });
  document.getElementById('notif-panel').addEventListener('click', function (e) {
    if (e.target.id === 'mark-read') {
      e.preventDefault();
      state.data.notifications.forEach(function (n) { n.unread = false; });
      save(); render(); renderNotifications();
      document.getElementById('notif-panel').hidden = false;
      return;
    }
    var a = e.target.closest ? e.target.closest('.notif-item') : null;
    if (a) { document.getElementById('notif-panel').hidden = true; }
  });

  document.getElementById('btn-logout').addEventListener('click', function () {
    state.session.loggedIn = false;
    save(); render();
  });

  document.getElementById('reset-demo').addEventListener('click', function (e) {
    e.preventDefault();
    var wasLoggedIn = state.session.loggedIn, wasRole = state.session.role;
    state = freshState();
    state.session.loggedIn = wasLoggedIn;
    state.session.role = wasRole;
    save();
    location.hash = '#/dashboard';
    render();
    toast('Demo data reset', 'All orders, approvals and schemes are back to their starting state.');
  });

  if (!location.hash) location.hash = '#/dashboard';
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

})();
