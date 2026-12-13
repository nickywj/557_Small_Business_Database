import { apiRequest } from "./api";
import { getToken } from "./auth";
import type {
    DeliveryCreateRequest,
    DeliveryLogged,
    DeliveryProductOption,
    SupplierOption,
} from "../types/delivery";

// All /deliveries endpoints are manager/owner only on the backend.

export async function getSuppliers(): Promise<SupplierOption[]> {
    const token = await getToken();
    return apiRequest<SupplierOption[]>("/deliveries/suppliers", {}, token);
}

export async function searchDeliveryProducts(
    query: string,
    supplierId: number | null
): Promise<DeliveryProductOption[]> {
    const token = await getToken();
    const params = new URLSearchParams({ q: query });
    if (supplierId !== null) {
        params.set("supplier_id", String(supplierId));
    }
    return apiRequest<DeliveryProductOption[]>(
        `/deliveries/products/search?${params.toString()}`,
        {},
        token
    );
}

export async function logDelivery(
    data: DeliveryCreateRequest
): Promise<DeliveryLogged> {
    const token = await getToken();
    return apiRequest<DeliveryLogged>(
        "/deliveries",
        { method: "POST", body: JSON.stringify(data) },
        token
    );
}
