import { expect, test } from 'vitest'
import { splitTitle } from '@/features/products/utils/productSearch'

test('highlights the original spelling even across spaces and Persian character variants', () => {
  expect(splitTitle('هدفون بی‌سیم مشکی', 'بي سيم')).toEqual(['هدفون ', 'بی‌سیم', ' مشکی'])
  expect(splitTitle('گوشی Poco M7 مشکی', 'm۷')).toEqual(['گوشی Poco ', 'M7', ' مشکی'])
  expect(splitTitle('کیف', 'كی')).toEqual(['', 'کی', 'ف'])
  expect(splitTitle('کیف', '‌')).toEqual(['کیف', '', ''])
  expect(splitTitle('کیف', 'کفش')).toEqual(['کیف', '', ''])
})
