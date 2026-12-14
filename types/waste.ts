// Must match WASTE_REASONS in backend/schemas/waste.py.
export const WASTE_REASONS = [
    "Not specified",
    "Spoiled",
    "Expired",
    "Dropped / Spilled",
    "Prep Error",
    "Customer Return",
    "Other",
] as const;

export type WasteReason = (typeof WASTE_REASONS)[number];

// "oz" = amount typed in (fluid) ounces; "unit" = in the product's own unit.
export type WasteEnteredUnit = "oz" | "unit";

export interface WasteProductOption {
    id: number;
    name: string;
    sku: string;
    unit: string;
    ounces_per_unit: number | null; // null = counted item, no ounces option
    ounce_label: string | null; // "oz" or "fl oz"
}

export interface WasteItemInput {
    product_id: number;
    quantity: number;
    entered_unit: WasteEnteredUnit;
    reason: WasteReason;
}

export interface WasteRecord {
    waste_id: number;
    waste_date: string;
    product_id: number;
    product_name: string;
    unit: string;
    quantity_wasted: number; // in the product's unit
    waste_cost: number;
    waste_reason: string;
    notes: string | null; // e.g. "Entered as 8 oz"
    reported_by: number;
    reported_by_name: string;
}

export interface WastePage {
    records: WasteRecord[];
    total_count: number;
    total_cost: number;
}

export interface WasteReporter {
    id: number;
    name: string;
    role: string;
}

export interface WasteFilters {
    start: string | null; // YYYY-MM-DD
    end: string | null;
    reportedBy: number | null;
    productId: number | null;
}

// An item saved on the Enter Waste page but not yet submitted.
export interface DraftWasteItem {
    key: string;
    product: WasteProductOption;
    quantity: number;
    enteredUnit: WasteEnteredUnit;
    reason: WasteReason;
}
