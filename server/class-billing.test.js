import { describe, expect, it } from 'vitest'
import { generateClassInstallments, validatePromoCode } from './class-billing.js'

describe('generateClassInstallments', () => {
  it('creates monthly installments and prorates the final period', () => {
    expect(generateClassInstallments({ startDate: '2026-01-31', endDate: '2026-03-15', interval: 'monthly', price: 310 })).toEqual([
      { sequence: 1, periodStart: '2026-01-31', periodEnd: '2026-02-27', dueDate: '2026-01-31', amount: 310 },
      { sequence: 2, periodStart: '2026-02-28', periodEnd: '2026-03-15', dueDate: '2026-02-28', amount: 177.14 },
    ])
  })

  it('creates quarterly term installments with a discount', () => {
    const installments = generateClassInstallments({ startDate: '2026-01-01', endDate: '2026-07-01', interval: 'term', price: 100, discountPercent: 10 })
    expect(installments.map(({ dueDate, amount }) => [dueDate, amount])).toEqual([['2026-01-01', 90], ['2026-04-01', 90], ['2026-07-01', 0.98]])
  })

  it('creates a single full-price installment for one-time billing', () => {
    expect(generateClassInstallments({ startDate: '2026-01-01', endDate: '2026-01-31', interval: 'one_time', price: 125 })).toEqual([
      { sequence: 1, periodStart: '2026-01-01', periodEnd: '2026-01-31', dueDate: '2026-01-01', amount: 125 },
    ])
  })
})

describe('validatePromoCode', () => {
  const defaults = {
    code: 'SAVE10',
    now: new Date('2026-01-01T00:00:00Z'),
    startsAt: null,
    expiresAt: '2026-02-01T00:00:00Z',
    maxRedemptions: 2,
    redemptionCount: 1,
    scopeType: 'class',
    scopeId: 10,
    targetType: 'class',
    targetId: 10,
    discountPercent: 10,
  }

  it('accepts an in-date, in-scope code within its limit', () => {
    expect(validatePromoCode(defaults)).toBeNull()
  })

  it('rejects expired, over-limit, and out-of-scope codes', () => {
    expect(validatePromoCode({ ...defaults, expiresAt: '2025-12-31T00:00:00Z' })).toBe('expired')
    expect(validatePromoCode({ ...defaults, redemptionCount: 2 })).toBe('limit_reached')
    expect(validatePromoCode({ ...defaults, targetId: 11 })).toBe('out_of_scope')
  })
})
