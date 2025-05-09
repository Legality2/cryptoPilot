
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'USD', maximumFractionDigits?: number): string {
  const effectiveMaxFractionDigits = maximumFractionDigits !== undefined
    ? maximumFractionDigits
    : (currency === 'USD' && Math.abs(amount) >=1) || Math.abs(amount) === 0 ? 2 : (Math.abs(amount) < 0.0001 ? 8 : 6);


  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD', // Ensure currency is not empty
    minimumFractionDigits: 2, // Keep minimum 2 for consistency unless very small
    maximumFractionDigits: effectiveMaxFractionDigits,
  }).format(amount);
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit', // Corrected: removed extra single quote
  });
}

