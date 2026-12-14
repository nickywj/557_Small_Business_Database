import { apiRequest } from "./api";
import { getToken } from "./auth";
import type { InventorySearchResult, OutOfStockItem } from "../types/inventory";

export async function searchInventory(
    query: string
): Promise<InventorySearchResult[]> {
    const token = await getToken();

    return apiRequest<InventorySearchResult[]>(
        `/inventory/search?q=${encodeURIComponent(query)}`,
        {},
        token
    );
}

export async function getOutOfStockItems(): Promise<OutOfStockItem[]> {
    const token = await getToken();

    return apiRequest<OutOfStockItem[]>("/inventory/out-of-stock", {}, token);
}
