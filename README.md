# TreatMode — Budget-Safe Group Treats

A mobile-first React + Vite + Tailwind prototype concept for Swiggy aimed at Indian college students. No backend, no login, no real payments — all state stays in the browser.

## Run locally

```bash
npm install
npm run dev
```

## Key features

- **Host Setup:** Set host name, occasion, total budget (₹), headcount (with optional host inclusion), Veg/Non-Veg/Both preference, and Delivery or Dine Out mode. Shows exact per-head food limit after reserving fees & GST.
- **Budget Guard (`src/config/pricing.js`):** Single source of truth for assumed fees (`₹39` delivery, `₹6` platform, `₹15` packaging) and `5% GST` (rounded up conservatively). Mathematically guarantees `Host Total <= Budget` even on odd rupee amounts.
- **Invite:** Mock share link, copyable WhatsApp message preview, quick craving mood selector, and **Join as friend**.
- **Friend View & Suggested Combos:** Filtered menu with sticky remaining per-head bar, disabled items when over limit, and 3 rule-based combos generated locally with zero API keys (`src/utils/combos.js`).
- **Split Extra:** Friends can toggle Split Extra to pick above their limit, see the extra including 5% GST as **"You pay ₹X"**, and pay via a simulated UPI modal. The host's total never exceeds the budget.
- **Host Dashboard:** Live picked vs waiting status, total vs budget progress bar, **"Add sample friends"** demo button, nudge button, and a **Leftover Pool Surprise** add-on.
- **Dine Out Option:** 3 mock restaurants that fit your budget with a mock table booking flow.
- **Confirm & Treat Card:** Itemised bill, fees, taxes, amount saved under budget, simulated success tracker, and a celebratory **Treat Card** with downloadable PNG export and copyable caption.
- **Swiggy Data Adapter (`src/services/swiggy.js`):** Exports `searchRestaurants`, `getMenu`, `placeOrder`, and `bookTable` so real Swiggy MCP calls can replace mocks later.

> All restaurants, menus, prices, and payments are simulated locally. Do not use Swiggy's logo.
