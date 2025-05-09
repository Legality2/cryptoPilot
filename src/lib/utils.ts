
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'USD', maximumFractionDigits?: number): string {
  let minDigitsDefault = 2;
  let maxDigitsDefault;

  // Determine default maxDigits if not provided
  if (currency === 'USD' && Math.abs(amount) >= 1 || Math.abs(amount) === 0) {
    maxDigitsDefault = 2;
  } else if (Math.abs(amount) < 0.0001 && Math.abs(amount) !== 0) {
    maxDigitsDefault = 8;
  } else {
    maxDigitsDefault = 6;
  }

  let finalMinDigits = minDigitsDefault;
  let finalMaxDigits = maximumFractionDigits !== undefined ? maximumFractionDigits : maxDigitsDefault;

  if (maximumFractionDigits !== undefined) {
    // If maximumFractionDigits is explicitly provided, it dictates the precision.
    // minDigits should not exceed this.
    finalMinDigits = Math.min(minDigitsDefault, maximumFractionDigits);
    // Ensure minDigits is not less than 0
    finalMinDigits = Math.max(0, finalMinDigits);
  }
  
  // Ensure maxDigits is not less than minDigits
  if (finalMaxDigits < finalMinDigits) {
    finalMaxDigits = finalMinDigits;
  }

  // Ensure digits are within valid range for Intl.NumberFormat (typically 0-20)
  finalMinDigits = Math.max(0, Math.min(20, finalMinDigits));
  finalMaxDigits = Math.max(0, Math.min(20, finalMaxDigits));
  // Final check: min must be <= max
  finalMinDigits = Math.min(finalMinDigits, finalMaxDigits);


  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD', // Ensure currency is not empty
    minimumFractionDigits: finalMinDigits,
    maximumFractionDigits: finalMaxDigits,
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
      minute: '2-digit',
  });
}

