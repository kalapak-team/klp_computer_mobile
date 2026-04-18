export const formatPrice = (amount: number, currency: string = 'USD'): string => {
  if (currency === 'KHR') {
    return `${Math.round(amount).toLocaleString()}៛`;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDiscount = (original: number, sale: number): string => {
  const percentage = Math.round(((original - sale) / original) * 100);
  return `-${percentage}%`;
};

export const convertToKHR = (usd: number, rate: number = 4100): number => {
  return Math.round(usd * rate);
};
