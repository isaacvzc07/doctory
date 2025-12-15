import { describe, it, expect } from 'vitest'
import { CreateBookingSchema, CreateCheckoutSessionSchema, VerifyCedulaSchema } from '../validation'

describe('validation schemas', () => {
  it('validates booking payload', () => {
    const payload = {
      doctorId: '0c9f019c-4f3f-4b6b-9b8e-9c7d8f6a1234',
      patientId: '1d2e3f4a-5b6c-7d8e-9f01-23456789abcd',
      appointmentTime: '10:30',
      appointmentDate: '2025-12-01',
      duration: 30,
      type: 'consultation'
    }
    const result = CreateBookingSchema.parse(payload)
    expect(result.doctorId).toBe(payload.doctorId)
  })

  it('rejects invalid booking time', () => {
    const payload = {
      doctorId: '0c9f019c-4f3f-4b6b-9b8e-9c7d8f6a1234',
      patientId: '1d2e3f4a-5b6c-7d8e-9f01-23456789abcd',
      appointmentTime: '1030',
      appointmentDate: '2025-12-01'
    }
    expect(() => CreateBookingSchema.parse(payload)).toThrow()
  })

  it('validates checkout session payload', () => {
    const payload = {
      amount: 199,
      description: 'Consulta',
      customerEmail: 'user@example.com',
      customerName: 'Juan Pérez',
      successUrl: 'https://doctor.mx/success',
      cancelUrl: 'https://doctor.mx/cancel'
    }
    const result = CreateCheckoutSessionSchema.parse(payload)
    expect(result.amount).toBe(199)
  })

  it('rejects invalid cedula', () => {
    const payload = { cedulaNumber: '123', doctorName: 'Dr House' }
    expect(() => VerifyCedulaSchema.parse(payload)).toThrow()
  })
})
