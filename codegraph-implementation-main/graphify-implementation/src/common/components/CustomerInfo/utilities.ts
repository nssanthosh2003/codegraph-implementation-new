/**
 * Masks all characters except the last 4.
 * e.g. "AY123456" → "****3456"
 */
export function maskFFN(ffn: string): string {
  if (ffn.length <= 4) return ffn
  return '*'.repeat(ffn.length - 4) + ffn.slice(-4)
}

/**
 * Masks all digits except the last 4, preserving non-digit characters.
 * e.g. "+358 40 123 4567" → "+*** ** *** 4567"
 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length <= 4) return phone

  const maskUntil = digits.length - 4
  let digitIndex = 0
  let result = ''

  for (const char of phone) {
    if (/\d/.test(char)) {
      result += digitIndex < maskUntil ? '*' : char
      digitIndex++
    } else {
      result += char
    }
  }

  return result
}

/**
 * Shows the first 2 characters of the local part and the full domain.
 * e.g. "john.doe@example.com" → "jo***@example.com"
 */
export function maskEmail(email: string): string {
  const atIndex = email.indexOf('@')
  if (atIndex <= 0) return email

  const visible = email.slice(0, Math.min(2, atIndex))
  const domain = email.slice(atIndex)

  return visible + '***' + domain
}
