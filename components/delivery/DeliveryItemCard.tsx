import { Pressable, StyleSheet, Text, View } from "react-native";

import type { DraftDeliveryItem } from "../../types/delivery";
import { formatMoney, formatQuantity } from "../../utils/format";

interface Props {
    item: DraftDeliveryItem;
    disabled?: boolean;
    onEdit: () => void;
    onRemove: () => void;
}

export default function DeliveryItemCard({ item, disabled, onEdit, onRemove }: Props) {
    const { product } = item;
    const lineTotal = item.quantity * item.unitCost;

    return (
        <View style={styles.card}>
            <View style={styles.top}>
                <Text style={styles.name} numberOfLines={2}>
                    {product.name}
                </Text>
                <Text style={styles.qty}>
                    +{formatQuantity(item.quantity, product.unit)}
                </Text>
            </View>

            <Text style={styles.meta}>
                {formatMoney(item.unitCost)} / {product.unit} · Line total{" "}
                {formatMoney(lineTotal)}
            </Text>
            <Text style={styles.meta}>
                Expires: {item.expirationDate ?? "—"}
                {item.storageLocation ? ` · ${item.storageLocation}` : ""}
            </Text>

            <View style={styles.actions}>
                <Pressable
                    onPress={onEdit}
                    disabled={disabled}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${product.name}`}
                >
                    <Text style={[styles.action, disabled && styles.disabled]}>Edit</Text>
                </Pressable>
                <Pressable
                    onPress={onRemove}
                    disabled={disabled}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${product.name}`}
                >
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
        borderColor: "#D4DAE2",
        padding: 14,
        gap: 4,
    },
    top: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    name: {
        flex: 1,
        fontSize: 16,
        fontWeight: "700",
        color: "#203047",
    },
    qty: {
        fontSize: 16,
        fontWeight: "700",
        color: "#2457A7",
    },
    meta: {
        fontSize: 14,
        color: "#687386",
    },
    actions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 20,
        marginTop: 6,
    },
    action: {
        fontSize: 15,
        fontWeight: "600",
        color: "#2457A7",
    },
    remove: {
        color: "#B3261E",
    },
    disabled: {
        opacity: 0.4,
    },
});
