/* ===========================================================================
   Lux HQ Channel CRM — mock data
   Every ID, name, amount and status below is taken from the final retailer /
   distributor flow screens (see FLOW_NOTES.md) so one order can be traced end
   to end across the three apps.
   =========================================================================== */

var LUX_SEED = (function () {

  /* ---------------------------------------------------------------- brands */
  var BRANDS = ['Lux Cozi', 'Lux Venus', 'Lux Thermals', 'ONN', 'GenX'];

  /* -------------------------------------------------------------- products */
  /* Distributor pricing = per piece (Authorised Brand Catalogue screen).
     Retailer pricing   = per pack  (Retailer catalogue screens).           */
  var PRODUCTS = [
    { sku: 'LV1001', name: 'LUX Classic Vest',    brand: 'Lux Cozi',     category: 'Innerwear', pack: 6,  pricePc: 600 },
    { sku: 'LV1002', name: 'LUX Premium Vest',    brand: 'Lux Cozi',     category: 'Innerwear', pack: 6,  pricePc: 650 },
    { sku: 'LV1003', name: 'LUX Super Soft Vest', brand: 'Lux Cozi',     category: 'Innerwear', pack: 6,  pricePc: 700 },
    { sku: 'LB2001', name: 'LUX Premium Brief',   brand: 'Lux Venus',    category: 'Innerwear', pack: 6,  pricePc: 583.333 },
    { sku: 'LB2002', name: 'LUX Comfort Trunk',   brand: 'Lux Venus',    category: 'Innerwear', pack: 6,  pricePc: 633.333 },
    { sku: 'TH4001', name: 'LUX Thermal Top',     brand: 'Lux Thermals', category: 'Thermals',  pack: 2,  pricePc: 1300 },
    { sku: 'TH4002', name: 'LUX Thermal Bottom',  brand: 'Lux Thermals', category: 'Thermals',  pack: 2,  pricePc: 1200 },
    { sku: 'TS3001', name: 'LUX Cotton T-Shirt',  brand: 'ONN',          category: 'T-Shirts',  pack: 6,  pricePc: 500 },
    { sku: 'TS3002', name: 'LUX Polo T-Shirt',    brand: 'ONN',          category: 'T-Shirts',  pack: 6,  pricePc: 750 },
    { sku: 'SK5001', name: 'LUX Everyday Socks',  brand: 'GenX',         category: 'Socks',     pack: 6,  pricePc: 150 },
    /* SKUs as the retailer app shows them (pack pricing) */
    { sku: 'LUX-V1001', name: 'Lux Cozi Classic Vest', brand: 'Lux Cozi',  category: 'Innerwear', pack: 10, pricePack: 1000 },
    { sku: 'LUX-V1024', name: 'Lux Cozi Premium Vest', brand: 'Lux Cozi',  category: 'Innerwear', pack: 10, pricePack: 1250 },
    { sku: 'LUX-V1101', name: 'Lux Cozi Active Vest',  brand: 'Lux Cozi',  category: 'Innerwear', pack: 10, pricePack: 1100 },
    { sku: 'LUX-B2040', name: 'Lux Venus Cotton Brief',brand: 'Lux Venus', category: 'Innerwear', pack: 12, pricePack: 1080 },
    { sku: 'LUX-T3012', name: 'ONN Crew Neck T-Shirt', brand: 'ONN',       category: 'T-Shirts',  pack: 6,  pricePack: 1500 }
  ];

  /* ---------------------------------------------------------- distributors */
  var DISTRIBUTORS = [
    {
      id: 'LX-D-78231', name: 'Eastern Distributors', city: 'Kolkata', state: 'West Bengal',
      owner: 'Subhash Agarwal', mobile: '+91 98341 00021', gstin: '19ABCDE1234F1Z5',
      warehouse: 'Kolkata Central Warehouse · Kolkata 700001',
      status: 'Active', since: '12 Mar 2019',
      creditLimit: 500000, outstanding: 460000,
      monthSales: 620000, monthQty: 10814, monthTarget: 800000,
      brands: ['Lux Cozi', 'Lux Venus', 'Lux Thermals', 'ONN'],
      zoneRank: 12, zone: 'East',
      tier: 'Silver', points: 6420, pointsToNextTier: 1580,
      appNetwork: { total: 50, active: 42, lowActivity: 7, pending: 1 },
      invites: { sent: 12, accepted: 8, pending: 3, expired: 1, channel: 'WhatsApp · Link · QR' },
      trend: [410000, 370000, 320000, 530000, 480000, 620000]
    },
    {
      id: 'LX-D-78244', name: 'Howrah Hosiery Agencies', city: 'Howrah', state: 'West Bengal',
      owner: 'Pradip Saha', mobile: '+91 98302 41188', gstin: '19FGHIJ5678K1Z2',
      warehouse: 'Bally Depot · Howrah 711201',
      status: 'Active', since: '04 Aug 2020',
      creditLimit: 350000, outstanding: 192500,
      monthSales: 169600, monthQty: 3420, monthTarget: 250000,
      brands: ['Lux Cozi', 'Lux Venus'],
      zoneRank: 19, zone: 'East',
      tier: 'Silver', points: 3180, pointsToNextTier: 4820,
      appNetwork: { total: 21, active: 17, lowActivity: 3, pending: 1 },
      invites: { sent: 7, accepted: 4, pending: 2, expired: 1, channel: 'WhatsApp · QR' },
      trend: [120000, 141000, 158000, 134000, 162000, 169600]
    },
    {
      id: 'LX-D-78256', name: 'Siliguri Trade Links', city: 'Siliguri', state: 'West Bengal',
      owner: 'Nirmal Chettri', mobile: '+91 94340 77512', gstin: '19KLMNO9012P1Z7',
      warehouse: 'Hill Cart Road Godown · Siliguri 734001',
      status: 'Active', since: '21 Jan 2021',
      creditLimit: 300000, outstanding: 241000,
      monthSales: 175000, monthQty: 2960, monthTarget: 240000,
      brands: ['Lux Cozi', 'Lux Thermals'],
      zoneRank: 8, zone: 'East',
      tier: 'Gold', points: 4760, pointsToNextTier: 3240,
      appNetwork: { total: 14, active: 12, lowActivity: 2, pending: 0 },
      invites: { sent: 9, accepted: 6, pending: 2, expired: 1, channel: 'Link · QR' },
      trend: [98000, 126000, 149000, 161000, 158000, 175000]
    },
    {
      id: 'LX-D-78263', name: 'Patna Garment Distributors', city: 'Patna', state: 'Bihar',
      owner: 'Anil Kumar Singh', mobile: '+91 90310 55806', gstin: '10PQRST3456U1Z9',
      warehouse: 'Kankarbagh Warehouse · Patna 800020',
      status: 'Active', since: '09 Nov 2018',
      creditLimit: 400000, outstanding: 110000,
      monthSales: 110000, monthQty: 2180, monthTarget: 300000,
      brands: ['Lux Cozi', 'ONN', 'GenX'],
      zoneRank: 5, zone: 'East',
      tier: 'Gold', points: 5310, pointsToNextTier: 2690,
      appNetwork: { total: 18, active: 15, lowActivity: 2, pending: 1 },
      invites: { sent: 11, accepted: 9, pending: 1, expired: 1, channel: 'WhatsApp · Link' },
      trend: [181000, 164000, 142000, 195000, 173000, 110000]
    },
    {
      id: 'LX-D-78271', name: 'Ranchi Apparel Hub', city: 'Ranchi', state: 'Jharkhand',
      owner: 'Vivek Mahto', mobile: '+91 89870 21453', gstin: '20VWXYZ7890A1Z4',
      warehouse: 'Main Road Store · Ranchi 834001',
      status: 'On hold', since: '30 Jun 2022',
      creditLimit: 200000, outstanding: 186500,
      monthSales: 58500, monthQty: 1120, monthTarget: 150000,
      brands: ['Lux Cozi'],
      zoneRank: 27, zone: 'East',
      tier: 'Silver', points: 1240, pointsToNextTier: 6760,
      appNetwork: { total: 9, active: 6, lowActivity: 2, pending: 1 },
      invites: { sent: 5, accepted: 2, pending: 2, expired: 1, channel: 'WhatsApp' },
      trend: [71000, 68000, 59000, 83000, 64000, 58500]
    }
  ];

  /* -------------------------------------------------------------- retailers
     Lux HQ sees the FULL mobile number. The distributor app shows the same
     number masked (+91 98••••••21) — `maskedDemo` keeps that visible so the
     client can see the difference.                                          */
  var RETAILERS = [
    { id: 'R-10025', shop: 'Rahul Stores',           area: '12 Bentinck Street, Burrabazar, Kolkata', city: 'Kolkata', phone: '+91 98765 43210', owner: 'Rahul Agarwal',  distributorId: 'LX-D-78231', tier: 'Gold',     points: 4820, lastOrder: '18 Jun 2025', status: 'Active',  joined: '08 Feb 2023', note: 'Retailer-app persona (code LX-D-10025 in the app).' },
    { id: 'R-10031', shop: 'Rahul Retail Store',     area: 'Burrabazar, Kolkata',        city: 'Kolkata',   phone: '+91 98341 00221', owner: 'Rahul Poddar',    distributorId: 'LX-D-78231', tier: 'Gold',     points: 3640, lastOrder: '27 Nov 2026', status: 'Active',  joined: '19 Apr 2022' },
    { id: 'R-10042', shop: 'New Style Garments',     area: 'Howrah, West Bengal',        city: 'Howrah',    phone: '+91 98301 77412', owner: 'Sanjay Dutta',    distributorId: 'LX-D-78231', tier: 'Gold',     points: 2980, lastOrder: '26 Nov 2026', status: 'Active',  joined: '02 Sep 2022' },
    { id: 'R-10055', shop: 'City Wear',              area: 'Salt Lake, Kolkata',         city: 'Kolkata',   phone: '+91 90073 22815', owner: 'Meera Banerjee',  distributorId: 'LX-D-78231', tier: 'Silver',   points: 2140, lastOrder: '26 Nov 2026', status: 'Active',  joined: '14 Jan 2023' },
    { id: 'R-10068', shop: 'Bharat Traders',         area: 'Park Street, Kolkata',       city: 'Kolkata',   phone: '+91 98300 54119', owner: 'Imran Shaikh',    distributorId: 'LX-D-78231', tier: '—',        points: 0,    lastOrder: '—',           status: 'Pending', joined: '26 Nov 2026' },
    { id: 'R-10073', shop: 'Eastern Fashion House',  area: 'Gariahat, Kolkata',          city: 'Kolkata',   phone: '+91 98318 60204', owner: 'Debjani Roy',     distributorId: 'LX-D-78231', tier: 'Silver',   points: 1760, lastOrder: '18 Nov 2025', status: 'Active',  joined: '27 Jul 2021' },
    { id: 'R-10081', shop: 'Family Fashion',         area: 'Behala, Kolkata',            city: 'Kolkata',   phone: '+91 98045 11937', owner: 'Tapas Ghosh',     distributorId: 'LX-D-78231', tier: 'Silver',   points: 1520, lastOrder: '18 Nov 2025', status: 'Active',  joined: '11 Oct 2021' },
    { id: 'R-10090', shop: 'Roshan Garments',        area: 'Shyambazar, Kolkata',        city: 'Kolkata',   phone: '+91 98363 71008', owner: 'Roshan Kedia',    distributorId: 'LX-D-78231', tier: 'Silver',   points: 1180, lastOrder: '27 Nov 2026', status: 'Active',  joined: '05 Mar 2024' },
    { id: 'R-10104', shop: 'Maa Tara Vastralaya',    area: 'Bally, Howrah',              city: 'Howrah',    phone: '+91 98307 44520', owner: 'Bikash Pal',      distributorId: 'LX-D-78244', tier: 'Gold',     points: 3310, lastOrder: '24 Nov 2026', status: 'Active',  joined: '18 Dec 2020' },
    { id: 'R-10112', shop: 'Shree Hosiery Mart',     area: 'Shibpur, Howrah',            city: 'Howrah',    phone: '+91 98363 20991', owner: 'Nitin Jaiswal',   distributorId: 'LX-D-78244', tier: 'Silver',   points: 1940, lastOrder: '24 Nov 2026', status: 'Active',  joined: '03 May 2022' },
    { id: 'R-10119', shop: 'Netaji Garments',        area: 'Liluah, Howrah',             city: 'Howrah',    phone: '+91 97480 30117', owner: 'Ashim Das',       distributorId: 'LX-D-78244', tier: 'Silver',   points: 1120, lastOrder: '24 Nov 2026', status: 'Low activity', joined: '22 Nov 2023' },
    { id: 'R-10127', shop: 'Himalaya Hosiery',       area: 'Hill Cart Road, Siliguri',   city: 'Siliguri',  phone: '+91 94341 90882', owner: 'Prakash Rai',     distributorId: 'LX-D-78256', tier: 'Platinum', points: 7420, lastOrder: '25 Nov 2026', status: 'Active',  joined: '16 Feb 2020' },
    { id: 'R-10135', shop: 'Teesta Garment Store',   area: 'Jalpaiguri, West Bengal',    city: 'Jalpaiguri',phone: '+91 90026 14473', owner: 'Sumita Barman',   distributorId: 'LX-D-78256', tier: 'Silver',   points: 1680, lastOrder: '25 Nov 2026', status: 'Active',  joined: '20 Nov 2026' },
    { id: 'R-10142', shop: 'Ganga Fashion Point',    area: 'Boring Road, Patna',         city: 'Patna',     phone: '+91 90311 76240', owner: 'Rakesh Prasad',   distributorId: 'LX-D-78263', tier: 'Gold',     points: 3060, lastOrder: '20 Nov 2026', status: 'Active',  joined: '07 Jun 2021' },
    { id: 'R-10150', shop: 'Patna Hosiery Centre',   area: 'Kankarbagh, Patna',          city: 'Patna',     phone: '+91 86303 55218', owner: 'Sunita Devi',     distributorId: 'LX-D-78263', tier: 'Silver',   points: 1430, lastOrder: '20 Nov 2026', status: 'Active',  joined: '29 Aug 2023' },
    { id: 'R-10158', shop: 'Jharkhand Trade House',  area: 'Main Road, Ranchi',          city: 'Ranchi',    phone: '+91 89871 04336', owner: 'Manoj Oraon',     distributorId: 'LX-D-78271', tier: 'Silver',   points: 980,  lastOrder: '26 Nov 2026', status: 'Low activity', joined: '13 Jan 2024' }
  ];

  /* --------------------------------------------------------- retailer orders
     status: placed | accepted | merged (then it follows its consolidated
     order: dispatched / delivered)                                          */
  var RETAILER_ORDERS = [
    /* --- merged into LUX-D-78231 (the flow's live consolidated order) --- */
    { id: 'D-3245', retailerId: 'R-10031', distributorId: 'LX-D-78231', date: '27 Nov 2026', time: '10:24 AM', value: 300000, qty: 500, status: 'merged', consolidatedId: 'LUX-D-78231', payment: 'Credit Limit',
      items: [ { sku: 'LV1001', name: 'LUX Classic Vest', size: 'S', packs: 84, qty: 500, value: 300000 } ] },
    { id: 'D-3246', retailerId: 'R-10090', distributorId: 'LX-D-78231', date: '27 Nov 2026', time: '10:51 AM', value: 60000, qty: 100, status: 'merged', consolidatedId: 'LUX-D-78231', payment: 'Cash on Delivery',
      items: [ { sku: 'LV1001', name: 'LUX Classic Vest', size: 'Size not supplied', packs: 17, qty: 100, value: 60000 } ] },

    /* --- not yet merged --- */
    { id: 'D-3262', retailerId: 'R-10055', distributorId: 'LX-D-78231', date: '26 Nov 2026', time: '04:12 PM', value: 18900, qty: 30, status: 'placed', consolidatedId: null, payment: 'Cash on Delivery',
      items: [ { sku: 'LV1002', name: 'LUX Premium Vest', size: 'M', packs: 5, qty: 30, value: 19500 } ] },
    { id: 'D-3264', retailerId: 'R-10042', distributorId: 'LX-D-78231', date: '26 Nov 2026', time: '06:40 PM', value: 24750, qty: 45, status: 'accepted', consolidatedId: null, payment: 'Pay Later',
      items: [ { sku: 'LB2001', name: 'LUX Premium Brief', size: 'L', packs: 8, qty: 45, value: 26250 } ] },

    /* --- merged into LUX-D-78212 (Dec 2025 cycle, ₹1,09,000) --- */
    { id: 'D-3238', retailerId: 'R-10031', distributorId: 'LX-D-78231', date: '12 Dec 2025', time: '10:24 AM', value: 48500, qty: 70, status: 'merged', consolidatedId: 'LUX-D-78212', payment: 'Credit Limit',
      items: [
        { sku: 'LV1001', name: 'LUX Classic Vest',  size: 'S', packs: 5, qty: 30, value: 18000 },
        { sku: 'LB2001', name: 'LUX Premium Brief', size: 'M', packs: 5, qty: 30, value: 17500 },
        { sku: 'TH4001', name: 'LUX Thermal Top',   size: 'L', packs: 5, qty: 10, value: 13000 }
      ] },
    { id: 'D-3239', retailerId: 'R-10042', distributorId: 'LX-D-78231', date: '11 Dec 2025', time: '12:05 PM', value: 32900, qty: 137, status: 'merged', consolidatedId: 'LUX-D-78212', payment: 'Cash on Delivery',
      items: [ { sku: 'TS3001', name: 'LUX Cotton T-Shirt', size: 'M', packs: 23, qty: 137, value: 32900 } ] },
    { id: 'D-3240', retailerId: 'R-10055', distributorId: 'LX-D-78231', date: '10 Dec 2025', time: '09:38 AM', value: 27600, qty: 154, status: 'merged', consolidatedId: 'LUX-D-78212', payment: 'Pay by Cheque',
      items: [ { sku: 'SK5001', name: 'LUX Everyday Socks', size: 'L', packs: 26, qty: 154, value: 23100 } ] },

    /* --- merged into LUX-D-78184 --- */
    { id: 'D-3201', retailerId: 'R-10031', distributorId: 'LX-D-78231', date: '18 Nov 2025', time: '11:10 AM', value: 39770, qty: 58, status: 'merged', consolidatedId: 'LUX-D-78184', payment: 'Credit Limit',
      items: [ { sku: 'TH4002', name: 'LUX Thermal Bottom', size: 'L', packs: 29, qty: 58, value: 69600 } ] },
    { id: 'D-3203', retailerId: 'R-10073', distributorId: 'LX-D-78231', date: '17 Nov 2025', time: '03:22 PM', value: 16000, qty: 188, status: 'merged', consolidatedId: 'LUX-D-78184', payment: 'Cash on Delivery',
      items: [ { sku: 'SK5001', name: 'LUX Everyday Socks', size: 'M', packs: 32, qty: 188, value: 28200 } ] },
    { id: 'D-3205', retailerId: 'R-10081', distributorId: 'LX-D-78231', date: '16 Nov 2025', time: '10:02 AM', value: 14000, qty: 273, status: 'merged', consolidatedId: 'LUX-D-78184', payment: 'Cash on Delivery',
      items: [ { sku: 'SK5001', name: 'LUX Everyday Socks', size: 'S', packs: 46, qty: 273, value: 40950 } ] },

    /* --- merged into LUX-D-78122 --- */
    { id: 'D-3166', retailerId: 'R-10031', distributorId: 'LX-D-78231', date: '22 Oct 2025', time: '02:48 PM', value: 32980, qty: 48, status: 'merged', consolidatedId: 'LUX-D-78122', payment: 'Credit Limit',
      items: [ { sku: 'LV1003', name: 'LUX Super Soft Vest', size: 'M', packs: 8, qty: 48, value: 33600 } ] },
    { id: 'D-3168', retailerId: 'R-10090', distributorId: 'LX-D-78231', date: '21 Oct 2025', time: '05:14 PM', value: 21450, qty: 36, status: 'merged', consolidatedId: 'LUX-D-78122', payment: 'Cash on Delivery',
      items: [ { sku: 'LB2002', name: 'LUX Comfort Trunk', size: 'L', packs: 6, qty: 36, value: 22800 } ] },

    /* --- Howrah Hosiery Agencies → LUX-D-78302 --- */
    { id: 'D-4112', retailerId: 'R-10104', distributorId: 'LX-D-78244', date: '24 Nov 2026', time: '09:15 AM', value: 86400, qty: 144, status: 'merged', consolidatedId: 'LUX-D-78302', payment: 'Credit Limit',
      items: [ { sku: 'LV1001', name: 'LUX Classic Vest', size: 'M', packs: 24, qty: 144, value: 86400 } ] },
    { id: 'D-4115', retailerId: 'R-10112', distributorId: 'LX-D-78244', date: '24 Nov 2026', time: '11:40 AM', value: 52000, qty: 80, status: 'merged', consolidatedId: 'LUX-D-78302', payment: 'Cash on Delivery',
      items: [ { sku: 'LV1002', name: 'LUX Premium Vest', size: 'L', packs: 14, qty: 80, value: 52000 } ] },
    { id: 'D-4118', retailerId: 'R-10119', distributorId: 'LX-D-78244', date: '23 Nov 2026', time: '04:05 PM', value: 31200, qty: 48, status: 'merged', consolidatedId: 'LUX-D-78302', payment: 'Pay Later',
      items: [ { sku: 'LB2001', name: 'LUX Premium Brief', size: 'S', packs: 8, qty: 48, value: 28000 } ] },

    /* --- Siliguri Trade Links → LUX-D-78315 --- */
    { id: 'D-5021', retailerId: 'R-10127', distributorId: 'LX-D-78256', date: '25 Nov 2026', time: '10:30 AM', value: 130000, qty: 100, status: 'merged', consolidatedId: 'LUX-D-78315', payment: 'Credit Limit',
      items: [ { sku: 'TH4001', name: 'LUX Thermal Top', size: 'L', packs: 50, qty: 100, value: 130000 } ] },
    { id: 'D-5024', retailerId: 'R-10135', distributorId: 'LX-D-78256', date: '25 Nov 2026', time: '01:55 PM', value: 45000, qty: 60, status: 'merged', consolidatedId: 'LUX-D-78315', payment: 'Cash on Delivery',
      items: [ { sku: 'TH4002', name: 'LUX Thermal Bottom', size: 'M', packs: 30, qty: 60, value: 72000 } ] },

    /* --- Patna Garment Distributors → LUX-D-78328 --- */
    { id: 'D-6007', retailerId: 'R-10142', distributorId: 'LX-D-78263', date: '20 Nov 2026', time: '09:48 AM', value: 72000, qty: 120, status: 'merged', consolidatedId: 'LUX-D-78328', payment: 'Credit Limit',
      items: [ { sku: 'LV1001', name: 'LUX Classic Vest', size: 'L', packs: 20, qty: 120, value: 72000 } ] },
    { id: 'D-6011', retailerId: 'R-10150', distributorId: 'LX-D-78263', date: '20 Nov 2026', time: '03:30 PM', value: 38000, qty: 76, status: 'merged', consolidatedId: 'LUX-D-78328', payment: 'Cash on Delivery',
      items: [ { sku: 'TS3002', name: 'LUX Polo T-Shirt', size: 'M', packs: 13, qty: 76, value: 57000 } ] },

    /* --- Ranchi Apparel Hub → LUX-D-78341 --- */
    { id: 'D-7004', retailerId: 'R-10158', distributorId: 'LX-D-78271', date: '26 Nov 2026', time: '12:20 PM', value: 58500, qty: 90, status: 'merged', consolidatedId: 'LUX-D-78341', payment: 'Pay by Cheque',
      items: [ { sku: 'LV1002', name: 'LUX Premium Vest', size: 'M', packs: 15, qty: 90, value: 58500 } ] },

    /* --- Rahul Stores: the retailer app's own order history --- */
    { id: 'LX-ORD-786317', retailerId: 'R-10025', distributorId: 'LX-D-78231', date: '18 Jun 2025', time: '10:04 AM', value: 190000, qty: 190, status: 'merged', consolidatedId: 'LUX-D-78077', payment: 'Cash on Delivery',
      items: [ { sku: 'LUX-V1001', name: 'Lux Cozi Classic Vest', size: 'S 40 · M 50 · L 100', packs: 19, qty: 190, value: 190000 } ] },
    { id: 'LX-785432', retailerId: 'R-10025', distributorId: 'LX-D-78231', date: '18 Jun 2025', time: '09:12 AM', value: 10000, qty: 10, status: 'merged', consolidatedId: 'LUX-D-78077', payment: 'Credit Limit',
      items: [ { sku: 'LUX-V1001', name: 'Lux Cozi Classic Vest', size: 'M', packs: 1, qty: 10, value: 10000 } ] },
    { id: 'LX-784901', retailerId: 'R-10025', distributorId: 'LX-D-78231', date: '10 Jun 2025', time: '11:26 AM', value: 8420, qty: 8, status: 'merged', consolidatedId: 'LUX-D-78042', payment: 'Cash on Delivery',
      items: [
        { sku: 'LUX-V1001', name: 'Lux Cozi Classic Vest', size: 'S 1 · M 2 · L 1', packs: 1, qty: 4, value: 4000 },
        { sku: 'LUX-V1024', name: 'Lux Cozi Premium Vest', size: 'S 2 · M 3 · L 2', packs: 1, qty: 7, value: 8750 },
        { sku: 'LUX-B2040', name: 'Lux Venus Cotton Brief', size: 'S 3 · M 4 · L 3', packs: 1, qty: 10, value: 10800 }
      ] },
    { id: 'LX-783776', retailerId: 'R-10025', distributorId: 'LX-D-78231', date: '02 Jun 2025', time: '04:40 PM', value: 12600, qty: 12, status: 'merged', consolidatedId: 'LUX-D-78042', payment: 'Credit Limit',
      items: [ { sku: 'LUX-T3012', name: 'ONN Crew Neck T-Shirt', size: 'M', packs: 2, qty: 12, value: 3000 } ] },
    { id: 'LX-782845', retailerId: 'R-10025', distributorId: 'LX-D-78231', date: '24 May 2025', time: '10:55 AM', value: 6950, qty: 7, status: 'merged', consolidatedId: 'LUX-D-78042', payment: 'Cash on Delivery',
      items: [ { sku: 'LUX-V1101', name: 'Lux Cozi Active Vest', size: 'L', packs: 1, qty: 7, value: 7700 } ] },
    { id: 'LX-781209', retailerId: 'R-10025', distributorId: 'LX-D-78231', date: '16 May 2025', time: '02:18 PM', value: 9870, qty: 11, status: 'merged', consolidatedId: 'LUX-D-78042', payment: 'Pay by Cheque',
      items: [ { sku: 'LUX-B2040', name: 'Lux Venus Cotton Brief', size: 'S · M · L', packs: 1, qty: 11, value: 11880 } ] }
  ];

  /* ----------------------------------------------------- consolidated orders
     status: pending | confirmed | processing | dispatched | delivered
     `ownCart` = the distributor's own catalogue lines added on top of the
     merged retailer orders (Distributor Cart screen).                       */
  var CONSOLIDATED = [
    {
      id: 'LUX-D-78231', distributorId: 'LX-D-78231', date: '27 Nov 2026', time: '11:56 AM',
      status: 'pending', value: 390000, qty: 650,
      retailerOrderIds: ['D-3245', 'D-3246'],
      ownCart: [ { sku: 'LV1001', name: 'LUX Classic Vest', size: 'L', qty: 50, value: 30000 } ],
      invoice: null, appRef: 'ED-ORD-78231',
      timeline: [ { label: 'Order Placed', at: '27 Nov 2026, 11:56 AM', note: 'Consolidated order recorded' } ]
    },
    {
      id: 'LUX-D-78341', distributorId: 'LX-D-78271', date: '26 Nov 2026', time: '12:46 PM',
      status: 'pending', value: 58500, qty: 90,
      retailerOrderIds: ['D-7004'], ownCart: [],
      invoice: null, appRef: 'RA-ORD-78341',
      timeline: [ { label: 'Order Placed', at: '26 Nov 2026, 12:46 PM', note: 'Consolidated order recorded' } ]
    },
    {
      id: 'LUX-D-78315', distributorId: 'LX-D-78256', date: '25 Nov 2026', time: '03:10 PM',
      status: 'processing', value: 175000, qty: 160,
      retailerOrderIds: ['D-5021', 'D-5024'], ownCart: [],
      invoice: null, appRef: 'ST-ORD-78315',
      timeline: [
        { label: 'Order Placed', at: '25 Nov 2026, 03:10 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '25 Nov 2026, 05:02 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '26 Nov 2026, 09:20 AM', note: 'Picking at Kolkata plant' }
      ]
    },
    {
      id: 'LUX-D-78302', distributorId: 'LX-D-78244', date: '24 Nov 2026', time: '05:28 PM',
      status: 'confirmed', value: 169600, qty: 272,
      retailerOrderIds: ['D-4112', 'D-4115', 'D-4118'], ownCart: [],
      invoice: null, appRef: 'HH-ORD-78302',
      timeline: [
        { label: 'Order Placed', at: '24 Nov 2026, 05:28 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '25 Nov 2026, 10:14 AM', note: 'Credit and scheme eligibility checked' }
      ]
    },
    {
      id: 'LUX-D-78328', distributorId: 'LX-D-78263', date: '20 Nov 2026', time: '04:02 PM',
      status: 'dispatched', value: 110000, qty: 196,
      retailerOrderIds: ['D-6007', 'D-6011'], ownCart: [],
      invoice: { no: 'LUX-INV-78328', date: '21 Nov 2026', amount: 110000 }, appRef: 'PG-ORD-78328',
      timeline: [
        { label: 'Order Placed', at: '20 Nov 2026, 04:02 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '20 Nov 2026, 06:30 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '21 Nov 2026, 09:45 AM', note: 'Picking at Patna depot' },
        { label: 'Dispatched', at: '21 Nov 2026, 06:15 PM', note: 'Invoice LUX-INV-78328 generated' }
      ]
    },
    {
      id: 'LUX-D-78212', distributorId: 'LX-D-78231', date: '12 Dec 2025', time: '06:40 PM',
      status: 'delivered', value: 109000, qty: 361,
      retailerOrderIds: ['D-3238', 'D-3239', 'D-3240'], ownCart: [],
      invoice: { no: 'ED-INV-78212', date: '13 Dec 2025', amount: 109000 }, appRef: 'ED-ORD-78212',
      timeline: [
        { label: 'Order Placed', at: '12 Dec 2025, 06:40 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '12 Dec 2025, 08:05 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '13 Dec 2025, 09:30 AM', note: 'Picking at Kolkata plant' },
        { label: 'Dispatched', at: '13 Dec 2025, 05:12 PM', note: 'Invoice ED-INV-78212 generated' },
        { label: 'Delivered', at: '15 Dec 2025, 02:40 PM', note: 'Received at Kolkata Central Warehouse' }
      ]
    },
    {
      id: 'LUX-D-78184', distributorId: 'LX-D-78231', date: '18 Nov 2025', time: '05:05 PM',
      status: 'delivered', value: 69770, qty: 519,
      retailerOrderIds: ['D-3201', 'D-3203', 'D-3205'], ownCart: [],
      invoice: { no: 'ED-INV-78184', date: '19 Nov 2025', amount: 69770 }, appRef: 'ED-ORD-78184',
      timeline: [
        { label: 'Order Placed', at: '18 Nov 2025, 05:05 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '18 Nov 2025, 07:20 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '19 Nov 2025, 10:00 AM', note: 'Picking at Kolkata plant' },
        { label: 'Dispatched', at: '19 Nov 2025, 06:00 PM', note: 'Invoice ED-INV-78184 generated' },
        { label: 'Delivered', at: '21 Nov 2025, 11:15 AM', note: 'Received at Kolkata Central Warehouse' }
      ]
    },
    {
      id: 'LUX-D-78122', distributorId: 'LX-D-78231', date: '22 Oct 2025', time: '06:18 PM',
      status: 'delivered', value: 54430, qty: 84,
      retailerOrderIds: ['D-3166', 'D-3168'], ownCart: [],
      invoice: { no: 'ED-INV-78122', date: '23 Oct 2025', amount: 54430 }, appRef: 'ED-ORD-78122',
      timeline: [
        { label: 'Order Placed', at: '22 Oct 2025, 06:18 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '22 Oct 2025, 07:40 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '23 Oct 2025, 09:10 AM', note: 'Picking at Kolkata plant' },
        { label: 'Dispatched', at: '23 Oct 2025, 04:55 PM', note: 'Invoice ED-INV-78122 generated' },
        { label: 'Delivered', at: '25 Oct 2025, 12:30 PM', note: 'Received at Kolkata Central Warehouse' }
      ]
    },
    {
      id: 'LUX-D-78077', distributorId: 'LX-D-78231', date: '18 Jun 2025', time: '07:00 PM',
      status: 'delivered', value: 200000, qty: 200,
      retailerOrderIds: ['LX-ORD-786317', 'LX-785432'], ownCart: [],
      invoice: { no: 'ED-INV-78077', date: '19 Jun 2025', amount: 200000 }, appRef: 'ED-ORD-78077',
      timeline: [
        { label: 'Order Placed', at: '18 Jun 2025, 07:00 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '18 Jun 2025, 08:30 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '19 Jun 2025, 09:00 AM', note: 'Eastern Distributors is preparing the order' },
        { label: 'Dispatched', at: '19 Jun 2025, 06:45 PM', note: 'Invoice ED-INV-78077 generated' },
        { label: 'Delivered', at: '21 Jun 2025, 03:05 PM', note: 'Received at Kolkata Central Warehouse' }
      ]
    },
    {
      id: 'LUX-D-78042', distributorId: 'LX-D-78231', date: '10 Jun 2025', time: '05:45 PM',
      status: 'delivered', value: 37840, qty: 38,
      retailerOrderIds: ['LX-784901', 'LX-783776', 'LX-782845', 'LX-781209'], ownCart: [],
      invoice: { no: 'ED-INV-78042', date: '11 Jun 2025', amount: 37840 }, appRef: 'ED-ORD-78042',
      timeline: [
        { label: 'Order Placed', at: '10 Jun 2025, 05:45 PM', note: 'Consolidated order recorded' },
        { label: 'Confirmed by Lux', at: '10 Jun 2025, 07:10 PM', note: 'Credit and scheme eligibility checked' },
        { label: 'Under Processing', at: '11 Jun 2025, 09:25 AM', note: 'Picking at Kolkata plant' },
        { label: 'Dispatched', at: '11 Jun 2025, 05:30 PM', note: 'Invoice ED-INV-78042 generated' },
        { label: 'Delivered', at: '13 Jun 2025, 10:50 AM', note: 'Received at Kolkata Central Warehouse' }
      ]
    }
  ];

  /* -------------------------------------------------------------- approvals */
  var APPROVALS = [
    { id: 'AP-1001', type: 'Brand access',    status: 'Pending',  raisedBy: 'LX-D-78244', raisedByName: 'Howrah Hosiery Agencies', date: '24 Nov 2026',
      subject: 'Lux Thermals', detail: 'Requests authorisation to stock and sell Lux Thermals ahead of the Winter Warmth Program.', comment: '' },
    { id: 'AP-1002', type: 'Brand access',    status: 'Pending',  raisedBy: 'LX-D-78271', raisedByName: 'Ranchi Apparel Hub', date: '25 Nov 2026',
      subject: 'ONN', detail: 'Requests ONN brand access for the Ranchi market. Account is currently On hold for outstanding ₹1,86,500.', comment: '' },
    { id: 'AP-1003', type: 'Retailer sign-up',status: 'Pending',  raisedBy: 'LX-D-78231', raisedByName: 'Eastern Distributors', date: '26 Nov 2026',
      subject: 'Bharat Traders · Park Street, Kolkata', detail: 'Invited via WhatsApp link. Awaiting Lux approval before mapping is created. Existing ownership cannot be overwritten.', comment: '' },
    { id: 'AP-1006', type: 'Credit limit',    status: 'Pending',  raisedBy: 'LX-D-78256', raisedByName: 'Siliguri Trade Links', date: '25 Nov 2026',
      subject: 'Increase credit limit ₹3,00,000 → ₹4,50,000', detail: 'Requested to cover the thermals season. Current outstanding ₹2,41,000.', comment: '' },
    { id: 'AP-1004', type: 'Brand access',    status: 'Approved', raisedBy: 'LX-D-78263', raisedByName: 'Patna Garment Distributors', date: '18 Nov 2026',
      subject: 'Lux Venus', detail: 'Requests Lux Venus authorisation for Bihar.', comment: 'Credit record clean, approved for Bihar only.' },
    { id: 'AP-1005', type: 'Retailer sign-up',status: 'Approved', raisedBy: 'LX-D-78256', raisedByName: 'Siliguri Trade Links', date: '20 Nov 2026',
      subject: 'Teesta Garment Store · Jalpaiguri', detail: 'Invited via QR code at the Jalpaiguri trade meet.', comment: 'GST verified. Mapped to Siliguri Trade Links.' },
    { id: 'AP-1007', type: 'Retailer sign-up',status: 'Rejected', raisedBy: 'LX-D-78271', raisedByName: 'Ranchi Apparel Hub', date: '14 Nov 2026',
      subject: 'Oraon Cloth House · Hatia, Ranchi', detail: 'Invite link accepted but shop is already mapped to another distributor.', comment: 'Duplicate mapping — existing ownership cannot be overwritten.' }
  ];

  /* ---------------------------------------------------------------- schemes */
  var SCHEMES = [
    { id: 'SCH-W25', name: 'Winter Warmth Program', type: 'Winter Offer', from: '10 Dec 2025', to: '31 Jan 2026', status: 'Active',
      eligible: 'LUX thermals and winter innerwear', condition: 'Minimum 4 eligible packs',
      benefit: 'Indicative billing benefit; final eligibility and value confirmed by Lux',
      scope: 'Eastern Distributors · authorised network', enrolled: 3 },
    { id: 'SCH-S26', name: 'Summer Essentials Drive', type: 'Summer Offer', from: '1 Apr 2026', to: '31 May 2026', status: 'Scheduled',
      eligible: 'Vests, briefs and socks', condition: 'Minimum 10 packs per order',
      benefit: 'Volume slab benefit confirmed by Lux at billing',
      scope: 'All authorised distributors', enrolled: 5 },
    { id: 'SCH-CR25', name: 'Core Range Volume Scheme', type: 'Product Promotion', from: '1 Dec 2025', to: '31 Dec 2025', status: 'Active',
      eligible: 'LV1001, LV1002, LB2001', condition: 'Minimum 200 pieces in one consolidated order',
      benefit: 'Slab-based billing benefit on core range',
      scope: 'East zone', enrolled: 4 },
    { id: 'SCH-AB25', name: 'LUX Authorised Brand Scheme', type: 'Brand-specific Scheme', from: '1 Dec 2025', to: '15 Jan 2026', status: 'Active',
      eligible: 'Authorised brands only', condition: 'Brand access approved by Lux',
      benefit: 'Brand-wise incentive on approved authorisation',
      scope: 'Distributors with approved brand access', enrolled: 4 }
  ];

  var TIERS = [
    { name: 'Silver',   from: 0,       to: 200000,  earn: '1 point per ₹100',    perks: 'Standard scheme access · monthly offers' },
    { name: 'Gold',     from: 200000,  to: 500000,  earn: '1.25 points per ₹100', perks: 'Priority dispatch · early scheme access' },
    { name: 'Platinum', from: 500000,  to: null,    earn: '1.5 points per ₹100',  perks: 'Dedicated Lux RM · best-in-zone scheme slabs' }
  ];

  var POINTS_LEDGER = [
    { id: 'PT-9041', date: '27 Nov 2026', retailerId: 'R-10031', ref: 'D-3245',       type: 'Earned',   points: 3750, note: 'Order value ₹3,00,000 @ Gold' },
    { id: 'PT-9040', date: '27 Nov 2026', retailerId: 'R-10090', ref: 'D-3246',       type: 'Earned',   points: 600,  note: 'Order value ₹60,000 @ Silver' },
    { id: 'PT-9038', date: '26 Nov 2026', retailerId: 'R-10158', ref: 'D-7004',       type: 'Earned',   points: 585,  note: 'Order value ₹58,500 @ Silver' },
    { id: 'PT-9035', date: '25 Nov 2026', retailerId: 'R-10127', ref: 'D-5021',       type: 'Earned',   points: 1950, note: 'Order value ₹1,30,000 @ Platinum' },
    { id: 'PT-9033', date: '25 Nov 2026', retailerId: 'R-10135', ref: 'D-5024',       type: 'Earned',   points: 450,  note: 'Order value ₹45,000 @ Silver' },
    { id: 'PT-9030', date: '24 Nov 2026', retailerId: 'R-10104', ref: 'D-4112',       type: 'Earned',   points: 1080, note: 'Order value ₹86,400 @ Gold' },
    { id: 'PT-9028', date: '24 Nov 2026', retailerId: 'R-10112', ref: 'D-4115',       type: 'Earned',   points: 520,  note: 'Order value ₹52,000 @ Silver' },
    { id: 'PT-9025', date: '22 Nov 2026', retailerId: 'R-10025', ref: 'RW-2219',      type: 'Redeemed', points: -1500, note: 'Redeemed against Winter Warmth Program kit' },
    { id: 'PT-9022', date: '20 Nov 2026', retailerId: 'R-10142', ref: 'D-6007',       type: 'Earned',   points: 900,  note: 'Order value ₹72,000 @ Gold' },
    { id: 'PT-9020', date: '20 Nov 2026', retailerId: 'R-10150', ref: 'D-6011',       type: 'Earned',   points: 380,  note: 'Order value ₹38,000 @ Silver' },
    { id: 'PT-9014', date: '18 Jun 2025', retailerId: 'R-10025', ref: 'LX-ORD-786317',type: 'Earned',   points: 2375, note: 'Order value ₹1,90,000 @ Gold' },
    { id: 'PT-9011', date: '12 Dec 2025', retailerId: 'R-10031', ref: 'D-3238',       type: 'Earned',   points: 606,  note: 'Order value ₹48,500 @ Gold' }
  ];


  /* ------------------------------------------------------- schemes & offers
     Target-based schemes/offers with per-participant completion tracking.
     A scheme carries one target per audience it applies to; progress rows
     hold what each retailer / distributor has done against it.
     metric: 'value' (₹ billed) | 'packs' (eligible packs)                   */
  var OFFERS = [
    {
      id: 'OF-W26', name: 'Winter Scheme 2026', type: 'Winter Offer', audience: 'Both',
      from: '10 Nov 2026', to: '31 Jan 2027', status: 'Active', metric: 'value',
      targets: { Distributor: 400000, Retailer: 75000 },
      criteria: 'Billed purchase of Lux Thermals and winter innerwear inside the scheme window',
      reward: '5% billing benefit + 2,500 bonus points on completion',
      eligible: 'Lux Thermals · Lux Cozi winter innerwear',
      scope: 'All authorised distributors and their mapped retailers'
    },
    {
      id: 'OF-TH26', name: 'Thermal Push — East', type: 'Product Promotion', audience: 'Distributor',
      from: '1 Nov 2026', to: '31 Dec 2026', status: 'Active', metric: 'packs',
      targets: { Distributor: 600 },
      criteria: '600 eligible thermal packs lifted in the scheme window',
      reward: '₹30 per pack billing benefit + next-slab unlock',
      eligible: 'Lux Thermals full range',
      scope: 'East zone distributors'
    },
    {
      id: 'OF-RT26', name: 'Retailer Festive Bonus', type: 'Brand-specific Scheme', audience: 'Retailer',
      from: '15 Oct 2026', to: '15 Dec 2026', status: 'Active', metric: 'value',
      targets: { Retailer: 50000 },
      criteria: '₹50,000 billed across any authorised Lux brand',
      reward: '1,500 bonus points + counter display kit',
      eligible: 'All authorised brands',
      scope: 'Active retailers across the network'
    },
    {
      id: 'OF-CR26', name: 'Core Range Volume Drive', type: 'Product Promotion', audience: 'Both',
      from: '1 Sep 2026', to: '31 Oct 2026', status: 'Closed', metric: 'value',
      targets: { Distributor: 250000, Retailer: 40000 },
      criteria: 'Consolidated purchase of LV1001, LV1002 and LB2001',
      reward: 'Slab benefit ₹8 per piece on the core range',
      eligible: 'LV1001 · LV1002 · LB2001',
      scope: 'East zone'
    },
    {
      id: 'OF-S27', name: 'Summer Essentials Drive', type: 'Summer Offer', audience: 'Both',
      from: '1 Apr 2027', to: '31 May 2027', status: 'Scheduled', metric: 'value',
      targets: { Distributor: 300000, Retailer: 60000 },
      criteria: 'Vests, briefs and socks — minimum 10 packs per order',
      reward: 'Volume slab benefit confirmed by Lux at billing',
      eligible: 'Vests · briefs · socks',
      scope: 'All authorised distributors'
    }
  ];

  /* offerId, kind, refId, achieved, orders, enrolled on, last activity */
  function OP(offerId, kind, refId, achieved, orders, joined, last) {
    return { offerId: offerId, kind: kind, refId: refId, achieved: achieved,
             orders: orders, joined: joined, last: last || '—' };
  }
  var OFFER_PROGRESS = [
    /* -------------------------------------------------- Winter Scheme 2026 */
    OP('OF-W26', 'Distributor', 'LX-D-78231', 412000, 7, '10 Nov 2026', '27 Nov 2026'),
    OP('OF-W26', 'Distributor', 'LX-D-78256', 395000, 6, '10 Nov 2026', '25 Nov 2026'),
    OP('OF-W26', 'Distributor', 'LX-D-78244', 268000, 5, '11 Nov 2026', '26 Nov 2026'),
    OP('OF-W26', 'Distributor', 'LX-D-78263', 142000, 3, '14 Nov 2026', '20 Nov 2026'),
    OP('OF-W26', 'Distributor', 'LX-D-78271',      0, 0, '18 Nov 2026', '—'),
    OP('OF-W26', 'Retailer',    'R-10127',     96300, 5, '12 Nov 2026', '25 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10104',     82400, 4, '11 Nov 2026', '24 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10025',     78500, 4, '10 Nov 2026', '26 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10042',     75000, 3, '10 Nov 2026', '26 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10031',     61200, 3, '10 Nov 2026', '27 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10142',     52700, 3, '13 Nov 2026', '20 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10090',     45600, 2, '12 Nov 2026', '27 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10055',     34800, 2, '11 Nov 2026', '26 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10112',     28900, 2, '12 Nov 2026', '24 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10135',     18200, 1, '20 Nov 2026', '25 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10073',     12500, 1, '11 Nov 2026', '18 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10150',      9400, 1, '14 Nov 2026', '20 Nov 2026'),
    OP('OF-W26', 'Retailer',    'R-10081',         0, 0, '11 Nov 2026', '—'),
    OP('OF-W26', 'Retailer',    'R-10119',         0, 0, '13 Nov 2026', '—'),
    OP('OF-W26', 'Retailer',    'R-10158',         0, 0, '18 Nov 2026', '—'),

    /* ------------------------------------------------- Thermal Push — East */
    OP('OF-TH26', 'Distributor', 'LX-D-78231', 642, 7, '1 Nov 2026',  '27 Nov 2026'),
    OP('OF-TH26', 'Distributor', 'LX-D-78256', 585, 6, '1 Nov 2026',  '25 Nov 2026'),
    OP('OF-TH26', 'Distributor', 'LX-D-78244', 418, 5, '2 Nov 2026',  '26 Nov 2026'),
    OP('OF-TH26', 'Distributor', 'LX-D-78263', 196, 3, '5 Nov 2026',  '20 Nov 2026'),
    OP('OF-TH26', 'Distributor', 'LX-D-78271',   0, 0, '8 Nov 2026',  '—'),

    /* --------------------------------------------- Retailer Festive Bonus */
    OP('OF-RT26', 'Retailer', 'R-10127', 74800, 6, '15 Oct 2026', '25 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10104', 61500, 5, '15 Oct 2026', '24 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10025', 52400, 4, '15 Oct 2026', '26 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10055', 50000, 4, '16 Oct 2026', '26 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10031', 48900, 4, '15 Oct 2026', '27 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10142', 38600, 3, '18 Oct 2026', '20 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10042', 31200, 3, '15 Oct 2026', '26 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10090', 27600, 2, '17 Oct 2026', '27 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10135', 22100, 2, '20 Nov 2026', '25 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10112', 19400, 2, '16 Oct 2026', '24 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10150', 14200, 1, '19 Oct 2026', '20 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10073', 11800, 1, '15 Oct 2026', '18 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10158',  6300, 1, '22 Oct 2026', '26 Nov 2026'),
    OP('OF-RT26', 'Retailer', 'R-10081',     0, 0, '15 Oct 2026', '—'),
    OP('OF-RT26', 'Retailer', 'R-10119',     0, 0, '18 Oct 2026', '—'),

    /* ------------------------------------------- Core Range Volume Drive */
    OP('OF-CR26', 'Distributor', 'LX-D-78231', 286000, 6, '1 Sep 2026',  '28 Oct 2026'),
    OP('OF-CR26', 'Distributor', 'LX-D-78256', 250000, 5, '1 Sep 2026',  '30 Oct 2026'),
    OP('OF-CR26', 'Distributor', 'LX-D-78244', 231000, 5, '1 Sep 2026',  '29 Oct 2026'),
    OP('OF-CR26', 'Distributor', 'LX-D-78263', 118000, 3, '4 Sep 2026',  '24 Oct 2026'),
    OP('OF-CR26', 'Distributor', 'LX-D-78271',  64000, 2, '6 Sep 2026',  '18 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10127',     58300, 5, '1 Sep 2026',  '30 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10025',     44200, 4, '1 Sep 2026',  '29 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10104',     41600, 4, '2 Sep 2026',  '28 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10031',     39800, 3, '1 Sep 2026',  '31 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10142',     33100, 3, '3 Sep 2026',  '26 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10042',     26400, 2, '1 Sep 2026',  '22 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10112',     15900, 2, '2 Sep 2026',  '19 Oct 2026'),
    OP('OF-CR26', 'Retailer',    'R-10150',      8700, 1, '5 Sep 2026',  '14 Oct 2026'),

    /* ------------------------------------------ Summer Essentials Drive */
    OP('OF-S27', 'Distributor', 'LX-D-78231', 0, 0, '24 Nov 2026', '—'),
    OP('OF-S27', 'Distributor', 'LX-D-78244', 0, 0, '24 Nov 2026', '—'),
    OP('OF-S27', 'Distributor', 'LX-D-78256', 0, 0, '25 Nov 2026', '—'),
    OP('OF-S27', 'Distributor', 'LX-D-78263', 0, 0, '25 Nov 2026', '—'),
    OP('OF-S27', 'Distributor', 'LX-D-78271', 0, 0, '26 Nov 2026', '—'),
    OP('OF-S27', 'Retailer',    'R-10025',    0, 0, '24 Nov 2026', '—'),
    OP('OF-S27', 'Retailer',    'R-10031',    0, 0, '24 Nov 2026', '—'),
    OP('OF-S27', 'Retailer',    'R-10104',    0, 0, '25 Nov 2026', '—'),
    OP('OF-S27', 'Retailer',    'R-10127',    0, 0, '25 Nov 2026', '—'),
    OP('OF-S27', 'Retailer',    'R-10142',    0, 0, '26 Nov 2026', '—')
  ];

  /* ---------------------------------------------------------- notifications */
  var NOTIFICATIONS = [
    { id: 'N-1', title: 'New consolidated order', body: 'LUX-D-78231 from Eastern Distributors · ₹3,90,000 awaiting confirmation.', at: '27 Nov 2026, 11:56 AM', unread: true,  route: '#/distributor-orders' },
    { id: 'N-2', title: 'New consolidated order', body: 'LUX-D-78341 from Ranchi Apparel Hub · ₹58,500 awaiting confirmation.',      at: '26 Nov 2026, 12:46 PM', unread: true,  route: '#/distributor-orders' },
    { id: 'N-3', title: 'Brand access request',   body: 'Howrah Hosiery Agencies requested Lux Thermals.',                            at: '24 Nov 2026, 02:10 PM', unread: true,  route: '#/approvals' },
    { id: 'N-4', title: 'Retailer sign-up',       body: 'Bharat Traders invited by Eastern Distributors is awaiting approval.',       at: '26 Nov 2026, 09:00 AM', unread: true,  route: '#/approvals' },
    { id: 'N-5', title: 'Invoice generated',      body: 'LUX-INV-78328 is ready for order LUX-D-78328.',                              at: '21 Nov 2026, 12:05 PM', unread: false, route: '#/distributor-orders' },
    { id: 'N-6', title: 'Credit limit request',   body: 'Siliguri Trade Links requested an increase to ₹4,50,000.',                    at: '25 Nov 2026, 11:20 AM', unread: true,  route: '#/approvals' }
  ];

  /* ===================================================================== */
  /* =============== ADD-ON MODULES (map, rewards, credit, =============== */
  /* ===============  sales team, users, reports)          =============== */
  /* ===================================================================== */

  /* ------------------------------------------------------------- geography
     Approximate lat/lng so the network map reads correctly for Kolkata,
     Howrah, North Bengal, Bihar and Jharkhand.                            */
  var GEO = {
    'LX-D-78231': [22.5726, 88.3639],   // Eastern Distributors, Kolkata
    'LX-D-78244': [22.5958, 88.2636],   // Howrah Hosiery Agencies
    'LX-D-78256': [26.7271, 88.3953],   // Siliguri Trade Links
    'LX-D-78263': [25.5941, 85.1376],   // Patna Garment Distributors
    'LX-D-78271': [23.3441, 85.3096],   // Ranchi Apparel Hub

    'R-10025': [22.5745, 88.3515],      // Rahul Stores, Bentinck St
    'R-10031': [22.5812, 88.3553],      // Rahul Retail Store, Burrabazar
    'R-10042': [22.5903, 88.2702],      // New Style Garments, Howrah
    'R-10055': [22.5802, 88.4105],      // City Wear, Salt Lake
    'R-10068': [22.5531, 88.3521],      // Bharat Traders, Park Street
    'R-10073': [22.5191, 88.3663],      // Eastern Fashion House, Gariahat
    'R-10081': [22.4982, 88.3104],      // Family Fashion, Behala
    'R-10090': [22.5994, 88.3721],      // Roshan Garments, Shyambazar
    'R-10104': [22.6452, 88.3402],      // Maa Tara Vastralaya, Bally
    'R-10112': [22.5783, 88.3106],      // Shree Hosiery Mart, Shibpur
    'R-10119': [22.6184, 88.3205],      // Netaji Garments, Liluah
    'R-10127': [26.7204, 88.4002],      // Himalaya Hosiery, Siliguri
    'R-10135': [26.5204, 88.7203],      // Teesta Garment Store, Jalpaiguri
    'R-10142': [25.6103, 85.1204],      // Ganga Fashion Point, Patna
    'R-10150': [25.5902, 85.1604],      // Patna Hosiery Centre, Kankarbagh
    'R-10158': [23.3602, 85.3303]       // Jharkhand Trade House, Ranchi
  };

  /* Areas with no active retailer within the shaded radius. */
  var COVERAGE_GAPS = [
    { name: 'Barrackpore – Naihati belt', at: [22.7600, 88.3700], radius: 7000,  nearest: 'LX-D-78231', potential: 180000, note: 'Dense hosiery retail, no mapped active outlet.' },
    { name: 'Durgapur – Asansol',         at: [23.5204, 87.3119], radius: 14000, nearest: 'LX-D-78231', potential: 320000, note: 'Industrial belt; nearest active retailer 110 km away.' },
    { name: 'Kharagpur – Medinipur',      at: [22.3460, 87.2320], radius: 12000, nearest: 'LX-D-78231', potential: 210000, note: 'No distributor mapped in the south-west corridor.' },
    { name: 'Malda – English Bazar',      at: [25.0000, 88.1400], radius: 15000, nearest: 'LX-D-78256', potential: 260000, note: 'Gap between Kolkata and Siliguri territories.' },
    { name: 'Dhanbad – Bokaro',           at: [23.7957, 86.4304], radius: 13000, nearest: 'LX-D-78271', potential: 190000, note: 'Ranchi Apparel Hub is on credit hold; territory unserved.' }
  ];

  /* --------------------------------------------------- beat radius (demo)
     Demo view on the network map: one sales person at the centre of a 50 km
     service radius. The Kolkata and Howrah records above already sit inside
     that circle; these extra mock outlets fill the ring so the view shows
     coverage both just inside and just outside the radius. Demo data only,
     read by the map's beat view and by nothing else.                      */
  var BEAT_RADIUS = {
    officerId: 'ST-04',
    base: 'Lux beat office · Esplanade, Kolkata',
    city: 'Kolkata',
    at: [22.5645, 88.3433],
    radiusKm: 50,
    extra: [
      { id: 'BD-201', kind: 'Distributor', name: 'Kalyani Hosiery Depot',      city: 'Kalyani',         officerId: 'ST-04', at: [22.9750, 88.4344] },
      { id: 'BD-202', kind: 'Distributor', name: 'Memari Textile Agencies',    city: 'Memari',          officerId: 'ST-02', at: [23.1800, 88.1200] },
      { id: 'BR-301', kind: 'Retailer',    name: 'Barrackpore Vastra Bhandar', city: 'Barrackpore',     officerId: 'ST-07', at: [22.7600, 88.3700] },
      { id: 'BR-302', kind: 'Retailer',    name: 'Chandannagar Fashion Mart',  city: 'Chandannagar',    officerId: 'ST-07', at: [22.8700, 88.3639] },
      { id: 'BR-303', kind: 'Retailer',    name: 'Sonarpur Cloth House',       city: 'Sonarpur',        officerId: 'ST-08', at: [22.4300, 88.4300] },
      { id: 'BR-304', kind: 'Retailer',    name: 'Diamond Harbour Garments',   city: 'Diamond Harbour', officerId: 'ST-08', at: [22.1911, 88.1888] },
      { id: 'BR-305', kind: 'Retailer',    name: 'Uluberia Hosiery Corner',    city: 'Uluberia',        officerId: 'ST-09', at: [22.4700, 88.1100] },
      { id: 'BR-306', kind: 'Retailer',    name: 'Ranaghat Hosiery Hub',       city: 'Ranaghat',        officerId: 'ST-02', at: [23.1800, 88.5500] },
      { id: 'BR-307', kind: 'Retailer',    name: 'Haldia Dress Point',         city: 'Haldia',          officerId: 'ST-02', at: [22.0667, 88.0698] },
      { id: 'BR-308', kind: 'Retailer',    name: 'Kalna Vastra Kendra',        city: 'Kalna',           officerId: 'ST-02', at: [23.2200, 88.3700] },
      { id: 'BR-309', kind: 'Retailer',    name: 'Arambagh Cloth Centre',      city: 'Arambagh',        officerId: 'ST-02', at: [22.8800, 87.7800] },
      { id: 'BR-310', kind: 'Retailer',    name: 'Bongaon Vastralaya',         city: 'Bongaon',         officerId: 'ST-02', at: [23.0400, 88.8300] }
    ]
  };

  /* ------------------------------------------------------------ reward rules */
  var REWARD_RULES = [
    { id: 'RL-01', name: 'Base earn rate',        basis: 'Per ₹ value', value: '1 point per ₹100', applies: 'All brands',     scope: 'All retailers',          status: 'Active', from: '1 Apr 2026' },
    { id: 'RL-02', name: 'Core pack bonus',       basis: 'Per pack',    value: '5 points per pack', applies: 'LV1001, LV1002', scope: 'All retailers',          status: 'Active', from: '1 Dec 2025' },
    { id: 'RL-03', name: 'Winter scheme bonus',   basis: 'Scheme bonus',value: '+500 points',       applies: 'Lux Thermals',   scope: 'Min 4 thermal packs',    status: 'Active', from: '10 Dec 2025' },
    { id: 'RL-04', name: 'Thermals multiplier',   basis: 'Brand multiplier', value: '×1.5',         applies: 'Lux Thermals',   scope: 'East zone',              status: 'Active', from: '1 Dec 2025' },
    { id: 'RL-05', name: 'Tier multiplier',       basis: 'Tier multiplier',  value: 'Gold ×1.25 · Platinum ×1.5', applies: 'All brands', scope: 'Gold & Platinum', status: 'Active', from: '1 Apr 2026' },
    { id: 'RL-06', name: 'New retailer bonus',    basis: 'One-time',    value: '1,000 points',      applies: 'All brands',     scope: 'First order after mapping', status: 'Active', from: '1 Apr 2026' },
    { id: 'RL-07', name: 'ONN monsoon multiplier',basis: 'Brand multiplier', value: '×1.2',         applies: 'ONN',            scope: 'All retailers',          status: 'Paused', from: '1 Jun 2026' }
  ];

  /* ----------------------------------------------------------- redemptions
     1 reward point = ₹1 of redemption value in this prototype.            */
  var REDEMPTIONS = [
    { id: 'RD-5002', retailerId: 'R-10127', date: '26 Nov 2026', type: 'Credit note', item: 'Credit note against next invoice', points: 3000, value: 3000, status: 'Pending',  comment: '' },
    { id: 'RD-5003', retailerId: 'R-10031', date: '25 Nov 2026', type: 'Gift',        item: 'Branded display rack',             points: 2500, value: 2500, status: 'Pending',  comment: '' },
    { id: 'RD-5006', retailerId: 'R-10104', date: '24 Nov 2026', type: 'Credit note', item: 'Credit note against next invoice', points: 2000, value: 2000, status: 'Pending',  comment: '' },
    { id: 'RD-5001', retailerId: 'R-10025', date: '22 Nov 2026', type: 'Gift',        item: 'Winter Warmth Program kit',        points: 1500, value: 1500, status: 'Approved', comment: 'Dispatched with LUX-D-78231.' },
    { id: 'RD-5004', retailerId: 'R-10142', date: '20 Nov 2026', type: 'Credit note', item: 'Credit note against next invoice', points: 1000, value: 1000, status: 'Approved', comment: 'Adjusted in LUX-INV-78328.' },
    { id: 'RD-5005', retailerId: 'R-10119', date: '18 Nov 2026', type: 'Gift',        item: 'Counter-top standee',              points: 800,  value: 800,  status: 'Rejected', comment: 'Points balance below redemption floor of 1,000.' }
  ];
  var POINT_VALUE = 1; /* ₹ per point — used for liability */

  /* -------------------------------------------------------- credit accounts
     Distributor accounts read their limit/used from the distributor record;
     retailer accounts carry their own (the limit their distributor extends).
     Ageing buckets are in ₹ and add up to the overdue + current balance.  */
  var CREDIT_ACCOUNTS = [
    { id: 'CA-D01', kind: 'Distributor', refId: 'LX-D-78231', overdue: 182000, dso: 61, lastPayment: '05 Nov 2026', lastPaymentAmt: 60000,  risk: 'High',   onHold: false, ageing: { d30: 278000, d60: 102000, d90: 55000, d90p: 25000 } },
    { id: 'CA-D02', kind: 'Distributor', refId: 'LX-D-78244', overdue: 42500,  dso: 38, lastPayment: '18 Nov 2026', lastPaymentAmt: 85000,  risk: 'Medium', onHold: false, ageing: { d30: 150000, d60: 30000,  d90: 12500, d90p: 0 } },
    { id: 'CA-D03', kind: 'Distributor', refId: 'LX-D-78256', overdue: 96000,  dso: 54, lastPayment: '11 Nov 2026', lastPaymentAmt: 50000,  risk: 'Medium', onHold: false, ageing: { d30: 145000, d60: 61000,  d90: 35000, d90p: 0 } },
    { id: 'CA-D04', kind: 'Distributor', refId: 'LX-D-78263', overdue: 0,      dso: 24, lastPayment: '22 Nov 2026', lastPaymentAmt: 120000, risk: 'Low',    onHold: false, ageing: { d30: 110000, d60: 0,      d90: 0,     d90p: 0 } },
    { id: 'CA-D05', kind: 'Distributor', refId: 'LX-D-78271', overdue: 158500, dso: 88, lastPayment: '02 Oct 2026', lastPaymentAmt: 25000,  risk: 'High',   onHold: true,  ageing: { d30: 28000,  d60: 46000,  d90: 58500, d90p: 54000 } },

    { id: 'CA-R01', kind: 'Retailer', refId: 'R-10025', limit: 250000, used: 190000, overdue: 0,     dso: 21, lastPayment: '20 Jun 2025', lastPaymentAmt: 48000, risk: 'Low',    onHold: false, ageing: { d30: 190000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R02', kind: 'Retailer', refId: 'R-10031', limit: 400000, used: 348500, overdue: 48500, dso: 47, lastPayment: '14 Nov 2026', lastPaymentAmt: 40000, risk: 'Medium', onHold: false, ageing: { d30: 300000, d60: 32000, d90: 16500, d90p: 0 } },
    { id: 'CA-R03', kind: 'Retailer', refId: 'R-10042', limit: 120000, used: 57650,  overdue: 0,     dso: 26, lastPayment: '21 Nov 2026', lastPaymentAmt: 30000, risk: 'Low',    onHold: false, ageing: { d30: 57650, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R04', kind: 'Retailer', refId: 'R-10055', limit: 100000, used: 46500,  overdue: 12400, dso: 44, lastPayment: '09 Nov 2026', lastPaymentAmt: 15000, risk: 'Medium', onHold: false, ageing: { d30: 34100, d60: 12400, d90: 0, d90p: 0 } },
    { id: 'CA-R05', kind: 'Retailer', refId: 'R-10068', limit: 0,      used: 0,      overdue: 0,     dso: 0,  lastPayment: '—',           lastPaymentAmt: 0,     risk: 'Low',    onHold: false, ageing: { d30: 0, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R06', kind: 'Retailer', refId: 'R-10073', limit: 80000,  used: 16000,  overdue: 0,     dso: 19, lastPayment: '22 Nov 2025', lastPaymentAmt: 16000, risk: 'Low',    onHold: false, ageing: { d30: 16000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R07', kind: 'Retailer', refId: 'R-10081', limit: 80000,  used: 14000,  overdue: 0,     dso: 23, lastPayment: '20 Nov 2025', lastPaymentAmt: 14000, risk: 'Low',    onHold: false, ageing: { d30: 14000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R08', kind: 'Retailer', refId: 'R-10090', limit: 120000, used: 81450,  overdue: 21450, dso: 58, lastPayment: '03 Nov 2026', lastPaymentAmt: 20000, risk: 'High',   onHold: true,  ageing: { d30: 60000, d60: 13450, d90: 8000, d90p: 0 } },
    { id: 'CA-R09', kind: 'Retailer', refId: 'R-10104', limit: 150000, used: 86400,  overdue: 0,     dso: 27, lastPayment: '23 Nov 2026', lastPaymentAmt: 45000, risk: 'Low',    onHold: false, ageing: { d30: 86400, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R10', kind: 'Retailer', refId: 'R-10112', limit: 100000, used: 52000,  overdue: 0,     dso: 31, lastPayment: '22 Nov 2026', lastPaymentAmt: 25000, risk: 'Low',    onHold: false, ageing: { d30: 52000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R11', kind: 'Retailer', refId: 'R-10119', limit: 60000,  used: 31200,  overdue: 9400,  dso: 52, lastPayment: '28 Oct 2026', lastPaymentAmt: 10000, risk: 'Medium', onHold: false, ageing: { d30: 21800, d60: 9400, d90: 0, d90p: 0 } },
    { id: 'CA-R12', kind: 'Retailer', refId: 'R-10127', limit: 200000, used: 130000, overdue: 0,     dso: 18, lastPayment: '25 Nov 2026', lastPaymentAmt: 80000, risk: 'Low',    onHold: false, ageing: { d30: 130000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R13', kind: 'Retailer', refId: 'R-10135', limit: 60000,  used: 45000,  overdue: 0,     dso: 22, lastPayment: '25 Nov 2026', lastPaymentAmt: 20000, risk: 'Low',    onHold: false, ageing: { d30: 45000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R14', kind: 'Retailer', refId: 'R-10142', limit: 120000, used: 72000,  overdue: 0,     dso: 25, lastPayment: '21 Nov 2026', lastPaymentAmt: 40000, risk: 'Low',    onHold: false, ageing: { d30: 72000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R15', kind: 'Retailer', refId: 'R-10150', limit: 80000,  used: 38000,  overdue: 0,     dso: 29, lastPayment: '20 Nov 2026', lastPaymentAmt: 18000, risk: 'Low',    onHold: false, ageing: { d30: 38000, d60: 0, d90: 0, d90p: 0 } },
    { id: 'CA-R16', kind: 'Retailer', refId: 'R-10158', limit: 80000,  used: 76500,  overdue: 34000, dso: 71, lastPayment: '14 Oct 2026', lastPaymentAmt: 8000,  risk: 'High',   onHold: false, ageing: { d30: 22500, d60: 20000, d90: 24000, d90p: 10000 } }
  ];

  /* ------------------------------------------------------------ sales team */
  var SALES_TEAM = [
    { id: 'ST-01', name: 'Arindam Bose',   role: 'National Head',  beat: 'India',                      reportsTo: null,    mobile: '+91 98300 11001', target: 1500000, achieved: 1133100, newRetailers: 9, visits: 18,
      distributorIds: ['LX-D-78231','LX-D-78244','LX-D-78256','LX-D-78263','LX-D-78271'], retailerIds: [],
      activity: [ { date: '26 Nov 2026', type: 'Review', note: 'East zone monthly review with both RSMs.' }, { date: '21 Nov 2026', type: 'Visit', note: 'Plant walkthrough, Kolkata.' } ] },

    { id: 'ST-02', name: 'Sujata Mitra',   role: 'RSM',            beat: 'East region · West Bengal',  reportsTo: 'ST-01', mobile: '+91 98301 22014', target: 1290000, achieved: 964600, newRetailers: 6, visits: 31,
      distributorIds: ['LX-D-78231','LX-D-78244','LX-D-78256'], retailerIds: [],
      activity: [ { date: '27 Nov 2026', type: 'Follow-up', note: 'Chased Eastern Distributors on ₹1,82,000 overdue.' }, { date: '24 Nov 2026', type: 'Visit', note: 'Howrah Hosiery Agencies warehouse audit.' }, { date: '19 Nov 2026', type: 'Onboarding', note: 'Approved Teesta Garment Store mapping.' } ] },

    { id: 'ST-03', name: 'Vikram Nair',    role: 'RSM',            beat: 'Bihar & Jharkhand',          reportsTo: 'ST-01', mobile: '+91 90310 33025', target: 450000,  achieved: 168500, newRetailers: 3, visits: 22,
      distributorIds: ['LX-D-78263','LX-D-78271'], retailerIds: [],
      activity: [ { date: '25 Nov 2026', type: 'Follow-up', note: 'Ranchi Apparel Hub credit hold escalated to Finance.' }, { date: '20 Nov 2026', type: 'Visit', note: 'Patna depot stock check.' } ] },

    { id: 'ST-04', name: 'Debashis Kar',   role: 'ASM',            beat: 'Kolkata',                    reportsTo: 'ST-02', mobile: '+91 98311 44036', target: 800000,  achieved: 620000, newRetailers: 4, visits: 44,
      distributorIds: ['LX-D-78231'], retailerIds: [],
      activity: [ { date: '27 Nov 2026', type: 'Visit', note: 'Burrabazar beat — 6 outlets covered.' }, { date: '26 Nov 2026', type: 'Onboarding', note: 'Bharat Traders sign-up sent to Lux for approval.' } ] },

    { id: 'ST-05', name: 'Nandita Sen',    role: 'ASM',            beat: 'Howrah & North Bengal',      reportsTo: 'ST-02', mobile: '+91 98302 55047', target: 490000,  achieved: 344600, newRetailers: 2, visits: 37,
      distributorIds: ['LX-D-78244','LX-D-78256'], retailerIds: [],
      activity: [ { date: '25 Nov 2026', type: 'Visit', note: 'Siliguri thermals push — 4 outlets.' }, { date: '23 Nov 2026', type: 'Follow-up', note: 'Netaji Garments overdue ₹9,400.' } ] },

    { id: 'ST-06', name: 'Rajeev Ranjan',  role: 'ASM',            beat: 'Patna & Ranchi',             reportsTo: 'ST-03', mobile: '+91 90311 66058', target: 450000,  achieved: 168500, newRetailers: 3, visits: 29,
      distributorIds: ['LX-D-78263','LX-D-78271'], retailerIds: [],
      activity: [ { date: '26 Nov 2026', type: 'Visit', note: 'Jharkhand Trade House — reactivation call.' }, { date: '20 Nov 2026', type: 'Visit', note: 'Kankarbagh beat.' } ] },

    { id: 'ST-07', name: 'Pritam Dey',     role: 'Sales Officer',  beat: 'Kolkata North beat',         reportsTo: 'ST-04', mobile: '+91 98363 77069', target: 300000,  achieved: 251400, newRetailers: 2, visits: 58,
      distributorIds: ['LX-D-78231'], retailerIds: ['R-10031','R-10042','R-10090','R-10068'],
      activity: [ { date: '27 Nov 2026', type: 'Visit', note: 'Rahul Retail Store — order D-3245 collected.' }, { date: '27 Nov 2026', type: 'Visit', note: 'Roshan Garments — order D-3246 collected.' }, { date: '26 Nov 2026', type: 'Onboarding', note: 'Bharat Traders paperwork collected.' } ] },

    { id: 'ST-08', name: 'Soumen Paul',    role: 'Sales Officer',  beat: 'Kolkata South beat',         reportsTo: 'ST-04', mobile: '+91 98045 88070', target: 300000,  achieved: 228600, newRetailers: 2, visits: 51,
      distributorIds: ['LX-D-78231'], retailerIds: ['R-10025','R-10055','R-10073','R-10081'],
      activity: [ { date: '26 Nov 2026', type: 'Visit', note: 'City Wear — order D-3262 placed.' }, { date: '22 Nov 2026', type: 'Follow-up', note: 'Rahul Stores reward redemption RD-5001.' } ] },

    { id: 'ST-09', name: 'Moumita Ghosh',  role: 'Sales Officer',  beat: 'Howrah beat',                reportsTo: 'ST-05', mobile: '+91 97480 99081', target: 250000,  achieved: 169600, newRetailers: 1, visits: 46,
      distributorIds: ['LX-D-78244'], retailerIds: ['R-10104','R-10112','R-10119'],
      activity: [ { date: '24 Nov 2026', type: 'Visit', note: 'Maa Tara Vastralaya — order D-4112.' }, { date: '23 Nov 2026', type: 'Follow-up', note: 'Netaji Garments payment reminder.' } ] },

    { id: 'ST-10', name: 'Amit Kumar',     role: 'Sales Officer',  beat: 'Patna beat',                 reportsTo: 'ST-06', mobile: '+91 86303 10092', target: 250000,  achieved: 168500, newRetailers: 2, visits: 39,
      distributorIds: ['LX-D-78263','LX-D-78271'], retailerIds: ['R-10142','R-10150','R-10158'],
      activity: [ { date: '20 Nov 2026', type: 'Visit', note: 'Ganga Fashion Point — order D-6007.' }, { date: '18 Nov 2026', type: 'Follow-up', note: 'Jharkhand Trade House ₹34,000 overdue.' } ] }
  ];

  /* ---------------------------------------------------------------- modules */
  var MODULES = [
    { key: 'dashboard',          name: 'Dashboard' },
    { key: 'distributor-orders', name: 'Distributor Orders' },
    { key: 'retailer-orders',    name: 'Retailer Orders' },
    { key: 'distributors',       name: 'Distributors' },
    { key: 'retailers',          name: 'Retailers' },
    { key: 'map',                name: 'Network Map' },
    { key: 'approvals',          name: 'Approvals' },
    { key: 'credit',             name: 'Credit' },
    { key: 'schemes',            name: 'Schemes & Loyalty' },
    { key: 'offers',             name: 'Schemes & Offers' },
    { key: 'rewards',            name: 'Reward Points' },
    { key: 'sales-team',         name: 'Sales Team' },
    { key: 'users',              name: 'User Management' },
    { key: 'reports',            name: 'Reports' }
  ];

  var ROLES = ['Super Admin', 'HQ Admin', 'RSM', 'Sales Officer', 'Finance', 'Distributor', 'Retailer'];

  /* Permission matrix: PERMS[role][moduleKey] = [view, create, edit, approve, export] */
  var PERM_ACTIONS = ['view', 'create', 'edit', 'approve', 'export'];
  function P(v, c, e, a, x) { return { view: !!v, create: !!c, edit: !!e, approve: !!a, export: !!x }; }
  var PERMS = {
    'Super Admin': {
      dashboard: P(1,1,1,1,1), 'distributor-orders': P(1,1,1,1,1), 'retailer-orders': P(1,1,1,1,1),
      distributors: P(1,1,1,1,1), retailers: P(1,1,1,1,1), map: P(1,1,1,1,1), approvals: P(1,1,1,1,1),
      credit: P(1,1,1,1,1), schemes: P(1,1,1,1,1), offers: P(1,1,1,1,1), rewards: P(1,1,1,1,1), 'sales-team': P(1,1,1,1,1),
      users: P(1,1,1,1,1), reports: P(1,1,1,1,1)
    },
    'HQ Admin': {
      dashboard: P(1,0,0,0,1), 'distributor-orders': P(1,1,1,1,1), 'retailer-orders': P(1,0,1,0,1),
      distributors: P(1,1,1,1,1), retailers: P(1,1,1,1,1), map: P(1,0,0,0,1), approvals: P(1,0,1,1,1),
      credit: P(1,0,1,1,1), schemes: P(1,1,1,1,1), offers: P(1,1,1,1,1), rewards: P(1,1,1,1,1), 'sales-team': P(1,1,1,0,1),
      users: P(1,0,0,0,0), reports: P(1,0,0,0,1)
    },
    'RSM': {
      dashboard: P(1,0,0,0,0), 'distributor-orders': P(1,0,1,0,1), 'retailer-orders': P(1,0,0,0,1),
      distributors: P(1,0,1,0,1), retailers: P(1,1,1,0,1), map: P(1,0,0,0,0), approvals: P(1,0,0,1,0),
      credit: P(1,0,0,0,1), schemes: P(1,0,0,0,0), offers: P(1,0,0,0,1), rewards: P(1,0,0,0,0), 'sales-team': P(1,0,1,0,1),
      users: P(0,0,0,0,0), reports: P(1,0,0,0,1)
    },
    'Sales Officer': {
      dashboard: P(1,0,0,0,0), 'distributor-orders': P(0,0,0,0,0), 'retailer-orders': P(1,1,0,0,0),
      distributors: P(1,0,0,0,0), retailers: P(1,1,1,0,0), map: P(1,0,0,0,0), approvals: P(0,0,0,0,0),
      credit: P(0,0,0,0,0), schemes: P(1,0,0,0,0), offers: P(1,0,0,0,0), rewards: P(1,0,0,0,0), 'sales-team': P(1,0,0,0,0),
      users: P(0,0,0,0,0), reports: P(1,0,0,0,0)
    },
    'Finance': {
      dashboard: P(1,0,0,0,0), 'distributor-orders': P(1,0,0,1,1), 'retailer-orders': P(1,0,0,0,1),
      distributors: P(1,0,0,0,1), retailers: P(1,0,0,0,1), map: P(0,0,0,0,0), approvals: P(1,0,0,1,0),
      credit: P(1,1,1,1,1), schemes: P(1,0,0,0,0), offers: P(1,0,0,0,1), rewards: P(1,0,0,1,1), 'sales-team': P(0,0,0,0,0),
      users: P(0,0,0,0,0), reports: P(1,0,0,0,1)
    },
    'Distributor': {
      dashboard: P(1,0,0,0,0), 'distributor-orders': P(1,1,0,0,0), 'retailer-orders': P(1,0,1,0,0),
      distributors: P(0,0,0,0,0), retailers: P(1,0,0,0,0), map: P(0,0,0,0,0), approvals: P(0,0,0,0,0),
      credit: P(0,0,0,0,0), schemes: P(1,0,0,0,0), offers: P(1,0,0,0,0), rewards: P(1,0,0,0,0), 'sales-team': P(0,0,0,0,0),
      users: P(0,0,0,0,0), reports: P(0,0,0,0,0)
    },
    'Retailer': {
      dashboard: P(1,0,0,0,0), 'distributor-orders': P(0,0,0,0,0), 'retailer-orders': P(1,1,0,0,0),
      distributors: P(0,0,0,0,0), retailers: P(0,0,0,0,0), map: P(0,0,0,0,0), approvals: P(0,0,0,0,0),
      credit: P(0,0,0,0,0), schemes: P(1,0,0,0,0), offers: P(1,0,0,0,0), rewards: P(1,0,0,0,0), 'sales-team': P(0,0,0,0,0),
      users: P(0,0,0,0,0), reports: P(0,0,0,0,0)
    }
  };

  /* Policies that can never be switched off in this CRM. */
  var LOCKED_POLICIES = [
    { id: 'LP-01', role: 'Distributor', rule: 'Cannot view retailer phone numbers',
      detail: 'Retailer mobile numbers are masked (+91 98••••••21) everywhere outside Lux HQ. Only Lux HQ roles see the full number.' },
    { id: 'LP-02', role: 'Distributor', rule: 'Cannot export the dealer list',
      detail: 'Export is disabled on the Retailers module for the Distributor role so the mapped dealer master cannot leave Lux.' },
    { id: 'LP-03', role: 'Retailer', rule: 'Sees own data only',
      detail: 'A retailer login is scoped to its own shop: its orders, points and schemes. No other retailer, distributor or network data is returned.' }
  ];

  /* ------------------------------------------------------------------ users */
  var USERS = [
    { id: 'U-001', name: 'Swapan Mukherjee', mobile: '+91 98300 10001', email: 'swapan.m@luxindustries.example', role: 'Super Admin',   region: 'Head Office', status: 'Active',   lastLogin: '27 Nov 2026, 09:12 AM' },
    { id: 'U-002', name: 'Lux HQ Admin',     mobile: '+91 98765 43210', email: 'hq.admin@luxindustries.example', role: 'HQ Admin',      region: 'Head Office', status: 'Active',   lastLogin: '27 Nov 2026, 01:30 PM' },
    { id: 'U-003', name: 'Arindam Bose',     mobile: '+91 98300 11001', email: 'arindam.b@luxindustries.example',role: 'HQ Admin',      region: 'India',       status: 'Active',   lastLogin: '26 Nov 2026, 06:40 PM' },
    { id: 'U-004', name: 'Sujata Mitra',     mobile: '+91 98301 22014', email: 'sujata.m@luxindustries.example', role: 'RSM',           region: 'West Bengal', status: 'Active',   lastLogin: '27 Nov 2026, 10:05 AM' },
    { id: 'U-005', name: 'Vikram Nair',      mobile: '+91 90310 33025', email: 'vikram.n@luxindustries.example', role: 'RSM',           region: 'Bihar',       status: 'Active',   lastLogin: '25 Nov 2026, 05:22 PM' },
    { id: 'U-006', name: 'Pritam Dey',       mobile: '+91 98363 77069', email: 'pritam.d@luxindustries.example', role: 'Sales Officer', region: 'West Bengal', status: 'Active',   lastLogin: '27 Nov 2026, 08:48 AM' },
    { id: 'U-007', name: 'Moumita Ghosh',    mobile: '+91 97480 99081', email: 'moumita.g@luxindustries.example',role: 'Sales Officer', region: 'West Bengal', status: 'Active',   lastLogin: '24 Nov 2026, 04:11 PM' },
    { id: 'U-008', name: 'Amit Kumar',       mobile: '+91 86303 10092', email: 'amit.k@luxindustries.example',   role: 'Sales Officer', region: 'Bihar',       status: 'Disabled', lastLogin: '02 Oct 2026, 11:20 AM' },
    { id: 'U-009', name: 'Anjali Chatterjee',mobile: '+91 98311 20450', email: 'anjali.c@luxindustries.example', role: 'Finance',       region: 'Head Office', status: 'Active',   lastLogin: '27 Nov 2026, 11:02 AM' },
    { id: 'U-010', name: 'Eastern Distributors', mobile: '+91 98341 00021', email: 'eastern@distributor.example', role: 'Distributor',  region: 'West Bengal', status: 'Active',   lastLogin: '27 Nov 2026, 11:56 AM' },
    { id: 'U-011', name: 'Ranchi Apparel Hub',   mobile: '+91 89870 21453', email: 'ranchi@distributor.example',  role: 'Distributor',  region: 'Jharkhand',   status: 'Disabled', lastLogin: '02 Oct 2026, 03:40 PM' },
    { id: 'U-012', name: 'Rahul Stores',     mobile: '+91 98765 43210', email: 'rahulstores@retailer.example',  role: 'Retailer',      region: 'West Bengal', status: 'Active',   lastLogin: '18 Jun 2025, 10:04 AM' }
  ];

  /* ---------------------------------------------------------------- reports */
  var REPORTS = [
    { id: 'rep-sales-team',   name: 'Sales Team Performance', group: 'People',  desc: 'Target vs achievement, rank, new outlets and visits by person.' },
    { id: 'rep-distributor',  name: 'Distributor Performance',group: 'Channel', desc: 'Sales, orders, growth, active retailers, credit and fill rate.' },
    { id: 'rep-retailer',     name: 'Retailer Performance',   group: 'Channel', desc: 'Sales, order frequency, average order value, tier and points.' },
    { id: 'rep-sales-summary',name: 'Sales Summary',          group: 'Sales',   desc: 'Value split by brand, category, region and month.' },
    { id: 'rep-fulfilment',   name: 'Order Fulfilment',       group: 'Sales',   desc: 'Orders by status and average days from placed to delivered.' },
    { id: 'rep-scheme',       name: 'Scheme Performance',     group: 'Sales',   desc: 'Scheme-wise orders, value and indicative cost of scheme.' },
    { id: 'rep-rewards',      name: 'Reward Points',          group: 'Loyalty', desc: 'Points issued, redeemed and outstanding liability by tier.' },
    { id: 'rep-credit',       name: 'Credit & Collections',   group: 'Finance', desc: 'Outstanding, overdue and ageing across the channel.' },
    { id: 'rep-inactive',     name: 'Inactive Retailers',     group: 'Channel', desc: 'Retailers with no order in the last 30 / 60 / 90 days.' }
  ];

  var MONTH_LABELS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return {
    version: 7,
    geo: GEO,
    coverageGaps: COVERAGE_GAPS,
    beatRadius: BEAT_RADIUS,
    rewardRules: REWARD_RULES,
    redemptions: REDEMPTIONS,
    pointValue: POINT_VALUE,
    creditAccounts: CREDIT_ACCOUNTS,
    salesTeam: SALES_TEAM,
    modules: MODULES,
    roles: ROLES,
    permActions: PERM_ACTIONS,
    perms: PERMS,
    lockedPolicies: LOCKED_POLICIES,
    users: USERS,
    reports: REPORTS,
    brands: BRANDS,
    products: PRODUCTS,
    distributors: DISTRIBUTORS,
    retailers: RETAILERS,
    retailerOrders: RETAILER_ORDERS,
    consolidated: CONSOLIDATED,
    approvals: APPROVALS,
    schemes: SCHEMES,
    offers: OFFERS,
    offerProgress: OFFER_PROGRESS,
    tiers: TIERS,
    pointsLedger: POINTS_LEDGER,
    notifications: NOTIFICATIONS,
    monthLabels: MONTH_LABELS,
    currentMonth: 'Nov 2026'
  };
})();
