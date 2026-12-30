import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as cartApi from '@/features/cart/api/cartApi'
import { ApiError } from '@/shared/utils/ApiError'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

vi.mock('@/features/cart/api/cartApi', { spy: true })

function setStock(variantId: string, stock: number) {
  writeStorage(
    'products',
    testProducts.map((product) => ({
      ...product,
      variants: product.variants.map((variant) =>
        variant.id === variantId ? { ...variant, stock } : variant,
      ),
    })),
  )
}

test('groups the items by seller', async () => {
  await cartApi.addToCart('headphone-1')
  await cartApi.addToCart('lamp-1')
  await cartApi.addToCart('charger-1')
  renderApp('/cart')

  const digino = within(await screen.findByRole('region', { name: 'دیجینو' }))
  const ava = within(screen.getByRole('region', { name: 'فروشگاه آوا' }))
  expect(digino.getAllByRole('listitem')).toHaveLength(2)
  expect(ava.getAllByRole('listitem')).toHaveLength(1)
  expect(digino.getByRole('link', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
})

test('changes the quantity up to the stock, with the price and the header count', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-2')
  renderApp('/cart')
  const more = await screen.findByRole('button', { name: 'افزایش تعداد' })
  await user.click(more)

  expect(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
  const seller = within(screen.getByRole('region', { name: 'دیجینو' }))
  expect(seller.getByText('۸٬۸۰۰٬۰۰۰')).toBeInTheDocument()
  expect(more).toBeDisabled()
})

test('removes an item only after the user confirms', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-1')
  await cartApi.addToCart('lamp-1')
  renderApp('/cart')
  const remove = await screen.findByRole('button', { name: 'حذف هدفون بی‌سیم، مشکی' })

  await user.click(remove)
  await user.click(screen.getByRole('button', { name: 'انصراف' }))
  expect(remove).toBeInTheDocument()

  await user.click(remove)
  await user.click(screen.getByRole('button', { name: 'حذف' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
  expect(remove).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'سبد خرید ۱ کالا' })).toHaveFocus()
})

test('shows the empty cart after the last item is removed', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-1')
  renderApp('/cart')
  await user.click(await screen.findByRole('button', { name: /^حذف هدفون/ }))
  await user.click(screen.getByRole('button', { name: 'حذف' }))

  expect(await screen.findByRole('link', { name: 'دیدن کالاها' })).toBeInTheDocument()
})

test('tells the user when the stock is less than the quantity in the cart', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-1', 5)
  setStock('headphone-1', 3)
  renderApp('/cart')
  const quantity = await screen.findByRole('spinbutton')
  expect(quantity).toHaveAccessibleDescription('فقط ۳ عدد موجود است. تعداد را کم کنید.')

  await user.click(screen.getByRole('button', { name: 'کاهش تعداد' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۳ کالا' })).toBeInTheDocument()
  expect(quantity).toBeValid()
})

test('shows a sold-out item that can only be removed', async () => {
  await cartApi.addToCart('headphone-1')
  setStock('headphone-1', 0)
  renderApp('/cart')

  expect(await screen.findByText('ناموجود')).toBeInTheDocument()
  expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /^حذف هدفون/ })).toBeInTheDocument()
})

test('explains a stock change that happens while the page is open', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-1', 2)
  renderApp('/cart')
  const more = await screen.findByRole('button', { name: 'افزایش تعداد' })
  setStock('headphone-1', 2)
  await user.click(more)

  expect(await screen.findByText('فقط ۲ عدد از این کالا موجود است.')).toBeInTheDocument()
  expect(more).toBeDisabled()
})

test('lets the user retry when the cart does not load', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-1')
  vi.mocked(cartApi.getCart).mockRejectedValueOnce(new ApiError('خطا'))
  renderApp('/cart')

  await user.click(await screen.findByRole('button', { name: 'تلاش دوباره' }))
  expect(await screen.findByRole('link', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
})

test('turns the minus button into a remove button only when one is left', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-1', 2)
  renderApp('/cart')
  const less = await screen.findByRole('button', { name: 'کاهش تعداد' })
  expect(screen.queryByRole('button', { name: /^حذف هدفون/ })).not.toBeInTheDocument()

  await user.click(less)
  expect(await screen.findByRole('button', { name: 'حذف هدفون بی‌سیم، مشکی' })).toHaveFocus()
  expect(screen.queryByRole('button', { name: 'کاهش تعداد' })).not.toBeInTheDocument()
})

test('updates the total with the quantity and opens the checkout', async () => {
  const user = userEvent.setup()
  await cartApi.addToCart('headphone-2')
  renderApp('/cart')
  const summary = within(await screen.findByRole('region', { name: 'خلاصهٔ سبد' }))
  expect(await summary.findByText('رایگان')).toBeInTheDocument()
  expect(summary.getAllByText('۴٬۴۰۰٬۰۰۰')).toHaveLength(2)

  await user.click(screen.getByRole('button', { name: 'افزایش تعداد' }))
  expect(await summary.findAllByText('۸٬۸۰۰٬۰۰۰')).toHaveLength(2)

  // A guest signs in first.
  await user.click(summary.getByRole('link', { name: 'ادامهٔ خرید' }))
  expect(await screen.findByRole('heading', { name: 'ورود به بلوما' })).toBeInTheDocument()
})

test('does not open the checkout while an item is sold out', async () => {
  await cartApi.addToCart('headphone-1')
  setStock('headphone-1', 0)
  renderApp('/cart')

  const button = await screen.findByRole('button', { name: 'ادامهٔ خرید' })
  expect(button).toBeDisabled()
  expect(button).toHaveAccessibleDescription(/موجودی بعضی کالاها کافی نیست/)
})

test('shows the discount of the items in the summary', async () => {
  await cartApi.addToCart('phone-1', 2)
  renderApp('/cart')
  const summary = within(await screen.findByRole('region', { name: 'خلاصهٔ سبد' }))

  expect(await summary.findByText('تخفیف کالاها')).toBeInTheDocument()
  expect(summary.getByText('۶۲٬۰۰۰٬۰۰۰')).toBeInTheDocument()
  expect(summary.getByText('۳٬۰۰۰٬۰۰۰')).toBeInTheDocument()
  expect(summary.getByText('۵۹٬۰۰۰٬۰۰۰')).toBeInTheDocument()
})
