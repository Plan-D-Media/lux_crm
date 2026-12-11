/* ===========================================================================
   Lux HQ Channel CRM — add-on modules
   Network Map · Reward Points · Credit · Sales Team · Users · Reports
   Plain vanilla JS. Helpers come from app.js via window.LUXAPP at call time.
   =========================================================================== */
var LUXMOD = (function () {
'use strict';

/* ---- thin delegates onto app.js helpers (resolved when called) ---------- */
function A()    { return window.LUXAPP; }
function S()    { return A().state; }
function inr(n) { return A().inr(n); }
function num(n) { return A().num(n); }
function lakh(n){ return A().lakh(n); }
function esc(s) { return A().esc(s); }
function ini(s) { return A().initials(s); }
function mask(p){ return A().maskPhone(p); }
function D(id)  { return A().D(id); }
function R(id)  { return A().R(id); }
function RO(id) { return A().RO(id); }
function CO(id) { return A().CO(id); }
function dName(id) { return A().dName(id); }
function rName(id) { return A().rName(id); }
function roStatus(o) { return A().roStatus(o); }
function kpi(a, b, c, d) { return A().kpi(a, b, c, d); }
function kv(k, v) { return A().kv(k, v); }
function retailerPill(r) { return A().retailerPill(r); }
function toast(t, b) { return A().toast(t, b); }
function modal(o) { return A().modal(o); }
function save() { return A().save(); }
function render() { return A().render(); }
function CSTATUS() { return A().CSTATUS; }
function CSTATUS_ORDER() { return A().CSTATUS_ORDER; }

var NOW = new Date(2026, 10, 27); /* demo "today" = 27 Nov 2026 */
var MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

function parseDate(s) {
  if (!s || s === '—') return null;
  var m = /^(\d{1,2})\s+([A-Za-z]{3})\w*\s+(\d{4})$/.exec(String(s).trim());
  if (!m) return null;
  return new Date(+m[3], MON[m[2].slice(0, 3)], +m[1]);
}
function daysAgo(s) {
  var d = parseDate(s);
  if (!d) return null;
  return Math.round((NOW - d) / 86400000);
}

/* ======================= shared credit helpers ========================== */
function CA(refId) {
  var list = S().data.creditAccounts;
  for (var i = 0; i < list.length; i++) if (list[i].refId === refId) return list[i];
  return null;
}
function accName(a) { return a.kind === 'Distributor' ? dName(a.refId) : rName(a.refId); }
function accLimit(a) {
  if (a.kind === 'Distributor') { var d = D(a.refId); return d ? d.creditLimit : 0; }
  return a.limit || 0;
}
function accUsed(a) {
  if (a.kind === 'Distributor') { var d = D(a.refId); return d ? d.outstanding : 0; }
  return a.used || 0;
}
function accAvail(a) { return accLimit(a) - accUsed(a); }
function riskPill(r) {
  var m = { Low: 'pill-green', Medium: 'pill-amber', High: 'pill-red' };
  return '<span class="pill ' + (m[r] || 'pill-grey') + '">' + esc(r) + '</span>';
}
function isOnHold(refId) { var a = CA(refId); return !!(a && a.onHold); }

/* ======================= shared permission helper ======================= */
function can(moduleKey, action) {
  var role = S().session.role || 'Super Admin';
  var p = S().data.perms[role];
  if (!p || !p[moduleKey]) return false;
  /* locked policies always win */
  if (role === 'Distributor' && moduleKey === 'retailers' && action === 'export') return false;
  return !!p[moduleKey][action];
}

/* ============================== CSV export ============================== */
function toCSV(columns, rows) {
  function cell(v) {
    v = (v === null || v === undefined) ? '' : String(v);
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  var out = [columns.map(cell).join(',')];
  rows.forEach(function (r) { out.push(r.map(cell).join(',')); });
  return out.join('\r\n');
}
function downloadCSV(filename, columns, rows) {
  var csv = '﻿' + toCSV(columns, rows);
  try {
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 400);
    toast('CSV downloaded', filename + ' · ' + rows.length + ' rows.');
  } catch (e) {
    toast('Export blocked', 'The browser refused the download in this context.');
  }
}

/* ======================= small presentational bits ====================== */
function barsBlock(items, unit) {
  var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
  return '<div class="bars">' + items.map(function (i) {
    return '<div class="b"><span class="b-val">' + esc(i.display || (unit === 'inr' ? lakh(i.value) : num(i.value))) + '</span>' +
      '<div class="b-col" style="height:' + Math.max(4, Math.round(i.value / max * 118)) + 'px"></div>' +
      '<span class="b-lab">' + esc(i.label) + '</span></div>';
  }).join('') + '</div>';
}
function hbars(items) {
  var max = Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
  return items.map(function (i) {
    return '<div class="hbar-row"><div><div class="hbar-name">' + i.name + '</div>' +
      (i.sub ? '<div class="hbar-sub">' + esc(i.sub) + '</div>' : '') +
      '<div class="hbar-track"><div class="hbar-fill" style="width:' + Math.round(i.value / max * 100) + '%"></div></div></div>' +
      '<div class="hbar-val">' + esc(i.display) + '</div></div>';
  }).join('');
}
var SAMPLE_TAG = '<span class="pill pill-grey pill-plain sample-tag">Sample data</span>';

/* ========================================================================= */
/* ============================ 1. NETWORK MAP ============================= */
/* ========================================================================= */
var mapInstance = null, mapLayers = null;

function mapFilteredRetailers() {
  var ui = S().ui, d = S().data;
  return d.retailers.filter(function (r) {
    if (ui.mapDist !== 'all' && r.distributorId !== ui.mapDist) return false;
    if (ui.mapStatus !== 'all' && r.status !== ui.mapStatus) return false;
    if (ui.mapBrand !== 'all') {
      var dist = D(r.distributorId);
      if (!dist || dist.brands.indexOf(ui.mapBrand) === -1) return false;
    }
    return !!d.geo[r.id];
  });
}
function mapFilteredDistributors() {
  var ui = S().ui, d = S().data;
  return d.distributors.filter(function (x) {
    if (ui.mapDist !== 'all' && x.id !== ui.mapDist) return false;
    if (ui.mapBrand !== 'all' && x.brands.indexOf(ui.mapBrand) === -1) return false;
    return !!d.geo[x.id];
  });
}

/* the view switcher, shared by the map, tree and beat views */
function mapChips() {
  var v = S().ui.mapView;
  return '<button class="chip' + (v === 'map' ? ' is-active' : '') + '" data-mapview="map">Map view</button>' +
         '<button class="chip' + (v === 'tree' ? ' is-active' : '') + '" data-mapview="tree">Tree view</button>' +
         '<button class="chip' + (v === 'beat' ? ' is-active' : '') + '" data-mapview="beat">Beat radius</button>';
}

function viewMap() {
  if (S().ui.mapView === 'beat') return viewBeat();
  var ui = S().ui, d = S().data;
  var dists = mapFilteredDistributors(), rets = mapFilteredRetailers();
  var activeCount = rets.filter(function (r) { return r.status === 'Active'; }).length;

  var filters =
    '<div class="filters">' +
      '<select class="inp" id="map-dist"><option value="all">All distributors</option>' +
        d.distributors.map(function (x) {
          return '<option value="' + x.id + '"' + (ui.mapDist === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>';
        }).join('') + '</select>' +
      '<select class="inp" id="map-status" style="min-width:150px"><option value="all">All statuses</option>' +
        ['Active', 'Low activity', 'Pending'].map(function (s) {
          return '<option value="' + s + '"' + (ui.mapStatus === s ? ' selected' : '') + '>' + s + '</option>';
        }).join('') + '</select>' +
      '<select class="inp" id="map-brand" style="min-width:150px"><option value="all">All brands</option>' +
        d.brands.map(function (b) {
          return '<option value="' + esc(b) + '"' + (ui.mapBrand === b ? ' selected' : '') + '>' + esc(b) + '</option>';
        }).join('') + '</select>' +
      '<label class="chk"><input type="checkbox" id="map-gaps"' + (ui.mapGaps ? ' checked' : '') + '> Coverage gaps</label>' +
      '<span class="spacer"></span>' +
      mapChips() +
    '</div>';

  var head =
    '<div class="page-head"><div><h1>Distributor – Retailer Map</h1>' +
      '<p>Where the channel actually sits. Click a distributor pin to trace its mapped retailers.</p></div></div>' +
    '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
      kpi('Distributors plotted', num(dists.length), 'Large maroon pins') +
      kpi('Retailers plotted', num(rets.length), activeCount + ' active') +
      kpi('Coverage gaps', num(d.coverageGaps.length), 'Areas with no active retailer', 'k-alert') +
      kpi('Untapped potential', inr(d.coverageGaps.reduce(function (a, g) { return a + g.potential; }, 0)), 'Estimated monthly value') +
    '</div>';

  if (ui.mapView === 'tree') {
    return head + '<div class="card"><div class="card-head">' + filters + '</div><div class="card-body">' +
      mapTree() + '</div></div>' + gapCard();
  }

  return head +
    '<div class="card mb16"><div class="card-head">' + filters + '</div>' +
      '<div class="map-wrap">' +
        '<div id="map-canvas" class="map-canvas"></div>' +
        '<aside class="map-side" id="map-side">' + mapSidePanel(null) + '</aside>' +
      '</div>' +
      '<div class="card-body map-legend">' +
        '<span class="lg"><i class="lg-d"></i> Distributor</span>' +
        '<span class="lg"><i class="lg-a"></i> Active retailer</span>' +
        '<span class="lg"><i class="lg-l"></i> Low activity</span>' +
        '<span class="lg"><i class="lg-p"></i> Pending</span>' +
        '<span class="lg"><i class="lg-g"></i> Coverage gap</span>' +
      '</div>' +
    '</div>' + gapCard();
}

function gapCard() {
  var d = S().data;
  return '<div class="card"><div class="card-head"><h2>Coverage gaps</h2>' +
    '<span class="sub">Areas with no active mapped retailer</span></div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Area</th><th>Nearest distributor</th>' +
    '<th class="num">Estimated monthly potential</th><th>Why it is flagged</th></tr></thead><tbody>' +
    d.coverageGaps.map(function (g) {
      return '<tr><td class="t-strong">' + esc(g.name) + '</td>' +
        '<td><a class="link" href="#/distributors/' + g.nearest + '">' + esc(dName(g.nearest)) + '</a></td>' +
        '<td class="num t-strong">' + inr(g.potential) + '</td>' +
        '<td class="t-sub">' + esc(g.note) + '</td></tr>';
    }).join('') + '</tbody></table></div></div>';
}

function mapTree() {
  var ui = S().ui, dists = mapFilteredDistributors();
  if (!dists.length) return '<div class="empty">No distributors match these filters.</div>';
  return '<div class="tree">' + dists.map(function (x) {
    var open = !!ui.treeOpen[x.id];
    var kids = mapFilteredRetailers().filter(function (r) { return r.distributorId === x.id; });
    return '<div class="tree-node">' +
      '<div class="tree-head" data-tree="' + x.id + '">' +
        '<button class="caret' + (open ? ' open' : '') + '">' + (open ? '▾' : '▸') + '</button>' +
        '<span class="tree-pin"></span>' +
        '<span class="tree-name">' + esc(x.name) + '</span>' +
        '<span class="t-sub">' + x.id + ' · ' + esc(x.city) + '</span>' +
        '<span class="spacer"></span>' +
        '<span class="t-sub">' + kids.length + ' retailers</span>' +
        '<span class="t-strong">' + inr(x.monthSales) + '</span>' +
      '</div>' +
      (open ? '<div class="tree-kids">' + (kids.length ? kids.map(function (r) {
        return '<div class="tree-kid">' +
          '<span class="dot-' + statusKey(r.status) + '"></span>' +
          '<a class="link" href="#/retailers/' + r.id + '">' + esc(r.shop) + '</a>' +
          '<span class="t-sub">' + esc(r.area) + '</span>' +
          '<span class="spacer"></span>' +
          '<span class="tier tier-' + (r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier) + '</span>' +
          '<span class="t-sub">' + num(r.points) + ' pts</span>' +
          '<span class="t-sub">' + esc(r.lastOrder) + '</span>' +
        '</div>';
      }).join('') : '<div class="tree-kid t-sub">No retailers match these filters.</div>') + '</div>' : '') +
    '</div>';
  }).join('') + '</div>';
}

function statusKey(s) {
  if (s === 'Active') return 'active';
  if (s === 'Pending') return 'pending';
  return 'low';
}

function mapSidePanel(distId) {
  if (!distId) {
    return '<div class="map-side-empty">' +
      '<strong>Click a distributor pin</strong>' +
      '<p>Lines will trace to every retailer mapped to that distributor, and the summary appears here.</p>' +
      '</div>';
  }
  var x = D(distId);
  if (!x) return '';
  var mapped = S().data.retailers.filter(function (r) { return r.distributorId === x.id; });
  var util = x.creditLimit ? Math.round(x.outstanding / x.creditLimit * 100) : 0;
  var acc = CA(x.id);
  return '<div class="map-side-card">' +
    '<div class="map-side-top"><div class="id-av">' + ini(x.name) + '</div>' +
      '<div><h3>' + esc(x.name) + '</h3><span>' + x.id + ' · ' + esc(x.city) + '</span></div></div>' +
    '<div class="kv">' +
      kv('Retailers mapped', num(mapped.length)) +
      kv('Active retailers', num(mapped.filter(function (r) { return r.status === 'Active'; }).length)) +
      kv('This-month sales', inr(x.monthSales)) +
      kv('Credit used', inr(x.outstanding) + ' of ' + inr(x.creditLimit)) +
      kv('Credit utilisation', '<span class="' + (util > 85 ? 'pill pill-red' : util > 60 ? 'pill pill-amber' : 'pill pill-green') + '">' + util + '%</span>') +
      kv('Risk', acc ? riskPill(acc.risk) : '—') +
      kv('Status', '<span class="pill ' + (x.status === 'Active' ? 'pill-green' : 'pill-amber') + '">' + esc(x.status) + '</span>') +
    '</div>' +
    '<a class="btn btn-primary btn-block" style="margin:0 16px 16px;width:calc(100% - 32px);height:42px" href="#/distributors/' + x.id + '">View distributor</a>' +
  '</div>';
}

var mapRaf = 0;
/* Leaflet needs a laid-out container with a real height before any layer is
   added, otherwise the SVG renderer has no bounds and circles throw. Wait
   for layout rather than building into a 0-height box. */
function whenLaidOut(canvasId, build) {
  if (mapRaf) cancelAnimationFrame(mapRaf);
  var tries = 0;
  (function waitForLayout() {
    var node = document.getElementById(canvasId);
    if (!node) return;
    if (node.clientHeight < 40 && tries++ < 20) {
      mapRaf = requestAnimationFrame(waitForLayout);
      return;
    }
    build(node);
  })();
}

function mountMap() {
  var el = document.getElementById('map-canvas');
  if (!el) return;
  if (typeof L === 'undefined') {
    el.innerHTML = '<div class="empty">Leaflet could not be loaded (no internet connection). ' +
      'The Tree view above works offline.</div>';
    return;
  }
  killMap();
  whenLaidOut('map-canvas', buildMap);
}

function buildMap(el) {
  var d = S().data, ui = S().ui;
  /* a view must exist before any layer is added, or Leaflet throws on _pixelBounds */
  mapInstance = L.map(el, { scrollWheelZoom: true, zoomControl: true })
    .setView([23.8, 87.4], 7);
  mapInstance.invalidateSize(false);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(mapInstance);

  mapLayers = { lines: L.layerGroup().addTo(mapInstance), gaps: L.layerGroup().addTo(mapInstance) };

  var pts = [];
  var rets = mapFilteredRetailers(), dists = mapFilteredDistributors();

  rets.forEach(function (r) {
    var ll = d.geo[r.id]; pts.push(ll);
    var colour = r.status === 'Active' ? '#1B7F4B' : r.status === 'Pending' ? '#D08700' : '#9A9AA0';
    L.circleMarker(ll, {
      radius: 7, color: '#fff', weight: 2, fillColor: colour, fillOpacity: 1
    }).addTo(mapInstance).bindPopup(
      '<div class="mp"><strong>' + esc(r.shop) + '</strong>' +
      '<span>' + esc(r.area) + '</span>' +
      '<span>Mapped to <b>' + esc(dName(r.distributorId)) + '</b></span>' +
      '<span>Last order: ' + esc(r.lastOrder) + '</span>' +
      '<span>' + num(r.points) + ' points · ' + esc(r.tier) + '</span>' +
      '<span class="mp-status mp-' + statusKey(r.status) + '">' + esc(r.status) + '</span>' +
      '<a href="#/retailers/' + r.id + '">View retailer →</a></div>'
    );
  });

  dists.forEach(function (x) {
    var ll = d.geo[x.id]; pts.push(ll);
    var hold = isOnHold(x.id);
    var icon = L.divIcon({
      className: 'lux-dpin',
      html: '<span class="lux-dpin-in' + (hold ? ' hold' : '') + '">' + esc(ini(x.name)) + '</span>',
      iconSize: [34, 34], iconAnchor: [17, 17]
    });
    L.marker(ll, { icon: icon, zIndexOffset: 500 }).addTo(mapInstance)
      .bindTooltip(x.name + ' · ' + x.id, { direction: 'top', offset: [0, -14] })
      .on('click', function () { selectDistributorOnMap(x.id); });
  });

  if (ui.mapGaps) {
    d.coverageGaps.forEach(function (g) {
      try {
      L.circle(g.at, {
        radius: g.radius, color: '#A3002C', weight: 1.5, dashArray: '6 5',
        fillColor: '#A3002C', fillOpacity: 0.12
      }).addTo(mapLayers.gaps).bindPopup(
        '<div class="mp"><strong>Coverage gap</strong><span>' + esc(g.name) + '</span>' +
        '<span>Nearest: ' + esc(dName(g.nearest)) + '</span>' +
        '<span>Potential: ' + inr(g.potential) + ' / month</span>' +
        '<span class="t-sub">' + esc(g.note) + '</span></div>'
      );
      } catch (e) { /* renderer not ready for this circle — skip it */ }
      pts.push(g.at);
    });
  }

  try {
    if (pts.length) mapInstance.fitBounds(L.latLngBounds(pts).pad(0.15));
    else mapInstance.setView([22.5726, 88.3639], 9);
  } catch (e) { mapInstance.setView([23.8, 87.4], 7); }

  var inst = mapInstance;
  setTimeout(function () {
    if (mapInstance !== inst || !alive(inst)) return;
    try { inst.invalidateSize(); } catch (e) {}
  }, 120);

  if (ui.mapSel) selectDistributorOnMap(ui.mapSel, true);
}

/* true while this Leaflet instance is still attached to the live DOM */
function alive(inst) {
  return !!(inst && inst._container && inst._container.isConnected);
}
function killMap() {
  if (mapInstance) { try { mapInstance.remove(); } catch (e) {} }
  mapInstance = null; mapLayers = null;
}

function selectDistributorOnMap(distId, quiet) {
  S().ui.mapSel = distId;
  var d = S().data;
  if (mapLayers && mapLayers.lines && alive(mapInstance)) {
    mapLayers.lines.clearLayers();
    var from = d.geo[distId];
    var kids = mapFilteredRetailers().filter(function (r) { return r.distributorId === distId; });
    kids.forEach(function (r) {
      var to = d.geo[r.id];
      if (!from || !to) return;
      L.polyline([from, to], { color: '#870F2A', weight: 2, opacity: 0.55, dashArray: '5 6' }).addTo(mapLayers.lines);
    });
    if (!quiet && alive(mapInstance)) {
      var pts = kids.map(function (r) { return d.geo[r.id]; }).concat([from]).filter(Boolean);
      try { if (pts.length > 1) mapInstance.fitBounds(L.latLngBounds(pts).pad(0.3)); } catch (e) {}
    }
  }
  var side = document.getElementById('map-side');
  if (side) side.innerHTML = mapSidePanel(distId);
}

/* ------------------------------ beat radius -----------------------------
   Demo view on the same screen: one sales person at the centre of a 50 km
   service radius, with the distributors and retailers that fall inside and
   around that circle. Mock data only — it reads data.beatRadius plus the
   records already plotted on the map view, and writes nothing back.      */
function beatCfg() {
  return S().data.beatRadius ||
    { officerId: '', base: '—', city: '—', at: [22.5645, 88.3433], radiusKm: 50, extra: [] };
}
function beatOfficer() { return ST(beatCfg().officerId); }

/* great-circle distance in km between two [lat, lng] pairs */
function kmBetween(a, b) {
  var EARTH_KM = 6371, rad = Math.PI / 180;
  var dLat = (b[0] - a[0]) * rad, dLng = (b[1] - a[1]) * rad;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/* Who the pin answers to. A retailer belongs to the sales officer who carries
   it; a distributor belongs to the ASM over that territory. Falls back to
   whoever holds the mapping at all. */
function beatOwnerId(kind, id, distributorId) {
  var team = S().data.salesTeam, i, p;
  if (kind === 'Retailer') {
    for (i = team.length - 1; i >= 0; i--) {
      p = team[i];
      if (p.retailerIds && p.retailerIds.indexOf(id) !== -1) return p.id;
    }
  }
  var want = kind === 'Retailer' ? distributorId : id;
  for (i = 0; i < team.length; i++) {
    p = team[i];
    if (p.role === 'ASM' && p.distributorIds && p.distributorIds.indexOf(want) !== -1) return p.id;
  }
  for (i = 0; i < team.length; i++) {
    p = team[i];
    if (p.distributorIds && p.distributorIds.indexOf(want) !== -1) return p.id;
  }
  return null;
}
function beatOwnerName(officerId) { var p = ST(officerId); return p ? p.name : 'Unassigned'; }

/* Every point this view plots: the real network near the beat centre plus the
   seeded mock outlets. Anything past 2.2x the radius is off this frame — the
   North Bengal, Bihar and Jharkhand network sits hundreds of km away. */
function beatPoints() {
  var cfg = beatCfg(), d = S().data, out = [], limit = cfg.radiusKm * 2.2;
  function add(p) { if (p.km <= limit) out.push(p); }

  d.distributors.forEach(function (x) {
    var ll = d.geo[x.id]; if (!ll) return;
    add({ id: x.id, kind: 'Distributor', name: x.name, city: x.city, at: ll,
          km: kmBetween(cfg.at, ll), officerId: beatOwnerId('Distributor', x.id),
          href: '#/distributors/' + x.id });
  });
  d.retailers.forEach(function (r) {
    var ll = d.geo[r.id]; if (!ll) return;
    add({ id: r.id, kind: 'Retailer', name: r.shop, city: r.city, at: ll,
          km: kmBetween(cfg.at, ll), officerId: beatOwnerId('Retailer', r.id, r.distributorId),
          href: '#/retailers/' + r.id });
  });
  (cfg.extra || []).forEach(function (x) {
    add({ id: x.id, kind: x.kind, name: x.name, city: x.city, at: x.at,
          km: kmBetween(cfg.at, x.at), officerId: x.officerId, href: null });
  });

  out.forEach(function (p) { p.inside = p.km <= cfg.radiusKm; });
  return out.sort(function (a, b) { return a.km - b.km; });
}
function beatCounts(pts) {
  var c = { dist: 0, ret: 0, inside: 0, outside: 0, total: pts.length };
  pts.forEach(function (p) {
    if (!p.inside) { c.outside++; return; }
    c.inside++;
    if (p.kind === 'Distributor') c.dist++; else c.ret++;
  });
  return c;
}

/* one icon per type: sales person, distributor, retailer */
var BEAT_GLYPH = {
  'Sales person': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="3.6"/>' +
                  '<path d="M12 12.6c-3.6 0-6.5 2.1-6.5 4.7V20h13v-2.7c0-2.6-2.9-4.7-6.5-4.7Z"/></svg>',
  'Distributor':  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 8.1V21h19V8.1L12 3Z" opacity=".55"/>' +
                  '<path d="M8.4 12.4h7.2V21H8.4v-8.6Z"/></svg>',
  'Retailer':     '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.5h18V8H3V4.5Z"/>' +
                  '<path d="M4.6 9.6h14.8V20H4.6V9.6Zm3.1 2.6v4.3h4.1v-4.3H7.7Z"/></svg>'
};
function beatPinClass(kind) {
  return kind === 'Sales person' ? 'bpin-sp' : kind === 'Distributor' ? 'bpin-di' : 'bpin-re';
}
function beatIcon(kind, outside) {
  var size = kind === 'Sales person' ? 42 : kind === 'Distributor' ? 34 : 28;
  return L.divIcon({
    className: 'lux-bpin',
    html: '<span class="bpin ' + beatPinClass(kind) + (outside ? ' is-out' : '') + '">' +
          (BEAT_GLYPH[kind] || '') + '</span>',
    iconSize: [size, size], iconAnchor: [size / 2, size / 2]
  });
}

function beatRing(p) {
  var cfg = beatCfg();
  return '<span class="mp-status ' + (p.inside ? 'mp-active' : 'mp-low') + '">' +
    num(Math.round(p.km)) + ' km from base · ' +
    (p.inside ? 'inside' : 'outside') + ' the ' + cfg.radiusKm + ' km radius</span>';
}
function beatPopup(p) {
  return '<div class="mp"><strong>' + esc(p.name) + '</strong>' +
    '<span>Type: ' + esc(p.kind) + '</span>' +
    '<span>City: ' + esc(p.city) + '</span>' +
    '<span>Sales person: <b>' + esc(beatOwnerName(p.officerId)) + '</b></span>' +
    beatRing(p) +
    (p.href ? '<a href="' + p.href + '">View ' +
      (p.kind === 'Distributor' ? 'distributor' : 'retailer') + ' →</a>' : '') +
    '</div>';
}
function beatCentrePopup(c) {
  var cfg = beatCfg(), p = beatOfficer();
  return '<div class="mp"><strong>' + esc(p ? p.name : 'Sales person') + '</strong>' +
    '<span>Type: Sales person</span>' +
    '<span>City: ' + esc(cfg.city) + '</span>' +
    '<span>Beat: ' + esc(p ? p.beat : '—') + '</span>' +
    '<span>Base: ' + esc(cfg.base) + '</span>' +
    '<span class="mp-status mp-active">' + num(c.dist) + ' distributors · ' +
      num(c.ret) + ' retailers within ' + cfg.radiusKm + ' km</span>' +
    (p ? '<a href="#/sales-team/' + p.id + '">View sales person →</a>' : '') +
    '</div>';
}

function viewBeat() {
  var cfg = beatCfg(), officer = beatOfficer(), pts = beatPoints(), c = beatCounts(pts);

  var head =
    '<div class="page-head"><div><h1>Distributor – Retailer Map</h1>' +
      '<p>Beat radius demo — one sales person at the centre of a ' + cfg.radiusKm +
      ' km service radius, with the distributors and retailers inside and around it.</p></div></div>' +
    '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
      kpi('Sales person', esc(officer ? officer.name : '—'),
          officer ? officer.id + ' · ' + esc(officer.role) + ' · ' + esc(officer.beat) : 'Not seeded') +
      kpi('Distributors within ' + cfg.radiusKm + ' km', num(c.dist), 'Inside the shaded circle') +
      kpi('Retailers within ' + cfg.radiusKm + ' km', num(c.ret), 'Inside the shaded circle') +
      kpi('Plotted outside', num(c.outside), 'Nearby, beyond the radius') +
    '</div>';

  return head +
    '<div class="card mb16"><div class="card-head"><div class="filters">' +
        '<span class="t-sub">Centred on ' + esc(officer ? officer.name : 'the beat office') +
        ' · ' + esc(cfg.base) + '</span>' +
        '<span class="spacer"></span>' + mapChips() +
      '</div></div>' +
      '<div class="map-wrap">' +
        '<div id="beat-canvas" class="map-canvas"></div>' +
        '<aside class="map-side">' + beatSidePanel(officer, c, cfg) + '</aside>' +
      '</div>' +
      '<div class="card-body map-legend">' +
        '<span class="lg"><i class="lg-sp"></i> Sales person (beat centre)</span>' +
        '<span class="lg"><i class="lg-di"></i> Distributor</span>' +
        '<span class="lg"><i class="lg-re"></i> Retailer</span>' +
        '<span class="lg"><i class="lg-out"></i> Outside the radius</span>' +
        '<span class="lg"><i class="lg-ring"></i> ' + cfg.radiusKm + ' km service radius</span>' +
      '</div>' +
    '</div>' + beatTable(pts, cfg);
}

function beatSidePanel(officer, c, cfg) {
  if (!officer) {
    return '<div class="map-side-empty"><strong>No sales person seeded</strong>' +
      '<p>The demo beat needs a sales person in the team list to centre on.</p></div>';
  }
  return '<div class="map-side-card">' +
    '<div class="map-side-top"><div class="id-av">' + ini(officer.name) + '</div>' +
      '<div><h3>' + esc(officer.name) + '</h3><span>' + officer.id + ' · ' + esc(officer.role) + '</span></div></div>' +
    '<div class="kv">' +
      kv('Beat', esc(officer.beat)) +
      kv('Base location', esc(cfg.base)) +
      kv('Service radius', cfg.radiusKm + ' km') +
      kv('Distributors within radius', '<span class="t-strong">' + num(c.dist) + '</span>') +
      kv('Retailers within radius', '<span class="t-strong">' + num(c.ret) + '</span>') +
      kv('Outlets inside radius', num(c.inside)) +
      kv('Plotted outside radius', num(c.outside)) +
      kv('Mobile', esc(mask(officer.mobile))) +
    '</div>' +
    '<a class="btn btn-primary btn-block" style="margin:0 16px 16px;width:calc(100% - 32px);height:42px" ' +
      'href="#/sales-team/' + officer.id + '">View sales person</a>' +
  '</div>';
}

function beatKindPill(kind) {
  return '<span class="pill ' + (kind === 'Distributor' ? 'pill-maroon' : 'pill-blue') + '">' + esc(kind) + '</span>';
}
function beatTable(pts, cfg) {
  return '<div class="card"><div class="card-head"><h2>Outlets around this beat</h2>' +
    '<span class="sub">Sorted by distance from the beat centre</span>' +
    '<span class="spacer"></span>' + SAMPLE_TAG + '</div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Type</th><th>City</th>' +
    '<th class="num">Distance</th><th>Assigned sales person</th><th>Radius</th></tr></thead><tbody>' +
    (pts.length ? pts.map(function (p) {
      return '<tr><td class="t-strong">' +
          (p.href ? '<a class="link" href="' + p.href + '">' + esc(p.name) + '</a>' : esc(p.name)) + '</td>' +
        '<td>' + beatKindPill(p.kind) + '</td>' +
        '<td class="t-sub">' + esc(p.city) + '</td>' +
        '<td class="num">' + num(Math.round(p.km)) + ' km</td>' +
        '<td>' + esc(beatOwnerName(p.officerId)) + '</td>' +
        '<td><span class="pill ' + (p.inside ? 'pill-green' : 'pill-grey') + '">' +
          (p.inside ? 'Inside ' + cfg.radiusKm + ' km' : 'Outside') + '</span></td></tr>';
    }).join('') : '<tr><td colspan="6" class="t-sub">Nothing plotted around this beat.</td></tr>') +
    '</tbody></table></div></div>';
}

function mountBeat() {
  var el = document.getElementById('beat-canvas');
  if (!el) return;
  if (typeof L === 'undefined') {
    el.innerHTML = '<div class="empty">Leaflet could not be loaded (no internet connection). ' +
      'The summary card and the outlet list below still work.</div>';
    return;
  }
  killMap();
  whenLaidOut('beat-canvas', buildBeat);
}

function buildBeat(el) {
  var cfg = beatCfg(), pts = beatPoints(), c = beatCounts(pts), officer = beatOfficer();

  mapInstance = L.map(el, { scrollWheelZoom: true, zoomControl: true }).setView(cfg.at, 9);
  mapInstance.invalidateSize(false);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(mapInstance);

  mapLayers = { ring: L.layerGroup().addTo(mapInstance), pins: L.layerGroup().addTo(mapInstance) };

  var ring = null;
  try {
    ring = L.circle(cfg.at, {
      radius: cfg.radiusKm * 1000, color: '#870F2A', weight: 1.5, dashArray: '7 6',
      fillColor: '#A3002C', fillOpacity: 0.06
    });
    ring.addTo(mapLayers.ring);
  } catch (e) { ring = null; /* renderer not ready — pins still plot */ }

  pts.forEach(function (p) {
    L.marker(p.at, {
      icon: beatIcon(p.kind, !p.inside),
      zIndexOffset: p.kind === 'Distributor' ? 400 : 200
    }).addTo(mapLayers.pins)
      .bindTooltip(esc(p.name) + ' · ' + p.kind, { direction: 'top', offset: [0, -14] })
      .bindPopup(beatPopup(p));
  });

  L.marker(cfg.at, { icon: beatIcon('Sales person', false), zIndexOffset: 900 })
    .addTo(mapLayers.pins)
    .bindTooltip((officer ? esc(officer.name) : 'Sales person') + ' · beat centre',
                 { direction: 'top', offset: [0, -20] })
    .bindPopup(beatCentrePopup(c));

  try {
    var b = L.latLngBounds([cfg.at]);
    if (ring) b.extend(ring.getBounds());
    pts.forEach(function (p) { b.extend(p.at); });
    mapInstance.fitBounds(b.pad(0.04));
  } catch (e) { mapInstance.setView(cfg.at, 9); }

  var inst = mapInstance;
  setTimeout(function () {
    if (mapInstance !== inst || !alive(inst)) return;
    try { inst.invalidateSize(); } catch (e) {}
  }, 120);
}

/* ========================================================================= */
/* =========================== 2. REWARD POINTS ============================ */
/* ========================================================================= */
function ledgerWithBalance() {
  var d = S().data;
  /* per retailer: opening = current balance - sum(entries), then run forward */
  var byRet = {};
  d.pointsLedger.forEach(function (p) { (byRet[p.retailerId] = byRet[p.retailerId] || []).push(p); });
  var balAfter = {};
  Object.keys(byRet).forEach(function (rid) {
    var list = byRet[rid].slice().reverse(); /* oldest first */
    var sum = list.reduce(function (a, p) { return a + p.points; }, 0);
    var r = R(rid);
    var running = (r ? r.points : sum) - sum;
    list.forEach(function (p) { running += p.points; balAfter[p.id] = running; });
  });
  return d.pointsLedger.map(function (p) {
    return { e: p, balance: balAfter[p.id] };
  });
}

function rewardKpis() {
  var d = S().data;
  var issued = d.pointsLedger.reduce(function (a, p) { return a + (p.points > 0 ? p.points : 0); }, 0);
  var redeemed = d.pointsLedger.reduce(function (a, p) { return a + (p.points < 0 ? -p.points : 0); }, 0);
  var outstanding = d.retailers.reduce(function (a, r) { return a + r.points; }, 0);
  var rate = issued ? Math.round(redeemed / issued * 100) : 0;
  return { issued: issued, redeemed: redeemed, outstanding: outstanding, rate: rate };
}

function viewRewards() {
  var ui = S().ui, d = S().data;
  var k = rewardKpis();
  var tab = ui.rewardTab;
  var pendingRedemptions = d.redemptions.filter(function (x) { return x.status === 'Pending'; }).length;

  var body = '';
  if (tab === 'ledger')           body = rewardLedger();
  else if (tab === 'rules')       body = rewardRules();
  else if (tab === 'redemptions') body = rewardRedemptions();
  else                            body = rewardTiers();

  return '' +
  '<div class="page-head"><div><h1>Reward Points</h1>' +
    '<p>Retailer loyalty: how points are earned, what they are worth, and what Lux owes against them.</p></div>' +
    '<span class="spacer"></span>' +
    (tab === 'rules' ? '<button class="btn btn-primary" id="btn-add-rule">+ Add rule</button>' : '') +
  '</div>' +

  '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
    kpi('Points issued', num(k.issued), 'Across ' + d.pointsLedger.length + ' ledger entries') +
    kpi('Points redeemed', num(k.redeemed), d.redemptions.length + ' redemption requests') +
    kpi('Outstanding liability', inr(k.outstanding * d.pointValue), num(k.outstanding) + ' points @ ₹' + d.pointValue + '/pt', 'k-alert') +
    kpi('Redemption rate', k.rate + '%', 'Redeemed ÷ issued', 'k-good') +
  '</div>' +

  '<div class="card"><div class="card-head"><div class="filters">' +
    [['ledger', 'Points Ledger'], ['rules', 'Rules'],
     ['redemptions', 'Redemptions' + (pendingRedemptions ? ' (' + pendingRedemptions + ')' : '')],
     ['tiers', 'Tiers']].map(function (t) {
      return '<button class="chip' + (tab === t[0] ? ' is-active' : '') + '" data-reward-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') +
    (tab === 'ledger' ?
      '<span class="spacer"></span>' +
      '<select class="inp" id="reward-type" style="min-width:150px">' +
        ['all', 'Earned', 'Redeemed'].map(function (t) {
          return '<option value="' + t + '"' + (ui.rewardType === t ? ' selected' : '') + '>' + (t === 'all' ? 'All types' : t) + '</option>';
        }).join('') + '</select>' +
      '<input class="inp" id="reward-q" type="search" placeholder="Search retailer, order, entry…" value="' + esc(ui.rewardQ) + '" style="min-width:250px">'
      : '') +
  '</div></div>' + body + '</div>';
}

function rewardLedger() {
  var ui = S().ui, q = ui.rewardQ.trim().toLowerCase();
  var rows = ledgerWithBalance().filter(function (x) {
    var p = x.e;
    if (ui.rewardType !== 'all' && p.type !== ui.rewardType) return false;
    if (!q) return true;
    return (p.id + ' ' + p.ref + ' ' + rName(p.retailerId) + ' ' + p.note).toLowerCase().indexOf(q) !== -1;
  });
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Entry</th><th>Date</th><th>Retailer</th><th>Distributor</th><th>Order / reference</th>' +
    '<th>Type</th><th class="num">Points</th><th class="num">Balance after</th><th>Note</th></tr></thead><tbody>' +
    (rows.length ? rows.map(function (x) {
      var p = x.e, r = R(p.retailerId) || {};
      return '<tr><td class="t-id">' + esc(p.id) + '</td><td>' + esc(p.date) + '</td>' +
        '<td><a class="link" href="#/retailers/' + p.retailerId + '">' + esc(r.shop || p.retailerId) + '</a>' +
        '<div class="t-sub"><span class="tier tier-' + (!r.tier || r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier || '—') + '</span></div></td>' +
        '<td class="t-sub">' + esc(dName(r.distributorId)) + '</td>' +
        '<td>' + esc(p.ref) + '</td>' +
        '<td><span class="pill ' + (p.points > 0 ? 'pill-green' : 'pill-amber') + '">' + esc(p.type) + '</span></td>' +
        '<td class="num t-strong">' + (p.points > 0 ? '+' : '') + num(p.points) + '</td>' +
        '<td class="num">' + num(x.balance) + '</td>' +
        '<td class="t-sub">' + esc(p.note) + '</td></tr>';
    }).join('') : '<tr><td colspan="9"><div class="empty">No ledger entries match.</div></td></tr>') +
    '</tbody></table></div>';
}

function rewardRules() {
  var d = S().data;
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Rule</th><th>Basis</th><th>Value</th><th>Applies to</th><th>Scope</th><th>Effective from</th>' +
    '<th>Status</th><th class="num">Action</th></tr></thead><tbody>' +
    d.rewardRules.map(function (r) {
      return '<tr><td><span class="t-id">' + esc(r.id) + '</span><div class="t-strong">' + esc(r.name) + '</div></td>' +
        '<td><span class="pill pill-grey pill-plain">' + esc(r.basis) + '</span></td>' +
        '<td class="t-strong">' + esc(r.value) + '</td>' +
        '<td class="t-sub">' + esc(r.applies) + '</td>' +
        '<td class="t-sub">' + esc(r.scope) + '</td>' +
        '<td>' + esc(r.from) + '</td>' +
        '<td><span class="pill ' + (r.status === 'Active' ? 'pill-green' : 'pill-grey') + '">' + esc(r.status) + '</span></td>' +
        '<td class="num"><div class="t-actions">' +
          '<button class="btn btn-ghost btn-sm" data-edit-rule="' + r.id + '">Edit</button>' +
          '<button class="btn btn-ghost btn-sm" data-toggle-rule="' + r.id + '">' + (r.status === 'Active' ? 'Pause' : 'Activate') + '</button>' +
        '</div></td></tr>';
    }).join('') + '</tbody></table></div>';
}

function rewardRedemptions() {
  var d = S().data;
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Request</th><th>Date</th><th>Retailer</th><th>Type</th><th>Item</th>' +
    '<th class="num">Points</th><th class="num">Value</th><th class="num">Balance</th><th>Status</th><th class="num">Decision</th>' +
    '</tr></thead><tbody>' +
    d.redemptions.map(function (x) {
      var r = R(x.retailerId) || {};
      var pillFor = { Pending: 'pill-amber', Approved: 'pill-green', Rejected: 'pill-red' };
      return '<tr><td class="t-id">' + esc(x.id) + '</td><td>' + esc(x.date) + '</td>' +
        '<td><a class="link" href="#/retailers/' + x.retailerId + '">' + esc(r.shop || x.retailerId) + '</a>' +
        '<div class="t-sub"><span class="tier tier-' + (!r.tier || r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier || '—') + '</span></div></td>' +
        '<td><span class="pill pill-grey pill-plain">' + esc(x.type) + '</span></td>' +
        '<td class="t-sub">' + esc(x.item) + '</td>' +
        '<td class="num t-strong">' + num(x.points) + '</td>' +
        '<td class="num">' + inr(x.value) + '</td>' +
        '<td class="num">' + num(r.points || 0) + '</td>' +
        '<td><span class="pill ' + pillFor[x.status] + '">' + esc(x.status) + '</span>' +
          (x.comment ? '<div class="t-sub" style="margin-top:4px">' + esc(x.comment) + '</div>' : '') + '</td>' +
        '<td class="num"><div class="t-actions">' +
          (x.status === 'Pending' ?
            '<button class="btn btn-primary btn-sm" data-redeem-ok="' + x.id + '">Approve</button>' +
            '<button class="btn btn-danger btn-sm" data-redeem-no="' + x.id + '">Reject</button>' :
            '<span class="t-sub">Closed</span>') +
        '</div></td></tr>';
    }).join('') + '</tbody></table></div>';
}

function rewardTiers() {
  var d = S().data;
  var counts = {};
  ['Silver', 'Gold', 'Platinum'].forEach(function (t) {
    counts[t] = d.retailers.filter(function (r) { return r.tier === t; }).length;
  });
  var mult = { Silver: '×1.0', Gold: '×1.25', Platinum: '×1.5' };
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Tier</th><th>Qualifying purchase (per quarter)</th><th>Earn rate</th><th>Points multiplier</th>' +
    '<th>Benefits</th><th class="num">Retailers</th><th class="num">Points held</th><th class="num">Liability</th>' +
    '</tr></thead><tbody>' +
    d.tiers.map(function (t) {
      var held = d.retailers.filter(function (r) { return r.tier === t.name; })
        .reduce(function (a, r) { return a + r.points; }, 0);
      return '<tr><td><span class="tier tier-' + esc(t.name) + '">' + esc(t.name) + '</span></td>' +
        '<td>' + inr(t.from) + (t.to ? ' – ' + inr(t.to) : ' and above') + '</td>' +
        '<td class="t-strong">' + esc(t.earn) + '</td>' +
        '<td class="t-strong">' + mult[t.name] + '</td>' +
        '<td class="t-sub">' + esc(t.perks) + '</td>' +
        '<td class="num t-strong">' + counts[t.name] + '</td>' +
        '<td class="num">' + num(held) + '</td>' +
        '<td class="num t-strong">' + inr(held * d.pointValue) + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<div class="card-body"><div class="note">Distributors carry a separate incentive wallet and tier (shown on each distributor page). ' +
    'Retailer points are valued at ₹' + d.pointValue + ' per point for the liability figures above.</div></div>';
}

function addRewardRule(editId) {
  var d = S().data, r = null;
  if (editId) { d.rewardRules.forEach(function (x) { if (x.id === editId) r = x; }); }
  var bases = ['Per ₹ value', 'Per pack', 'Scheme bonus', 'Brand multiplier', 'Tier multiplier', 'One-time'];
  modal({
    title: r ? 'Edit ' + r.id : 'Add earn rule',
    sub: 'Applied when points are calculated on a retailer order.',
    ok: r ? 'Save rule' : 'Add rule',
    body:
      '<div class="form-row"><label for="rl-name">Rule name</label>' +
      '<input id="rl-name" class="inp" value="' + esc(r ? r.name : '') + '" placeholder="e.g. Festive double points"></div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="rl-basis">Basis</label><select id="rl-basis" class="inp">' +
          bases.map(function (b) { return '<option' + (r && r.basis === b ? ' selected' : '') + '>' + b + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-row"><label for="rl-value">Value</label>' +
        '<input id="rl-value" class="inp" value="' + esc(r ? r.value : '') + '" placeholder="e.g. 2 points per ₹100"></div>' +
      '</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="rl-applies">Applies to</label>' +
        '<input id="rl-applies" class="inp" value="' + esc(r ? r.applies : '') + '" placeholder="e.g. Lux Cozi, ONN"></div>' +
        '<div class="form-row"><label for="rl-scope">Scope</label>' +
        '<input id="rl-scope" class="inp" value="' + esc(r ? r.scope : '') + '" placeholder="e.g. Gold & Platinum"></div>' +
      '</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="rl-from">Effective from</label>' +
        '<input id="rl-from" class="inp" value="' + esc(r ? r.from : '') + '" placeholder="1 Dec 2026"></div>' +
        '<div class="form-row"><label for="rl-status">Status</label><select id="rl-status" class="inp">' +
          '<option' + (r && r.status === 'Active' ? ' selected' : '') + '>Active</option>' +
          '<option' + (r && r.status === 'Paused' ? ' selected' : '') + '>Paused</option></select></div>' +
      '</div>',
    onOk: function (back) {
      function v(id) { return back.querySelector(id).value.trim(); }
      if (!v('#rl-name')) { back.querySelector('#rl-name').focus(); return false; }
      var obj = {
        id: r ? r.id : 'RL-' + String(d.rewardRules.length + 1).padStart(2, '0'),
        name: v('#rl-name'), basis: v('#rl-basis'), value: v('#rl-value') || '—',
        applies: v('#rl-applies') || 'All brands', scope: v('#rl-scope') || 'All retailers',
        from: v('#rl-from') || '—', status: v('#rl-status')
      };
      if (r) { for (var k in obj) r[k] = obj[k]; } else { d.rewardRules.push(obj); }
      save();
      toast(r ? 'Rule updated' : 'Rule added', obj.name + ' is ' + obj.status.toLowerCase() + '.');
      render();
    }
  });
}

function decideRedemption(id, ok) {
  var d = S().data, x = null;
  d.redemptions.forEach(function (y) { if (y.id === id) x = y; });
  if (!x) return;
  var r = R(x.retailerId) || {};
  modal({
    title: (ok ? 'Approve ' : 'Reject ') + x.id,
    sub: x.type + ' · ' + x.item + ' · ' + num(x.points) + ' points',
    ok: ok ? 'Approve' : 'Reject',
    body:
      '<div class="note mb16">' + esc(r.shop || x.retailerId) + ' holds <strong>' + num(r.points || 0) +
      ' points</strong>. This request is for ' + num(x.points) + ' points (' + inr(x.value) + ').' +
      ((r.points || 0) < x.points ? '<br><strong>Balance is short of the request.</strong>' : '') + '</div>' +
      '<div class="form-row"><label for="rd-c">Comment to ' + esc(r.shop || 'retailer') + '</label>' +
      '<textarea id="rd-c" class="inp" placeholder="' + (ok ? 'e.g. Dispatching with the next consolidated order.' : 'e.g. Points balance below redemption floor.') + '"></textarea></div>',
    onOk: function (back) {
      var c = back.querySelector('#rd-c').value.trim();
      if (!ok && !c) { back.querySelector('#rd-c').focus(); return false; }
      x.status = ok ? 'Approved' : 'Rejected';
      x.comment = c || (ok ? 'Approved.' : 'Rejected.');
      if (ok && r.points !== undefined) {
        r.points = Math.max(0, r.points - x.points);
        d.pointsLedger.unshift({
          id: 'PT-' + Math.floor(9100 + Math.random() * 800), date: x.date, retailerId: x.retailerId,
          ref: x.id, type: 'Redeemed', points: -x.points, note: 'Redeemed · ' + x.item
        });
      }
      save();
      toast(x.status + ' · ' + x.id, (r.shop || 'Retailer') + ' notified on WhatsApp.');
      render();
    }
  });
}

/* ========================================================================= */
/* =========================== 3. CREDIT MANAGEMENT ======================== */
/* ========================================================================= */
function creditAlerts() {
  return S().data.creditAccounts.filter(function (a) {
    return accUsed(a) > accLimit(a) || a.overdue > 0 || a.onHold;
  });
}

function viewCredit() {
  var ui = S().ui, d = S().data;
  var all = d.creditAccounts;
  var rows = all.filter(function (a) {
    if (ui.creditKind !== 'all' && a.kind !== ui.creditKind) return false;
    if (ui.creditRisk !== 'all' && a.risk !== ui.creditRisk) return false;
    if (ui.creditQ) {
      var q = ui.creditQ.trim().toLowerCase();
      if ((accName(a) + ' ' + a.refId + ' ' + a.id).toLowerCase().indexOf(q) === -1) return false;
    }
    return true;
  });

  var totLimit = all.reduce(function (s, a) { return s + accLimit(a); }, 0);
  var totUsed = all.reduce(function (s, a) { return s + accUsed(a); }, 0);
  var totOverdue = all.reduce(function (s, a) { return s + a.overdue; }, 0);
  var onHold = all.filter(function (a) { return a.onHold; }).length;
  var avgDso = Math.round(all.filter(function (a) { return a.dso; }).reduce(function (s, a) { return s + a.dso; }, 0) /
    (all.filter(function (a) { return a.dso; }).length || 1));

  var age = { d30: 0, d60: 0, d90: 0, d90p: 0 };
  all.forEach(function (a) { age.d30 += a.ageing.d30; age.d60 += a.ageing.d60; age.d90 += a.ageing.d90; age.d90p += a.ageing.d90p; });
  var ageMax = Math.max(age.d30, age.d60, age.d90, age.d90p, 1);
  var ageLabels = [['d30', '0 – 30 days'], ['d60', '31 – 60 days'], ['d90', '61 – 90 days'], ['d90p', '90+ days']];

  var alerts = creditAlerts();

  return '' +
  '<div class="page-head"><div><h1>Credit Management</h1>' +
    '<p>Credit limits, outstanding, overdue and ageing across distributors and retailers.</p></div></div>' +

  '<div class="kpi-grid" style="grid-template-columns:repeat(5,1fr)">' +
    kpi('Credit extended', inr(totLimit), 'Across ' + all.length + ' accounts') +
    kpi('Outstanding', inr(totUsed), Math.round(totUsed / (totLimit || 1) * 100) + '% of limits') +
    kpi('Overdue', inr(totOverdue), 'Past due date', 'k-alert') +
    kpi('Average DSO', avgDso + ' days', 'Days sales outstanding') +
    kpi('On credit hold', num(onHold), 'Orders blocked', onHold ? 'k-alert' : 'k-good') +
  '</div>' +

  '<div class="grid mb16" style="grid-template-columns:1.3fr 1fr">' +
    '<div class="card"><div class="card-head"><h2>Ageing buckets</h2>' +
      '<span class="sub">Total receivable ' + inr(age.d30 + age.d60 + age.d90 + age.d90p) + '</span></div>' +
      '<div class="card-body"><div class="bars">' +
      ageLabels.map(function (l) {
        return '<div class="b"><span class="b-val">' + inr(age[l[0]]) + '</span>' +
          '<div class="b-col' + (l[0] === 'd90p' ? ' b-red' : l[0] === 'd90' ? ' b-amber' : '') + '" style="height:' +
          Math.max(4, Math.round(age[l[0]] / ageMax * 118)) + 'px"></div>' +
          '<span class="b-lab">' + l[1] + '</span></div>';
      }).join('') + '</div></div></div>' +

    '<div class="card"><div class="card-head"><h2>Alerts</h2>' +
      '<span class="sub">' + alerts.length + ' accounts need attention</span></div>' +
      '<div class="card-body alert-list">' +
      (alerts.length ? alerts.map(function (a) {
        var over = accUsed(a) > accLimit(a);
        var reason = a.onHold ? 'On credit hold' : over ? 'Over credit limit' : 'Overdue ' + inr(a.overdue);
        return '<div class="alert-row">' +
          '<span class="alert-dot ' + (a.risk === 'High' ? 'ad-red' : 'ad-amber') + '"></span>' +
          '<div><div class="t-strong">' + esc(accName(a)) + '</div>' +
          '<div class="t-sub">' + a.kind + ' · ' + esc(a.refId) + ' · DSO ' + a.dso + 'd</div></div>' +
          '<span class="spacer"></span>' +
          '<span class="pill ' + (a.onHold || over ? 'pill-red' : 'pill-amber') + '">' + reason + '</span></div>';
      }).join('') : '<div class="empty">No accounts over limit or overdue.</div>') +
      '</div></div>' +
  '</div>' +

  '<div class="card"><div class="card-head"><div class="filters">' +
    ['all', 'Distributor', 'Retailer'].map(function (k) {
      return '<button class="chip' + (ui.creditKind === k ? ' is-active' : '') + '" data-credit-kind="' + k + '">' +
        (k === 'all' ? 'All accounts' : k + 's') + '</button>';
    }).join('') +
    '<span class="spacer"></span>' +
    '<select class="inp" id="credit-risk" style="min-width:150px">' +
      ['all', 'Low', 'Medium', 'High'].map(function (r) {
        return '<option value="' + r + '"' + (ui.creditRisk === r ? ' selected' : '') + '>' + (r === 'all' ? 'All risk tags' : r + ' risk') + '</option>';
      }).join('') + '</select>' +
    '<input class="inp" id="credit-q" type="search" placeholder="Search account…" value="' + esc(ui.creditQ) + '" style="min-width:230px">' +
  '</div></div>' +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Account</th><th>Type</th><th class="num">Credit limit</th><th class="num">Used</th><th class="num">Available</th>' +
    '<th class="num">Overdue</th><th class="num">DSO</th><th>Last payment</th><th>Risk</th><th>Status</th><th class="num">Actions</th>' +
  '</tr></thead><tbody>' +
  (rows.length ? rows.map(function (a) {
    var limit = accLimit(a), used = accUsed(a), avail = limit - used;
    var href = a.kind === 'Distributor' ? '#/distributors/' + a.refId : '#/retailers/' + a.refId;
    return '<tr><td><a class="link t-strong" href="' + href + '">' + esc(accName(a)) + '</a>' +
      '<div class="t-sub">' + esc(a.refId) + '</div></td>' +
      '<td><span class="pill pill-grey pill-plain">' + a.kind + '</span></td>' +
      '<td class="num">' + inr(limit) + '</td>' +
      '<td class="num t-strong">' + inr(used) + '<div class="t-sub">' + (limit ? Math.round(used / limit * 100) : 0) + '% used</div></td>' +
      '<td class="num"><span class="' + (avail < 0 ? 'pill pill-red' : avail < limit * 0.15 ? 'pill pill-amber' : 'pill pill-green') + '">' + inr(avail) + '</span></td>' +
      '<td class="num">' + (a.overdue ? '<span class="t-strong" style="color:var(--red)">' + inr(a.overdue) + '</span>' : '<span class="t-sub">—</span>') + '</td>' +
      '<td class="num">' + (a.dso || '—') + '</td>' +
      '<td>' + esc(a.lastPayment) + (a.lastPaymentAmt ? '<div class="t-sub">' + inr(a.lastPaymentAmt) + '</div>' : '') + '</td>' +
      '<td>' + riskPill(a.risk) + '</td>' +
      '<td>' + (a.onHold ? '<span class="pill pill-red">On hold</span>' : '<span class="pill pill-green">Open</span>') + '</td>' +
      '<td class="num"><div class="t-actions">' +
        '<button class="btn btn-ghost btn-sm" data-credit-edit="' + a.id + '">Edit limit</button>' +
        '<button class="btn ' + (a.onHold ? 'btn-ghost' : 'btn-danger') + ' btn-sm" data-credit-hold="' + a.id + '">' + (a.onHold ? 'Release hold' : 'Put on hold') + '</button>' +
        '<button class="btn btn-ghost btn-sm" data-credit-remind="' + a.id + '">Remind</button>' +
      '</div></td></tr>';
  }).join('') : '<tr><td colspan="11"><div class="empty">No accounts match these filters.</div></td></tr>') +
  '</tbody></table></div></div>';
}

function editCreditLimit(accId) {
  var a = null;
  S().data.creditAccounts.forEach(function (x) { if (x.id === accId) a = x; });
  if (!a) return;
  var cur = accLimit(a);
  modal({
    title: 'Edit credit limit',
    sub: accName(a) + ' · ' + a.refId,
    ok: 'Update limit',
    body:
      '<div class="note mb16">Current limit <strong>' + inr(cur) + '</strong> · used ' + inr(accUsed(a)) +
      ' · overdue ' + inr(a.overdue) + ' · DSO ' + a.dso + ' days · risk ' + a.risk + '.</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="cl-v">New credit limit (₹)</label>' +
        '<input id="cl-v" class="inp" type="number" min="0" step="10000" value="' + cur + '"></div>' +
        '<div class="form-row"><label for="cl-r">Risk tag</label><select id="cl-r" class="inp">' +
          ['Low', 'Medium', 'High'].map(function (x) { return '<option' + (a.risk === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') +
        '</select></div>' +
      '</div>' +
      '<div class="form-row"><label for="cl-why">Reason (required)</label>' +
      '<textarea id="cl-why" class="inp" placeholder="e.g. Thermals season — temporary increase approved by Finance."></textarea></div>',
    onOk: function (back) {
      var v = parseInt(back.querySelector('#cl-v').value, 10);
      var why = back.querySelector('#cl-why').value.trim();
      if (isNaN(v) || v < 0) { back.querySelector('#cl-v').focus(); return false; }
      if (!why) { back.querySelector('#cl-why').focus(); return false; }
      a.risk = back.querySelector('#cl-r').value;
      if (a.kind === 'Distributor') { var d = D(a.refId); if (d) d.creditLimit = v; }
      else { a.limit = v; }
      a.reason = why;
      save();
      toast('Credit limit updated', accName(a) + ': ' + inr(cur) + ' → ' + inr(v) + '. Reason logged.');
      render();
    }
  });
}

function toggleHold(accId) {
  var a = null;
  S().data.creditAccounts.forEach(function (x) { if (x.id === accId) a = x; });
  if (!a) return;
  var goingOnHold = !a.onHold;
  modal({
    title: (goingOnHold ? 'Put on credit hold' : 'Release credit hold'),
    sub: accName(a) + ' · ' + a.refId,
    ok: goingOnHold ? 'Put on hold' : 'Release hold',
    body: '<div class="note">' + (goingOnHold
      ? 'New consolidated orders from this account will carry a <strong>Credit hold</strong> badge in Distributor Orders until the hold is released.'
      : 'Orders from this account will no longer be flagged. Outstanding ' + inr(accUsed(a)) + ', overdue ' + inr(a.overdue) + '.') + '</div>' +
      '<div class="form-row" style="margin-top:14px"><label for="ch-why">Note</label>' +
      '<textarea id="ch-why" class="inp" placeholder="' + (goingOnHold ? 'e.g. 90+ ageing crossed ₹50,000.' : 'e.g. Payment of ₹1,00,000 received.') + '"></textarea></div>',
    onOk: function (back) {
      a.onHold = goingOnHold;
      a.holdNote = back.querySelector('#ch-why').value.trim();
      if (a.kind === 'Distributor') {
        var d = D(a.refId);
        if (d) d.status = goingOnHold ? 'On hold' : 'Active';
      } else {
        var r = R(a.refId);
        if (r && goingOnHold) r.status = 'Low activity';
      }
      save();
      toast(goingOnHold ? 'Account put on hold' : 'Hold released',
        accName(a) + ' notified on WhatsApp.');
      render();
    }
  });
}

function sendReminder(accId) {
  var a = null;
  S().data.creditAccounts.forEach(function (x) { if (x.id === accId) a = x; });
  if (!a) return;
  toast('Reminder sent on WhatsApp',
    accName(a) + ' — outstanding ' + inr(accUsed(a)) +
    (a.overdue ? ', overdue ' + inr(a.overdue) : '') + '.');
}

/* ========================================================================= */
/* ============================== 4. SALES TEAM ============================ */
/* ========================================================================= */
function ST(id) { var l = S().data.salesTeam, i; for (i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
function pct(p) { return p.target ? Math.round(p.achieved / p.target * 100) : 0; }
function stRetailers(p) {
  if (p.retailerIds && p.retailerIds.length) return p.retailerIds.map(R).filter(Boolean);
  return S().data.retailers.filter(function (r) { return p.distributorIds.indexOf(r.distributorId) !== -1; });
}
function roleRank(role) { return ['National Head', 'RSM', 'ASM', 'Sales Officer'].indexOf(role); }

function viewSalesTeam() {
  var d = S().data, ui = S().ui;
  var team = d.salesTeam;
  var officers = team.filter(function (p) { return p.role === 'Sales Officer'; })
    .slice().sort(function (a, b) { return pct(b) - pct(a); });
  var totalTarget = team.filter(function (p) { return p.role === 'Sales Officer'; }).reduce(function (s, p) { return s + p.target; }, 0);
  var totalAch = team.filter(function (p) { return p.role === 'Sales Officer'; }).reduce(function (s, p) { return s + p.achieved; }, 0);
  var newRet = team.reduce(function (s, p) { return s + p.newRetailers; }, 0);
  var visits = team.reduce(function (s, p) { return s + p.visits; }, 0);

  var rows = team.filter(function (p) {
    if (ui.stRole !== 'all' && p.role !== ui.stRole) return false;
    if (ui.stQ) {
      var q = ui.stQ.trim().toLowerCase();
      if ((p.name + ' ' + p.beat + ' ' + p.role + ' ' + p.id).toLowerCase().indexOf(q) === -1) return false;
    }
    return true;
  });

  return '' +
  '<div class="page-head"><div><h1>Sales Team</h1>' +
    '<p>National Head → RSM → ASM → Sales Officer, with the distributors and retailers each person carries.</p></div>' +
    '<span class="spacer"></span>' +
    '<select class="inp" id="st-role"><option value="all">All roles</option>' +
      ['National Head', 'RSM', 'ASM', 'Sales Officer'].map(function (r) {
        return '<option value="' + r + '"' + (ui.stRole === r ? ' selected' : '') + '>' + r + '</option>';
      }).join('') + '</select>' +
    '<input class="inp" id="st-q" type="search" placeholder="Search name, beat…" value="' + esc(ui.stQ) + '" style="min-width:230px">' +
  '</div>' +

  '<div class="kpi-grid" style="grid-template-columns:repeat(5,1fr)">' +
    kpi('Team size', num(team.length), '2 RSM · 3 ASM · 4 SO') +
    kpi('Field target', inr(totalTarget), 'Sales Officers combined') +
    kpi('Achieved', inr(totalAch), Math.round(totalAch / (totalTarget || 1) * 100) + '% of target', 'k-good') +
    kpi('New retailers', num(newRet), 'Onboarded this month') +
    kpi('Visits logged', num(visits), 'All beats') +
  '</div>' +

  '<div class="grid mb16" style="grid-template-columns:1fr 1fr">' +
    '<div class="card"><div class="card-head"><h2>Reporting hierarchy</h2></div>' +
      '<div class="card-body">' + hierarchy(null, 0) + '</div></div>' +
    '<div class="card"><div class="card-head"><h2>Sales Officer leaderboard</h2>' +
      '<span class="sub">By % of target</span></div><div class="card-body">' +
      hbars(officers.map(function (p) {
        return { name: '<a class="link" href="#/sales-team/' + p.id + '">' + esc(p.name) + '</a>',
                 sub: p.beat + ' · ' + inr(p.achieved) + ' of ' + inr(p.target),
                 value: pct(p), display: pct(p) + '%' };
      })) + '</div></div>' +
  '</div>' +

  '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Person</th><th>Role</th><th>Region / beat</th><th>Reports to</th>' +
    '<th class="num">Distributors</th><th class="num">Retailers</th>' +
    '<th class="num">Target</th><th class="num">Achieved</th><th class="num">%</th>' +
    '<th class="num">New outlets</th><th class="num">Visits</th><th class="num"></th>' +
  '</tr></thead><tbody>' +
  (rows.length ? rows.map(function (p) {
    var a = pct(p);
    return '<tr><td><div class="t-strong"><a class="link" href="#/sales-team/' + p.id + '">' + esc(p.name) + '</a></div>' +
      '<div class="t-sub">' + p.id + ' · ' + esc(p.mobile) + '</div></td>' +
      '<td><span class="pill pill-grey pill-plain">' + esc(p.role) + '</span></td>' +
      '<td>' + esc(p.beat) + '</td>' +
      '<td class="t-sub">' + (p.reportsTo ? esc((ST(p.reportsTo) || {}).name) : '—') + '</td>' +
      '<td class="num">' + p.distributorIds.length + '</td>' +
      '<td class="num">' + stRetailers(p).length + '</td>' +
      '<td class="num">' + inr(p.target) + '</td>' +
      '<td class="num t-strong">' + inr(p.achieved) + '</td>' +
      '<td class="num"><span class="pill ' + (a >= 90 ? 'pill-green' : a >= 70 ? 'pill-amber' : 'pill-red') + '">' + a + '%</span></td>' +
      '<td class="num">' + p.newRetailers + '</td>' +
      '<td class="num">' + p.visits + '</td>' +
      '<td class="num"><a class="btn btn-ghost btn-sm" href="#/sales-team/' + p.id + '">View</a></td></tr>';
  }).join('') : '<tr><td colspan="12"><div class="empty">No one matches that filter.</div></td></tr>') +
  '</tbody></table></div></div>';
}

function hierarchy(parentId, depth) {
  var kids = S().data.salesTeam.filter(function (p) { return p.reportsTo === parentId; });
  if (!kids.length) return '';
  return '<ul class="hier' + (depth ? '' : ' hier-root') + '">' + kids.map(function (p) {
    var a = pct(p);
    return '<li><div class="hier-row">' +
      '<span class="hier-av">' + ini(p.name) + '</span>' +
      '<div><a class="link t-strong" href="#/sales-team/' + p.id + '">' + esc(p.name) + '</a>' +
      '<div class="t-sub">' + esc(p.role) + ' · ' + esc(p.beat) + '</div></div>' +
      '<span class="spacer"></span>' +
      '<span class="pill ' + (a >= 90 ? 'pill-green' : a >= 70 ? 'pill-amber' : 'pill-red') + '">' + a + '%</span>' +
      '</div>' + hierarchy(p.id, depth + 1) + '</li>';
  }).join('') + '</ul>';
}

function viewSalesPerson(id) {
  var p = ST(id);
  if (!p) return '<div class="card"><div class="empty">Team member ' + esc(id) + ' not found.</div></div>';
  var a = pct(p);
  var rets = stRetailers(p);
  var dists = p.distributorIds.map(D).filter(Boolean);
  var retValue = rets.reduce(function (s, r) {
    return s + S().data.retailerOrders.filter(function (o) { return o.retailerId === r.id; })
      .reduce(function (t, o) { return t + o.value; }, 0);
  }, 0);

  return '' +
  '<div class="crumb"><a href="#/sales-team">Sales Team</a> › ' + esc(p.name) + '</div>' +
  '<div class="page-head"><div><h1>' + esc(p.name) + '</h1>' +
    '<p>' + p.id + ' · ' + esc(p.role) + ' · ' + esc(p.beat) + '</p></div>' +
    '<span class="spacer"></span>' +
    '<button class="btn btn-ghost" data-st-assign="' + p.id + '">Assign distributors</button>' +
    '<button class="btn btn-primary" data-st-target="' + p.id + '">Set target</button>' +
  '</div>' +

  '<div class="detail-grid">' +
    '<div>' +
      '<div class="id-card mb16">' +
        '<div class="id-top"><div class="id-av">' + ini(p.name) + '</div>' +
          '<h2>' + esc(p.name) + '</h2><div class="id-sub">' + esc(p.role) + ' · ' + p.id + '</div></div>' +
        '<div class="stat-row">' +
          '<div class="st"><div class="st-n">' + dists.length + '</div><div class="st-l">Distributors</div></div>' +
          '<div class="st"><div class="st-n">' + rets.length + '</div><div class="st-l">Retailers</div></div>' +
          '<div class="st"><div class="st-n">' + p.visits + '</div><div class="st-l">Visits</div></div>' +
        '</div>' +
        '<div class="kv">' +
          kv('Mobile', esc(p.mobile)) +
          kv('Region / beat', esc(p.beat)) +
          kv('Reports to', p.reportsTo ? '<a class="link" href="#/sales-team/' + p.reportsTo + '">' + esc((ST(p.reportsTo) || {}).name) + '</a>' : '—') +
          kv('Monthly target', inr(p.target)) +
          kv('Achieved', inr(p.achieved)) +
          kv('Achievement', '<span class="pill ' + (a >= 90 ? 'pill-green' : a >= 70 ? 'pill-amber' : 'pill-red') + '">' + a + '%</span>') +
          kv('New retailers', num(p.newRetailers)) +
          kv('Book value handled', inr(retValue)) +
        '</div>' +
      '</div>' +
      '<div class="card"><div class="card-head"><h2>Target vs achievement</h2></div><div class="card-body">' +
        '<div class="hbar-row"><div><div class="hbar-name">' + inr(p.achieved) + ' of ' + inr(p.target) + '</div>' +
        '<div class="hbar-sub">' + (p.target > p.achieved ? inr(p.target - p.achieved) + ' to go' : 'Target met') + '</div>' +
        '<div class="hbar-track"><div class="hbar-fill" style="width:' + Math.min(100, a) + '%"></div></div></div>' +
        '<div class="hbar-val">' + a + '%</div></div>' +
      '</div></div>' +
    '</div>' +

    '<div>' +
      '<div class="card mb16"><div class="card-head"><h2>Assigned distributors</h2>' +
        '<span class="sub">' + dists.length + '</span></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Distributor</th><th>City</th>' +
        '<th class="num">This-month sales</th><th class="num">Outstanding</th><th>Status</th></tr></thead><tbody>' +
        (dists.length ? dists.map(function (x) {
          return '<tr><td><a class="link t-strong" href="#/distributors/' + x.id + '">' + esc(x.name) + '</a>' +
            '<div class="t-sub">' + x.id + '</div></td><td>' + esc(x.city) + '</td>' +
            '<td class="num t-strong">' + inr(x.monthSales) + '</td>' +
            '<td class="num">' + inr(x.outstanding) + '</td>' +
            '<td><span class="pill ' + (x.status === 'Active' ? 'pill-green' : 'pill-amber') + '">' + esc(x.status) + '</span></td></tr>';
        }).join('') : '<tr><td colspan="5"><div class="empty">None assigned.</div></td></tr>') +
        '</tbody></table></div></div>' +

      '<div class="card mb16"><div class="card-head"><h2>Assigned retailers</h2>' +
        '<span class="sub">' + rets.length + '</span></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Shop</th><th>Area</th><th>Distributor</th>' +
        '<th>Tier</th><th class="num">Points</th><th>Last order</th><th>Status</th></tr></thead><tbody>' +
        (rets.length ? rets.map(function (r) {
          return '<tr><td><a class="link t-strong" href="#/retailers/' + r.id + '">' + esc(r.shop) + '</a>' +
            '<div class="t-sub">' + r.id + '</div></td><td>' + esc(r.area) + '</td>' +
            '<td class="t-sub">' + esc(dName(r.distributorId)) + '</td>' +
            '<td><span class="tier tier-' + (r.tier === '—' ? 'none' : esc(r.tier)) + '">' + esc(r.tier) + '</span></td>' +
            '<td class="num">' + num(r.points) + '</td><td>' + esc(r.lastOrder) + '</td>' +
            '<td>' + retailerPill(r) + '</td></tr>';
        }).join('') : '<tr><td colspan="7"><div class="empty">None assigned.</div></td></tr>') +
        '</tbody></table></div></div>' +

      '<div class="card"><div class="card-head"><h2>Recent activity</h2>' +
        '<span class="sub">' + p.activity.length + ' entries</span></div>' +
        '<div class="card-body"><ul class="tline">' +
        p.activity.map(function (x) {
          return '<li class="done"><div class="tl-t">' + esc(x.type) + ' · ' + esc(x.date) + '</div>' +
            '<div class="tl-s">' + esc(x.note) + '</div></li>';
        }).join('') + '</ul></div></div>' +
    '</div>' +
  '</div>';
}

function assignDistributors(id) {
  var p = ST(id); if (!p) return;
  modal({
    title: 'Assign distributors',
    sub: p.name + ' · ' + p.role + ' · ' + p.beat,
    ok: 'Save assignment',
    body: '<div class="chk-list">' + S().data.distributors.map(function (x) {
      var on = p.distributorIds.indexOf(x.id) !== -1;
      return '<label class="chk-row"><input type="checkbox" value="' + x.id + '"' + (on ? ' checked' : '') + '>' +
        '<span><strong>' + esc(x.name) + '</strong><em>' + x.id + ' · ' + esc(x.city) + ' · ' + inr(x.monthSales) + '</em></span></label>';
    }).join('') + '</div>' +
    '<div class="note mt16">Reassigning moves the account in reports and the leaderboard. The distributor and retailer apps are not affected.</div>',
    onOk: function (back) {
      var boxes = back.querySelectorAll('.chk-list input[type=checkbox]');
      var picked = [];
      for (var i = 0; i < boxes.length; i++) if (boxes[i].checked) picked.push(boxes[i].value);
      p.distributorIds = picked;
      save();
      toast('Assignment updated', p.name + ' now carries ' + picked.length + ' distributor(s).');
      render();
    }
  });
}

function setTarget(id) {
  var p = ST(id); if (!p) return;
  modal({
    title: 'Set monthly target',
    sub: p.name + ' · ' + p.role,
    ok: 'Save target',
    body:
      '<div class="note mb16">Current target <strong>' + inr(p.target) + '</strong>, achieved ' +
      inr(p.achieved) + ' (' + pct(p) + '%).</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="tg-v">Monthly target (₹)</label>' +
        '<input id="tg-v" class="inp" type="number" min="0" step="10000" value="' + p.target + '"></div>' +
        '<div class="form-row"><label for="tg-m">Applies from</label>' +
        '<input id="tg-m" class="inp" value="Dec 2026"></div>' +
      '</div>' +
      '<div class="form-row"><label for="tg-n">Note</label>' +
      '<textarea id="tg-n" class="inp" placeholder="e.g. Raised for the thermals season."></textarea></div>',
    onOk: function (back) {
      var v = parseInt(back.querySelector('#tg-v').value, 10);
      if (isNaN(v) || v < 0) { back.querySelector('#tg-v').focus(); return false; }
      var old = p.target;
      p.target = v;
      save();
      toast('Target updated', p.name + ': ' + inr(old) + ' → ' + inr(v) + '.');
      render();
    }
  });
}

/* ========================================================================= */
/* =========================== 5. USER MANAGEMENT ========================== */
/* ========================================================================= */
function viewUsers() {
  var ui = S().ui, d = S().data;
  var tab = ui.userTab;

  var head = '<div class="page-head"><div><h1>User Management</h1>' +
    '<p>Who can sign in to the Lux CRM, and what each role is allowed to do.</p></div>' +
    '<span class="spacer"></span>' +
    (tab === 'users' ? '<button class="btn btn-primary" id="btn-add-user">+ Add user</button>' : '') +
  '</div>';

  var active = d.users.filter(function (u) { return u.status === 'Active'; }).length;
  var kpis = '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
    kpi('Users', num(d.users.length), active + ' active · ' + (d.users.length - active) + ' disabled') +
    kpi('Roles', num(d.roles.length), 'Super Admin → Retailer') +
    kpi('Modules', num(d.modules.length), 'Permission-controlled') +
    kpi('Locked policies', num(d.lockedPolicies.length), 'Cannot be switched off', 'k-alert') +
  '</div>';

  var tabs = '<div class="card"><div class="card-head"><div class="filters">' +
    [['users', 'Users'], ['roles', 'Roles & Permissions']].map(function (t) {
      return '<button class="chip' + (tab === t[0] ? ' is-active' : '') + '" data-user-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') +
    (tab === 'users' ?
      '<span class="spacer"></span>' +
      '<select class="inp" id="user-role" style="min-width:160px"><option value="all">All roles</option>' +
        d.roles.map(function (r) {
          return '<option value="' + esc(r) + '"' + (ui.userRole === r ? ' selected' : '') + '>' + esc(r) + '</option>';
        }).join('') + '</select>' +
      '<input class="inp" id="user-q" type="search" placeholder="Search name, mobile, email…" value="' + esc(ui.userQ) + '" style="min-width:250px">'
      : '<span class="spacer"></span>' +
        '<select class="inp" id="perm-role" style="min-width:180px">' +
          d.roles.map(function (r) {
            return '<option value="' + esc(r) + '"' + (ui.permRole === r ? ' selected' : '') + '>' + esc(r) + '</option>';
          }).join('') + '</select>') +
  '</div></div>' + (tab === 'users' ? usersTable() : rolesMatrix()) + '</div>';

  return head + kpis + tabs;
}

function usersTable() {
  var ui = S().ui, d = S().data, q = ui.userQ.trim().toLowerCase();
  var rows = d.users.filter(function (u) {
    if (ui.userRole !== 'all' && u.role !== ui.userRole) return false;
    if (!q) return true;
    return (u.name + ' ' + u.mobile + ' ' + u.email + ' ' + u.id).toLowerCase().indexOf(q) !== -1;
  });
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>User</th><th>Mobile</th><th>Email</th><th>Role</th><th>Region</th>' +
    '<th>Status</th><th>Last login</th><th class="num">Actions</th></tr></thead><tbody>' +
    (rows.length ? rows.map(function (u) {
      return '<tr><td><div class="t-strong">' + esc(u.name) + '</div><div class="t-sub">' + u.id + '</div></td>' +
        '<td>' + esc(u.mobile) + '</td>' +
        '<td class="t-sub">' + esc(u.email) + '</td>' +
        '<td><span class="pill pill-maroon">' + esc(u.role) + '</span></td>' +
        '<td>' + esc(u.region) + '</td>' +
        '<td><span class="pill ' + (u.status === 'Active' ? 'pill-green' : 'pill-grey') + '">' + esc(u.status) + '</span></td>' +
        '<td class="t-sub">' + esc(u.lastLogin) + '</td>' +
        '<td class="num"><div class="t-actions">' +
          '<button class="btn btn-ghost btn-sm" data-user-edit="' + u.id + '">Edit</button>' +
          '<button class="btn ' + (u.status === 'Active' ? 'btn-danger' : 'btn-ghost') + ' btn-sm" data-user-toggle="' + u.id + '">' +
            (u.status === 'Active' ? 'Disable' : 'Enable') + '</button>' +
          '<button class="btn btn-ghost btn-sm" data-user-reset="' + u.id + '">Reset access</button>' +
        '</div></td></tr>';
    }).join('') : '<tr><td colspan="8"><div class="empty">No users match.</div></td></tr>') +
    '</tbody></table></div>';
}

function rolesMatrix() {
  var d = S().data, role = S().ui.permRole;
  var perms = d.perms[role] || {};
  var locked = d.lockedPolicies.filter(function (p) { return p.role === role; });

  return '<div class="tbl-wrap"><table class="tbl perm-tbl"><thead><tr>' +
    '<th>Module</th>' + d.permActions.map(function (a) {
      return '<th class="num" style="text-transform:capitalize">' + a + '</th>';
    }).join('') + '</tr></thead><tbody>' +
    d.modules.map(function (m) {
      var p = perms[m.key] || {};
      return '<tr><td class="t-strong">' + esc(m.name) + '<div class="t-sub">#/' + m.key + '</div></td>' +
        d.permActions.map(function (a) {
          var isLocked = (role === 'Distributor' && m.key === 'retailers' && a === 'export') ||
                         (role === 'Retailer' && a !== 'view' && a !== 'create');
          return '<td class="num"><input type="checkbox" class="perm-box"' +
            (p[a] && !isLocked ? ' checked' : '') + (isLocked ? ' disabled' : '') +
            ' data-perm-role="' + esc(role) + '" data-perm-mod="' + m.key + '" data-perm-act="' + a + '"></td>';
        }).join('') + '</tr>';
    }).join('') +
    '</tbody></table></div>' +

    '<div class="card-body">' +
      '<div class="exp-title">Locked policies — always on, cannot be unchecked</div>' +
      '<table class="sub-tbl"><thead><tr><th>Policy</th><th>Role</th><th>Rule</th><th>What it enforces</th><th class="num">State</th></tr></thead><tbody>' +
      d.lockedPolicies.map(function (p) {
        return '<tr' + (p.role === role ? ' style="background:var(--maroon-tint)"' : '') + '>' +
          '<td class="t-id">' + esc(p.id) + '</td>' +
          '<td><span class="pill pill-maroon">' + esc(p.role) + '</span></td>' +
          '<td class="t-strong">' + esc(p.rule) + '</td>' +
          '<td class="t-sub">' + esc(p.detail) + '</td>' +
          '<td class="num"><input type="checkbox" checked disabled> <span class="t-sub">Locked</span></td></tr>';
      }).join('') + '</tbody></table>' +
      (locked.length ? '<div class="note mt16">' + locked.length + ' locked polic' + (locked.length === 1 ? 'y applies' : 'ies apply') +
        ' to the <strong>' + esc(role) + '</strong> role above.</div>' : '') +
    '</div>';
}

function editUser(id) {
  var d = S().data, u = null;
  if (id) d.users.forEach(function (x) { if (x.id === id) u = x; });
  modal({
    title: u ? 'Edit ' + u.name : 'Add user',
    sub: u ? u.id + ' · last login ' + u.lastLogin : 'An invite is sent to the mobile number on save.',
    ok: u ? 'Save user' : 'Add user',
    body:
      '<div class="form-2">' +
        '<div class="form-row"><label for="u-name">Full name</label>' +
        '<input id="u-name" class="inp" value="' + esc(u ? u.name : '') + '" placeholder="e.g. Rituparna Das"></div>' +
        '<div class="form-row"><label for="u-mobile">Mobile</label>' +
        '<input id="u-mobile" class="inp" value="' + esc(u ? u.mobile : '+91 ') + '" placeholder="+91 98300 00000"></div>' +
      '</div>' +
      '<div class="form-row"><label for="u-email">Email</label>' +
      '<input id="u-email" class="inp" value="' + esc(u ? u.email : '') + '" placeholder="name@luxindustries.example"></div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="u-role">Role</label><select id="u-role" class="inp">' +
          d.roles.map(function (r) { return '<option' + (u && u.role === r ? ' selected' : '') + '>' + esc(r) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-row"><label for="u-region">Region</label>' +
        '<input id="u-region" class="inp" value="' + esc(u ? u.region : '') + '" placeholder="e.g. West Bengal"></div>' +
      '</div>',
    onOk: function (back) {
      function v(i) { return back.querySelector(i).value.trim(); }
      if (!v('#u-name')) { back.querySelector('#u-name').focus(); return false; }
      if (u) {
        u.name = v('#u-name'); u.mobile = v('#u-mobile'); u.email = v('#u-email');
        u.role = v('#u-role'); u.region = v('#u-region');
        toast('User updated', u.name + ' · ' + u.role + '.');
      } else {
        d.users.unshift({
          id: 'U-' + String(d.users.length + 1).padStart(3, '0'),
          name: v('#u-name'), mobile: v('#u-mobile') || '+91 —', email: v('#u-email') || '—',
          role: v('#u-role'), region: v('#u-region') || '—', status: 'Active', lastLogin: 'Never'
        });
        toast('User added', v('#u-name') + ' invited as ' + v('#u-role') + '. OTP invite sent on WhatsApp.');
      }
      save(); render();
    }
  });
}

function toggleUser(id) {
  var u = null;
  S().data.users.forEach(function (x) { if (x.id === id) u = x; });
  if (!u) return;
  u.status = u.status === 'Active' ? 'Disabled' : 'Active';
  save();
  toast('User ' + u.status.toLowerCase(), u.name + ' can ' + (u.status === 'Active' ? 'now' : 'no longer') + ' sign in.');
  render();
}

function resetUser(id) {
  var u = null;
  S().data.users.forEach(function (x) { if (x.id === id) u = x; });
  if (!u) return;
  modal({
    title: 'Reset access',
    sub: u.name + ' · ' + u.role,
    ok: 'Reset access',
    body: '<div class="note">All active sessions for ' + esc(u.name) + ' are signed out and a fresh OTP invite is sent to ' +
      esc(u.mobile) + '. Permissions stay as they are.</div>',
    onOk: function () {
      u.lastLogin = 'Reset — awaiting first login';
      save();
      toast('Access reset', u.name + ' signed out everywhere. OTP invite sent on WhatsApp.');
      render();
    }
  });
}

/* ========================================================================= */
/* ================================ 6. REPORTS ============================= */
/* ========================================================================= */
function repFilters() {
  var ui = S().ui, d = S().data;
  return '<div class="filters rep-filters">' +
    '<select class="inp" id="rep-range" style="min-width:170px">' +
      [['all', 'All time'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last 12 months']].map(function (o) {
        return '<option value="' + o[0] + '"' + (ui.repRange === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>' +
    '<select class="inp" id="rep-region" style="min-width:160px"><option value="all">All regions</option>' +
      ['West Bengal', 'Bihar', 'Jharkhand'].map(function (r) {
        return '<option value="' + r + '"' + (ui.repRegion === r ? ' selected' : '') + '>' + r + '</option>';
      }).join('') + '</select>' +
    '<select class="inp" id="rep-dist" style="min-width:190px"><option value="all">All distributors</option>' +
      d.distributors.map(function (x) {
        return '<option value="' + x.id + '"' + (ui.repDist === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>';
      }).join('') + '</select>' +
    '<select class="inp" id="rep-brand" style="min-width:150px"><option value="all">All brands</option>' +
      d.brands.map(function (b) {
        return '<option value="' + esc(b) + '"' + (ui.repBrand === b ? ' selected' : '') + '>' + esc(b) + '</option>';
      }).join('') + '</select>' +
    '</div>';
}

function skuBrand(sku) {
  var p = S().data.products;
  for (var i = 0; i < p.length; i++) if (p[i].sku === sku) return p[i].brand;
  return null;
}
function skuCategory(sku) {
  var p = S().data.products;
  for (var i = 0; i < p.length; i++) if (p[i].sku === sku) return p[i].category;
  return 'Other';
}
function orderHasBrand(o, brand) {
  if (brand === 'all') return true;
  return o.items.some(function (it) { return skuBrand(it.sku) === brand; });
}
function distInRegion(id, region) {
  if (region === 'all') return true;
  var d = D(id);
  return !!d && d.state === region;
}
function inRange(dateStr) {
  var range = S().ui.repRange;
  if (range === 'all') return true;
  var n = daysAgo(dateStr);
  return n !== null && n <= parseInt(range, 10);
}

function filteredRetailerOrders() {
  var ui = S().ui;
  return S().data.retailerOrders.filter(function (o) {
    if (ui.repDist !== 'all' && o.distributorId !== ui.repDist) return false;
    if (!distInRegion(o.distributorId, ui.repRegion)) return false;
    if (!orderHasBrand(o, ui.repBrand)) return false;
    return inRange(o.date);
  });
}
function filteredConsolidated() {
  var ui = S().ui;
  return S().data.consolidated.filter(function (c) {
    if (ui.repDist !== 'all' && c.distributorId !== ui.repDist) return false;
    if (!distInRegion(c.distributorId, ui.repRegion)) return false;
    return inRange(c.date);
  });
}

/* ------------------------------ report specs ---------------------------- */
function buildReport(id) {
  var d = S().data, ui = S().ui;

  if (id === 'rep-sales-team') {
    var team = d.salesTeam.slice().sort(function (a, b) { return pct(b) - pct(a); });
    if (ui.repRegion !== 'all') {
      team = team.filter(function (p) {
        return p.distributorIds.some(function (x) { return distInRegion(x, ui.repRegion); });
      });
    }
    return {
      kpis: [
        ['Team members', num(team.length), 'In scope'],
        ['Combined target', inr(team.reduce(function (s, p) { return s + p.target; }, 0)), 'Monthly'],
        ['Combined achieved', inr(team.reduce(function (s, p) { return s + p.achieved; }, 0)), 'Month to date'],
        ['New outlets', num(team.reduce(function (s, p) { return s + p.newRetailers; }, 0)), 'Onboarded'],
        ['Visits', num(team.reduce(function (s, p) { return s + p.visits; }, 0)), 'Logged']
      ],
      barsTitle: 'Achievement % by person',
      bars: team.map(function (p) { return { label: p.name.split(' ')[0], value: pct(p), display: pct(p) + '%' }; }),
      columns: ['Rank', 'Name', 'Role', 'Region / beat', 'Target', 'Achieved', '% Achievement', 'New outlets', 'Visits'],
      rows: team.map(function (p, i) { return [i + 1, p.name, p.role, p.beat, p.target, p.achieved, pct(p) + '%', p.newRetailers, p.visits]; }),
      money: [4, 5]
    };
  }

  if (id === 'rep-distributor') {
    var dl = d.distributors.filter(function (x) {
      if (ui.repDist !== 'all' && x.id !== ui.repDist) return false;
      if (ui.repRegion !== 'all' && x.state !== ui.repRegion) return false;
      if (ui.repBrand !== 'all' && x.brands.indexOf(ui.repBrand) === -1) return false;
      return true;
    });
    return {
      kpis: [
        ['Distributors', num(dl.length), 'In scope'],
        ['Sales', inr(dl.reduce(function (s, x) { return s + x.monthSales; }, 0)), 'This month'],
        ['Orders', num(d.consolidated.filter(function (c) { return dl.some(function (x) { return x.id === c.distributorId; }); }).length), 'Consolidated'],
        ['Outstanding', inr(dl.reduce(function (s, x) { return s + x.outstanding; }, 0)), 'Credit used'],
        ['Avg DSO', Math.round(dl.reduce(function (s, x) { var a = CA(x.id); return s + (a ? a.dso : 0); }, 0) / (dl.length || 1)) + ' d', 'Days']
      ],
      barsTitle: 'Sales this month',
      bars: dl.map(function (x) { return { label: x.city, value: x.monthSales, display: lakh(x.monthSales) }; }),
      columns: ['Distributor', 'Code', 'City', 'Region', 'Sales (this month)', 'Orders', 'Growth vs last month', 'Retailers active', 'Credit limit', 'Outstanding', 'DSO (days)', 'Fill rate'],
      rows: dl.map(function (x) {
        var a = CA(x.id);
        var prev = x.trend[x.trend.length - 2] || 1;
        var growth = Math.round((x.monthSales - prev) / prev * 100);
        var orders = d.consolidated.filter(function (c) { return c.distributorId === x.id; }).length;
        var delivered = d.consolidated.filter(function (c) { return c.distributorId === x.id && c.status === 'delivered'; }).length;
        var activeRet = d.retailers.filter(function (r) { return r.distributorId === x.id && r.status === 'Active'; }).length;
        return [x.name, x.id, x.city, x.state, x.monthSales, orders, (growth > 0 ? '+' : '') + growth + '%',
                activeRet, x.creditLimit, x.outstanding, a ? a.dso : '—',
                orders ? Math.round(delivered / orders * 100) + '%' : '—'];
      }),
      money: [4, 8, 9]
    };
  }

  if (id === 'rep-retailer') {
    var ro = filteredRetailerOrders();
    var rl = d.retailers.filter(function (r) {
      if (ui.repDist !== 'all' && r.distributorId !== ui.repDist) return false;
      if (!distInRegion(r.distributorId, ui.repRegion)) return false;
      return true;
    });
    function roFor(rid) { return ro.filter(function (o) { return o.retailerId === rid; }); }
    var tot = rl.reduce(function (s, r) { return s + roFor(r.id).reduce(function (t, o) { return t + o.value; }, 0); }, 0);
    var cnt = rl.reduce(function (s, r) { return s + roFor(r.id).length; }, 0);
    return {
      kpis: [
        ['Retailers', num(rl.length), 'In scope'],
        ['Orders', num(cnt), 'In date range'],
        ['Order value', inr(tot), 'Total'],
        ['Avg order value', inr(cnt ? tot / cnt : 0), 'Per order'],
        ['Active', num(rl.filter(function (r) { return r.status === 'Active'; }).length), 'Status']
      ],
      barsTitle: 'Top retailers by value',
      bars: rl.map(function (r) { return { label: r.shop.split(' ')[0], value: roFor(r.id).reduce(function (t, o) { return t + o.value; }, 0) }; })
             .sort(function (a, b) { return b.value - a.value; }).slice(0, 8)
             .map(function (x) { return { label: x.label, value: x.value, display: lakh(x.value) }; }),
      columns: ['Shop', 'Code', 'Area', 'Distributor', 'Orders', 'Total value', 'Avg order value', 'Last order', 'Tier', 'Points', 'Status'],
      rows: rl.map(function (r) {
        var os = roFor(r.id);
        var v = os.reduce(function (t, o) { return t + o.value; }, 0);
        return [r.shop, r.id, r.area, dName(r.distributorId), os.length, v, os.length ? Math.round(v / os.length) : 0,
                r.lastOrder, r.tier, r.points, r.status];
      }),
      money: [5, 6]
    };
  }

  if (id === 'rep-sales-summary') {
    var ro2 = filteredRetailerOrders();
    var byBrand = {}, byCat = {}, byRegion = {}, byMonth = {};
    ro2.forEach(function (o) {
      o.items.forEach(function (it) {
        var b = skuBrand(it.sku) || 'Other', c = skuCategory(it.sku);
        byBrand[b] = (byBrand[b] || 0) + it.value;
        byCat[c] = (byCat[c] || 0) + it.value;
      });
      var dd = D(o.distributorId);
      var rg = dd ? dd.state : 'Other';
      byRegion[rg] = (byRegion[rg] || 0) + o.value;
      var dt = parseDate(o.date);
      var mk = dt ? (['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][dt.getMonth()] + ' ' + dt.getFullYear()) : '—';
      byMonth[mk] = (byMonth[mk] || 0) + o.value;
    });
    var rowsOut = [];
    Object.keys(byBrand).forEach(function (k) { rowsOut.push(['Brand', k, byBrand[k]]); });
    Object.keys(byCat).forEach(function (k) { rowsOut.push(['Category', k, byCat[k]]); });
    Object.keys(byRegion).forEach(function (k) { rowsOut.push(['Region', k, byRegion[k]]); });
    Object.keys(byMonth).forEach(function (k) { rowsOut.push(['Month', k, byMonth[k]]); });
    var total = ro2.reduce(function (s, o) { return s + o.value; }, 0);
    rowsOut = rowsOut.map(function (r) { return r.concat([total ? Math.round(r[2] / total * 1000) / 10 + '%' : '0%']); });
    return {
      kpis: [
        ['Orders', num(ro2.length), 'Retailer orders'],
        ['Order value', inr(total), 'In scope'],
        ['Brands', num(Object.keys(byBrand).length), 'With sales'],
        ['Regions', num(Object.keys(byRegion).length), 'Covered'],
        ['Months', num(Object.keys(byMonth).length), 'With activity']
      ],
      barsTitle: 'Value by brand',
      bars: Object.keys(byBrand).map(function (k) { return { label: k.replace('Lux ', ''), value: byBrand[k], display: lakh(byBrand[k]) }; }),
      columns: ['Dimension', 'Value', 'Order value', 'Share'],
      rows: rowsOut,
      money: [2]
    };
  }

  if (id === 'rep-fulfilment') {
    var co = filteredConsolidated();
    var counts = {};
    CSTATUS_ORDER().forEach(function (k) { counts[k] = co.filter(function (c) { return c.status === k; }).length; });
    var delivered = co.filter(function (c) { return c.status === 'delivered'; });
    var spans = delivered.map(function (c) {
      var a = parseDate(c.timeline[0] ? c.timeline[0].at.split(',')[0] : null);
      var z = parseDate(c.timeline[c.timeline.length - 1] ? c.timeline[c.timeline.length - 1].at.split(',')[0] : null);
      return (a && z) ? Math.max(0, Math.round((z - a) / 86400000)) : null;
    }).filter(function (x) { return x !== null; });
    var avg = spans.length ? Math.round(spans.reduce(function (s, x) { return s + x; }, 0) / spans.length * 10) / 10 : 0;
    return {
      kpis: [
        ['Orders', num(co.length), 'Consolidated'],
        ['Delivered', num(counts.delivered), 'Closed'],
        ['In flight', num(co.length - counts.delivered), 'Not yet delivered'],
        ['Avg placed → delivered', avg + ' days', 'Across ' + spans.length + ' orders'],
        ['Fill rate', (co.length ? Math.round(counts.delivered / co.length * 100) : 0) + '%', 'Delivered ÷ total']
      ],
      barsTitle: 'Orders by status',
      bars: CSTATUS_ORDER().map(function (k) {
        return { label: CSTATUS()[k].label.replace('Awaiting Lux confirmation', 'Awaiting'), value: counts[k], display: String(counts[k]) };
      }),
      columns: ['Order ID', 'Distributor', 'Placed', 'Status', 'Retailer orders', 'Quantity', 'Value', 'Invoice', 'Days placed → last update'],
      rows: co.map(function (c) {
        var a = parseDate(c.timeline[0] ? c.timeline[0].at.split(',')[0] : null);
        var z = parseDate(c.timeline[c.timeline.length - 1] ? c.timeline[c.timeline.length - 1].at.split(',')[0] : null);
        var days = (a && z) ? Math.max(0, Math.round((z - a) / 86400000)) : '—';
        return [c.id, dName(c.distributorId), c.date, CSTATUS()[c.status].label, c.retailerOrderIds.length,
                c.qty, c.value, c.invoice ? c.invoice.no : '—', days];
      }),
      money: [6]
    };
  }

  if (id === 'rep-scheme') {
    var co2 = filteredConsolidated();
    var totalValue = co2.reduce(function (s, c) { return s + c.value; }, 0);
    var rowsS = d.schemes.map(function (s, i) {
      /* indicative attribution: schemes share the order book by enrolment weight */
      var weight = s.enrolled / (d.schemes.reduce(function (t, x) { return t + x.enrolled; }, 0) || 1);
      var value = Math.round(totalValue * weight);
      var orders = Math.max(0, Math.round(co2.length * weight));
      var cost = Math.round(value * (s.type === 'Winter Offer' ? 0.04 : s.type === 'Summer Offer' ? 0.03 : 0.025));
      return [s.name, s.type, s.from + ' – ' + s.to, s.status, s.enrolled, orders, value, cost,
              value ? Math.round(cost / value * 1000) / 10 + '%' : '0%'];
    });
    return {
      kpis: [
        ['Schemes', num(d.schemes.length), d.schemes.filter(function (s) { return s.status === 'Active'; }).length + ' active'],
        ['Attributed orders', num(co2.length), 'Consolidated'],
        ['Attributed value', inr(totalValue), 'In scope'],
        ['Cost of schemes', inr(rowsS.reduce(function (s, r) { return s + r[7]; }, 0)), 'Indicative'],
        ['Distributors enrolled', num(d.schemes.reduce(function (s, x) { return s + x.enrolled; }, 0)), 'Across schemes']
      ],
      barsTitle: 'Attributed value by scheme',
      bars: rowsS.map(function (r) { return { label: r[0].split(' ')[0], value: r[6], display: lakh(r[6]) }; }),
      columns: ['Scheme', 'Type', 'Validity', 'Status', 'Distributors enrolled', 'Orders', 'Order value', 'Cost of scheme', 'Cost %'],
      rows: rowsS,
      money: [6, 7]
    };
  }

  if (id === 'rep-rewards') {
    var k = rewardKpis();
    var tiers = ['Silver', 'Gold', 'Platinum'];
    var rowsT = tiers.map(function (t) {
      var rs = d.retailers.filter(function (r) { return r.tier === t; });
      var held = rs.reduce(function (s, r) { return s + r.points; }, 0);
      var issued = d.pointsLedger.filter(function (p) {
        var r = R(p.retailerId); return r && r.tier === t && p.points > 0;
      }).reduce(function (s, p) { return s + p.points; }, 0);
      var red = d.pointsLedger.filter(function (p) {
        var r = R(p.retailerId); return r && r.tier === t && p.points < 0;
      }).reduce(function (s, p) { return s - p.points; }, 0);
      return [t, rs.length, issued, red, held, held * d.pointValue, issued ? Math.round(red / issued * 100) + '%' : '0%'];
    });
    return {
      kpis: [
        ['Points issued', num(k.issued), 'All tiers'],
        ['Points redeemed', num(k.redeemed), d.redemptions.length + ' requests'],
        ['Outstanding points', num(k.outstanding), 'Held by retailers'],
        ['Liability', inr(k.outstanding * d.pointValue), '₹' + d.pointValue + ' per point'],
        ['Redemption rate', k.rate + '%', 'Redeemed ÷ issued']
      ],
      barsTitle: 'Liability by tier',
      bars: rowsT.map(function (r) { return { label: r[0], value: r[5], display: inr(r[5]) }; }),
      columns: ['Tier', 'Retailers', 'Points issued', 'Points redeemed', 'Points outstanding', 'Liability', 'Redemption rate'],
      rows: rowsT,
      money: [5]
    };
  }

  if (id === 'rep-credit') {
    var accs = d.creditAccounts.filter(function (a) {
      if (ui.repDist !== 'all') {
        if (a.kind === 'Distributor' && a.refId !== ui.repDist) return false;
        if (a.kind === 'Retailer') { var r = R(a.refId); if (!r || r.distributorId !== ui.repDist) return false; }
      }
      if (ui.repRegion !== 'all') {
        var ref = a.kind === 'Distributor' ? a.refId : (R(a.refId) || {}).distributorId;
        if (!distInRegion(ref, ui.repRegion)) return false;
      }
      return true;
    });
    var ag = { d30: 0, d60: 0, d90: 0, d90p: 0 };
    accs.forEach(function (a) { ag.d30 += a.ageing.d30; ag.d60 += a.ageing.d60; ag.d90 += a.ageing.d90; ag.d90p += a.ageing.d90p; });
    return {
      kpis: [
        ['Accounts', num(accs.length), 'In scope'],
        ['Credit extended', inr(accs.reduce(function (s, a) { return s + accLimit(a); }, 0)), 'Total limits'],
        ['Outstanding', inr(accs.reduce(function (s, a) { return s + accUsed(a); }, 0)), 'Receivable'],
        ['Overdue', inr(accs.reduce(function (s, a) { return s + a.overdue; }, 0)), 'Past due'],
        ['On hold', num(accs.filter(function (a) { return a.onHold; }).length), 'Blocked']
      ],
      barsTitle: 'Ageing buckets',
      bars: [
        { label: '0–30 d', value: ag.d30, display: lakh(ag.d30) },
        { label: '31–60 d', value: ag.d60, display: lakh(ag.d60) },
        { label: '61–90 d', value: ag.d90, display: lakh(ag.d90) },
        { label: '90+ d', value: ag.d90p, display: lakh(ag.d90p) }
      ],
      columns: ['Account', 'Code', 'Type', 'Credit limit', 'Outstanding', 'Available', 'Overdue', 'DSO (days)', '0-30', '31-60', '61-90', '90+', 'Risk', 'Status'],
      rows: accs.map(function (a) {
        return [accName(a), a.refId, a.kind, accLimit(a), accUsed(a), accAvail(a), a.overdue, a.dso,
                a.ageing.d30, a.ageing.d60, a.ageing.d90, a.ageing.d90p, a.risk, a.onHold ? 'On hold' : 'Open'];
      }),
      money: [3, 4, 5, 6, 8, 9, 10, 11]
    };
  }

  /* rep-inactive */
  var rl2 = d.retailers.filter(function (r) {
    if (ui.repDist !== 'all' && r.distributorId !== ui.repDist) return false;
    return distInRegion(r.distributorId, ui.repRegion);
  });
  var withAge = rl2.map(function (r) {
    var n = daysAgo(r.lastOrder);
    return { r: r, days: n };
  });
  function bucket(x) {
    if (x.days === null) return 'Never ordered';
    if (x.days > 90) return '90+ days';
    if (x.days > 60) return '61–90 days';
    if (x.days > 30) return '31–60 days';
    return 'Active (≤30 days)';
  }
  var buckets = ['Active (≤30 days)', '31–60 days', '61–90 days', '90+ days', 'Never ordered'];
  var bcount = {}; buckets.forEach(function (b) { bcount[b] = 0; });
  withAge.forEach(function (x) { bcount[bucket(x)]++; });
  var inactive = withAge.filter(function (x) { return x.days === null || x.days > 30; });
  return {
    kpis: [
      ['Retailers', num(rl2.length), 'In scope'],
      ['Inactive 30+ days', num(inactive.length), Math.round(inactive.length / (rl2.length || 1) * 100) + '% of base', 'k-alert'],
      ['Inactive 60+ days', num(withAge.filter(function (x) { return x.days === null || x.days > 60; }).length), 'No order'],
      ['Inactive 90+ days', num(withAge.filter(function (x) { return x.days === null || x.days > 90; }).length), 'At risk'],
      ['Never ordered', num(withAge.filter(function (x) { return x.days === null; }).length), 'Since mapping']
    ],
    barsTitle: 'Retailers by recency',
    bars: buckets.map(function (b) { return { label: b.replace(' days', 'd').replace('Active (≤30d)', '≤30d'), value: bcount[b], display: String(bcount[b]) }; }),
    columns: ['Shop', 'Code', 'Area', 'Distributor', 'Last order', 'Days since last order', 'Bucket', 'Tier', 'Points', 'Status'],
    rows: withAge.sort(function (a, b) { return (b.days === null ? 1e9 : b.days) - (a.days === null ? 1e9 : a.days); })
      .map(function (x) {
        return [x.r.shop, x.r.id, x.r.area, dName(x.r.distributorId), x.r.lastOrder,
                x.days === null ? 'Never' : x.days, bucket(x), x.r.tier, x.r.points, x.r.status];
      }),
    money: []
  };
}

function viewReports() {
  var d = S().data;
  var groups = {};
  d.reports.forEach(function (r) { (groups[r.group] = groups[r.group] || []).push(r); });
  return '' +
  '<div class="page-head"><div><h1>Reports</h1>' +
    '<p>Nine standard channel reports. Every one filters, charts, tabulates and exports to CSV.</p></div>' +
    '<span class="spacer"></span>' + SAMPLE_TAG +
  '</div>' +
  Object.keys(groups).map(function (g) {
    return '<div class="card mb16"><div class="card-head"><h2>' + esc(g) + '</h2>' +
      '<span class="sub">' + groups[g].length + ' report' + (groups[g].length === 1 ? '' : 's') + '</span></div>' +
      '<div class="card-body rep-grid">' +
      groups[g].map(function (r) {
        return '<a class="rep-card" href="#/reports/' + r.id + '">' +
          '<span class="rep-ico"></span>' +
          '<strong>' + esc(r.name) + '</strong>' +
          '<em>' + esc(r.desc) + '</em>' +
          '<span class="rep-go">Open report →</span></a>';
      }).join('') + '</div></div>';
  }).join('');
}

function viewReport(id) {
  var d = S().data, meta = null;
  d.reports.forEach(function (r) { if (r.id === id) meta = r; });
  if (!meta) return '<div class="card"><div class="empty">Report ' + esc(id) + ' not found.</div></div>';
  var rep = buildReport(id);
  var money = rep.money || [];

  function fmtCell(v, i) {
    if (money.indexOf(i) !== -1 && typeof v === 'number') return inr(v);
    if (typeof v === 'number') return num(v);
    return esc(v);
  }

  return '' +
  '<div class="crumb"><a href="#/reports">Reports</a> › ' + esc(meta.name) + '</div>' +
  '<div class="page-head"><div><h1>' + esc(meta.name) + ' ' + SAMPLE_TAG + '</h1>' +
    '<p>' + esc(meta.desc) + '</p></div>' +
    '<span class="spacer"></span>' +
    '<button class="btn btn-primary" data-export="' + id + '">⤓ Export CSV</button>' +
  '</div>' +

  '<div class="card mb16"><div class="card-head">' + repFilters() + '</div></div>' +

  '<div class="kpi-grid" style="grid-template-columns:repeat(5,1fr)">' +
    rep.kpis.map(function (k) { return kpi(k[0], k[1], k[2], k[3] || ''); }).join('') +
  '</div>' +

  '<div class="card mb16"><div class="card-head"><h2>' + esc(rep.barsTitle) + '</h2>' +
    '<span class="sub">Sample data</span></div><div class="card-body">' +
    (rep.bars.length ? barsBlock(rep.bars) : '<div class="empty">Nothing to chart for this filter.</div>') +
  '</div></div>' +

  '<div class="card"><div class="card-head"><h2>Detail</h2>' +
    '<span class="sub">' + rep.rows.length + ' rows</span><span class="spacer"></span>' + SAMPLE_TAG + '</div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    rep.columns.map(function (c, i) {
      return '<th' + (money.indexOf(i) !== -1 ? ' class="num"' : '') + '>' + esc(c) + '</th>';
    }).join('') + '</tr></thead><tbody>' +
    (rep.rows.length ? rep.rows.map(function (r) {
      return '<tr>' + r.map(function (v, i) {
        return '<td' + (money.indexOf(i) !== -1 || typeof v === 'number' ? ' class="num"' : '') + '>' + fmtCell(v, i) + '</td>';
      }).join('') + '</tr>';
    }).join('') : '<tr><td colspan="' + rep.columns.length + '"><div class="empty">No rows for this filter.</div></td></tr>') +
    '</tbody></table></div></div>';
}

function exportReport(id) {
  var meta = null;
  S().data.reports.forEach(function (r) { if (r.id === id) meta = r; });
  var rep = buildReport(id);
  var name = (meta ? meta.name : id).replace(/[^\w]+/g, '-').toLowerCase();
  downloadCSV('lux-' + name + '-sample.csv', rep.columns, rep.rows);
}

/* ========================================================================= */
/* ========================== 7. SCHEMES & OFFERS ========================== */
/* ========================================================================= */
/* A scheme/offer carries one target per audience it applies to. Progress rows
   (data.offerProgress) hold what each retailer / distributor has done against
   it, which gives completion tracking and the per-scheme leaderboard.        */

function OFF(id) {
  var l = S().data.offers;
  for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
  return null;
}
function offerAudiences(o) { return o.audience === 'Both' ? ['Retailer', 'Distributor'] : [o.audience]; }
function offerTarget(o, kind) { return (o.targets && o.targets[kind]) || 0; }
function offerMetric(o, n) { return o.metric === 'packs' ? num(n) + ' packs' : inr(n); }
function offerRows(offerId) {
  return S().data.offerProgress.filter(function (p) { return p.offerId === offerId; });
}
function offerPct(o, p) {
  var t = offerTarget(o, p.kind);
  if (!t) return 0;
  return Math.min(100, Math.floor(p.achieved / t * 100));
}
function offerState(o, p) {
  var t = offerTarget(o, p.kind);
  if (t && p.achieved >= t) return { key: 'Completed',   pill: 'pill-green' };
  if (p.achieved <= 0)      return { key: 'Not started', pill: 'pill-grey' };
  return { key: 'In progress', pill: 'pill-amber' };
}
function offerCounts(o) {
  var c = { total: 0, Completed: 0, 'In progress': 0, 'Not started': 0, sum: 0 };
  offerRows(o.id).forEach(function (p) {
    c.total++; c[offerState(o, p).key]++; c.sum += offerPct(o, p);
  });
  c.avg = c.total ? Math.round(c.sum / c.total) : 0;
  return c;
}
function offerStatusPill(s) {
  var m = { Active: 'pill-green', Scheduled: 'pill-blue', Closed: 'pill-grey' };
  return '<span class="pill ' + (m[s] || 'pill-grey') + '">' + esc(s) + '</span>';
}
function offerTargetCell(o) {
  return offerAudiences(o).map(function (k) {
    return '<div><span class="t-sub">' + k + '</span> <strong>' + offerMetric(o, offerTarget(o, k)) + '</strong></div>';
  }).join('');
}
function pName(p) { return p.kind === 'Distributor' ? dName(p.refId) : rName(p.refId); }
function pHref(p) { return (p.kind === 'Distributor' ? '#/distributors/' : '#/retailers/') + p.refId; }
function pSub(p) {
  if (p.kind === 'Distributor') { var d = D(p.refId); return d ? d.city + ' · ' + d.state : p.refId; }
  var r = R(p.refId); return r ? dName(r.distributorId) : p.refId;
}
function kindPill(k) {
  return '<span class="pill ' + (k === 'Distributor' ? 'pill-blue' : 'pill-maroon') + '">' + esc(k) + '</span>';
}
function progCell(o, p) {
  var a = offerPct(o, p), done = offerState(o, p).key === 'Completed';
  return '<div class="prog"><div class="prog-track"><div class="prog-fill' + (done ? ' is-done' : '') +
    '" style="width:' + a + '%"></div></div><span class="prog-n">' + a + '%</span></div>';
}
function selectedOffer() {
  var d = S().data, ui = S().ui, i;
  var o = ui.offerSel ? OFF(ui.offerSel) : null;
  if (o) return o;
  for (i = 0; i < d.offers.length; i++) if (d.offers[i].status === 'Active') return d.offers[i];
  return d.offers[0] || null;
}
function offerFilteredRows(o) {
  var ui = S().ui, q = (ui.offerQ || '').trim().toLowerCase();
  return offerRows(o.id).filter(function (p) {
    if (ui.offerAud !== 'all' && p.kind !== ui.offerAud) return false;
    if (q && (pName(p) + ' ' + p.refId + ' ' + pSub(p)).toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
}
function offerRanked(o) {
  return offerFilteredRows(o).slice().sort(function (a, b) {
    var pa = offerPct(o, a), pb = offerPct(o, b);
    if (pb !== pa) return pb - pa;
    return b.achieved - a.achieved;
  });
}
function offerSelect(o) {
  return '<select class="inp" id="offer-sel">' + S().data.offers.map(function (x) {
    return '<option value="' + x.id + '"' + (o && x.id === o.id ? ' selected' : '') + '>' +
      esc(x.name) + ' · ' + esc(x.audience) + ' · ' + esc(x.status) + '</option>';
  }).join('') + '</select>';
}
function offerAudChips(o) {
  var ui = S().ui, kinds = offerAudiences(o);
  if (kinds.length < 2) return '';
  var rows = offerRows(o.id);
  function n(k) { return k === 'all' ? rows.length : rows.filter(function (p) { return p.kind === k; }).length; }
  return [['all', 'All participants'], ['Retailer', 'Retailers'], ['Distributor', 'Distributors']].map(function (c) {
    return '<button class="chip' + (ui.offerAud === c[0] ? ' is-active' : '') + '" data-offer-aud="' + c[0] + '">' +
      c[1] + '<span class="c-n">' + n(c[0]) + '</span></button>';
  }).join('');
}
function offerHead(o) {
  return '<div class="card-body"><div class="note">' +
    '<strong>' + esc(o.name) + '</strong> · ' + esc(o.from) + ' – ' + esc(o.to) + ' · ' + esc(o.audience) +
    '<br><strong>Target / criteria:</strong> ' + esc(o.criteria) + ' — ' +
    offerAudiences(o).map(function (k) { return k + ' ' + offerMetric(o, offerTarget(o, k)); }).join(' · ') +
    '<br><strong>Reward:</strong> ' + esc(o.reward) +
    '</div></div>';
}

/* -------------------------------------------------- tab 1 · scheme listing */
function offersListTab() {
  var d = S().data;
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Scheme / offer</th><th>Target audience</th><th>Validity</th><th>Target</th>' +
    '<th>Criteria</th><th>Reward</th><th class="num">Participants</th><th class="num">Completed</th>' +
    '<th>Status</th><th class="num"></th></tr></thead><tbody>' +
  (d.offers.length ? d.offers.map(function (o) {
    var c = offerCounts(o);
    return '<tr><td><span class="t-id">' + esc(o.id) + '</span><div class="t-strong">' + esc(o.name) + '</div>' +
        '<div class="t-sub">' + esc(o.type) + '</div></td>' +
      '<td>' + offerAudiences(o).map(kindPill).join(' ') + '</td>' +
      '<td>' + esc(o.from) + '<div class="t-sub">to ' + esc(o.to) + '</div></td>' +
      '<td>' + offerTargetCell(o) + '</td>' +
      '<td class="t-sub">' + esc(o.criteria) + '<div class="t-sub">' + esc(o.eligible) + '</div></td>' +
      '<td class="t-sub">' + esc(o.reward) + '</td>' +
      '<td class="num">' + num(c.total) + '</td>' +
      '<td class="num t-strong">' + num(c.Completed) + '</td>' +
      '<td>' + offerStatusPill(o.status) + '</td>' +
      '<td class="num"><button class="btn btn-ghost btn-sm" data-offer-track="' + o.id + '">Track</button></td></tr>';
  }).join('') : '<tr><td colspan="10"><div class="empty">No schemes yet. Use “+ Create scheme”.</div></td></tr>') +
  '</tbody></table></div>';
}

/* ---------------------------------------------- tab 2 · completion tracking */
function offersCompletionTab(o) {
  if (!o) return '<div class="card-body"><div class="empty">No scheme selected.</div></div>';
  var rows = offerFilteredRows(o), c = offerCounts(o);
  return offerHead(o) +
  '<div class="card-body">' +
    '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:0">' +
      kpi('Completed', num(c.Completed), 'of ' + c.total + ' enrolled', 'k-good') +
      kpi('In progress', num(c['In progress']), 'Towards target') +
      kpi('Not started', num(c['Not started']), 'No billing yet') +
      kpi('Average progress', c.avg + '%', 'Across every participant') +
    '</div></div>' +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th>Participant</th><th>Type</th><th>Mapped to / region</th>' +
    '<th class="num">Target</th><th class="num">Achieved</th><th>Progress</th>' +
    '<th class="num">Orders</th><th>Last activity</th><th>Status</th></tr></thead><tbody>' +
  (rows.length ? rows.map(function (p) {
    var st = offerState(o, p);
    return '<tr><td><div class="t-strong"><a class="link" href="' + pHref(p) + '">' + esc(pName(p)) + '</a></div>' +
        '<div class="t-sub">' + esc(p.refId) + ' · enrolled ' + esc(p.joined) + '</div></td>' +
      '<td>' + kindPill(p.kind) + '</td>' +
      '<td class="t-sub">' + esc(pSub(p)) + '</td>' +
      '<td class="num">' + offerMetric(o, offerTarget(o, p.kind)) + '</td>' +
      '<td class="num t-strong">' + offerMetric(o, p.achieved) + '</td>' +
      '<td>' + progCell(o, p) + '</td>' +
      '<td class="num">' + num(p.orders) + '</td>' +
      '<td class="t-sub">' + esc(p.last) + '</td>' +
      '<td><span class="pill ' + st.pill + '">' + st.key + '</span></td></tr>';
  }).join('') : '<tr><td colspan="9"><div class="empty">No participant matches this filter.</div></td></tr>') +
  '</tbody></table></div>';
}

/* --------------------------------------------------- tab 3 · ranking / board */
function offersRankTab(o) {
  if (!o) return '<div class="card-body"><div class="empty">No scheme selected.</div></div>';
  var ranked = offerRanked(o);
  var top = ranked.slice(0, 10).map(function (p) {
    return { name: '<a class="link" href="' + pHref(p) + '">' + esc(pName(p)) + '</a>',
             sub: p.kind + ' · ' + offerMetric(o, p.achieved) + ' of ' + offerMetric(o, offerTarget(o, p.kind)),
             value: offerPct(o, p), display: offerPct(o, p) + '%' };
  });
  return offerHead(o) +
  (top.length ? '<div class="card-head"><h2>Top 10 by progress</h2>' +
      '<span class="sub">Ranked on % of target' + (S().ui.offerAud !== 'all' ? ' · ' + S().ui.offerAud + 's only' : '') + '</span></div>' +
      '<div class="card-body">' + hbars(top) + '</div>' : '') +
  '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
    '<th class="num">Rank</th><th>Participant</th><th>Type</th><th>Mapped to / region</th>' +
    '<th class="num">Target</th><th class="num">Achieved</th><th>Progress</th>' +
    '<th class="num">Orders</th><th>Status</th></tr></thead><tbody>' +
  (ranked.length ? ranked.map(function (p, i) {
    var st = offerState(o, p);
    return '<tr><td class="num"><span class="rank' + (i < 3 ? ' rank-' + (i + 1) : '') + '">' + (i + 1) + '</span></td>' +
      '<td><div class="t-strong"><a class="link" href="' + pHref(p) + '">' + esc(pName(p)) + '</a></div>' +
        '<div class="t-sub">' + esc(p.refId) + '</div></td>' +
      '<td>' + kindPill(p.kind) + '</td>' +
      '<td class="t-sub">' + esc(pSub(p)) + '</td>' +
      '<td class="num">' + offerMetric(o, offerTarget(o, p.kind)) + '</td>' +
      '<td class="num t-strong">' + offerMetric(o, p.achieved) + '</td>' +
      '<td>' + progCell(o, p) + '</td>' +
      '<td class="num">' + num(p.orders) + '</td>' +
      '<td><span class="pill ' + st.pill + '">' + st.key + '</span></td></tr>';
  }).join('') : '<tr><td colspan="9"><div class="empty">Nobody is enrolled in this scheme yet.</div></td></tr>') +
  '</tbody></table></div>';
}

function viewOffers() {
  var d = S().data, ui = S().ui;
  var tab = ui.offerTab || 'schemes';
  var o = selectedOffer();
  var active = d.offers.filter(function (x) { return x.status === 'Active'; });
  var done = 0, live = 0, sum = 0, n = 0;
  d.offers.forEach(function (x) {
    var c = offerCounts(x);
    done += c.Completed;
    if (x.status === 'Active') { live += c.total; sum += c.sum; n += c.total; }
  });

  var toolbar = tab === 'schemes'
    ? '<button class="btn btn-primary" id="btn-add-offer">+ Create scheme</button>'
    : offerSelect(o) + '<button class="btn btn-ghost" data-offer-export="' + tab + '">⤓ Export CSV</button>';

  var body, chips;
  if (tab === 'completion')   { body = offersCompletionTab(o); chips = o ? offerAudChips(o) : ''; }
  else if (tab === 'ranking') { body = offersRankTab(o);       chips = o ? offerAudChips(o) : ''; }
  else                        { body = offersListTab();        chips = ''; }

  return '' +
  '<div class="page-head"><div><h1>Schemes &amp; Offers</h1>' +
    '<p>Target-based schemes published to the distributor and retailer apps, with completion tracking and a per-scheme leaderboard.</p></div>' +
    '<span class="spacer"></span>' +
    (tab === 'completion' ? '<input class="inp" id="offer-q" type="search" placeholder="Search retailer, distributor…" value="' + esc(ui.offerQ || '') + '" style="min-width:250px">' : '') +
    toolbar +
  '</div>' +

  '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
    kpi('Active schemes', num(active.length), 'of ' + d.offers.length + ' published', 'k-good') +
    kpi('Participants enrolled', num(live), 'Across active schemes') +
    kpi('Targets completed', num(done), 'All schemes to date') +
    kpi('Average progress', (n ? Math.round(sum / n) : 0) + '%', 'Active schemes') +
  '</div>' +

  '<div class="card"><div class="card-head"><div class="filters">' +
    [['schemes', 'Schemes &amp; offers'], ['completion', 'Completion tracking'], ['ranking', 'Leaderboard']].map(function (t) {
      return '<button class="chip' + (tab === t[0] ? ' is-active' : '') + '" data-offer-tab="' + t[0] + '">' + t[1] + '</button>';
    }).join('') +
    (chips ? '<span class="filters-sep"></span>' + chips : '') +
  '</div></div>' + body + '</div>';
}

/* ------------------------------------------------------- create a scheme */
function offerToday() {
  return NOW.getDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][NOW.getMonth()] +
    ' ' + NOW.getFullYear();
}
function enrolNetwork(offer) {
  var d = S().data, today = offerToday(), kinds = offerAudiences(offer);
  if (kinds.indexOf('Distributor') !== -1) {
    d.distributors.forEach(function (x) {
      d.offerProgress.push({ offerId: offer.id, kind: 'Distributor', refId: x.id,
        achieved: 0, orders: 0, joined: today, last: '—' });
    });
  }
  if (kinds.indexOf('Retailer') !== -1) {
    d.retailers.forEach(function (x) {
      if (x.status === 'Pending') return;   /* sign-up not approved yet */
      d.offerProgress.push({ offerId: offer.id, kind: 'Retailer', refId: x.id,
        achieved: 0, orders: 0, joined: today, last: '—' });
    });
  }
}
function createOffer() {
  modal({
    title: 'Create scheme / offer',
    sub: 'Published to the distributor and retailer apps under Offers & Schemes.',
    ok: 'Publish scheme',
    body:
      '<div class="form-row"><label for="o-name">Scheme name</label>' +
      '<input id="o-name" class="inp" placeholder="e.g. Winter Scheme 2027"></div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="o-aud">Target audience</label><select id="o-aud" class="inp">' +
          '<option>Both</option><option>Retailer</option><option>Distributor</option></select></div>' +
        '<div class="form-row"><label for="o-type">Type</label><select id="o-type" class="inp">' +
          '<option>Winter Offer</option><option>Summer Offer</option>' +
          '<option>Product Promotion</option><option>Brand-specific Scheme</option></select></div>' +
      '</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="o-from">Start date</label><input id="o-from" class="inp" placeholder="1 Dec 2026"></div>' +
        '<div class="form-row"><label for="o-to">End date</label><input id="o-to" class="inp" placeholder="31 Jan 2027"></div>' +
      '</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="o-metric">Target measured in</label><select id="o-metric" class="inp">' +
          '<option value="value">Order value (₹)</option><option value="packs">Eligible packs</option></select></div>' +
        '<div class="form-row"><label for="o-status">Status</label><select id="o-status" class="inp">' +
          '<option>Active</option><option>Scheduled</option></select></div>' +
      '</div>' +
      '<div class="form-2">' +
        '<div class="form-row"><label for="o-td">Distributor target</label><input id="o-td" class="inp" inputmode="numeric" placeholder="400000"></div>' +
        '<div class="form-row"><label for="o-tr">Retailer target</label><input id="o-tr" class="inp" inputmode="numeric" placeholder="75000"></div>' +
      '</div>' +
      '<div class="form-row"><label for="o-crit">Target / criteria</label>' +
      '<input id="o-crit" class="inp" placeholder="e.g. Billed purchase of Lux Thermals in the scheme window"></div>' +
      '<div class="form-row"><label for="o-reward">Reward</label>' +
      '<input id="o-reward" class="inp" placeholder="e.g. 5% billing benefit + 2,500 bonus points"></div>' +
      '<div class="form-row"><label for="o-elig">Eligible products</label>' +
      '<input id="o-elig" class="inp" placeholder="e.g. Lux Thermals · Lux Cozi winter innerwear"></div>' +
      '<div class="form-row"><label for="o-scope">Scope</label><select id="o-scope" class="inp">' +
        '<option>All authorised distributors and their mapped retailers</option>' +
        '<option>East zone</option>' +
        S().data.distributors.map(function (x) { return '<option>' + esc(x.name) + '</option>'; }).join('') +
      '</select></div>' +
      '<label class="chk mt16"><input type="checkbox" id="o-enrol" checked>' +
      '<span>Enrol the eligible network now, at 0% progress</span></label>',
    onOk: function (back) {
      function v(id) { return back.querySelector(id).value.trim(); }
      function n(id) { return Math.max(0, Math.round(Number(String(v(id)).replace(/[^\d.]/g, '')) || 0)); }
      if (!v('#o-name')) { back.querySelector('#o-name').focus(); return false; }
      var aud = v('#o-aud'), targets = {};
      if (aud !== 'Retailer')    targets.Distributor = n('#o-td') || (v('#o-metric') === 'packs' ? 500 : 300000);
      if (aud !== 'Distributor') targets.Retailer    = n('#o-tr') || (v('#o-metric') === 'packs' ? 60 : 50000);
      var offer = {
        id: 'OF-' + Math.floor(1000 + Math.random() * 8999),
        name: v('#o-name'), type: v('#o-type'), audience: aud,
        from: v('#o-from') || offerToday(), to: v('#o-to') || '—',
        status: v('#o-status'), metric: v('#o-metric'), targets: targets,
        criteria: v('#o-crit') || 'Billed purchase inside the scheme window',
        reward: v('#o-reward') || 'Indicative billing benefit; confirmed by Lux at billing',
        eligible: v('#o-elig') || 'All authorised products',
        scope: v('#o-scope')
      };
      S().data.offers.unshift(offer);
      if (back.querySelector('#o-enrol').checked) enrolNetwork(offer);
      S().ui.offerSel = offer.id;
      save();
      toast('Scheme published', offer.name + ' · ' + aud + ' — live in the distributor and retailer apps.');
      render();
    }
  });
}

function exportOffers(tab) {
  var o = selectedOffer();
  if (tab === 'schemes' || !o) {
    downloadCSV('lux-schemes-offers.csv',
      ['Scheme ID', 'Name', 'Type', 'Audience', 'From', 'To', 'Measured in',
       'Distributor target', 'Retailer target', 'Criteria', 'Reward', 'Participants', 'Completed', 'Status'],
      S().data.offers.map(function (x) {
        var c = offerCounts(x);
        return [x.id, x.name, x.type, x.audience, x.from, x.to, x.metric,
                offerTarget(x, 'Distributor') || '', offerTarget(x, 'Retailer') || '',
                x.criteria, x.reward, c.total, c.Completed, x.status];
      }));
    return;
  }
  var ranked = tab === 'ranking';
  var rows = (ranked ? offerRanked(o) : offerFilteredRows(o)).map(function (p, i) {
    var row = [o.id, o.name, pName(p), p.refId, p.kind, pSub(p),
               offerTarget(o, p.kind), p.achieved, offerPct(o, p) + '%',
               offerState(o, p).key, p.orders, p.joined, p.last];
    return ranked ? [i + 1].concat(row) : row;
  });
  var cols = ['Scheme ID', 'Scheme', 'Participant', 'ID', 'Type', 'Mapped to / region',
              'Target', 'Achieved', 'Progress', 'Status', 'Orders', 'Enrolled on', 'Last activity'];
  downloadCSV('lux-' + o.id.toLowerCase() + '-' + (ranked ? 'leaderboard' : 'completion') + '.csv',
    ranked ? ['Rank'].concat(cols) : cols, rows);
}

/* ========================================================================= */
/* ================================ ROUTER ================================= */
/* ========================================================================= */
function renderRoute(route, id) {
  switch (route) {
    case 'map':        return viewMap();
    case 'rewards':    return viewRewards();
    case 'credit':     return viewCredit();
    case 'offers':     return viewOffers();
    case 'sales-team': return id ? viewSalesPerson(id) : viewSalesTeam();
    case 'users':      return viewUsers();
    case 'reports':    return id ? viewReport(id) : viewReports();
  }
  return null;
}

function mount(route) {
  if (route === 'map' && S().ui.mapView === 'map') mountMap();
  else if (route === 'map' && S().ui.mapView === 'beat') mountBeat();
  else killMap();
}

/* delegated clicks for every add-on module; returns true if handled */
function handleClick(e, up) {
  var n;
  if ((n = up('data-mapview'))) { S().ui.mapView = n.getAttribute('data-mapview'); render(); return true; }
  if ((n = up('data-tree'))) {
    var tid = n.getAttribute('data-tree');
    S().ui.treeOpen[tid] = !S().ui.treeOpen[tid];
    render(); return true;
  }
  if ((n = up('data-reward-tab'))) { S().ui.rewardTab = n.getAttribute('data-reward-tab'); render(); return true; }
  if (e.target.id === 'btn-add-rule') { e.preventDefault(); addRewardRule(null); return true; }
  if ((n = up('data-edit-rule'))) { e.preventDefault(); addRewardRule(n.getAttribute('data-edit-rule')); return true; }
  if ((n = up('data-toggle-rule'))) {
    var rid = n.getAttribute('data-toggle-rule');
    S().data.rewardRules.forEach(function (r) {
      if (r.id === rid) { r.status = r.status === 'Active' ? 'Paused' : 'Active'; toast('Rule ' + r.status.toLowerCase(), r.name + '.'); }
    });
    save(); render(); return true;
  }
  if ((n = up('data-redeem-ok'))) { e.preventDefault(); decideRedemption(n.getAttribute('data-redeem-ok'), true); return true; }
  if ((n = up('data-redeem-no'))) { e.preventDefault(); decideRedemption(n.getAttribute('data-redeem-no'), false); return true; }

  if ((n = up('data-offer-tab'))) { S().ui.offerTab = n.getAttribute('data-offer-tab'); render(); return true; }
  if ((n = up('data-offer-aud'))) { S().ui.offerAud = n.getAttribute('data-offer-aud'); render(); return true; }
  if ((n = up('data-offer-track'))) {
    e.preventDefault();
    S().ui.offerSel = n.getAttribute('data-offer-track');
    S().ui.offerTab = 'completion';
    S().ui.offerAud = 'all';
    S().ui.offerQ = '';
    render(); return true;
  }
  if ((n = up('data-offer-export'))) { e.preventDefault(); exportOffers(n.getAttribute('data-offer-export')); return true; }
  if (e.target.id === 'btn-add-offer') { e.preventDefault(); createOffer(); return true; }

  if ((n = up('data-credit-kind'))) { S().ui.creditKind = n.getAttribute('data-credit-kind'); render(); return true; }
  if ((n = up('data-credit-edit'))) { e.preventDefault(); editCreditLimit(n.getAttribute('data-credit-edit')); return true; }
  if ((n = up('data-credit-hold'))) { e.preventDefault(); toggleHold(n.getAttribute('data-credit-hold')); return true; }
  if ((n = up('data-credit-remind'))) { e.preventDefault(); sendReminder(n.getAttribute('data-credit-remind')); return true; }

  if ((n = up('data-st-assign'))) { e.preventDefault(); assignDistributors(n.getAttribute('data-st-assign')); return true; }
  if ((n = up('data-st-target'))) { e.preventDefault(); setTarget(n.getAttribute('data-st-target')); return true; }

  if ((n = up('data-user-tab'))) { S().ui.userTab = n.getAttribute('data-user-tab'); render(); return true; }
  if (e.target.id === 'btn-add-user') { e.preventDefault(); editUser(null); return true; }
  if ((n = up('data-user-edit'))) { e.preventDefault(); editUser(n.getAttribute('data-user-edit')); return true; }
  if ((n = up('data-user-toggle'))) { e.preventDefault(); toggleUser(n.getAttribute('data-user-toggle')); return true; }
  if ((n = up('data-user-reset'))) { e.preventDefault(); resetUser(n.getAttribute('data-user-reset')); return true; }
  if (e.target.classList && e.target.classList.contains('perm-box')) {
    var role = e.target.getAttribute('data-perm-role'),
        mod = e.target.getAttribute('data-perm-mod'),
        act = e.target.getAttribute('data-perm-act');
    var p = S().data.perms[role];
    if (p && p[mod]) {
      p[mod][act] = e.target.checked;
      if (act === 'view' && !e.target.checked) {
        S().data.permActions.forEach(function (a) { p[mod][a] = false; });
        render();
      }
      save();
      toast('Permission updated', role + ' · ' + mod + ' · ' + act + ' → ' + (e.target.checked ? 'on' : 'off') + '.');
      if (role === S().session.role) render();
    }
    return true;
  }

  if ((n = up('data-export'))) { e.preventDefault(); exportReport(n.getAttribute('data-export')); return true; }
  return false;
}

function handleInput(t) {
  if (t.id === 'reward-q') { S().ui.rewardQ = t.value; return 'reward-q'; }
  if (t.id === 'offer-q')  { S().ui.offerQ  = t.value; return 'offer-q'; }
  if (t.id === 'credit-q') { S().ui.creditQ = t.value; return 'credit-q'; }
  if (t.id === 'st-q')     { S().ui.stQ     = t.value; return 'st-q'; }
  if (t.id === 'user-q')   { S().ui.userQ   = t.value; return 'user-q'; }
  return null;
}

function handleChange(t) {
  var ui = S().ui;
  switch (t.id) {
    case 'map-dist':    ui.mapDist = t.value; ui.mapSel = null; break;
    case 'map-status':  ui.mapStatus = t.value; break;
    case 'map-brand':   ui.mapBrand = t.value; break;
    case 'map-gaps':    ui.mapGaps = t.checked; break;
    case 'offer-sel':   ui.offerSel = t.value; ui.offerAud = 'all'; ui.offerQ = ''; break;
    case 'reward-type': ui.rewardType = t.value; break;
    case 'credit-risk': ui.creditRisk = t.value; break;
    case 'st-role':     ui.stRole = t.value; break;
    case 'user-role':   ui.userRole = t.value; break;
    case 'perm-role':   ui.permRole = t.value; break;
    case 'rep-range':   ui.repRange = t.value; break;
    case 'rep-region':  ui.repRegion = t.value; break;
    case 'rep-dist':    ui.repDist = t.value; break;
    case 'rep-brand':   ui.repBrand = t.value; break;
    default: return false;
  }
  render();
  return true;
}

/* -------------------------- dashboard widgets --------------------------- */
function dashWidgets() {
  var d = S().data;
  var gaps = d.coverageGaps.length;
  var alerts = creditAlerts();
  var overdue = d.creditAccounts.reduce(function (s, a) { return s + a.overdue; }, 0);
  var top = d.salesTeam.filter(function (p) { return p.role === 'Sales Officer'; })
    .slice().sort(function (a, b) { return pct(b) - pct(a); })[0];
  var rets = d.retailers.length, dists = d.distributors.length;
  var pendingRedeem = d.redemptions.filter(function (x) { return x.status === 'Pending'; }).length;

  return '<div class="widget-row mb16">' +
    '<a class="widget" href="#/map">' +
      '<span class="w-ico w-map"></span>' +
      '<div><strong>Network map</strong>' +
      '<em>' + dists + ' distributors · ' + rets + ' retailers plotted</em>' +
      '<span class="w-tag pill pill-amber">' + gaps + ' coverage gaps</span></div>' +
      '<span class="w-go">→</span></a>' +

    '<a class="widget" href="#/credit">' +
      '<span class="w-ico w-credit"></span>' +
      '<div><strong>Credit alerts</strong>' +
      '<em>' + inr(overdue) + ' overdue across the channel</em>' +
      '<span class="w-tag pill ' + (alerts.length ? 'pill-red' : 'pill-green') + '">' + alerts.length + ' accounts need attention</span></div>' +
      '<span class="w-go">→</span></a>' +

    (top ? '<a class="widget" href="#/sales-team/' + top.id + '">' +
      '<span class="w-ico w-star"></span>' +
      '<div><strong>Top sales performer</strong>' +
      '<em>' + esc(top.name) + ' · ' + esc(top.beat) + '</em>' +
      '<span class="w-tag pill pill-green">' + pct(top) + '% of ' + inr(top.target) + '</span></div>' +
      '<span class="w-go">→</span></a>' : '') +

    '<a class="widget" href="#/rewards">' +
      '<span class="w-ico w-gift"></span>' +
      '<div><strong>Reward liability</strong>' +
      '<em>' + inr(d.retailers.reduce(function (s, r) { return s + r.points; }, 0) * d.pointValue) + ' outstanding</em>' +
      '<span class="w-tag pill ' + (pendingRedeem ? 'pill-amber' : 'pill-green') + '">' + pendingRedeem + ' redemptions pending</span></div>' +
      '<span class="w-go">→</span></a>' +
  '</div>';
}

/* --------------------------------- api ---------------------------------- */
return {
  renderRoute: renderRoute,
  mount: mount,
  handleClick: handleClick,
  handleInput: handleInput,
  handleChange: handleChange,
  dashWidgets: dashWidgets,
  can: can,
  isOnHold: isOnHold,
  creditAlerts: creditAlerts,
  pct: pct,
  CA: CA,
  accLimit: accLimit,
  accUsed: accUsed,
  accName: accName,
  riskPill: riskPill,
  downloadCSV: downloadCSV
};
})();
