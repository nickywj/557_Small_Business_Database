import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import Dropdown from "../common/Dropdown";
import WasteProductSearch from "./WasteProductSearch";
import {
    WASTE_REASONS,
    type DraftWasteItem,
    type WasteEnteredUnit,
    type WasteProductOption,
    type WasteReason,
} from "../../types/waste";
import { parseAmount } from "../../utils/format";
import { convertedHint, defaultWasteUnit, wasteUnitOptions } from "../../utils/waste";
import { COLORS } from "../../theme/colors";

interface Props {
    initial?: DraftWasteItem;
    onSave: (item: DraftWasteItem) => void;
    onCancel: () => void;
}

let nextKey = 1;

export default function WasteItemForm({ initial, onSave, onCancel }: Props) {
    const [product, setProduct] = useState<WasteProductOption | null>(initial?.product ?? null);
    const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : "");
    const [enteredUnit, setEnteredUnit] = useState<WasteEnteredUnit>(initial?.enteredUnit ?? "oz");
    const [reason, setReason] = useState<WasteReason>(initial?.reason ?? "Not specified");
    const [productError, setProductError] = useState<string | null>(null);
    const [quantityError, setQuantityError] = useState<string | null>(null);

    const qty = parseAmount(quantity);
    const hint = product && qty ? convertedHint({ product, quantity: qty, enteredUnit }) : null;

    function selectProduct(next: WasteProductOption | null) {
        setProduct(next);
        setProductError(null);
        if (next) setEnteredUnit(defaultWasteUnit(next));
    }

    function handleSave() {
        const pError = product ? null : "Select an item from the list.";
        const qError = qty === null || qty <= 0 ? "Enter an amount greater than 0 (up to 2 decimals)." : null;
        setProductError(pError);
        setQuantityError(qError);
        if (!product || qty === null || qty <= 0) return;
        onSave({
            key: initial?.key ?? `waste-${nextKey++}`,
            product,
            quantity: qty,
            enteredUnit,
            reason,
        });
    }

    return (
        <View style={styles.card}>
            <Text style={styles.cardTitle}>{initial ? "Edit item" : "Add item"}</Text>

            <Text style={styles.label}>Inventory item</Text>
            <WasteProductSearch selected={product} onSelect={selectProduct} hasError={!!productError} />
            {productError && <Text style={styles.fieldError}>{productError}</Text>}

            <Text style={styles.label}>Amount thrown out</Text>
            <View style={styles.row}>
                <TextInput
                    style={[styles.input, styles.amount, quantityError && styles.inputError]}
                    placeholder="0"
                    placeholderTextColor={COLORS.placeholder}
                    value={quantity}
                    onChangeText={(t) => {
                        setQuantity(t);
                        setQuantityError(null);
                    }}
                    keyboardType="decimal-pad"
                />
                <Dropdown
                    style={styles.unit}
                    value={enteredUnit}
                    options={product ? wasteUnitOptions(product) : [{ value: "oz", label: "oz" }]}
                    onChange={setEnteredUnit}
                    disabled={!product}
                    accessibilityLabel="Unit of measurement"
                />
            </View>
            {quantityError ? (
                <Text style={styles.fieldError}>{quantityError}</Text>
            ) : hint ? (
                <Text style={styles.hint}>{hint}</Text>
            ) : product && product.ounces_per_unit === null ? (
                <Text style={styles.hint}>This item is counted in {product.unit}.</Text>
            ) : null}

            <Text style={styles.label}>Reason (optional)</Text>
            <Dropdown
                value={reason}
                options={WASTE_REASONS.map((r) => ({ value: r, label: r }))}
                onChange={setReason}
                accessibilityLabel="Waste reason"
            />

            <View style={styles.actions}>
                <Pressable
                    onPress={onCancel}
                    style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                >
                    <Text style={styles.secondaryText}>Cancel</Text>
                </Pressable>
                <Pressable
                    onPress={handleSave}
                    style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                >
                    <Text style={styles.primaryText}>Save Item</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.green,
        padding: 16,
        gap: 6,
    },
    cardTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text, marginBottom: 4 },
    label: { fontSize: 14, fontWeight: "600", color: COLORS.text, marginTop: 8 },
    row: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        backgroundColor: COLORS.field,
        color: COLORS.text,
    },
    amount: { flex: 1 },
    unit: { width: 130 },
    inputError: { borderColor: COLORS.danger },
    fieldError: { color: COLORS.danger, fontSize: 13 },
    hint: { color: COLORS.secondaryText, fontSize: 13 },
    actions: { flexDirection: "row", gap: 12, marginTop: 14 },
    primaryButton: {
        flex: 1,
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
    },
    primaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
    secondaryButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    secondaryText: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
    pressed: { opacity: 0.75 },
});
