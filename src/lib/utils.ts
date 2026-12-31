export function cn(
    ...classes: Array<string | false | null | undefined>
): string {
    return classes.filter(Boolean).join(" ");
}

export function formatPrice(amount: number): string {
    if (!Number.isFinite(amount)) return "$0";
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

export function getEffectivePrice(
    price: number,
    discountPrice?: number | null
): number {
    if (
        typeof discountPrice === "number" &&
        discountPrice >= 0 &&
        discountPrice < price
    ) {
        return discountPrice;
    }
    return price;
}

export function getDiscountPercent(
    price: number,
    discountPrice?: number | null
): number | null {
    if (
        price <= 0 ||
        typeof discountPrice !== "number" ||
        discountPrice < 0 ||
        discountPrice >= price
    ) {
        return null;
    }
    return Math.round(((price - discountPrice) / price) * 100);
}

export function formatFileSize(bytes: number): string {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );
    const value = bytes / Math.pow(1024, index);
    return `${value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1)} ${units[index]}`;
}

export function getInitials(name?: string): string {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
