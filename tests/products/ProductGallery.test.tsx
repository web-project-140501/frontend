import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { ProductGallery } from '@/features/products/components/ProductGallery'

test('lets the user browse the product photos with the keyboard', async () => {
  const user = userEvent.setup()
  render(<ProductGallery title="هدفون" images={['/front.webp', '/back.webp']} />)
  const photos = screen.getAllByRole('img', { name: /هدفون/ })
  expect(photos[0]).toHaveAttribute('src', '/front.webp')
  expect(photos[1]).toHaveAttribute('src', '/back.webp')

  await user.tab()
  await user.keyboard('{ArrowLeft}')
  expect(screen.getByRole('button', { name: 'اسلاید بعدی' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'اسلاید قبلی' }))
  expect(screen.getByRole('button', { name: 'اسلاید بعدی' })).toBeEnabled()
})

test('updates one fixed counter when jumping to a thumbnail', async () => {
  const user = userEvent.setup()
  const images = Array.from({ length: 16 }, (_, index) => '/photo-' + index + '.webp')
  render(<ProductGallery title="گوشی" images={images} />)
  const counter = screen.getByText('۱ از ۱۶')
  expect(screen.queryByText('۱۶ از ۱۶')).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'نمایش عکس ۱۶' }))
  expect(counter).toHaveTextContent('۱۶ از ۱۶')
  expect(screen.queryByRole('group', { name: 'انتخاب اسلاید' })).not.toBeInTheDocument()
})

test('uses a placeholder without carousel controls when the product has no images', () => {
  render(<ProductGallery title="هدفون" images={[]} />)
  expect(screen.getByRole('img')).toHaveAttribute('src', '/product-placeholder.svg')
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
})

test('replaces a broken image with the placeholder', () => {
  render(<ProductGallery title="هدفون" images={['/missing.webp']} />)
  const image = screen.getByRole('img')
  fireEvent.error(image)
  expect(image).toHaveAttribute('src', '/product-placeholder.svg')
})

test('keeps the selection when the large viewer closes', async () => {
  const user = userEvent.setup()
  render(<ProductGallery title="کفش" images={['/one.webp', '/two.webp']} />)
  await user.click(screen.getByRole('button', { name: 'نمایش عکس ۲' }))
  await user.click(screen.getByRole('button', { name: 'بزرگ‌نمایی عکس ۲' }))
  const viewer = within(screen.getByRole('dialog'))
  expect(viewer.getByRole('button', { name: 'اسلاید بعدی' })).toBeDisabled()
  await user.click(viewer.getByRole('button', { name: 'اسلاید قبلی' }))
  await user.click(viewer.getByRole('button', { name: 'بستن پنجره' }))
  expect(screen.getByRole('button', { name: 'نمایش عکس ۱' })).toHaveAttribute(
    'aria-current',
    'true',
  )
})

test('moves one photo for each arrow key in the large viewer', async () => {
  const user = userEvent.setup()
  render(<ProductGallery title="کفش" images={['/one.webp', '/two.webp', '/three.webp']} />)
  await user.click(screen.getByRole('button', { name: 'بزرگ‌نمایی عکس ۱' }))
  const viewer = within(screen.getByRole('dialog'))

  viewer.getByRole('button', { name: 'بستن پنجره' }).focus()
  await user.keyboard('{ArrowLeft}')
  expect(viewer.getByText('۲ از ۳')).toBeInTheDocument()

  viewer.getByRole('region', { name: 'تصاویر کالا' }).focus()
  await user.keyboard('{ArrowLeft}')
  expect(viewer.getByText('۳ از ۳')).toBeInTheDocument()
  await user.keyboard('{ArrowRight}')
  expect(viewer.getByText('۲ از ۳')).toBeInTheDocument()
})
