export const enrollmentCurrency = 'ETB'

export const formatEnrollmentPrice = (amount: number) => new Intl.NumberFormat('en', {
  style: 'currency',
  currency: enrollmentCurrency,
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format(amount)

export const formatClassPriceUnit = (interval: 'one_time' | 'monthly' | 'term') => {
  if (interval === 'monthly') return '/ month'
  if (interval === 'term') return '/ 3-month term'
  return '/ batch'
}
