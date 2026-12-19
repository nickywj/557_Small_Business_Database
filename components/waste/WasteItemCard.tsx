import { Pressable, StyleSheet, Text, View } from "react-native";

import type { DraftWasteItem } from "../../types/waste";
import { convertedHint, enteredUnitLabel } from "../../utils/waste";
import { COLORS } from "../../theme/colors";

interface Props {
    item: DraftWasteItem;
    disabled?: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

export default function WasteItemCard({ item, disabled, onEdit, onRemove }: Props) {
    const hint = convertedHint(item);
    return (
        <View style={styles.card}>
            <View style={styles.top}>
                <Text style={styles.name} numberOfLines={2}>{item.product.name}</Text>
                <Text style={styles.qty}>
                    {Number(item.quantity.toFixed(2))} {enteredUnitLabel(item.product, item.enteredUnit)}
                </Text>
            </View>
            <Text style={styles.meta}>
                {item.reason}
                {hint ? ` · ${hint}` : ""}
            </Text>
            <View style={styles.actions}>
                <Pressable onPress={onEdit} disabled={disabled} hitSlop={6} accessibilityRole="button">
                    <Text style={[styles.action, disabled && styles.disabled]}>Edit</Text>
                </Pressable>
                <Pressable onPress={onRemove} disabled={disabled} hitSlop={6} accessibilityRole="button">
                    <Text style={[styles.action, styles.remove, disabled && styles.disabled]}>Remove</Text>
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
    top: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
    name: { flex: 1, fontSize: 16, fontWeight: "700", color: COLORS.text },
    qty: { fontSize: 16, fontWeight: "700", color: COLORS.danger },
    meta: { fontSize: 14, color: COLORS.secondaryText },
    actions: { flexDirection: "row", justifyContent: "flex-end", gap: 20, marginTop: 6 },
    action: { fontSize: 15, fontWeight: "600", color: COLORS.green },
    remove: { color: COLORS.danger },
    disabled: { opacity: 0.4 },
});
