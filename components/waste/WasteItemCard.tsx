import { Pressable, StyleSheet, Text, View } from "react-native";

import type { DraftWasteItem } from "../../types/waste";
import { convertedHint, enteredUnitLabel } from "../../utils/waste";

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
        borderColor: "#D4DAE2",
        padding: 14,
        gap: 4,
    },
    top: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
    name: { flex: 1, fontSize: 16, fontWeight: "700", color: "#203047" },
    qty: { fontSize: 16, fontWeight: "700", color: "#B3261E" },
    meta: { fontSize: 14, color: "#687386" },
    actions: { flexDirection: "row", justifyContent: "flex-end", gap: 20, marginTop: 6 },
    action: { fontSize: 15, fontWeight: "600", color: "#2457A7" },
    remove: { color: "#B3261E" },
    disabled: { opacity: 0.4 },
});
