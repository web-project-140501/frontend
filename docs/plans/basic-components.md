# Basic Components Plan

## Goal

Build the 8 remaining required (non-optional) basic components listed in `docs/design.md`, strictly one at a time with one clean commit per component:

1. RadioGroup
2. QuantityInput
3. Card
4. FileInput
5. Alert
6. Pagination
7. Timeline
8. Rating

## Shared Rules

- Location: `src/shared/ui/<Name>.tsx` and `src/shared/ui/<Name>.module.css` (named exports, TypeScript without `any`, camelCase CSS class names).
- Styling: only existing CSS variables from `src/index.css`, RTL logical properties (`inline-start`, `inline-end`, `block-start`, `block-end`, `text-align: start`), mobile-first responsive, calm white/bordered aesthetic.
- Focus styling: match existing `src/shared/ui/` components (such as `Button.module.css` and `Field.module.css`) without introducing conflicting custom `:focus-visible` outlines.
- Copy and digits: Persian UI copy, numbers formatted with `.toLocaleString('fa-IR')`.
- Icons: `lucide-react` only (`aria-hidden="true"` when decorative, `aria-label` when icon-only).
- Untouched files: `src/index.css`, `package.json`, `docs/plan.md`, and unrelated feature files.
- Showcase: add each component demo to `src/features/products/components/ComponentShowcase.tsx` and mark it `[x]` in `docs/design.md`.
- Tests: skip writing new unit test files in this PR; run the existing `npm test` suite for every component to verify nothing breaks.

---

## 1. RadioGroup

- **Props & API:**
  ```ts
  type RadioOption = {
    value: string
    label: string
    description?: string
    disabled?: boolean
  }

  type RadioGroupProps = {
    label: string
    name?: string
    options: RadioOption[]
    value?: string
    defaultValue?: string
    onChange?: (value: string) => void
    error?: string
    disabled?: boolean
    className?: string
  }
  ```
- **Behaviour & A11y:** Native `<fieldset>` + `<legend>` and `<input type="radio">` inside clickable `<label>` rows (`min-height: 2.75rem`, `accent-color: var(--color-primary)`). Native radios provide Tab entry and RTL-aware Arrow navigation. Sets `aria-invalid` on each radio and `aria-describedby` pointing to `${groupId}-error`. Supports controlled (`value` + `onChange`) and uncontrolled (`defaultValue` + `name`) usage.
- **Edge cases:** Group `disabled` disables the `<fieldset>`; individual `option.disabled` disables only that option; empty `options` renders legend only; unmatched `value` leaves all options unchecked; `error` renders inline text in `--color-danger`.
- **Showcase:** Shipping method selector (3 options with short descriptions, 1 disabled) and a second group demonstrating an error state.

## 2. QuantityInput

- **Props & API:**
  ```ts
  type QuantityInputProps = {
    value: number
    onChange: (value: number) => void
    label?: string
    min?: number
    max?: number
    disabled?: boolean
    error?: string
    id?: string
    className?: string
  }
  ```
  Defaults: `label = 'تعداد'`, `min = 1`.
- **Behaviour & A11y:** Uses `Field` (reusing `Field.module.css`) with `-` / `+` buttons (`Minus` / `Plus` from `lucide-react`, `aria-label="کاهش تعداد"` / `"افزایش تعداد"`, `min-height: 2.75rem`) flanking a native `<input type="number" inputMode="numeric">` (`role="spinbutton"`, native `ArrowUp`/`ArrowDown` stepping).
- **Edge cases:** Disables `-` at `min` and `+` at `max`; clamps manual input to `[min, max]` on blur/Enter; empty or non-numeric draft reverts to the previous valid `value` on blur; guards `max < min` with `Math.max(min, max)`; `disabled` disables input and buttons; `error` sets `aria-invalid` and `aria-describedby`.
- **Showcase:** Controlled quantity input (`min={1}`, `max={5}`), a disabled state, and an error state.

## 3. Card

- **Props & API:**
  ```ts
  type CardProps = ComponentProps<'div'> & {
    as?: 'div' | 'section' | 'article'
  }
  ```
  Default: `as = 'div'`.
- **Behaviour & A11y:** Minimal surface container using `--color-surface`, `1px solid var(--color-border)`, `--radius-card`, and responsive padding (`--space-4` mobile, `--space-6` above `40rem`). No forced `role` or heading level; callers pick `as` and supply headings/landmarks. Keyboard focus flows naturally through children.
- **Edge cases:** Empty `children` renders cleanly; custom `className` merges cleanly; `min-width: 0` avoids overflow inside flex/grid layouts on narrow screens.
- **Showcase:** An info card (heading, summary text, button) and a simple details card inside `.fields`.

## 4. FileInput

- **Props & API:**
  ```ts
  type FileInputProps = {
    label: string
    onFilesChange: (files: File[]) => void
    accept?: string
    multiple?: boolean
    maxSizeBytes?: number
    maxFiles?: number
    disabled?: boolean
    error?: string
    hint?: string
    id?: string
    name?: string
    className?: string
  }
  ```
- **Behaviour & A11y:** Uses `Field` with a native `<input type="file">` styled with an upload trigger (`Upload` icon from `lucide-react`). Passes `File[]` to `onFilesChange` (never data URLs). Lists selected file names (or «فایلی انتخاب نشده») with per-file remove buttons (`X` icon, `aria-label="حذف فایل <name>"`). Resets `input.value = ''` after changes so the same file can be re-selected.
- **Edge cases:** `disabled` disables input/trigger/remove buttons; cancelling the OS picker keeps current selection; rejects invalid MIME/extension against `accept`, files over `maxSizeBytes`, and counts over `maxFiles` with Persian inline errors (external `error` prop takes precedence); removing a file updates the list and clears internal error.
- **Showcase:** Single image upload (`accept="image/*"`, `maxSizeBytes={2 * 1024 * 1024}`, hint), multiple upload (`maxFiles={3}`), disabled state, and error state.

## 5. Alert

- **Props & API:**
  ```ts
  type AlertProps = {
    variant?: 'info' | 'success' | 'warning' | 'danger'
    title?: string
    onDismiss?: () => void
    className?: string
    children: ReactNode
  }
  ```
  Default: `variant = 'info'`.
- **Behaviour & A11y:** Maps `variant` to existing CSS variables (`info` → `--color-secondary` / `--color-primary` start border; `success` → `--color-success-surface` / `--color-success`; `warning` → `--color-warning-surface` / `--color-warning`; `danger` → `--color-danger-surface` / `--color-danger`). `lucide-react` icons are `aria-hidden="true"`. Uses `role="status"` for `info`/`success` and `role="alert"` for `warning`/`danger`. Optional dismiss button uses `X` icon with `aria-label="بستن پیام"`.
- **Edge cases:** Missing `title` aligns body with icon; long multiline text wraps cleanly on mobile; missing `onDismiss` omits the close button.
- **Showcase:** All 4 variants with Persian marketplace messages, plus one dismissible alert with a button to restore it.

## 6. Pagination

- **Props & API:**
  ```ts
  type PaginationProps = {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
    label?: string
    className?: string
  }
  ```
  Default: `label = 'صفحه‌بندی'`.
- **Behaviour & A11y:** `<nav aria-label={label}>` with a `<ul>` of `<button type="button">` items and `aria-current="page"` on the active page. RTL icons: `ChevronRight` for previous (`aria-label="صفحهٔ قبلی"`) and `ChevronLeft` for next (`aria-label="صفحهٔ بعدی"`). Formats digits in `fa-IR`. Windows large lists (`1 … p-1 p p+1 … N` with decorative `…`). Mobile-first compact view (`<= 40rem`) showing prev / «صفحه X از Y» / next.
- **Edge cases:** Returns `null` when `totalPages <= 1`; clamps out-of-range `page`; disables prev on page 1 and next on `totalPages`; clicking the active page does not re-fire `onPageChange`; small `totalPages` shows all pages without ellipsis.
- **Showcase:** Controlled pagination with `totalPages={12}` starting on page `4`, plus a compact `totalPages={3}` example.

## 7. Timeline

- **Props & API:**
  ```ts
  type TimelineItem = {
    id: string
    title: string
    date?: string
    description?: string
    status?: 'done' | 'current' | 'upcoming' | 'error'
  }

  type TimelineProps = {
    items: TimelineItem[]
    label?: string
    className?: string
  }
  ```
  Default item status: `'done'`.
- **Behaviour & A11y:** Renders `<ol aria-label={label}>` preserving caller order. Vertical connecting line and status dot sit on the `inline-start` side using logical properties (`inset-inline-start`, `padding-inline-start`). Status mapping: `done` (`--color-primary` filled dot), `current` (`--color-primary` dot with `--color-secondary` ring + `aria-current="step"`), `upcoming` (`--color-border` hollow dot + muted title), `error` (`--color-danger` dot + `--color-danger` title, for rejected/cancelled steps).
- **Edge cases:** Empty `items` returns `null`; single item and `:last-child` omit trailing line; missing `date` or `description` omits empty nodes.
- **Showcase:** Order status timeline mixing `done`, `current`, and `upcoming`, plus a short rejected/cancelled example using `error`.

## 8. Rating

- **Props & API:**
  ```ts
  type RatingProps = {
    value: number
    label?: string
    max?: number
    count?: number
    onChange?: (value: number) => void
    disabled?: boolean
    name?: string
    className?: string
  }
  ```
  Defaults: `label = 'امتیاز'`, `max = 5`. Read-only when `onChange` is omitted; interactive when `onChange` is provided.
- **Behaviour & A11y:** Uses `Star` from `lucide-react` (`--color-warning` filled, `--color-border` unfilled). Read-only mode renders `<div role="img" aria-label="...">` announcing Persian score and optional review count, with an RTL-safe clipped half-star overlay (`inset-inline-start: 0`). Interactive mode renders `<fieldset>` + `<legend>` with visually hidden native `<input type="radio">` options `1..max` for native keyboard navigation and hover preview.
- **Edge cases:** Clamps `value` to `[0, max]`; `value = 0` shows all empty stars; fractional read-only values render half star; `disabled` disables fieldset and mutes stars; `count` displays in Persian digits when provided.
- **Showcase:** Read-only `4.5` with `count={24}`, read-only `0`, interactive controlled rating, and disabled interactive rating.

## Verification

After each component implementation, run:

- `npm run format`
- `npm run lint`
- `npm test`
- `npm run build`
