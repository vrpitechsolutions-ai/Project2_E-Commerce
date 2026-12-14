export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isStrongPassword(value: string): boolean {
  return value.length >= 8 && value.length <= 128;
}

export function isValidOtp(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}
