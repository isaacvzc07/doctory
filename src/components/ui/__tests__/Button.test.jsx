import React from 'react'
import { render, screen } from '@testing-library/react'
import Button from '../Button.jsx'

test('renders primary button with premium gradient classes', () => {
  render(<Button variant="primary">Enviar</Button>)
  const btn = screen.getByRole('button', { name: 'Enviar' })
  // Premium button uses gradient instead of solid bg
  expect(btn.className).toContain('from-primary-500')
  expect(btn.className).toContain('to-primary-600')
  expect(btn.className).toContain('text-white')
  expect(btn.className).toContain('focus-visible:ring-primary-500')
})

test('renders outline button with premium styling', () => {
  render(<Button variant="outline">Más</Button>)
  const btn = screen.getByRole('button', { name: 'Más' })
  expect(btn.className).toContain('border')
  expect(btn.className).toContain('border-primary-500')
  expect(btn.className).toContain('text-primary-600')
})
