const dateKey = (date) => date.toISOString().slice(0, 10)
const parseDate = (value) => new Date(`${value}T00:00:00.000Z`)
const addMonths = (date, months) => {
  const result = new Date(date)
  const day = result.getUTCDate()
  result.setUTCDate(1)
  result.setUTCMonth(result.getUTCMonth() + months)
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()
  result.setUTCDate(Math.min(day, lastDay))
  return result
}

export const generateClassInstallments = ({ startDate, endDate, interval, price, discountPercent = 0 }) => {
  if (!['one_time', 'monthly', 'term'].includes(interval)) throw new TypeError('Unsupported billing interval.')
  const start = parseDate(startDate)
  const endExclusive = parseDate(endDate)
  endExclusive.setUTCDate(endExclusive.getUTCDate() + 1)
  const periodMonths = interval === 'monthly' ? 1 : interval === 'term' ? 3 : null
  const totalCents = Math.round(Number(price) * 100)
  if (!Number.isFinite(totalCents) || totalCents < 0 || !Number.isFinite(start.getTime()) || !Number.isFinite(endExclusive.getTime()) || endExclusive <= start) throw new TypeError('Invalid billing schedule.')
  const installments = []
  let periodStart = start
  while (true) {
    const periodEndExclusive = periodMonths === null ? new Date(endExclusive) : addMonths(periodStart, periodMonths)
    const boundedEndExclusive = periodEndExclusive < endExclusive ? periodEndExclusive : endExclusive
    const totalPeriodDays = Math.max(1, (periodEndExclusive - periodStart) / 86400000)
    const billableDays = Math.max(1, Math.ceil((boundedEndExclusive - periodStart) / 86400000))
    const baseCents = periodMonths === null ? totalCents : Math.round(totalCents * billableDays / totalPeriodDays)
    const amountCents = Math.max(0, Math.round(baseCents * (100 - discountPercent) / 100))
    const periodEnd = new Date(boundedEndExclusive)
    periodEnd.setUTCDate(periodEnd.getUTCDate() - 1)
    installments.push({ sequence: installments.length + 1, periodStart: dateKey(periodStart), periodEnd: dateKey(periodEnd), dueDate: dateKey(periodStart), amount: amountCents / 100 })
    if (boundedEndExclusive >= endExclusive || periodMonths === null) break
    periodStart = boundedEndExclusive
  }
  return installments
}

export const validatePromoCode = ({ code, now = new Date(), startsAt, expiresAt, maxRedemptions, redemptionCount, scopeType, scopeId, targetType, targetId, discountPercent }) => {
  if (typeof code !== 'string' || !/^[A-Z0-9-]{3,40}$/.test(code)) return 'invalid'
  if (startsAt && new Date(startsAt) > now) return 'not_started'
  if (expiresAt && new Date(expiresAt) <= now) return 'expired'
  if (Number.isInteger(maxRedemptions) && redemptionCount >= maxRedemptions) return 'limit_reached'
  if (scopeType !== 'all' && (scopeType !== targetType || Number(scopeId) !== Number(targetId))) return 'out_of_scope'
  if (!Number.isFinite(Number(discountPercent)) || Number(discountPercent) <= 0 || Number(discountPercent) > 100) return 'invalid'
  return null
}
