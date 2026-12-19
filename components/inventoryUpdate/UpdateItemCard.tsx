import { Pressable, StyleSheet, Text, View } from "react-native";

import type { DraftInventoryUpdate } from "../../types/inventoryUpdate";
import { formatQuantity, formatStockLevel } from "../../utils/format";
import { COLORS } from "../../theme/colors";

interface Props {
    item: DraftInventoryUpdate;
    disabled?: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

export default function UpdateItemCard({ item, disabled, onEdit, onRemove }: Props) {
    const { product, newQuantity } = item;
    const change = newQuantity - product.quantity;
    const changeText =
        change === 0
            ? "no change"
            : `${change > 0 ? "+" : "−"}${formatQuantity(Math.abs(change), product.unit)}`;

    return (
        <View style={styles.card}>
            <Text style={styles.name} numberOfLines={2}>
                {product.name}
            </Text>
            <Text style={styles.line}>
                {formatQuantity(product.quantity, product.unit)}
                <Text style={styles.arrow}>  →  </Text>
                <Text style={[styles.newQty, newQuantity === 0 && styles.down]}>
                    {formatStockLevel(newQuantity, product.unit)}
                </Text>
            </Text>
            <Text style={[styles.change, change < 0 && styles.down]}>{changeText}</Text>

            <View style={styles.actions}>
                <Pressable onPress={onEdit} disabled={disabled} hitSlop={6} accessibilityRole="button">
                    <Text style={[styles.action, disabled && styles.disabled]}>Edit</Text>
                </Pressable>
                <Pressable onPress={onRemove} disabled={disabled} hitSlop={6} accessibilityRole="button">
                    <Text style={[styles.action, styles.remove, disabled && styles.disabled]}>
                        Remove
                    </Text>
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
        borderColor: COLORS.border,
        padding: 14,
        gap: 4,
    },
    name: { fontSize: 16, fontWeight: "700", color: COLORS.text },
    line: { fontSize: 15, color: COLORS.secondaryText },
    arrow: { color: COLORS.placeholder },
    newQty: { fontWeight: "700", color: COLORS.green },
    change: { fontSize: 13, color: COLORS.success },
    down: { color: COLORS.danger },
    actions: { flexDirection: "row", justifyContent: "flex-end", gap: 20, marginTop: 6 },
    action: { fontSize: 15, fontWeight: "600", color: COLORS.green },
    remove: { color: COLORS.danger },
    disabled: { opacity: 0.4 },
});
