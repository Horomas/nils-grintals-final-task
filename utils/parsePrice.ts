// "Rs. 1,500" → 1500. Removes everything that isn't a digit, then converts to a number.
export function parsePrice(text: string): number {
    return Number(text.replace(/\D/g, ''));
}
