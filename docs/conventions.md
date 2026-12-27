# Conventions

## Folders

```
src/
  app/          routes, layout, providers
  features/     auth, products, cart, checkout, account,
                returns, tickets, seller, admin
  shared/       ui, hooks, utils, types, mock data
tests/          same feature names as src/features
docs/plans/     AI work plans
```

- Each feature holds its own pages, components, hooks and data functions:

```
features/cart/
  api/          cartApi.ts, useCart.ts
  components/   CartLink.tsx
  hooks/        only hooks that do not load data
  utils/        small helper functions
  CartPage.tsx
```

- Pages stay in the root of the feature. Create only the folders the feature needs.
- `shared` never imports from `features` or `app`.
- A component goes in `shared/ui` only if a different app could use it unchanged.
  Otherwise it stays in its feature until a second feature needs to own it too.
- A hook goes in `shared/hooks` only if a different app could use it unchanged.
  Data hooks such as `useCart` stay in the `api` folder of their feature, next to their
  `*Api.ts`. Other hooks of a feature go in its `hooks` folder.
- A feature may use another feature's component, such as `ProductCard`.
- Import across folders with `@/`, for example `@/shared/ui/Button`.
- Do not add a library unless the team has agreed.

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
- No outside code references are allowed.

## Data

- Only `*Api.ts` files read the mock data, the storage and the current user's id.
  Components use hooks such as `useCart()`.
- Hooks use TanStack Query and call async functions from the feature's `*Api.ts`.
- `*Api.ts` uses `readStorage` and `writeStorage`.
- After a change, invalidate the query keys it affects.
- Shared types live in `src/shared/types`. Do not use `any`.
- Field names are `snake_case`, the same as the Django API will send.
- Store money as an integer in toman and dates as ISO strings. Format them in
  Persian only when showing them.
- A cart item points to a product variant, because each variant has its own price
  and stock.
- Statuses of orders, packages and returns come from one shared list.
- Order totals are calculated in one function.
- Uploaded images have a type and size limit, because `localStorage` is small.

### Ready for phase 2

In phase 2 we replace only the bodies of the functions in `*Api.ts` with calls to Django.
Pages and hooks must not need a change. These rules make that possible:

1. **Long lists**: functions for products, orders and tickets take the filters, the order
   and the page, and return `{ count, results }` (`Page<T>`). The page never filters or
   sorts the list itself. In phase 1 use `paginate()`. The filters are also in the query
   key, such as `['products', filters]`.
2. **Complete answers**: a function returns everything the page shows. For example
   `getCart()` returns the title, price and stock too. A page never searches another list
   to find a name or a price.
3. **Business rules stay in `*Api.ts`**: totals, discount checks, stock changes,
   notifications and admin history are done inside the function, not in a page or a hook.
   In phase 2 the server does them.
4. **Order and payment are separate**: `createOrder({ address_id, shipping_method,
   discount_code })` makes an order that waits for payment, then `payOrder(orderId)` pays
   it. The page never sends a price or a total. The button is disabled while it is sending,
   so one order is not made twice.
5. **One shape for errors**: `*Api.ts` throws only `ApiError`, with a message and
   `fieldErrors` for the fields of a form.
6. **The future address**: write it above each function, such as
   `// Phase 2: POST /api/orders/`.

Also:

- An `id` is a text without meaning. Do not split it, sort by it or do math with it.
- For an upload the page gives the `File` to the function. Only the function changes it
  to a text for the storage.

`productsApi.ts` and `cartApi.ts` are examples of these rules.

### Storage keys

- Each kind of data has one storage key, listed with its owners in `plan.md`. With two
  different keys, the change of one person never shows up for the others.
- When two people use the same data, each one writes functions in the `*Api.ts` of their own
  feature, with the same storage key.
- The query key is the name of the data, such as `['products']`, and everyone uses the same one.
- After changing the shape of any data, use the reset button in the footer. The browser still
  has the old data.

## Tests

- Test the important behaviour of each task: what the user sees and does, not component
  internals.
- Never delete or weaken a test or a lint rule to make a check pass.
- Find elements by role or label.
- For an important bug, write a failing test first, then fix it.
