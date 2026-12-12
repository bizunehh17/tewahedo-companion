# Hibre Shop launch operations

Current deployment: static GitHub Pages, six retailer book listings, saved shopping list in localStorage (not a transaction), product and seller catalog scaffolding. No live inventory synchronization, accounts, orders or payment processing. Future product records: id, category, title, description, sellerId, status, currency USD, priceCents, stock, checkoutUrl. Owner must verify current inventory and approve hosted link before making a product active. Checkout is per product; merchant provider handles payment, tax and shipping as configured. Do not publish customer data, API secrets or private order exports in this public repo.

## Launch requirements
1. Obtain original cover images and exact ASIN/ISBN links from author KDP dashboard. Confirm edition, price and rights. Do not distribute paid full text.
2. Set up Stripe or PayPal business merchant account, confirm fees, returns, privacy and shipping terms; create per-product payment links. Keep checkout disabled until verified. Use hosted dashboard for orders, refunds and tracking; do not treat clicks as sales.
3. For combined cart checkout, stock reservations, customer accounts, multi-seller payouts and automated tracking, deploy authenticated backend and verified payment webhooks with server-controlled prices, database, role authorization, idempotency, and audit logging. Not implemented in static site. Start with single seller. Do not expose administrative functions publicly.
4. Review applicable tax, consumer and marketplace obligations and native app store rules before any launch. No App Store publication.
