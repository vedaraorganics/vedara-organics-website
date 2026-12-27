# Vedara Organics — Website

Compact premium multi-page static website. Moksh website se bilkul alag system/folder.
Banayi: 26 Dec 2026. Plan: ../WEBSITE-PREPARATION-PLAN.md | Details: ../VEDARA-ORGANICS-DETAILS.md

## Pages (13)
Home, Shop, 3 Product pages (FIT Shape / Musli Gold / Pure Ashwagandha),
About, Blog + 3 blog posts, FAQ, Contact, Policies. Sitemap + robots ready.

## Order system (Phase 1)
Header cart + customer profile icons on every page. Cart supports products, packs and combos, quantity changes, UPI/COD delivery calculation and WhatsApp checkout (+91 70276 90991). Profile details and cart are saved only in the customer browser for faster checkout; product-page direct WhatsApp ordering remains available.
Prices fixed (Sagar, 26 Dec 2026): Ashwagandha ₹449 (MRP ₹799), Musli Gold ₹649 (MRP ₹1,099),
FIT Shape ₹549 (MRP ₹999). Packs: Ashwa 2=₹799/3=₹1,099, Musli 2=₹1,199/3=₹1,699, FIT 2=₹999/3=₹1,399.
Combos: FIT+Ashwa ₹899, Ashwa+Musli ₹999, Complete Routine ₹1,499.
Delivery: prepaid (UPI) FREE; COD ₹79 below ₹999, FREE on ₹999+.

## Live
- Repo: https://github.com/vedaraorganics/vedara-organics-website (account: vedaraorganics)
- Site: https://vedaraorganics.github.io/vedara-organics-website/ (GitHub Pages, branch main)
- Images `assets/images.js` mein base64 embed hain (connector binary JPG nahi leta);
  asal JPGs local `website/assets/` mein hain, repo mein nahi.
- Push source folder: `../website-deploy/` (build ke baad website/ se sync, JPG exclude)
- Domain confirm karke (vedaraorganics.com vs label wala vedareorganics.com)
  CNAME + DNS lagao, build_website.py mein BASE badlo, sitemap/robots auto update honge

## Launch se pehle Sagar se confirm
- [ ] Domain spelling final
- [x] Teeno products ki price/MRP — fixed aur website par live (26 Dec 2026)
- [ ] Ingredients mg ke saath, capsule strength
- [ ] Real product photos (abhi AI renders hain, optimized karke lagaye hain)
- [ ] Logo transparent PNG (abhi 🌿 leaf + text logo hai)
- [ ] Delivery areas/time final (charge policy live: prepaid free, COD ₹79 <₹999, free ₹999+)

## Rebuild
`python3 ../build_website.py` — saari pages dobara generate ho jayengi.
Images assets/ mein optimized (1000px, ~25-60KB each). Total site ~480KB.
