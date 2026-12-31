import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { getSellerProduct, updateSellerProduct } from '@/features/seller/api/sellerProductsApi'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

const photo = new File(['pic'], 'photo.png', { type: 'image/png' })

test('a placeholder neither occupies a slot nor becomes the cover after upload', async () => {
  setCurrentUserId('seller-digino')
  const item = await getSellerProduct('headphone')
  const updated = await updateSellerProduct(item.id, {
    ...item,
    existing_images: item.images,
    image_files: [photo, photo, photo],
  })
  expect(updated.images).toHaveLength(3)
  expect(updated.images.every((src) => src.startsWith('data:image/png;'))).toBe(true)
})

test('removing an old photo keeps the selected upload visible and removable', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-digino')
  writeStorage('products', [{ ...testProducts[0], images: ['/one.png', '/two.png'] }])
  renderApp('/seller/products/headphone')
  await user.upload(await screen.findByLabelText('انتخاب تصویر کالا'), photo)
  const preview = await screen.findByAltText('پیش‌نمایش photo.png')
  expect(preview).toHaveAttribute('src', 'data:image/png;base64,cGlj')
  await user.click(screen.getByRole('button', { name: 'حذف تصویر ۱' }))
  expect(within(screen.getByRole('list', { name: 'تصاویر فعلی' })).getAllByRole('img')).toEqual([
    screen.getByAltText('تصویر ۱'),
    preview,
  ])
  await user.click(screen.getByRole('button', { name: 'حذف فایل photo.png' }))
  expect(preview).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'ذخیرهٔ تغییرها' }))
  await screen.findByRole('heading', { name: 'کالاهای من' })
  expect((await getSellerProduct('headphone')).images).toEqual(['/two.png'])
})
