import type { InventorySearchResult } from "./inventory";

export interface InventoryUpdateItemInput {
    product_id: number;
    new_quantity: number;
}

export interface AppliedUpdate {
    product_id: number;
    product_name: string;
    unit: string;
    previous_quantity: number;
    new_quantity: number;
    minimum_quantity: number;
    is_low_stock: boolean;
}

export interface InventoryUpdateRequest {
    request_id: number;
    product_id: number;
    product_name: string;
    unit: string;
    current_quantity: number;
    requested_quantity: number;
    minimum_quantity: number;
    would_be_low_stock: boolean;
    requested_by: number;
    requested_by_name: string;
    request_date: string;
    request_status: string;
}

export interface InventoryUpdateResult {
    status: "applied" | "pending"; // applied = manager, pending = employee awaiting approval
    applied: AppliedUpdate[];
    requests: InventoryUpdateRequest[];
}

export interface LowStockItem {
    product_id: number;
    product_name: string;
    sku: string;
    unit: string;
    quantity: number;
    minimum_quantity: number;
    shortfall: number;
}

// An item saved on the Update Inventory page but not yet submitted.
export interface DraftInventoryUpdate {
    key: string;
    product: InventorySearchResult;
    newQuantity: number;
}
