import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Avatar } from '@/shared/ui/Avatar'

test('shows the first letter of the name when the photo fails to load', () => {
  render(<Avatar name="سارا احمدی" src="/missing.webp" />)
  const avatar = screen.getByRole('img', { name: 'سارا احمدی' })
  expect(avatar).not.toHaveTextContent('س')

  fireEvent.error(avatar.querySelector('img')!)

  expect(avatar).toHaveTextContent('س')
})
