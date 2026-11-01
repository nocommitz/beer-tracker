export type Currency = { code: string; symbol: string; name: string; decimals: number };

export const CURRENCIES: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'Euro', decimals: 2 },
  { code: 'GBP', symbol: '£', name: 'British Pound', decimals: 2 },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', decimals: 2 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', decimals: 2 },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', decimals: 2 },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', decimals: 2 },
  { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc', decimals: 2 },
  { code: 'SEK', symbol: 'kr ', name: 'Swedish Krona', decimals: 2 },
  { code: 'NOK', symbol: 'kr ', name: 'Norwegian Krone', decimals: 2 },
  { code: 'DKK', symbol: 'kr ', name: 'Danish Krone', decimals: 2 },
  { code: 'PLN', symbol: 'zł ', name: 'Polish Złoty', decimals: 2 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', decimals: 0 },
  { code: 'CNY', symbol: 'CN¥', name: 'Chinese Yuan', decimals: 2 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', decimals: 2 },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', decimals: 2 },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', decimals: 2 },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', decimals: 2 },
  { code: 'KES', symbol: 'KSh ', name: 'Kenyan Shilling', decimals: 2 },
  { code: 'NAD', symbol: 'N$', name: 'Namibian Dollar', decimals: 2 },
  { code: 'BWP', symbol: 'P', name: 'Botswana Pula', decimals: 2 },
];

export function getCurrency(code: string): Currency {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatMoney(amount: number, code: string): string {
  const c = getCurrency(code);
  const fixed = amount.toFixed(c.decimals);
  const [whole, frac] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${c.symbol}${frac ? `${grouped}.${frac}` : grouped}`;
}
