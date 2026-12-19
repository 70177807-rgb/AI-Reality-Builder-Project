import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPKR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'PKR —';
  }
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function formatPKRCompact(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'PKR —';
  }
  if (amount >= 10_000_000) {
    return `PKR ${(amount / 10_000_000).toFixed(2)} Crore`;
  }
  if (amount >= 100_000) {
    return `PKR ${(amount / 100_000).toFixed(2)} Lakh`;
  }
  return formatPKR(amount);
}

export function formatPriceRangePKR(min: number, max: number): string {
  if (min === max) return formatPKR(min);
  return `${formatPKR(min)} – ${formatPKR(max)}`;
}

export function normalizePakistaniWhatsApp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('92') && digits.length >= 12) return digits;
  if (digits.startsWith('03') && digits.length === 11) return `92${digits.slice(1)}`;
  if (digits.startsWith('3') && digits.length === 10) return `92${digits}`;
  return digits.length >= 11 ? digits : null;
}

export function buildWhatsAppLink(phone: string | null | undefined, message: string): string | null {
  const normalized = normalizePakistaniWhatsApp(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const PAKISTAN_PLOT_PRESETS: Record<
  string,
  { label: string; marla: number; widthFt: number; lengthFt: number; areaSqft: number; coveredSqftTwoFloor: number }
> = {
  '3 Marla': { label: '3 Marla', marla: 3, widthFt: 22.5, lengthFt: 30, areaSqft: 675, coveredSqftTwoFloor: 1150 },
  '5 Marla': { label: '5 Marla', marla: 5, widthFt: 25, lengthFt: 45, areaSqft: 1125, coveredSqftTwoFloor: 1850 },
  '7 Marla': { label: '7 Marla', marla: 7, widthFt: 30, lengthFt: 52.5, areaSqft: 1575, coveredSqftTwoFloor: 2450 },
  '10 Marla': { label: '10 Marla', marla: 10, widthFt: 35, lengthFt: 65, areaSqft: 2275, coveredSqftTwoFloor: 3400 },
  '1 Kanal': { label: '1 Kanal', marla: 20, widthFt: 50, lengthFt: 90, areaSqft: 4500, coveredSqftTwoFloor: 6200 },
};
