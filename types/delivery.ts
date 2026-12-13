export interface SupplierOption {
    id: number;
    name: string;
}

export interface DeliveryProductOption {
    id: number;
    name: string;
    sku: string;
    unit: string;
    quantity: number; // currently on hand
    expected_shelf_life_days: number | null;
    supplier_unit_cost: number | null; // usual price from the chosen supplier
}

export interface DeliveryItemInput {
    product_id: number;
    quantity: number;
    unit_cost: number;
    expiration_date: string | null; // YYYY-MM-DD
    storage_location: string | null;
}

export interface DeliveryCreateRequest {
    supplier_id: number;
    received_date: string; // YYYY-MM-DD
    items: DeliveryItemInput[];
}

export interface DeliveryItemLogged {
    order_item_id: number;
    batch_id: number;
    product_id: number;
    product_name: string;
    unit: string;
    quantity: number;
    unit_cost: number;
    expiration_date: string | null;
    storage_location: string | null;
    new_quantity_on_hand: number;
}

export interface DeliveryLogged {
    ord_id: number;
    supplier_id: number;
    supplier_name: string;
    purchase_date: string;
    received_date: string;
    ord_status: string;
    items: DeliveryItemLogged[];
}

// An item the manager has saved on the page but not yet logged.
export interface DraftDeliveryItem {
    key: string;
    product: DeliveryProductOption;
    quantity: number;
    unitCost: number;
    expirationDate: string | null;
    storageLocation: string;
}
