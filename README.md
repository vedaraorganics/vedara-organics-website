# Vedara Organics — Website

Compact premium multi-page static website. Moksh website se bilkul alag system/folder.
Banayi: 26 Dec 2026. Plan: ../WEBSITE-PREPARATION-PLAN.md | Details: ../VEDARA-ORGANICS-DETAILS.md

## Pages (13)
Home, Shop, 3 Product pages (FIT Shape / Musli Gold / Pure Ashwagandha),
About, Blog + 3 blog posts, FAQ, Contact, Policies. Sitemap + robots ready.

## Order system (Phase 1)
Product page form → WhatsApp order message (+91 70276 90991).
Prices invent nahi ki gayi — "Price WhatsApp par confirm karein" likha hai.
UPI / COD order confirm karte time.

## GitHub par daalna (Moksh jaisa system)
1. GitHub par naya repo banao: `vedara-organics-website` (public, GitHub Pages ke liye)
2. Is folder ki saari files repo root mein push karo
3. Settings → Pages → Branch: main → Save
4. Domain confirm karke (vedaraorganics.com vs label wala vedareorganics.com)
   CNAME file + DNS lagao, sitemap/robots mein domain update karo

## Launch se pehle Sagar se confirm
- [ ] Domain spelling final
- [ ] Teeno products ki price/MRP (phir price block add hoga)
- [ ] Ingredients mg ke saath, capsule strength
- [ ] Real product photos (abhi AI renders hain, optimized karke lagaye hain)
- [ ] Logo transparent PNG (abhi 🌿 leaf + text logo hai)
- [ ] Delivery areas / charge / return policy final

## Rebuild
`python3 ../build_website.py` — saari pages dobara generate ho jayengi.
Images assets/ mein optimized (1000px, ~25-60KB each). Total site ~480KB.
