export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMilliseconds(value: number): string {
  return `${formatNumber(value)} ms`;
}

