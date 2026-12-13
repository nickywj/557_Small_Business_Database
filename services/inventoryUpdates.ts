import { apiRequest } from "./api";
import { getToken } from "./auth";
import type {
    AppliedUpdate,
    InventoryUpdateItemInput,
    InventoryUpdateRequest,
    InventoryUpdateResult,
    LowStockItem,
} from "../types/inventoryUpdate";

// Any role. Managers/owners: saved immediately. Employees: one item, sent for approval.
export async function submitInventoryUpdates(
    items: InventoryUpdateItemInput[]
): Promise<InventoryUpdateResult> {
    const token = await getToken();
    return apiRequest<InventoryUpdateResult>(
        "/inventory/updates",
        { method: "POST", body: JSON.stringify({ items }) },
        token
    );
}

// ---- Manager/owner only ----

export async function getPendingUpdateRequests(): Promise<InventoryUpdateRequest[]> {
    const token = await getToken();
    return apiRequest<InventoryUpdateRequest[]>("/inventory-update-requests", {}, token);
}

export async function approveUpdateRequest(requestId: number): Promise<AppliedUpdate> {
    const token = await getToken();
    return apiRequest<AppliedUpdate>(
        `/inventory-update-requests/${requestId}/approve`,
        { method: "POST" },
        token
    );
}

export async function denyUpdateRequest(requestId: number): Promise<void> {
    const token = await getToken();
    await apiRequest<null>(
        `/inventory-update-requests/${requestId}/deny`,
        { method: "POST" },
        token
    );
}

export async function getLowStockItems(): Promise<LowStockItem[]> {
    const token = await getToken();
    return apiRequest<LowStockItem[]>("/inventory/low-stock", {}, token);
}
