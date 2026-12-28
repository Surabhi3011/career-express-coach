const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', trailingZeroDisplay: 'stripIfInteger' });

export const formatMoney = (cents: number): string => (cents === 0 ? 'Free' : usd.format(cents / 100));
