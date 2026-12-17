export const currency = (amount = 0) => new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
}).format(amount)

export const formatDate = (date) => new Date(date).toLocaleDateString(undefined, {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})
