# Plan

Who does what in phase 1, and when. How to branch, merge and tag is in `workflow.md`.

- We build a general shop: mobile, audio, clothing and home. This shows both color and size.
  No kind of product gets special fields.
- The person is the owner, not the letter: `M5` belongs to Arman.
- A task number never changes and is never used again. A new task gets the next free number
  of its owner, such as A13.
- When a task is finished, change its status to `Done` in the same PR. Change only your own rows.

## Tasks

The points come from the spec. All three agreed on this division on 5 Dey.
Everyone does these in their own part: responsive pages, accessibility, and loading, empty and
error states (350), clean code (400) and tests (250).

### Arman (آرمان)

The base, sign-in, products and one part of the admin panel.
Points: 1050, plus the `M5` part of the 600 points for the panels.

| Task | What the user gets | Status |
|---|---|---|
| A1 Data model and mock data | One shape for products, orders and users, with sample data | Done |
| A2 Routes and roles | A route for every page, demo accounts, panels limited by role | Done |
| A3 Shared components | Select, Textarea, Table, ConfirmDialog, ErrorState | Done |
| A4 Rules and checks | These documents, and automatic checks on each PR | Done |
| A5 Sign in and register | Name, email and password, with a clear error next to the field | To do |
| A6 Forgot password | A request form and a result message, with mock data | To do |
| A7 Home page | Suggested products, main categories and new products | To do |
| A8 Product list | Search by name, category and price filters, sorting, empty state | To do |
| A9 Compare | Up to four products side by side: price, variants and stock | To do |
| A10 Product details | Pictures, price, description, seller. Price and stock follow the variant | To do |
| A11 Add to cart | The button works only with a valid choice and enough stock | To do |
| A12 Reviews and questions | Show reviews and rating, ask a question, see the seller's answer | To do |
| M5 Users, categories, reported products | Three admin pages, and the report button on the product page | To do |

- A5, A7: the base has a simple version. Complete them against the spec.

### Sina (سینا)

The cart, checkout and the customer account. Points: 1000.

| Task | What the user gets | Status |
|---|---|---|
| S1 Cart | Change the quantity, remove items, group by seller, respect the stock | To do |
| S2 Totals | Products, discount, shipping and the final total | To do |
| S3 Discount code | Apply a valid code, and a clear message for an invalid one | To do |
| S4 Checkout | Choose or add an address, unique order number, one package per seller | To do |
| S5 Order complete | Order summary, packages and the mock payment status | To do |
| S6 Profile and addresses | Edit the profile. Add, edit and delete addresses | To do |
| S7 Orders | List of orders, and details with items, total and status | To do |
| S8 Package timeline | The status changes of each package | To do |
| S9 Notifications | Unread ones, low stock and order status, apart from the seen ones | To do |
| S10 Wishlist and review | Add and remove favourites. Review only a delivered order | To do |

- S4: the stock goes down after the payment, in `payOrder`.
- S4 also includes a small shared function that adds a notification. M2 uses it.

### Maryam (مریم)

The seller panel, the rest of the admin panel, returns and tickets.
Points: 950, without the `M5` part.

| Task | What the user gets | Status |
|---|---|---|
| M1 Seller products | Add, edit and delete products with variants and stock | To do |
| M2 Seller orders and report | Package status, sales report, low stock and return status | To do |
| M3 Answer questions | See the questions of a product and answer them | To do |
| M4 Seller approval | A new seller applies. The admin accepts or rejects with a reason | To do |
| M6 Discount codes and campaigns | Create and edit codes and timed campaigns | To do |
| M7 Admin history | A short reason for each admin change, and a confirmation before deleting | To do |
| M8 Return request | Choose a delivered item, a reason and a picture | To do |
| M9 Return status | From the request to accepted, rejected or refunded | To do |
| M10 Tickets | List, create for an order, messages between customer, seller and admin | To do |

- M1 also includes the shared layout of the seller and admin panels. M5 uses it.
- M6 only manages campaigns. They do not change the price in the shop, because the phase 1
  spec asks only for the admin page.
- M7 also includes a small function that saves an admin change with its reason. M4, M5 and
  M6 use it, so build it first.

## Schedule

The deadline is 15 Dey. We finish on 14 Dey to leave one day for problems, and on 15 Dey we
only deliver, with no code changes. Feature branches start with `feat/`.

| Day | Arman | Sina | Maryam | Merge |
|---|---|---|---|---|
| 6 Dey, 27 Dec | `base`: merge it after the review | Review the base and run it | Review the base and run it | G0 |
| 7 Dey, 28 Dec | `arman-1`: A10, A11 | `sina-1`: S1, S2 | `maryam-1`: M7, M1 (layout, add, list) | |
| 8 Dey, 29 Dec | `arman-1`: A5, A7 | `sina-1`: S3, S6 | `maryam-1`: M1 (edit, delete), M4 | G1 |
| 9 Dey, 30 Dec | `arman-2`: A8 | `S4-order`: S4 | `maryam-2`: M6 | G2 |
| 10 Dey, 31 Dec | `arman-2`: A9, A6 | `sina-2`: S5, S7 | `maryam-2`: M2 | G3 |
| 11 Dey, 1 Jan | `A12-questions`: A12 | `sina-3`: S8, S10 | `maryam-3`: M8, M9 | G4 |
| 12 Dey, 2 Jan | `arman-3`: M5 | `sina-3`: S9 | `maryam-3`: M10, M3 | G5 |
| 13 Dey, 3 Jan | Bugs in the shopping path, README | Bugs, all pages on a phone | Bugs, keyboard, empty and error states | Fixes |
| 14 Dey, 4 Jan | Final version, practice | Final version, practice | Final version, practice | G6 at 18:00 |

Maryam brings the new `main` into `feat/maryam-2` on the morning of 10 Dey, to get S4, and
into `feat/maryam-3` on the morning of 12 Dey, to get A12.

### Merge points

The dates can move. The numbers and their order never change.

| Number | What is merged | Who, in merge order | Rule |
|---|---|---|---|
| G0 | The base | Arman | Before it, nobody starts a task |
| G1 | Checkpoint 1 | Arman, Sina, Maryam | Before it, nobody starts A8, S4, M6 or later tasks. S4 needs the cart and addresses |
| G2 | S4 only | Sina | If it is late, M2 continues with mock data |
| G3 | Checkpoint 2 | Sina, Maryam, Arman | Before it, nobody starts A12, S8, S10, M8 or later tasks. They need a delivered order |
| G4 | A12 only | Arman | If it is late, M3 continues with mock data |
| G5 | Checkpoint 3 | Maryam, Arman, Sina | After it, nobody adds a feature |
| G6 | Final version | All, Arman last | |

- The last person usually gets the most conflicts, so it changes each time.
- Right after G0, Arman sets up GitHub: `main` accepts only a PR with one approval and passed
  checks, and only merge commits.

### Checkpoint tests

Press the reset button in the footer first.

**G1**

- [ ] Changing the variant changes the price and the stock
- [ ] Items of two sellers are grouped in the cart and the total is correct
- [ ] A valid and an expired discount code both behave correctly
- [ ] A guest adds a product, registers and keeps the cart
- [ ] A seller adds a product and it shows on the home page
- [ ] The admin rejects a seller and the reason shows in the history

**G3**

- [ ] Search and filters find the product
- [ ] Buying from two sellers makes one order with two packages
- [ ] The stock goes down after the payment
- [ ] A discount code made by the admin works in the cart
- [ ] A seller sees only their own package and marks it as delivered
- [ ] The customer sees the new status in the orders

**G5**

- [ ] The package timeline shows every change
- [ ] A customer's review shows on the product page
- [ ] A customer's question shows with the seller's answer
- [ ] A return goes from the request to the refund
- [ ] A product is reported and the admin handles it
- [ ] All three roles write in one ticket
- [ ] A new notification arrives and can be marked as seen

**G6**

- [ ] At least 10 tests cover the important behaviour
- [ ] The project installs and runs from zero on another computer
- [ ] Each person explains another person's part and makes one small live change

### Early or late

- Early: if all three are ready, hold the checkpoint sooner. If only you are ready, open your
  PR and help the others.
- Late: merge only the finished part. The rest moves to the next merge point, and its PR title
  uses that number.
- A late task does not stop a checkpoint if nobody needs it in the next stage and all three
  agree.
- If someone cannot work for a day or more, the group gives the task to another person.
- Whoever has less work left helps. 13 Dey is also for catching up.
- When a date or owner changes, update this file and tell the group.

## Shared work

### Data owners

How to use the storage keys is in `conventions.md`.

| Data | Storage key | Changed by | Also read by |
|---|---|---|---|
| Users | `users` | Arman (register and admin), Sina (profile), Maryam (M4 makes a user a seller) | |
| Seller applications | `seller_applications` | Maryam | |
| Products | `products` | Maryam, Sina lowers the stock after a payment, Arman removes a reported product | Arman |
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

### Small parts in another person's page

Build the part as a component in your own feature. Then tell the page owner and add only that
one line to the page, in your own branch.

| Who and task | What | Page | Page owner |
|---|---|---|---|
| Sina, S10 | Wishlist button | `ProductCard`, `ProductPage` | Arman |
| Sina, S9 | Notifications link with the unread count | `Header` | Shared |
| Maryam, M8 | Return button for a delivered item | `OrderPage` | Sina |
| Maryam, M10 | New ticket button for the order | `OrderPage` | Sina |
| Maryam, M9 and M10 | Links to returns and tickets | `AccountPage` | Sina |
