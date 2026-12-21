// Estimated tax rate used on the cart page (5%). Change here if needed.
export const TAX_RATE = 0.05;

// Change currency/locale here if your backend prices are not in INR.
const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export const formatPrice = (value) => currency.format(Number(value) || 0);

export const round2 = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
