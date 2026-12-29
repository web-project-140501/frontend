# Design

The current look is temporary. We work with it now and can still change it, even at the
end of the project. See `dev.md`.

## Current look

Calm and simple. New pages should look like the home page.

- **Colors**: turquoise for main actions, light turquoise for other buttons, light blue for
  discounts and counts, navy text, and white cards on a very light gray page. The values are
  in `src/index.css`
- **Status colors**: green for success, yellow for warnings, red for errors and deleting
- **Header**: a white bar with the logo, search, account and cart, and a turquoise menu under
  it. It stays at the top, and the menu hides when scrolling down
- **Product card**: white with a thin border and round corners. It has a picture, its colors as
  overlapping circles, title, seller, rating, and the price on the left with a discount badge.
  Discounted products also have a «فروش ویژه» badge on the picture. The whole card opens the
  product page. Its only button is a heart for the wishlist, which appears on hover, and always
  shows on touch screens and for saved products
- **Tables**: white with round corners and thin lines between the rows
- **Seller and admin panels**, not built yet: a side menu, then a title and a table or form

## Design choices

### Styling

- `src/index.css` holds only shared styles: colors, spacing, reset and base styles
- Use its variables, such as `var(--color-primary)` and `var(--space-4)`, instead of typing
  values again
- Button heights are `--control-small`, `--control-medium` (most buttons) and `--control-large`
  (the header)
- Each component has its own CSS Module next to it, used as `className={styles.button}`
- Class names are camelCase: `.skipLink`
- Text on the primary color uses `--color-on-primary`
- Text must be easy to read on its background: contrast of at least 4.5 to 1

### Layout

- Right-to-left: use `margin-inline-start`, `padding-inline-end` and `text-align: start`, not
  left and right
- Design the phone size first, then the wide size
- TBD: Product lists show two cards per row on a phone and four on a wide screen.

### Assets

- All assets, including the mock images: `public/`
- Font: Vazirmatn, the regular version, not Soft, stored in `public/fonts`
- Money: `<Toman amount={390000} />` shows the amount with the toman symbol. Do not type «تومان»,
  except where only text works, such as an `aria-label`
- Icons: `lucide-react`. An icon without text needs an `aria-label`
- Icon sizes, such as `<Truck size={18} />`:
  - 16: small controls and icons next to small text, such as plus, minus and timeline steps
  - 18: most buttons and inputs, such as search, the wishlist heart and page arrows
  - 20: the header, alerts, toasts and closing a dialog
  - 24: the stars for choosing a rating

## Behaviour

- Every page works on a phone and with only a keyboard.
- Every page that loads data has loading, empty and error states.
- A guest can add to the cart, but must sign in to check out, like in real shops.
- After sign-in, the guest cart is added to the customer's cart, up to the stock,
  and then cleared.
- Products are added to the cart from their own page, not from the card.
- Destructive actions need a confirmation dialog.
- Every admin change needs a short reason and is saved in the history.
- Error messages say what happened and what to do next, near the related field.

## Components

Some are built and some will be built progressively.

### Basic components

- [x] Button
- [x] ButtonLink
- [x] ButtonGroup
- [x] Input
- [x] Textarea
- [x] Select
- [x] Field
- [x] Table
- [x] Badge
- [x] Spinner
- [x] EmptyState
- [x] ErrorState
- [x] ConfirmDialog
- [x] RadioGroup
- [x] QuantityInput
- [x] Card
- [x] FileInput
- [x] Alert
- [x] Pagination
- [x] Timeline
- [x] Rating
- [x] Toman
- [x] Checkbox (optional)
- [x] Dialog (optional)
- [ ] Tabs (optional)
- [x] Skeleton (optional)
- [x] Toast (optional)
- [x] Switch (optional)
- [x] Slider (optional)
- [ ] ActionMenu (optional)
- [ ] Toggle (optional)
- [ ] ToggleGroup (optional)
- [x] DatePicker (optional)
- [ ] Combobox (optional)
- [x] Avatar (optional)
- [ ] Separator (optional)
- [x] Progress (optional)
- [x] Chart (optional)
- [x] Carousel (optional)
- [ ] AspectRatio (optional)
- [x] Tooltip (optional)
- [ ] Drawer (optional)
- [ ] Popover (optional)
- [ ] DropdownMenu (optional)
- [ ] Breadcrumbs (optional)
- [ ] Accordion (optional)
- [x] Sidebar (optional)
