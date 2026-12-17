export function formatCurrency(amount: number, currency = 'INR'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  if (currency.toUpperCase() === 'INR') {
    return `₹${safeAmount.toLocaleString('en-IN')}`;
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      maximumFractionDigits: 0,
    }).format(safeAmount);
  } catch {
    return `${currency} ${safeAmount.toLocaleString('en-US')}`;
  }
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '—';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRoi(roi: number | null | undefined): string {
  if (roi === null || roi === undefined || Number.isNaN(roi)) return '—';
  const sign = roi > 0 ? '+' : '';
  return `${sign}${roi}%`;
}
