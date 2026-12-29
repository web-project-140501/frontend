import { fireEvent, render, screen } from '@testing-library/react'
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

test('shows photo numbers instead of a row of buttons for a long gallery', () => {
  const images = Array.from({ length: 16 }, (_, index) => '/photo-' + index + '.webp')
  render(<ProductGallery title="گوشی" images={images} />)
  expect(screen.getByText('۱ از ۱۶')).toBeInTheDocument()
  expect(screen.getByText('۱۶ از ۱۶')).toBeInTheDocument()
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
