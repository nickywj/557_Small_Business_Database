import type { DropdownOption } from "../components/common/Dropdown";
import type { DraftWasteItem, WasteEnteredUnit, WasteProductOption } from "../types/waste";

// Ounces first (the default) when the item's unit is a weight/volume, then its own unit.
export function wasteUnitOptions(product: WasteProductOption): DropdownOption<WasteEnteredUnit>[] {
    const options: DropdownOption<WasteEnteredUnit>[] = [];
    if (product.ounces_per_unit !== null) {
        options.push({ value: "oz", label: product.ounce_label ?? "oz" });
    }
    options.push({ value: "unit", label: product.unit });
    return options;
}

export function defaultWasteUnit(product: WasteProductOption): WasteEnteredUnit {
    return product.ounces_per_unit !== null ? "oz" : "unit";
}

export function enteredUnitLabel(product: WasteProductOption, unit: WasteEnteredUnit): string {
    return unit === "oz" ? product.ounce_label ?? "oz" : product.unit;
}

// "8 oz" -> "≈ 0.5 lbs" (only when the amount was typed in ounces).
export function convertedHint(item: Pick<DraftWasteItem, "product" | "quantity" | "enteredUnit">): string | null {
    const { product, quantity, enteredUnit } = item;
    if (enteredUnit !== "oz" || !product.ounces_per_unit) return null;
    const converted = quantity / product.ounces_per_unit;
    return `≈ ${Number(converted.toFixed(2)) || "<0.01"} ${product.unit}`;
}
