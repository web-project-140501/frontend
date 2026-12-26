# Design

The name, logo and colors are not final. Their values live in one place, so they
can change without touching the pages. See `decisions.md`.

## To fill in

Do not delete a line before it is done.

- [ ] Final name and logo
- [ ] Final colors: primary, accent, background, text
- [ ] Page style
- [ ] Title sizes and text sizes
- [ ] Reference page 1: home
- [ ] Reference page 2: product list
- [ ] Reference page 3: seller products
- [ ] Real product images

## Basics

- Colors, spacing and corner sizes: the variables in `src/index.css`.
- Font: Vazirmatn Soft, stored in `public/fonts`.
- One primary color for main actions. The accent color is for discounts and counts.
- Text must be easy to read on its background: contrast of at least 4.5 to 1.
- Icons: `lucide-react`. An icon without text needs an `aria-label`.

## Layout

- Right-to-left. Design the phone size first, then the wide size.
- Product lists show two cards per row on a phone and four on a wide screen.
- Each page has one clear title and one main action.
- Seller and admin pages share one layout: a menu, a title and a table or form.
- New pages copy the look of the reference pages.

## Components

Ready: Button, ButtonLink, Input, Badge, Spinner, EmptyState, Price, ProductCard.

Needed first: Textarea, Select, Dialog, Table, ErrorState.

Later, when a page needs it: Checkbox, RadioGroup, QuantityInput, FileInput, Alert,
Card, Tabs, Pagination, Breadcrumbs, Timeline, Rating, CategoryCard, VariantPicker,
ImageGallery.
