// Out of Stock section of the Dashboard: items with nothing left on hand.
// Shown on the Employee dashboard directly under the search bar.
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import { getOutOfStockItems } from "../../services/inventory";
import type { OutOfStockItem } from "../../types/inventory";

function formatDate(value: string): string {
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function OutOf() {
    const [items, setItems] = useState<OutOfStockItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setItems(await getOutOfStockItems());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load out-of-stock items.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    return (
        <View style={styles.panel}>
            <View style={styles.header}>
                <Text style={styles.title}>
                    Out of Stock{items.length > 0 ? ` (${items.length})` : ""}
                </Text>
                <Pressable
                    onPress={() => void load()}
                    disabled={loading}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Refresh out of stock items"
                >
                    <Text style={styles.link}>Refresh</Text>
                </Pressable>
            </View>

            {error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : loading && items.length === 0 ? (
                <ActivityIndicator color="#2457A7" style={styles.status} />
            ) : items.length === 0 ? (
                <Text style={styles.empty}>Nothing is out of stock.</Text>
            ) : (
                items.map((item, index) => (
                    <View key={item.id} style={[styles.row, index > 0 && styles.rowDivider]}>
                        <View style={styles.info}>
                            <Text style={styles.name} numberOfLines={1}>
                                {item.name}
                            </Text>
                            <Text style={styles.meta}>
                                {item.sku}
                                {item.last_received_date
                                    ? ` · last received ${formatDate(item.last_received_date)}`
                                    : ""}
                            </Text>
                        </View>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>0 {item.unit}</Text>
                        </View>
                    </View>
                ))
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#D4DAE2",
        borderLeftWidth: 4,
        borderLeftColor: "#B3261E",
        padding: 16,
        gap: 6,
    },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
    title: { flex: 1, fontSize: 18, fontWeight: "700", color: "#203047" },
    link: { color: "#2457A7", fontSize: 15, fontWeight: "600" },
    status: { paddingVertical: 12 },
    empty: { fontSize: 15, color: "#687386" },
    errorText: { color: "#B3261E", fontSize: 14 },
    row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10 },
    rowDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#D4DAE2" },
    info: { flex: 1 },
    name: { fontSize: 16, fontWeight: "600", color: "#203047" },
    meta: { fontSize: 13, color: "#687386" },
    badge: { backgroundColor: "#FBEDEC", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    badgeText: { color: "#B3261E", fontSize: 13, fontWeight: "700" },
});
