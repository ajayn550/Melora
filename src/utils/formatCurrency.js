/**
 * Formats a numeric amount into Indian Rupees (INR).
 * Kept in one utility so currency formatting can be updated globally in one place.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const numeric = Number(amount);
  if (Number.isNaN(numeric)) return '₹0';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}
