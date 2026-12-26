# Conventions

## Folders

```
src/
  app/          routes, layout, providers
  features/     auth, products, cart, checkout, account,
                returns, tickets, seller, admin
  shared/       ui, utils, and later hooks, types, mock data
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

- No comments in the code, including CSS, tests and config.
- The only exception is utility functions in `utils/`.
- If code needs explaining, use clearer names or smaller functions.

## Data

- Components never touch `localStorage`. They use hooks such as `useCart()`.
- Hooks use TanStack Query and call async functions from the feature's `*Api.ts`.
- `*Api.ts` uses `readStorage` and `writeStorage` now, and Django in phase 2.
- After a change, invalidate the query keys it affects.
- Every page that loads data handles loading, empty and error states.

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
- Branches: `feat/cart-coupon`, `fix/login-error`.
- Open a small PR. It needs one approval, then squash merge.
- Before a PR: `npm run lint`, `npm test`, `npm run build`.
- Commits and PR titles: `feat:`, `fix:`, `docs:`, `chore:`, `test:`.

no comments in the entire code unless for util functions