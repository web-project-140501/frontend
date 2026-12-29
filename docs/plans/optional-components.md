# Optional Components Plan

## Goal

Implement the 11 selected optional UI components listed in `docs/design.md` on branch `feat/optional-components`, strictly ordered from simplest to most complex:

1. Avatar
2. Skeleton
3. Progress
4. Checkbox
5. Slider
6. Toast
7. Dialog
8. Sidebar
9. Carousel
10. DatePicker
11. Chart

## Shared Rules

- **Location & exports:** `src/shared/ui/<Name>.tsx` and `src/shared/ui/<Name>.module.css` with named exports and strict TypeScript (no `any`).
- **Styling:** Reuse existing CSS variables from `src/index.css` only (e.g., `--color-primary`, `--color-secondary`, `--color-accent`, `--color-success*`, `--color-warning*`, `--color-danger*`, `--color-text*`, `--color-background`, `--color-surface*`, `--color-border`, `--space-*`, `--radius-control`, `--radius-card`, `--shadow-floating`). Use camelCase CSS Module class names and match the calm, white-surface, bordered aesthetic of existing components.
- **RTL & layout:** Use logical CSS properties (`inline-start`, `inline-end`, `block-start`, `block-end`, `inset-inline-start`, `text-align: start`) instead of `left`/`right`. Design mobile-first using the existing `40rem` breakpoint (as in `Card`, `Pagination`, and `ComponentShowcase`). Ensure `min-width: 0` inside flex/grid contexts.
- **Focus styling:** Match existing `src/shared/ui/` components and `src/index.css` (`:focus-visible { outline: none; }`) without introducing conflicting custom `:focus-visible` outlines.
- **Copy & numerals:** Persian UI copy, numbers formatted with `.toLocaleString('fa-IR')`.
- **Icons:** `lucide-react` only (`aria-hidden="true"` when decorative, `aria-label` when icon-only).
- **Accessibility:** Prefer native semantic HTML (`<input type="checkbox">`, `<input type="range">`, `<dialog>`, `<nav>`, `<aside>`) and `useId()` for IDs. Maintain at least 4.5:1 text contrast. Respect `prefers-reduced-motion: reduce` for animations.
- **Untouched files:** `src/index.css`, `package.json`, `docs/plan.md`, and unrelated feature files. Do not install any new packages without explicit approval.
- **Showcase & tracking:** Add each component demo to `src/features/products/components/ComponentShowcase.tsx` (reusing `.row`, `.fields`, `Card`, `Button`) and mark it `[x]` in `docs/design.md`.

---

## Dependency Decisions (`DatePicker` and `Chart`)

`package.json` currently contains only `@tanstack/react-query`, `lucide-react`, `react`, `react-dom`, and `react-router`—no date/Jalali library and no charting library. Per `docs/conventions.md` ("Do not add a library unless the team has agreed") and keeping bundle size small:

- **`DatePicker`:** **Recommended — lightweight zero-dependency implementation.** Keep component `value`/`onChange` strictly as ISO date strings (`YYYY-MM-DD`, matching `docs/conventions.md` "dates as ISO strings. Format them in Persian only when showing them"). Convert between Gregorian and Jalali using a small pure TypeScript helper (deterministic integer math for exact leap years, independent of ICU differences) and format month/weekday/day labels with `fa-IR`.
  - *Alternative (requires approval, do not install):* adding a Jalali date package if complex features such as date-range presets, multi-calendar switching, or time picking are later required.
- **`Chart`:** **Recommended — lightweight zero-dependency custom SVG implementation.** Render responsive `bar` and `line` charts via SVG (`viewBox`, CSS-variable colors, Persian numerals on labels/ticks/tooltips) plus accessible summary text or visually hidden data table. This covers typical seller/admin dashboard summaries without adding a heavy dependency.
  - *Alternative (requires approval, do not install):* adding a charting library (e.g., Recharts) only if advanced interactive charts (zoom, pan, brushing, complex multi-axis tooltips, stacked combinations) are needed later.

---

## 1. Avatar

- **Props & variants:**
  ```ts
  type AvatarSize = 'sm' | 'md' | 'lg'

  type AvatarProps = {
    src?: string | null
    alt?: string
    name?: string
    size?: AvatarSize
    className?: string
  }
  ```
  Defaults: `size = 'md'`. Sizes map cleanly to fixed square dimensions (e.g., `2rem`, `2.75rem`, `3.5rem`), circular (`border-radius: 50%`), `--color-secondary` background with `--color-text` initials (fallback `User` icon from `lucide-react` if neither `src` nor `name` is provided).
- **RTL & keyboard / A11y:** Purely presentational (non-interactive, no tab stop). Image uses `object-fit: cover` and `alt={alt ?? name ?? ''}`. If an image fails to load (`onError`), falls back to initials (or icon). When `alt === ''` and no `name` is provided, mark decorative with `aria-hidden="true"`. Initials extraction uses Unicode-safe code points (`Array.from`) so Persian characters are never split.
- **Showcase demo:** Row showing `sm`, `md`, `lg` sizes with an image, Persian name initials fallback, broken `src` fallback, and icon-only fallback.

## 2. Skeleton

- **Props & variants:**
  ```ts
  type SkeletonVariant = 'text' | 'rect' | 'circle'

  type SkeletonProps = {
    variant?: SkeletonVariant
    width?: string | number
    height?: string | number
    lines?: number
    className?: string
  }
  ```
  Defaults: `variant = 'text'`, `lines = 1`. Uses `--color-surface-muted` with a subtle pulse animation (disabled under `@media (prefers-reduced-motion: reduce)`). `text` and `rect` use `--radius-control` (or `--radius-card` via `className`); `circle` uses `border-radius: 50%`.
- **RTL & keyboard / A11y:** Decorative placeholder (`aria-hidden="true"`, non-focusable). When rendering multiple `text` lines, the final line is shorter (e.g., `inline-size: 70%`) anchored to `inline-start`. Callers apply `aria-busy="true"` and an accessible loading status (e.g., visually hidden text or `Spinner`) on the loading container.
- **Showcase demo:** Card skeleton combining a `circle` avatar placeholder, multi-line `text` skeleton, and a `rect` media block inside `.fields`.

## 3. Progress

- **Props & variants:**
  ```ts
  type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger'

  type ProgressProps = {
    value?: number
    max?: number
    label: string
    variant?: ProgressVariant
    showValue?: boolean
    className?: string
  }
  ```
  Defaults: `max = 100`, `variant = 'primary'`, `showValue = false`. When `value` is omitted, renders an indeterminate sliding bar. Track uses `--color-surface-muted`; fill maps to `--color-primary`, `--color-success`, `--color-warning`, or `--color-danger`.
- **RTL & keyboard / A11y:** Non-interactive status indicator (`role="progressbar"`, `aria-label={label}`, `aria-valuemin={0}`, `aria-valuemax={safeMax}`, and `aria-valuenow` only when determinate). Bar fills from `inline-start` toward `inline-end` (right to left in RTL) using logical layout / `transform-origin: inline-start`. Optional `showValue` formats the clamped percentage in `fa-IR` (e.g., `۶۵٪`). Disables indeterminate motion under `prefers-reduced-motion: reduce`.
- **Showcase demo:** All four color variants with `showValue`, a `0%` and `100%` edge case, and an indeterminate loading bar inside a `Card`.

## 4. Checkbox

- **Props & variants:**
  ```ts
  type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
    label: string
    description?: string
    indeterminate?: boolean
    error?: string
  }
  ```
  Matches `Field` and `RadioGroup` aesthetics (`accent-color: var(--color-primary)`, `min-height: 2.75rem` clickable `<label>` row, `--color-danger` error text and border).
- **RTL & keyboard / A11y:** Native `<input type="checkbox">` wrapped in `<label>`, keeping native `Tab` focus and `Space` toggle. Syncs `inputRef.current.indeterminate = Boolean(indeterminate)` via `useEffect`. Links `aria-invalid={error ? true : undefined}` and `aria-describedby` to `${id}-description` / `${id}-error`. Checkbox box sits on the `inline-start` side with text aligned `start`. Handles `disabled` cleanly with `--color-text-muted`.
- **Showcase demo:** Controlled checkbox, checkbox with `description`, `indeterminate` select-all example controlling child checkboxes, `disabled` state, and `error` state.

## 5. Slider

- **Props & variants:**
  ```ts
  type SliderProps = {
    label: string
    value: number
    onChange: (value: number) => void
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    error?: string
    formatValue?: (value: number) => string
    id?: string
    name?: string
    className?: string
  }
  ```
  Defaults: `min = 0`, `max = 100`, `step = 1`, `formatValue = (v) => v.toLocaleString('fa-IR')`. Uses `Field` styling for label and inline error.
- **RTL & keyboard / A11y:** Native `<input type="range">` inside `<Field>` gives full keyboard support (`Tab`, `ArrowLeft`/`ArrowRight`, `ArrowUp`/`ArrowDown`, `Home`, `End`, `PageUp`/`PageDown`) and automatic RTL orientation under `<html dir="rtl">`. Renders the current formatted value next to the label and min/max ticks aligned to `inline-start`/`inline-end`. Styles active track fill from `inline-start` (`linear-gradient` toward `inline-start`/`to left` in RTL), with thumb size ≥ `1.25rem` and a `2.75rem` interactive row height. Sets `aria-invalid`, `aria-describedby`, and `aria-valuetext={formatValue(clampedValue)}`. Guards `max <= min` gracefully.
- **Showcase demo:** Price filter slider (toman formatting in `fa-IR`), percentage slider with `step={10}`, disabled state, and error state.

## 6. Toast

- **Props & variants:**
  ```ts
  type ToastVariant = 'info' | 'success' | 'warning' | 'danger'

  type ToastOptions = {
    title?: string
    description: string
    variant?: ToastVariant
    durationMs?: number
  }

  type ToastItem = ToastOptions & {
    id: string
  }
  ```
  Exports `ToastProvider`, `useToast` (returns `{ toast, dismiss }`), and presentational `Toast` (so it can also be rendered directly). Visual styling reuses the same surface/border/icon semantics as `Alert` (`--color-secondary`/`--color-primary`, `--color-success*`, `--color-warning*`, `--color-danger*`), floating with `--shadow-floating` and `--radius-card`.
- **RTL & keyboard / A11y:** Viewport container anchored at `inset-block-end: var(--space-4)` and `inset-inline-start: var(--space-4)` (full-width capped with side margins on mobile `<= 40rem`). Uses `role="status"` (`aria-live="polite"`) for `info`/`success` and `role="alert"` (`aria-live="assertive"`) for `warning`/`danger`. Pause auto-dismiss timer on hover/focus (`onMouseEnter`/`onFocus`). Dismiss button (`X` icon) has `aria-label="بستن اعلان"` and is keyboard-accessible. Default `durationMs = 5000`; `0` disables auto-dismiss. Avoids stealing focus on appear.
- **Showcase demo:** Row of buttons inside the showcase wrapped in a local `ToastProvider` triggering `info`, `success`, `warning`, and `danger` Persian notifications (plus one persistent toast with `durationMs: 0`).

## 7. Dialog

- **Props & variants:**
  ```ts
  type DialogSize = 'sm' | 'md' | 'lg'

  type DialogProps = {
    title: string
    onClose: () => void
    size?: DialogSize
    description?: string
    footer?: ReactNode
    children: ReactNode
    className?: string
  }
  ```
  Default: `size = 'md'` (`sm`: `24rem`, `md`: `32rem`, `lg`: `44rem`, capped at `calc(100% - 2 * var(--space-4))`). General-purpose modal matching `ConfirmDialog`'s exact native `<dialog>` pattern (`showModal()` / `close()` in `useLayoutEffect`, backdrop `rgb(0 0 0 / 45%)`, `--radius-card`, `--color-surface`, `--space-6` padding). Does not replace or alter `ConfirmDialog`.
- **RTL & keyboard / A11y:** Rendered conditionally by caller (`{isOpen && <Dialog ... />}`). `useLayoutEffect` opens with `showModal()` and closes on unmount so focus returns automatically to the trigger. Native `<dialog>` provides focus trapping and `Escape` (`onCancel` calls `onClose`). Supports backdrop click to close (checking click target equals the `<dialog>` element and coordinates fall outside content bounds or wrapping inner container cleanly). Header puts title at `inline-start` and close button (`X` icon, `aria-label="بستن پنجره"`) at `inline-end`. Links `aria-labelledby={titleId}` and optional `aria-describedby={descId}`. Body scrolls internally when content exceeds viewport height (`max-block-size: calc(100dvh - 2 * var(--space-6))`).
- **Showcase demo:** Buttons to open a `md` info/details dialog with scrollable content and footer actions, and a `sm` dialog with a small form.

## 8. Sidebar

- **Props & variants:**
  ```ts
  type SidebarItem = {
    id: string
    label: string
    href?: string
    icon?: ReactNode
    badge?: string | number
    active?: boolean
    disabled?: boolean
    onSelect?: () => void
  }

  type SidebarProps = {
    title?: string
    label?: string
    items: SidebarItem[]
    open?: boolean
    onOpenChange?: (open: boolean) => void
    header?: ReactNode
    footer?: ReactNode
    className?: string
  }
  ```
  Default: `label = 'منوی کناری'`. Matches `docs/design.md` ("Seller and admin panels: a side menu, then a title and a table or form"): white `--color-surface` panel with `1px solid var(--color-border)` on `inline-end`, `--color-secondary` / `--color-primary` active item indicator on `inline-start`, numeric badges formatted in `fa-IR`.
- **RTL & keyboard / A11y:** Semantic `<aside>` containing `<nav aria-label={label}>` with `<ul>` of `<Link>` (when `href` is set) or `<button type="button">` (when `onSelect` is set) and `aria-current="page"` on the active item. On wide screens (`>= 40rem`), stays visible docked at `inline-start`. On mobile (`< 40rem`), slides in as a drawer from `inset-inline-start: 0` with a backdrop, close button (`X` icon, `aria-label="بستن منو"`), `Escape` key closing, and focus restoration to the opener.
- **Showcase demo:** Embedded seller-panel preview inside a bordered container with active item switching, Persian count badges, and a mobile toggle button to open/close the drawer view.

## 9. Carousel

- **Props & variants:**
  ```ts
  type CarouselProps = {
    label: string
    children: ReactNode[]
    showDots?: boolean
    showArrows?: boolean
    className?: string
  }
  ```
  Defaults: `showDots = true`, `showArrows = true`. Built on native CSS horizontal scroll-snap (`scroll-snap-type: x mandatory`, `overflow-x: auto`, `scroll-behavior: smooth` disabled under `prefers-reduced-motion: reduce`), working smoothly with touch/trackpad/mouse without external libraries.
- **RTL & keyboard / A11y:** Root `<section role="region" aria-roledescription="اسلایدشو" aria-label={label}>`. Each slide gets `role="group"`, `aria-roledescription="اسلاید"`, and `aria-label="اسلاید X از Y"` (in `fa-IR`). RTL arrow mapping matches `Pagination`: `ChevronRight` for previous (`aria-label="اسلاید قبلی"`) and `ChevronLeft` for next (`aria-label="اسلاید بعدی"`). Keyboard support on the carousel region: `ArrowRight` goes to previous slide and `ArrowLeft` goes to next slide in RTL, plus `Home`/`End`. Pagination dots use `aria-current="true"` and `aria-label="رفتن به اسلاید X"`. Tracks active slide index via scroll position / `IntersectionObserver` so arrows and dots stay synced after swipe.
- **Showcase demo:** Four sample `Card` slides (product highlights / store banners) with arrows, dots, and Persian slide labels.

## 10. DatePicker

- **Dependency note:** Zero-dependency Jalali implementation (no package added). Exposes ISO date strings (`YYYY-MM-DD`) in `value` and `onChange`, keeping API/storage format aligned with `docs/conventions.md`. Internally uses a small pure TypeScript Jalali↔Gregorian converter (`src/shared/ui/datePickerUtils.ts` or local module helper) so leap years and month lengths (31/30/29-30) are exact across browsers.
- **Props & variants:**
  ```ts
  type DatePickerProps = {
    label: string
    value?: string
    onChange: (isoDate: string) => void
    min?: string
    max?: string
    placeholder?: string
    disabled?: boolean
    error?: string
    id?: string
    name?: string
    className?: string
  }
  ```
  Default placeholder: `'انتخاب تاریخ'`. Displays the selected date in Persian Jalali format (e.g., `۱۵ دی ۱۴۰۵`). Includes a clear/today action row inside the popover (`«امروز»` / `«پاک کردن»`).
- **RTL & keyboard / A11y:** Uses `Field` wrapper with a trigger button (`Calendar` icon from `lucide-react`) displaying the formatted Jalali value and opening a floating calendar grid (`role="dialog"`, `aria-label={label}`). Week starts on Saturday (`ش`, `ی`, `د`, `س`, `چ`, `پ`, `ج`) laid out right-to-left (`inline-start` → `inline-end`). Month navigation arrows match RTL (`ChevronRight` previous month, `ChevronLeft` next month). Grid supports roving `tabIndex` keyboard navigation: `ArrowRight`/`ArrowLeft` (`-1`/`+1` day in RTL), `ArrowUp`/`ArrowDown` (`-7`/`+7` days), `Home`/`End` (start/end of week), `PageUp`/`PageDown` (previous/next month), `Enter`/`Space` to select, `Escape` to close and return focus to trigger. Days outside `[min, max]` have `disabled` / `aria-disabled="true"` and cannot be selected. Selected day uses `--color-primary` / `--color-on-primary`; today uses a `--color-primary` border ring. Popover positions safely using logical properties and closes on outside click.
- **Showcase demo:** Controlled Jalali date picker with `min`/`max` bounds showing the emitted ISO string underneath, a disabled instance, and an error state.

## 11. Chart

- **Dependency note:** Zero-dependency custom SVG implementation (no charting package added). Only covers simple bar and line visualizations with responsive `viewBox`, CSS-variable theming, and Persian numeral formatting—sufficient for phase 1 seller/admin dashboards.
- **Props & variants:**
  ```ts
  type ChartDatum = {
    label: string
    value: number
  }

  type ChartType = 'bar' | 'line'

  type ChartProps = {
    title: string
    data: ChartDatum[]
    type?: ChartType
    unit?: string
    formatValue?: (value: number) => string
    emptyText?: string
    className?: string
  }
  ```
  Defaults: `type = 'bar'`, `formatValue = (v) => v.toLocaleString('fa-IR')`, `emptyText = 'داده‌ای برای نمایش وجود ندارد.'`. Uses `--color-primary` for bars/line stroke, `--color-secondary` for subtle area fill / hover highlight, `--color-border` for gridlines, and `--color-text-muted` for axis labels. Includes a lightweight hover/focus tooltip showing the datum label and formatted value + unit.
- **RTL & keyboard / A11y:** Wrapped in `<figure>` with `<figcaption>` title. In RTL, categories flow from `inline-start` (right) to `inline-end` (left) so time series read naturally in Persian. Value axis ticks and labels are formatted in `fa-IR` (using `<text direction="ltr">` or careful alignment only where needed so minus signs/numbers never flip). Provides a visually hidden `<table>` summarizing all `label`/`value` rows for screen readers, while the SVG is `aria-hidden="true"` (preventing noisy SVG node narration). Data points/bars support keyboard focus (`tabIndex={0}`) to reveal their tooltip without relying on mouse hover. Handles empty `data`, single datum, and all-zero values cleanly without division-by-zero (`NaN`).
- **Showcase demo:** Inside `.fields`, a `Card` with a `bar` chart (weekly sales in toman) and a `Card` with a `line` chart (monthly order count), plus an empty-state example.

---

## Verification (once approved and implemented)

After each component implementation, run:

- `npm run format`
- `npm run lint`
- `npm test`
- `npm run build`
