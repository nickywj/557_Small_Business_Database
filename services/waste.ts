import { apiRequest } from "./api";
import { getToken } from "./auth";
import type {
    WasteFilters,
    WasteItemInput,
    WastePage,
    WasteProductOption,
    WasteRecord,
    WasteReporter,
} from "../types/waste";

// ---- Any role ----

export async function searchWasteProducts(query: string): Promise<WasteProductOption[]> {
    const token = await getToken();
    return apiRequest<WasteProductOption[]>(
        `/waste/products/search?q=${encodeURIComponent(query)}`,
        {},
        token
    );
}

export async function logWaste(items: WasteItemInput[]): Promise<{ records: WasteRecord[] }> {
    const token = await getToken();
    return apiRequest<{ records: WasteRecord[] }>(
        "/waste",
        { method: "POST", body: JSON.stringify({ items }) },
        token
    );
}

// ---- Manager/owner only ----

export async function getWaste(
    filters: WasteFilters,
    limit: number,
    offset: number
): Promise<WastePage> {
    const token = await getToken();
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (filters.start) params.set("start", filters.start);
    if (filters.end) params.set("end", filters.end);
    if (filters.reportedBy !== null) params.set("reported_by", String(filters.reportedBy));
    if (filters.productId !== null) params.set("product_id", String(filters.productId));
    return apiRequest<WastePage>(`/waste?${params.toString()}`, {}, token);
}

export async function getWasteReporters(): Promise<WasteReporter[]> {
    const token = await getToken();
    return apiRequest<WasteReporter[]>("/waste/reporters", {}, token);
}
