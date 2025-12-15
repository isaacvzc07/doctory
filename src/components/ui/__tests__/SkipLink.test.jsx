import React from 'react'
import { render, screen } from '@testing-library/react'
import SkipLink from '../SkipLink.jsx'

test('renders skip link with correct attributes and classes', () => {
  render(<SkipLink />)
  const link = screen.getByRole('link', { name: /Saltar al contenido principal/i })
  expect(link).toHaveAttribute('href', '#main-content')
  expect(link.className).toContain('bg-primary-600')
  expect(link.className).toContain('focus:ring-primary-500')
})
