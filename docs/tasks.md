# Tasks

Who does what in phase 1. All three agreed on this division on 5 Dey.
Dates, branches and merge times are in `schedule.md`.

- The person is the owner, not the letter: `M5` belongs to Arman.
- Work only on your own tasks. If you need a change in another person's task, ask them.
- The points come from the spec.
- A new task gets the next free number of its owner, such as A13. Old numbers are never
  used again.
- The task number never changes. It goes in every commit, such as `(S4)`.
- When a task is finished, change its status to `Done` in the same PR.
  Change only the rows of your own tasks.

## Arman (آرمان)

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

The base already has a simple version of A5 and A7. Complete them against the spec.

## Sina (سینا)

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

S4 has two functions, `createOrder` and `payOrder`, as `conventions.md` explains. In phase 1
the stock goes down after the payment.

S4 also includes one small shared function that adds a notification. Maryam uses it in
M2, so it must be merged together with S4.

## Maryam (مریم)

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

- M6 only manages campaigns. They do not change the price in the shop.
- M7 also includes one small function that saves an admin change with its reason.
  M4, M5 and M6 use it, so build it first.
- M1 also includes the shared layout of the seller and admin panels. Arman uses it in M5.

## Shared

350 points of the spec are for responsive pages, accessibility, and loading, empty and
error states. Everyone does this in their own pages.
