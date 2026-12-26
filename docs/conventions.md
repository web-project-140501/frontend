# Conventions

## Folders

```
src/
  app/          routes, layout, providers
  features/     auth, products, cart, checkout, account,
                returns, tickets, seller, admin
  shared/       ui, utils, types, mock data
tests/          same feature names as src/features
docs/plans/     AI work plans
```

- Each feature holds its own pages, components, hooks and data functions.
- `shared` never imports from `features` or `app`.
- A component goes in `shared/ui` only if a different app could use it unchanged.
  Otherwise it stays in its feature until a second feature needs to own it too.
- A feature may use another feature's component, such as `ProductCard`.
- Tell the team before changing anything in `shared`.
- Import across folders with `@/`, for example `@/shared/ui/Button`.

## Names

| What | Example |
|---|---|
| Component file | `ProductCard.tsx` |
| Component styles | `ProductCard.module.css`, next to the component |
| Page | `CartPage.tsx` |
| Hook | `useCart.ts` |
| Data functions | `cartApi.ts` |
| Other files | `formatPrice.ts` |
| Test | `tests/cart/CartPage.test.tsx` |

Use named exports. Letter case matters: the Cloudflare build runs on Linux.

## Comments

- Add a short comment where it helps the reader: what a function or section does,
  or why it works that way.
- Do not repeat what the code already says, and do not comment every line.
- Try clearer names and smaller functions first.
- Write comments in English and update them with the code.

## Data

- Components never touch `localStorage`. They use hooks such as `useCart()`.
- Hooks use TanStack Query and call async functions from the feature's `*Api.ts`.
- `*Api.ts` uses `readStorage` and `writeStorage` now, and Django in phase 2.
- After a change, invalidate the query keys it affects.
- Every page that loads data handles loading, empty and error states.
- Shared types live in `src/shared/types`. Do not use `any`.
- Field names are `snake_case`, the same as the Django API will send.
- Store money as an integer in toman and dates as ISO strings. Format them in
  Persian only when showing them.
- A cart item points to a product variant, because each variant has its own price
  and stock.
- Statuses of orders, packages and returns come from one shared list.
- Order totals are calculated in one function. The server does this in phase 2.
- Uploaded images have a type and size limit, because `localStorage` is small.

## Behaviour

- A guest can add to the cart, but must sign in to check out.
- After sign-in, the guest cart is added to the customer's cart, up to the stock,
  and then cleared.
- A product with several variants opens its page to choose one. It is not added
  from the card.
- Destructive actions need a confirmation dialog.
- Every admin change needs a short reason and is saved in the history.
- Error messages say what happened and what to do next, near the related field.

## Styling

- Each component has its own CSS Module next to it:
  `import styles from './Button.module.css'`, then `className={styles.button}`.
- `src/index.css` is the shared main file: colors, spacing, reset and base
  styles only.
- Use its variables, such as `var(--color-primary)` and `var(--space-4)`,
  instead of typing colors again.
- Class names are camelCase: `.skipLink`.
- The site is right-to-left: use `margin-inline-start`, `padding-inline-end`
  and `text-align: start`, not left and right.
- Everything must work on a phone and with only a keyboard.

## Tests

- Test what the user sees and does, not component internals.
- Find elements by role or label.
- For an important bug, write a failing test first, then fix it.

## Git

- Never push directly to `main`.
- One branch per task, from the latest `main`: `feat/cart-coupon`, `fix/login-error`.
- Merge a branch within one day. Split the task if it takes longer.
- Keep commits small, one change each.
- Put the task number in the PR title: `feat: add cart coupon (S5)`.
- Before merging, bring the latest `main` into the branch and fix conflicts there.
- Open a small PR. It needs one approval, then use a merge commit, not squash.
- Reviewers: Sina for Arman, Maryam for Sina, Arman for Maryam. If there is no
  answer in 6 hours, the third person reviews.
- Change `shared`, routes or `index.css` in a small separate PR.
- Before a PR: `npm run lint`, `npm test`, `npm run build`.
- Commits and PR titles: `feat:`, `fix:`, `docs:`, `chore:`, `test:`.
