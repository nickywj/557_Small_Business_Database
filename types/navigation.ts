// Screens reachable once logged in. App.tsx switches between them.
export type ScreenName =
    | "dashboard"
    | "updateInventory"
    | "enterWaste"
    | "processDelivery"
    | "lowStock"
    | "wasteManager";

// Screens only managers/owners may open.
export const MANAGER_ONLY_SCREENS: ScreenName[] = ["processDelivery", "lowStock", "wasteManager"];
