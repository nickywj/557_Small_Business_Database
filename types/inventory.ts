export interface OutOfStockItem {
    id: number;
    name: string;
    sku: string;
    unit: string;
    last_received_date: string | null; // YYYY-MM-DD
}

export interface InventorySearchResult {
    id: number;
    name: string;
    unit: string;
    quantity: number;
}
