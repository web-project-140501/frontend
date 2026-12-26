# Design

The current look is temporary. We work with it now and can still change it, even at the
end of the project. See `decisions.md`.

![Sample of the home page, the phone size and a panel](design-sample.png)

The picture is a sample. New pages, tables and panels should look like it.

## To change the look later

| What | Where |
|---|---|
| Colors, spacing, corners, shadow | The variables in `src/index.css` |
| Logo | `public/beloma-v8-right-angle.svg` and `public/beloma-logo-no-kasra.svg`, used in `src/app/Header.tsx` |
| Browser tab icon | `public/favicon.svg` |
| Name | `index.html`, `src/app/Header.tsx`, `src/features/products/HomePage.tsx` |
| Product pictures | `public/product-images/`. They have their own colors inside |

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
- One primary color for main actions, with `--color-on-primary` for the text on it.
- The accent color is for discounts and counts.
- Text must be easy to read on its background: contrast of at least 4.5 to 1.
- Icons: `lucide-react`. An icon without text needs an `aria-label`.

## Layout

- Right-to-left. Design the phone size first, then the wide size.
- Product lists show two cards per row on a phone and four on a wide screen.
- Each page has one clear title and one main action.
- Seller and admin pages share one layout: a menu, a title and a table or form.
- New pages copy the look of the reference pages.

## Components

Ready: Button, ButtonLink, Input, Select, Textarea, Table, Badge, Spinner, EmptyState,
ErrorState, ConfirmDialog, Price, ProductCard.

Later, when a page needs it: Checkbox, RadioGroup, QuantityInput, FileInput, Alert,
Card, Tabs, Pagination, Breadcrumbs, Timeline, Rating, CategoryCard, VariantPicker,
ImageGallery.
