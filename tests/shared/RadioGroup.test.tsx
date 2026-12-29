import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('chooses a card or a button, and the error goes away after choosing', async () => {
  const user = userEvent.setup()
  renderApp('/showcase')

  await user.click(await screen.findByRole('radio', { name: /^ارسال سریع ۱ تا ۲ روز کاری ۹۵٬۰۰۰/ }))
  expect(screen.getByRole('radio', { name: /ارسال سریع/ })).toBeChecked()
  expect(screen.getByRole('radio', { name: /ارسال عادی/ })).not.toBeChecked()
  expect(screen.getByRole('radio', { name: /تحویل حضوری/ })).toBeDisabled()

  expect(screen.getByText('یک بازهٔ زمانی را انتخاب کنید.')).toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: /عصر/ }))
  expect(screen.getByRole('radio', { name: /عصر/ })).toBeChecked()
  expect(screen.queryByText('یک بازهٔ زمانی را انتخاب کنید.')).not.toBeInTheDocument()
})
