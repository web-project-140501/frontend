import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as productsApi from '@/features/products/api/productsApi'
import { writeStorage } from '@/shared/utils/storage'
import { testProducts } from '../testProducts'
import { renderApp } from '../renderApp'

vi.mock('@/features/products/api/productsApi', { spy: true })

test('compares card prices, lists each model and restores list filters after removal', async () => {
  const user = userEvent.setup()
  renderApp('/compare?category=mobile&compare=phone&compare=mugs')
  const table = within(await screen.findByRole('table', { name: 'مقایسهٔ کالاها' }))
  expect(table.getByRole('link', { name: 'گوشی هوشمند نوا' })).toHaveAttribute(
    'href',
    '/products/phone',
  )
  expect(table.getByRole('row', { name: /اختلاف/ })).toHaveTextContent('۲۸٬۸۱۰٬۰۰۰')
  expect(table.getByText('کمترین قیمت')).toBeInTheDocument()
  expect(table.getByText('آبی، ۲۵۶ گیگابایت')).toBeInTheDocument()
  expect(table.getByText('ناموجود')).toBeInTheDocument()
  await user.click(table.getByRole('button', { name: 'حذف ست ماگ چهارتایی از مقایسه' }))
  expect(await screen.findByText('یک کالای دیگر برای مقایسه انتخاب کنید.')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'افزودن کالا' }))
  expect(await screen.findByLabelText('موبایل و لوازم جانبی')).toBeChecked()
  expect(
    await screen.findByRole('button', { name: 'مقایسهٔ گوشی هوشمند نوا', pressed: true }),
  ).toBeInTheDocument()
})

test('drops invalid and duplicate IDs without losing the other products', async () => {
  renderApp('/compare?compare=bad&compare=mugs&compare=mugs&compare=phone')
  expect(await screen.findByRole('alert')).toHaveTextContent('بعضی از کالاهای انتخابی')
  expect(screen.getAllByRole('columnheader')).toHaveLength(3)
})

test('removing the last product returns to a useful empty state', async () => {
  const user = userEvent.setup()
  renderApp('/compare?compare=mugs')
  await user.click(await screen.findByRole('button', { name: 'حذف ست ماگ چهارتایی از مقایسه' }))
  expect(await screen.findByRole('link', { name: 'انتخاب کالاها' })).toHaveAttribute(
    'href',
    '/products',
  )
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
})

test('a failed comparison can reload the same products without reselecting', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getComparison).mockRejectedValueOnce(new Error('offline'))
  renderApp('/compare?compare=phone&compare=coffee-maker')
  await user.click(await screen.findByRole('button', { name: 'تلاش دوباره' }))
  const table = within(await screen.findByRole('table'))
  expect(table.getAllByRole('columnheader')).toHaveLength(3)
  expect(table.getByRole('row', { name: /موجودی این مدل/ })).toHaveTextContent('ناموجود')
})

test('uses known model colors without guessing others and keeps each stock level readable', async () => {
  const product = structuredClone(testProducts[0])
  product.variants[0].options = { color: 'مشکی', size: 'XL' }
  product.variants[0].name = 'مشکی، سایز XL'
  product.variants[1].stock = 1
  writeStorage('products', [product, testProducts[1]])
  renderApp('/compare?compare=headphone&compare=phone')
  const table = within(await screen.findByRole('table'))
  const models = table.getAllByText('مشکی، سایز XL')
  expect(models).toHaveLength(2)
  for (const name of models)
    expect(name.previousElementSibling).toHaveStyle({ backgroundColor: '#000000' })
  expect(table.getByText('آبی، ۲۵۶ گیگابایت').previousElementSibling).toBeNull()
  expect(table.getByText('۱ عدد موجود')).toHaveAttribute('data-stock', 'last')
  expect(table.getByText('ناموجود')).toHaveAttribute('data-stock', 'none')
  expect(table.getAllByText('۵ عدد موجود')[0]).toHaveAttribute('data-stock', 'available')
})

test('hides only common values and shows all rows when one product remains', async () => {
  const user = userEvent.setup()
  renderApp('/compare?compare=headphone&compare=phone')
  const toggle = await screen.findByRole('checkbox', { name: 'فقط نمایش تفاوت‌ها' })
  expect(screen.getByRole('rowheader', { name: 'فروشنده' })).toBeInTheDocument()
  await user.click(toggle)
  expect(screen.queryByRole('rowheader', { name: 'فروشنده' })).toBeNull()
  expect(screen.getByRole('rowheader', { name: 'قیمت' })).toBeInTheDocument()
  expect(screen.getByRole('rowheader', { name: 'همهٔ مدل‌ها' })).toBeInTheDocument()
  await user.click(toggle)
  expect(screen.getAllByRole('rowheader')).toHaveLength(6)
  await user.click(toggle)
  await user.click(screen.getByRole('button', { name: 'حذف هدفون بی‌سیم از مقایسه' }))
  await screen.findByText('یک کالای دیگر برای مقایسه انتخاب کنید.')
  expect(screen.queryByRole('checkbox', { name: 'فقط نمایش تفاوت‌ها' })).toBeNull()
  expect(screen.getAllByRole('rowheader')).toHaveLength(6)
})

test('ignores internal IDs and ordering when all displayed model data is identical', async () => {
  const user = userEvent.setup()
  const first = testProducts[0]
  const other = {
    ...first,
    id: 'other',
    title: 'مشابه',
    variants: first.variants.toReversed().map((v) => ({ ...v, id: v.id + '-other' })),
  }
  writeStorage('products', [first, other])
  renderApp('/compare?compare=headphone&compare=other')
  await user.click(await screen.findByRole('checkbox', { name: 'فقط نمایش تفاوت‌ها' }))
  expect(screen.getByText('در مشخصات این کالاها تفاوتی نیست.')).toBeInTheDocument()
  expect(screen.getAllByRole('columnheader')).toHaveLength(3)
  expect(screen.queryByRole('rowheader')).toBeNull()
})

test('keeps a row when only an alternative model has different stock', async () => {
  const user = userEvent.setup()
  const first = testProducts[0]
  const other = structuredClone(first)
  other.id = 'similar'
  other.variants[1].stock++
  writeStorage('products', [first, other])
  renderApp('/compare?compare=headphone&compare=similar')
  await user.click(await screen.findByRole('checkbox', { name: 'فقط نمایش تفاوت‌ها' }))
  expect(screen.getAllByRole('rowheader')).toHaveLength(1)
  expect(screen.getByRole('rowheader')).toHaveTextContent('همهٔ مدل‌ها')
})
