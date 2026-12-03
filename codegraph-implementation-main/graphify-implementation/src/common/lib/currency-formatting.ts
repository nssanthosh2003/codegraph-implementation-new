
export function formatCurrency(
    baseAmount: number,
    currencyCode: string,
    decimals?: number,
    locale?: string
): string {
    // Validate currency code
    if (!currencyCode || typeof currencyCode !== 'string') {
        currencyCode = 'USD'; // Default fallback
    }

    const detectedLocale = process.env.NEXT_PUBLIC_LOCALE;

    // Format with Intl and insert non-breaking space after symbol
    const formatted = new Intl.NumberFormat(detectedLocale, {
        style: "currency",
        currency: currencyCode,
        currencyDisplay: 'code'
    }).format(baseAmount);
    // Ensure exactly one space after currency code for prefix formats.
    return formatted.replace(/^(\D+)/, (prefix) => (/[\s\u00A0]$/.test(prefix) ? prefix : `${prefix}\u00A0`));
}

