// Low Stock Items (managers/owners): every active item whose quantity on hand is
// under its minimum_quantity. Computed live, so an item leaves this list as soon
// as a delivery or update brings it back to its minimum.
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    BackHandler,
    Pressable,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

import AppHeader from "../components/dashboard/AppHeader";
import SideMenu from "../components/dashboard/SideMenu";
import { getLowStockItems } from "../services/inventoryUpdates";
import type { LowStockItem } from "../types/inventoryUpdate";
import type { ScreenName } from "../types/navigation";
import { formatQuantity } from "../utils/format";
import { COLORS } from "../theme/colors";

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function LowStockScreen({ onNavigate }: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const openMenu = useCallback(() => setMenuOpen(true), []);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    const [items, setItems] = useState<LowStockItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setItems(await getLowStockItems());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load low stock items.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            onNavigate("dashboard");
            return true;
        });
        return () => subscription.remove();
    }, [onNavigate]);

    return (
        <View style={styles.screen}>
            <StatusBar style="light" />
            <AppHeader onMenuPress={openMenu} />

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={
                    <RefreshControl refreshing={loading && items.length > 0} onRefresh={() => void load()} />
                }
            >
                <Text style={styles.title}>Low Stock Items</Text>
                <Text style={styles.subtitle}>
                    Items currently under their minimum quantity. Pull down to refresh.
                </Text>

                {error && (
                    <View style={styles.errorBox}>
                        <Text style={styles.errorText}>{error}</Text>
                        <Pressable onPress={() => void load()} hitSlop={8}>
                            <Text style={styles.link}>Try again</Text>
                        </Pressable>
                    </View>
                )}

                {loading && items.length === 0 ? (
                    <ActivityIndicator color={COLORS.green} style={styles.status} />
                ) : !error && items.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <Text style={styles.emptyText}>All items are at or above their minimum.</Text>
                    </View>
                ) : (
                    items.map((item) => {
                        const pct = item.minimum_quantity > 0
                            ? Math.max(0, Math.min(1, item.quantity / item.minimum_quantity))
                            : 0;
                        return (
                            <View key={item.product_id} style={styles.card}>
                                <View style={styles.row}>
                                    <Text style={styles.name} numberOfLines={2}>{item.product_name}</Text>
                                    <Text style={[styles.qty, item.quantity === 0 && styles.out]}>
                                        {item.quantity === 0 ? "Out of stock" : formatQuantity(item.quantity, item.unit)}
                                    </Text>
                                </View>
                                <View style={styles.bar}>
                                    <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
                                </View>
                                <Text style={styles.meta}>
                                    Minimum {formatQuantity(item.minimum_quantity, item.unit)} · need{" "}
                                    {formatQuantity(item.shortfall, item.unit)} more · SKU {item.sku}
                                </Text>
                            </View>
                        );
                    })
                )}
            </ScrollView>

            <SideMenu
                visible={menuOpen}
                onClose={closeMenu}
                currentScreen="lowStock"
                onNavigate={onNavigate}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: 16, gap: 12, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: "700", color: COLORS.text },
    subtitle: { fontSize: 15, color: COLORS.secondaryText },
    status: { paddingVertical: 24 },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 14,
        gap: 8,
    },
    row: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
    name: { flex: 1, fontSize: 16, fontWeight: "700", color: COLORS.text },
    qty: { fontSize: 16, fontWeight: "700", color: COLORS.danger },
    out: { fontSize: 14 },
    bar: { height: 6, borderRadius: 3, backgroundColor: COLORS.dangerSoft, overflow: "hidden" },
    barFill: { height: 6, backgroundColor: COLORS.danger },
    meta: { fontSize: 13, color: COLORS.secondaryText },
    emptyBox: {
        borderRadius: 12,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.borderStrong,
        padding: 24,
        alignItems: "center",
    },
    emptyText: { fontSize: 15, color: COLORS.secondaryText },
    errorBox: { gap: 4 },
    errorText: { color: COLORS.danger, fontSize: 14 },
    link: { color: COLORS.green, fontSize: 15, fontWeight: "600" },
});
