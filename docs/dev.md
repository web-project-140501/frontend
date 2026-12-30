## Open

Not decided yet. Use the "for now" value until the team agrees, then write the decision in the
right file and remove it here. Names and dates are proposals.

- [ ] **Name and logo** (Arman: name, Sina: logo, by 13 Dey): Beloma, or a name from the poll. The logo is drawn after the name is chosen. For now: Beloma, with its logo in the primary color.
- [ ] **Colors** (Arman, by 13 Dey): primary, accent, background and text. Turquoise (palettes 1 to 8) or coral? Possible candidates: cobalt `#2348e0` for main actions with aqua `#5fd6cf` as the accent. For now: turquoise and navy, palette 1, in `src/index.css`.
- [ ] **Page style** (Sina, by 13 Dey): one of styles 1 to 4. For now: the current look in `design.md`.
- [ ] **Title and text sizes**: one fixed set of sizes for all pages.
- [ ] **Reference pages** (all, by 8 Dey): finished pages that the others copy the look from: home, product list and seller products. For now: the home page.
- [ ] **Product images**: real pictures to replace the mock ones in `public/`.
- [ ] **Schedule** (all, in the base PR): keep the one in `plan.md`, or move a day. For now: keep it. Arman approved it.
- [ ] **Prettier** (all, in the base PR): keep it for formatting, or remove it. For now: installed.
- [ ] **Variant options** (all): each variant stores its choices, such as `options: { color: 'مشکی', size: 'XL' }`, and keeps `name`. The types and their order are in `src/shared/types/options.ts`. The first is the main choice, and each next row shows only what exists for the rows above it. The seller form saves `options` and checks that all variants have the same types, no two are alike, and each color is in the product's colors. In phase 2 Django does this. For now: optional, and without them the page lists the full names.
- [ ] **New variant types** (all): should sellers be able to create their own types, such as storage or RAM, or do we only add them to `src/shared/types/options.ts`? Own types also need a rule for their names and order, and a change in the data model. For now: only color and size. For anything else, the seller leaves both empty and writes it in the variant name.
- [ ] **Shipping price** (all): the spec gives none. Suggested: regular post costs 60,000 toman for each seller and is free when the items of that seller reach 2,000,000, and express post always costs 90,000. For now: the cart shows regular post and the checkout offers both, with these prices in `src/features/cart/utils/totals.ts`.
- [ ] **Extra credit** (all): related products, live tracking and stock alerts. For now: not in phase 1, decide after it.

todo: domain models
perhaps we should have 2-3 types of product cards -> big and normal variants with variant level of details
we might add bigger variants of some components later on
some buttons should have symbol indication by their side
feat: transfer the guest basket after login or registration (A5)