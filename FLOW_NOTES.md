# FLOW_NOTES — Lux Retailer & Lux Distributor apps

Source of truth: the PDF screen exports in `LUX Retailer/` (17 screens) and
`Lux Distributor/Lux Distributor/` (32 screens + one combined deck). Text was
extracted from the vector PDFs; key screens were rendered to confirm layout and
colour.

**Brand palette taken from the screens**
| Role | Hex |
|---|---|
| Primary maroon (buttons, header, logo) | `#870F2A` |
| Header gradient / accent maroon | `#A3002C` |
| Deep maroon (dark cards) | `#460716` |
| Page background grey | `#F6F6F8` |
| Tinted maroon surface (selected rows) | `#FBF3F5` / `#F6E8ED` |
| Cards | `#FFFFFF` |

Typeface in the exports is a geometric sans (Poppins-like). Rebuild uses Inter +
Noto Sans per brief. Currency is always `₹` with Indian grouping (₹1,90,000).

---

## A. LUX RETAILER APP (17 screens)

Persona on screen: **Rahul Stores**, retailer code **LX-D-10025**, Kolkata,
mobile **+91 98765 43210**, address *12 Bentinck Street, Kolkata, West Bengal
700001*, mapped to **Eastern Distributors**.

| # | Screen | Fields / content | Actions |
|---|---|---|---|
| 01 | Sign In | Lux logo, "Sign in to your account", Mobile number `+91 98765 43210` | Send OTP |
| 02 | Verify Mobile OTP | 6-digit OTP `1 2 3 4 5 6` | Verify OTP, Resend OTP |
| 03 | Login Success | "Your retailer account has been verified." | Continue |
| 04 | Retailer Account Found | Avatar `RS`, Rahul Stores, `LX-D-10025 · Kolkata`, "Retailer account" | Continue |
| 05 | Distributor Mapped | "Rahul Stores is connected to your authorised distributor" → Eastern Distributors | Go to Dashboard |
| 06 | Home Dashboard | Welcome back / Rahul Stores / `Eastern Distributors · Kolkata`. **Quick ordering** → Order Now. **Last Ordered** (last 5 orders): `LX-785432` 18 Jun 2025, 4 products, 10 qty, ₹10,000; `LX-78490…`(LX-784901) 10 Jun 2025, 3 products, ₹8,420. **Most Ordered** top-10 SKUs | Order Now, Reorder, View all |
| 07 | Product Categories | "Explore the Lux catalogue available through Eastern Distributors." Innerwear (6 products), T-Shirts (2), Thermals (2), Socks (1) | View Products |
| 08 | Innerwear Product List | 5 products, available sizes S/M/L, search by product or SKU | Add |
| 09 | Select Size & Quantity | Size-wise qty grid S 40 / M 50 / L 100 → Total selected 190 pieces, Estimated value ₹1,90,000 | Add to Cart |
| 10 | Order Summary — Single | Products 1, Total quantity 190, Order value ₹1,90,000 | Edit sizes, Remove, Continue Shopping, Quick Checkout |
| 11 | Checkout | Delivery info + payment method: Cash on Delivery / Credit Limit / Pay Later / Pay by Cheque | Place Order · ₹1,90,000 |
| 12 | Order Confirmation | `LX-ORD-786317`, placed 18 Jun 2025, 1 product, 190 pieces, ₹1,90,000, COD, delivery Kolkata 700001, 3–5 business days | Track Order, Continue Shopping, Back to Home |
| 13 | Track Order | Timeline: **Order Placed** (18 Jun 10:04 AM) → **Order Confirmed** (10:12 AM) → **Processing** ("Eastern Distributors is preparing your order") → **Dispatched** (Pending) → **Out for Delivery** (Pending) → **Delivered** (Pending) | — |
| 14 | Order History | `LX-785432` 18 Jun 2025 ₹10,000 **Processing**; `LX-784901` 10 Jun ₹8,420 **Delivered**; `LX-783776` 02 Jun ₹12,600 **Delivered**; `LX-782845` 24 May ₹6,950 **Delivered**; `LX-781209` 16 May ₹9,870 **Delivered** | Track order, Reorder |
| 15 | Reorder Products | From `LX-784901` ₹8,420: LUX-V1001 ×4, LUX-V1024 ×7, LUX-B2040 ×10 | Edit sizes & quantity, Add Products to Cart |
| 16 | Order Summary — Multiple | 3 products, 21 pieces, ₹23,550 (4 pcs ₹4,000 + 7 pcs ₹8,750 + 10 pcs ₹10,800) | Quick Checkout |
| 17 | My Profile | `LX-D-10025 · Verified retailer`, shop name, registered mobile **+91 98765 43210** (full, unmasked), delivery address, mapped distributor | Sign Out |

**Retailer catalogue SKUs (retailer pricing, per pack)**
| SKU | Product | Brand | Pack | Price |
|---|---|---|---|---|
| LUX-V1001 | Lux Cozi Classic Vest | Lux Cozi | Pack of 10 | ₹1,000 |
| LUX-V1024 | Lux Cozi Premium Vest | Lux Cozi | Pack of 10 | ₹1,250 |
| LUX-V1101 | Lux Cozi Active Vest | Lux Cozi | Pack of 10 | — |
| LUX-B2040 | Lux Venus Cotton Brief | Lux Venus | Pack of 12 | ₹1,080 |
| LUX-T3012 | ONN Crew Neck T-Shirt | ONN | Pack of 6 | ₹1,500 |

**What the retailer can do:** OTP login → see mapped distributor → browse
category/catalogue → pick size-wise quantities → cart → checkout with a payment
method → place a bulk order → track its timeline → view order history → reorder
a past order → view profile.

**Retailer statuses seen:** Order Placed, Order Confirmed, Processing,
Dispatched, Out for Delivery, Delivered.

---

## B. LUX DISTRIBUTOR APP (32 screens)

Persona on screen: **Eastern Distributors**, distributor code **LX-D-78231**,
Kolkata, mobile **+91 98••••••21** (masked in the distributor app), GSTIN
`19ABCDE1234F1Z5`, warehouse *Kolkata Central Warehouse, Kolkata 700001*,
West Bengal.

Bottom nav: Home · Orders · Dealers · Reports · More.

| Screen | Fields / content | Actions |
|---|---|---|
| Mobile Number Login | +91 mobile, Terms & Privacy | Get OTP |
| OTP Verification | 6-digit, "code sent to +91 6781234567", Resend in 28s | Verify & Login |
| Distributor Account Verification | Eastern Distributors, `LX-D-78231 · Kolkata`, "Authorised Lux distributor" | Open dashboard |
| Distributor Home Dashboard | "Illustrative business data · December 2025". Winter '25/'26 banner. Quick actions: Order Placed, Dealer Orders, Invite Dealers, My Dealers, Orders & Ledger, Credit Check, Rewards, Performance. KPIs: **Total Purchase Value ₹6,20,000**, **Purchase Quantity 10,814 pcs**, **Total Retailers 50** (42 active), **Sales Performance 78%** (₹6.2L of ₹8.00L target), **Active Offers 4**, **Zone Ranking #12** (East zone). Sales overview bars Jul–Dec: 4.1L, 3.7L, 3.2L, 5.3L, 4.8L, 6.2L; +29.2% vs last month. Rank #12 in East region, my sales vs topper ₹6.20L / ₹9.50L, "Just ₹30,000 to reach the next rank". Recent retailer purchase activity: Rahul Retail Store ₹48,500, New Style Garments ₹32,900, City Wear ₹27,600 — all "New order" | View performance, View all offers, View retailer network |
| Authorised Brand Catalogue | Per-piece distributor pricing: LV1001 LUX Classic Vest ₹600; LV1002 LUX Premium Vest ₹650; LV1003 LUX Super Soft Vest ₹700; LB2001 LUX Premium Brief ₹583.333; LB2002 LUX Comfort Trunk ₹633.333; TH4001 LUX Thermal Top ₹1,300; TH4002 LUX Thermal Bottom ₹1,200; TS3001 LUX Cotton T-Shirt ₹500; TS3002 LUX Polo T-Shirt ₹750; SK5001 LUX Everyday Socks ₹150. Sizes S·M·L·XL | Search, Add |
| Catalogue — Size & Quantity Modal | S 600, M 0, L 50, XL 0 → Total 650 pieces | Add to Cart |
| Distributor Cart | LV1001 Size S 600 pcs ₹3,60,000; LV1001 Size L 50 pcs ₹30,000. Total products 1, 650 pcs, **₹3,90,000** | Continue to Checkout |
| Delivery Address | Eastern Distributors, approved address on file, Kolkata 700001 | Continue to Checkout |
| Checkout | Same totals + "Provisional distributor pricing. Tax, freight and schemes are confirmed by Lux at billing. Credit is checked when placing the order." + accept checkbox | Place Order |
| Order Placed Successfully | **ED-ORD-78231**, ₹3,90,000, 2 own-order product lines, recorded 27/11/2026 11:56:00, 650 pcs, "Expected delivery: Awaiting Lux confirmation" | Track Order |
| Distributor Order Details | ED-ORD-78231, **Under Processing**, Order Value ₹3,90,000, **Merged From: 2 own-cart lines**, order date/time | Own-order products, Track timeline, Invoice Details |
| Order Status Timeline | **Order Placed** (27/11/2026 11:56 "Consolidated order recorded") → **Under Processing** ("Awaiting authorised Lux processing updates") → **Dispatched** (Pending) → **Delivered** (Pending) | Invoice Details, Order details, All orders |
| Order Status — Invoice Modal | Invoice **ED-INV-78231**, invoice date 12 Dec 2025, order ref ED-ORD-78231, amount ₹3,90,000 | View / Download Invoice |
| New Dealer Orders (unselected/selected) | Rahul — **D-3245** · 27/11/2026 · LUX Classic Vest · Size S · 500 pcs; Roshan — **D-3246** · 27/11/2026 · LUX Classic Vest · Size not supplied · 100 pcs. Selected 2, total products 1, 600 pcs, provisional value **₹3,60,000**. "Own Lux cart excluded." | Merge Selected Orders |
| Merge Orders — Review | Same two dealer orders + totals | Continue & Accept |
| Merge Orders — Success | "Consolidated order saved… Dealer-wise quantities are retained above and in My Orders." | Back to Dealer Orders |
| Dealer Order Details | **DEALER ORDER · D-3245**, Rahul Retail Store, Burrabazar, Kolkata, **+91 98••••••21** (masked), status **New order**, ₹48,500, 70 pieces, received 12 Dec 2025 10:24 AM, "separate from your consolidated order to Lux" | View 3 order items, Edit quantities, Review order |
| Dealer Order Review | D-3245 lines: LUX Classic Vest LV1001 5 packs / 30 pcs ₹18,000; LUX Premium Brief LB2001 5 packs / 30 pcs ₹17,500; LUX Thermal Top TH4001 5 packs / 10 pcs ₹13,000. Order total ₹48,500. "Acceptance moves this dealer order to **In Process** for consolidation." | Accept dealer order |
| My Dealers | All Dealers (50) / Active (42) / Pending (1). Counters 50 total, 42 active, 7 low activity. Rahul Retail Store — Burrabazar, Kolkata — Active — ₹48,500 · 120 pieces — last purchase 12 Dec 2025; New Style Garments — Howrah — Active — ₹32,900 · 137 pieces — 11 Dec 2025; City Wear — Salt Lake, Kolkata — Active — ₹27,600 · 154 pieces — 10 Dec 2025; Bharat Traders — Park Street, Kolkata — **Pending** — no purchases yet | Search, View details, Invite another dealer |
| Dealer Details | Rahul Retail Store, Active, purchase value ₹48,500, 120 pieces, last purchase 12 Dec 2025, monthly bars Jul–Dec. Recent purchase history: **ED-ORD-78231** 12 Dec 2025 ₹48,500; **ED-ORD-78184** 18 Nov 2025 ₹39,770; **ED-ORD-78122** 22 Oct 2025 ₹32,980 | View orders |
| Invite Dealers | Share via WhatsApp / Share Invite Link / Show QR Code. "Invitation links retain the inviting distributor ID. Real mapping requires eligibility checks and authorised approval." | — |
| Invitation Status — Empty | Tabs All / Pending / Accepted / Expired, count (0), empty state | — |
| Distributor Ledger | Credit limit **₹5,00,000**, Used credit ₹4,60,000, Available ₹40,000, Outstanding ₹4,60,000. Transactions: ED-INV-1108 opening invoice +₹1,60,000 (Debit, 01/12/2025); ED-RCPT-204 bank receipt −₹60,000 (Credit, 05/12/2025); ED-ORD-78231 order reservation +₹3,60,000 (Debit, 27/11/2026). Summary: total debits ₹5,20,000, total credits ₹60,000, balance outstanding ₹4,60,000 | Filter All / Debits / Credits |
| Applicable Offers & Schemes | 4 schemes: **Winter Warmth Program** (Winter Offer, 10 Dec 2025 – 31 Jan 2026, eligible: LUX thermals & winter innerwear, min 4 eligible packs); **Summer Essentials Drive** (Summer Offer, 1 Apr – 31 May 2026); **Core Range Volume Scheme** (Product Promotion, 1–31 Dec 2025); **LUX Authorised Brand Scheme** (Brand-specific, 1 Dec 2025 – 15 Jan 2026). "Final benefits are confirmed by Lux at billing." | View offer details |
| My Rewards | Distributor incentive wallet (separate from dealer loyalty points). Available **6,420**, current tier **Silver**, 1,580 points to **Gold**. This year earned 8,920 pts, redeemed 2,500 pts | Redeem rewards, Tier benefits |
| Performance Overview | Tabs Performance / Leaderboard / Challenges; Today / This Week / This Month. 50 retailers, ₹6.20L purchase value, 10,814 pcs, 78% target. December target ₹6.20L / ₹8.00L. East region rank **#12**, ₹30,000 gap. Retailer-wise contribution: 1 Rahul Retail Store 120 pcs ₹48,500; 2 New Style Garments 137 pcs ₹32,900; 3 City Wear 154 pcs ₹27,600; 4 Eastern Fashion House 188 pcs ₹16,000; 5 Family Fashion 273 pcs ₹14,000. Monthly trend Jul–Dec 2025: ₹4.1L, ₹3.7L, ₹3.2L, ₹5.3L, ₹4.8L, ₹6.2L. Network split 42 Active / 7 Low activity / 1 Pending | View leaderboard |
| Notifications Inbox | 5 unread. Order Confirmed (12 Nov 2026 2:10 PM, "consolidated order ED-ORD-78231 has been confirmed by Lux"); Order Dispatched (13 Nov 11:30 AM); Order Delivered (14 Nov 4:20 PM); New Scheme ("Winter Bonus is available on eligible bulk orders", 12 Nov 9:00 AM); Invoice Generated (ED-INV-78231, 13 Nov 12:05 PM) | Mark all read, Filters, WhatsApp link |
| My Profile / Business Details / Language / More Menu | Registered mobile +91 98••••••21, location Kolkata WB, account status **Authorised**. Business: registered name, GSTIN 19ABCDE1234F1Z5, warehouse. Language: **English / हिन्दी / বাংলা**. More: Help centre, Notifications, Rewards, Logout | Edit, Save language, Logout |

**Distributor statuses seen:** dealer order — *New order* → *In Process* (on
accept) → merged; distributor/consolidated order — *Order Placed* → *Under
Processing* → *Dispatched* → *Delivered*, with an invoice (ED-INV-xxxxx).

**What the distributor can do:** OTP login → dashboard & performance → browse
authorised brand catalogue and place their own order to Lux → receive dealer
(retailer) orders → review/edit/accept them → select several and **merge** into
one consolidated order → place it with Lux → track status + invoice → manage
mapped dealers → invite dealers by WhatsApp/link/QR → view ledger, credit limit,
schemes and rewards.

---

## C. Mapping to the Lux HQ CRM

| Flow fact | Where it appears in the CRM |
|---|---|
| Consolidated order `ED-ORD-78231` / `LUX-D-78231` | Distributor Orders list + detail, Dashboard recent |
| Dealer orders `D-3245`, `D-3246` and the merge | Expanded row inside the consolidated order; Retailer Orders list |
| Retailer orders `LX-785432`, `LX-784901`, `LX-ORD-786317` | Retailer Orders |
| Invoice `ED-INV-78231` | Shown when a consolidated order reaches Delivered |
| Retailer phone `+91 98765 43210` | Retailers master — **full** at Lux HQ, masked `+91 98••••••21` in the distributor app |
| Credit limit ₹5,00,000 / outstanding ₹4,60,000 | Distributors list + detail |
| Schemes (4) | Schemes & Loyalty |
| Distributor tier Silver, 6,420 pts | Distributors detail; retailer tiers/points in Schemes & Loyalty |
| Brand access sub-tab in distributor app | Approvals — brand access requests |
| Bharat Traders "Pending" dealer | Approvals — pending retailer sign-ups |
| Invite via WhatsApp / link / QR | Distributors detail — invite stats |
| EN / हिन्दी / বাংলা | Login language selector |

### Known gaps (in the flows but not modelled as CRM screens)
- Distributor **own-cart** orders (LV1001 650 pcs ₹3,90,000) are a different
  thing from merged dealer orders. The CRM shows both on one consolidated order:
  `ED-ORD-78231` carries 2 own-cart lines **and** the merged dealer orders.
- Retailer "Out for Delivery" has no distributor-side counterpart; the CRM uses
  the four-step distributor ladder (Confirmed → Processing → Dispatched →
  Delivered).
- `₹583.333 / pc` and `₹633.333 / pc` in the brand catalogue are unrounded
  per-piece figures derived from pack prices; carried through as-is.
- Dates in the exports are inconsistent (Dec 2025 in dealer screens, Nov 2026 in
  order/merge screens). Both are kept verbatim rather than normalised.
