const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const AMOUNT_PATTERN = /^(\d+(\.\d{0,2})?|\.\d{1,2})$/;

// Today's date in the phone's local time zone, as YYYY-MM-DD.
export function todayString(): string {
    return toDateString(new Date());
}

export function toDateString(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function isValidDateString(value: string): boolean {
    if (!DATE_PATTERN.test(value)) return false;
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return (
        date.getFullYear() === y &&
        date.getMonth() === m - 1 &&
        date.getDate() === d
    );
}

export function addDays(dateString: string, days: number): string {
    const [y, m, d] = dateString.split("-").map(Number);
    return toDateString(new Date(y, m - 1, d + days));
}

// Parses "12", "12.5", "12.50", ".5" (max 2 decimals). Returns null if invalid.
export function parseAmount(value: string): number | null {
    const trimmed = value.trim();
    if (!AMOUNT_PATTERN.test(trimmed)) return null;
    return Number(trimmed);
}

// 45.00 -> "45", 12.50 -> "12.5"
export function formatQuantity(quantity: number, unit: string): string {
    return `${Number(quantity.toFixed(2))} ${unit}`;
}

// Like formatQuantity, but 0 reads as "Out of stock".
export function formatStockLevel(quantity: number, unit: string): string {
    return quantity === 0 ? "Out of stock" : formatQuantity(quantity, unit);
}

export function formatMoney(amount: number): string {
    return `$${amount.toFixed(2)}`;
}
