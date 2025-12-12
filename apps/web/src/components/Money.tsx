export function formatMoney(priceCents: number, currency: string) {
  const amount = priceCents / 100;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function Money({ priceCents, currency }: { priceCents: number; currency: string }) {
  return <span>{formatMoney(priceCents, currency)}</span>;
}
