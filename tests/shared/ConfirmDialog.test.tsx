import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { ConfirmDialog } from '@/shared/ui/ConfirmDialog'
import { Textarea } from '@/shared/ui/Textarea'

function renderDialog() {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  render(
    <ConfirmDialog
      title="حذف کالا"
      description="این کالا حذف می‌شود."
      confirmLabel="حذف"
      onConfirm={(formData) => onConfirm(formData.get('reason'))}
      onCancel={onCancel}
    >
      <Textarea name="reason" label="دلیل" required />
    </ConfirmDialog>,
  )
  return { onConfirm, onCancel }
}

test('does not confirm until the reason is written', async () => {
  const user = userEvent.setup()
  const { onConfirm } = renderDialog()

  await user.click(screen.getByRole('button', { name: 'حذف' }))
  expect(onConfirm).not.toHaveBeenCalled()

  await user.type(screen.getByRole('textbox', { name: 'دلیل' }), 'کالای تکراری')
  await user.click(screen.getByRole('button', { name: 'حذف' }))
  expect(onConfirm).toHaveBeenCalledWith('کالای تکراری')
})

test('cancels without confirming', async () => {
  const user = userEvent.setup()
  const { onConfirm, onCancel } = renderDialog()

  await user.click(screen.getByRole('button', { name: 'انصراف' }))

  expect(onCancel).toHaveBeenCalledOnce()
  expect(onConfirm).not.toHaveBeenCalled()
})
