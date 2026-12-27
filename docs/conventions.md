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

- Only `*Api.ts` files read the mock data, the storage and the current user's id.
- An `id` is a text without meaning. Do not split it, sort by it or do math with it.
- For an upload the page gives the `File` to the function. Only the function changes it
  to a text for the storage.

`productsApi.ts` and `cartApi.ts` are examples of these rules.

### Who owns which data

Each kind of data has one storage key, used by every `*Api.ts` that needs it. With two
different keys, the change of one person never shows up for the others.

| Data | Storage key | Changed by | Also read by |
|---|---|---|---|
| Users | `users` | Arman (register and admin), Sina (profile), Maryam (M4 makes a user a seller) | |
| Seller applications | `seller_applications` | Maryam | |
| Products | `products` | Maryam, Sina lowers the stock after an order, Arman removes a reported product | Arman |
| Categories | `categories` | Arman | Maryam |
| Cart | `cart-guest`, `cart-<user id>` | Sina, through `cartApi.ts` | Arman |
| Addresses | `addresses` | Sina | |
| Wishlist | `wishlist` | Sina | Arman |
| Orders | `orders` | Sina creates, Maryam changes the package status | |
| Discount codes | `discount_codes` | Maryam | Sina |
| Campaigns | `campaigns` | Maryam | Arman, Sina |
| Reviews | `reviews` | Sina | Arman |
| Questions | `questions` | Arman asks, Maryam answers | |
| Product reports | `product_reports` | Arman | |
| Returns | `return_requests` | Maryam | |
| Tickets | `tickets` | Maryam | |
| Notifications | `notifications` | Each person, for the events of their part, through the function from S4 | Sina |
| Admin history | `admin_events` | Maryam, and Arman in M5, through the function from M7 | |

When two people use the same data, each one writes functions in the `*Api.ts` of their
own feature, with the same storage key. The query key is the name of the data, such as `['products']`, and
everyone uses the same one.

After changing the shape of any data, use the reset button in the footer. The browser
still has the old data.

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

- Branches, merging and conflicts: `workflow.md`.
- Never push directly to `main`.
- Keep commits small, one change each.
- Commits and PR titles start with `feat:`, `fix:`, `docs:`, `chore:` or `test:`, and end
  with the task number, such as `(S4)`. The exact form is in `workflow.md`.
