// Displays at the top of Owner and Manager Dashboards.
// Lists inventory updates employees submitted; the manager approves (stock is set to the
// requested quantity) or denies (request removed, stock unchanged).
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    approveUpdateRequest,
    denyUpdateRequest,
    getPendingUpdateRequests,
} from "../../services/inventoryUpdates";
import type { InventoryUpdateRequest } from "../../types/inventoryUpdate";
import { formatQuantity, formatStockLevel } from "../../utils/format";
import { COLORS } from "../../theme/colors";

interface Props {
    onViewLowStock: () => void;
}

function formatWhen(iso: string): string {
    const date = new Date(iso);
    return Number.isNaN(date.getTime())
        ? iso
        : date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function InventoryUpdateRequests({ onViewLowStock }: Props) {
    const [requests, setRequests] = useState<InventoryUpdateRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [notice, setNotice] = useState<{ text: string; lowStock: boolean } | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setRequests(await getPendingUpdateRequests());
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not load update requests.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    async function approve(request: InventoryUpdateRequest) {
        setBusyId(request.request_id);
        setError(null);
        try {
            const applied = await approveUpdateRequest(request.request_id);
            setRequests((cur) => cur.filter((r) => r.request_id !== request.request_id));
            setNotice({
                text: applied.new_quantity === 0
                    ? `Approved: ${applied.product_name} is now out of stock.`
                    : `Approved: ${applied.product_name} is now ${formatQuantity(applied.new_quantity, applied.unit)}.`,
                lowStock: applied.is_low_stock,
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not approve the request.");
            void load(); // e.g. someone else already handled it
        } finally {
            setBusyId(null);
        }
    }

    async function deny(request: InventoryUpdateRequest) {
        setBusyId(request.request_id);
        setError(null);
        try {
            await denyUpdateRequest(request.request_id);
            setRequests((cur) => cur.filter((r) => r.request_id !== request.request_id));
            setNotice({ text: `Denied: ${request.product_name} was not changed.`, lowStock: false });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not deny the request.");
            void load();
        } finally {
            setBusyId(null);
        }
    }

    function confirmDeny(request: InventoryUpdateRequest) {
        if (Platform.OS === "web") {
            void deny(request);
            return;
        }
        Alert.alert(
            "Deny this update?",
            `${request.requested_by_name}'s update to ${request.product_name} will be removed. Stock stays the same.`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Deny", style: "destructive", onPress: () => void deny(request) },
            ]
        );
    }

    return (
        <View style={styles.panel}>
            <View style={styles.header}>
                <Text style={styles.title}>
                    Inventory Update Requests{requests.length > 0 ? ` (${requests.length})` : ""}
                </Text>
                <Pressable onPress={() => void load()} disabled={loading} hitSlop={8} accessibilityRole="button">
                    <Text style={styles.link}>Refresh</Text>
                </Pressable>
            </View>

            {notice && (
                <View style={styles.notice}>
                    <Text style={styles.noticeText}>{notice.text}</Text>
                    {notice.lowStock && (
                        <Pressable onPress={onViewLowStock} hitSlop={8}>
                            <Text style={styles.noticeLink}>
                                It is under its minimum. View Low Stock Items →
                            </Text>
                        </Pressable>
                    )}
                </View>
            )}

            {error && <Text style={styles.errorText}>{error}</Text>}

            {loading && requests.length === 0 ? (
                <ActivityIndicator color={COLORS.green} style={styles.status} />
            ) : requests.length === 0 ? (
                <Text style={styles.empty}>No pending requests.</Text>
            ) : (
                requests.map((r) => {
                    const busy = busyId === r.request_id;
                    return (
                        <View key={r.request_id} style={styles.card}>
                            <Text style={styles.product}>{r.product_name}</Text>
                            <Text style={styles.qty}>
                                {formatQuantity(r.current_quantity, r.unit)}
                                <Text style={styles.arrow}>  →  </Text>
                                <Text style={[styles.newQty, r.requested_quantity === 0 && styles.warning]}>
                                    {formatStockLevel(r.requested_quantity, r.unit)}
                                </Text>
                            </Text>
                            <Text style={styles.meta}>
                                {r.requested_by_name} · {formatWhen(r.request_date)}
                            </Text>
                            {r.would_be_low_stock && (
                                <Text style={styles.warning}>
                                    Below minimum of {formatQuantity(r.minimum_quantity, r.unit)}
                                </Text>
                            )}
                            <View style={styles.actions}>
                                <Pressable
                                    onPress={() => confirmDeny(r)}
                                    disabled={busyId !== null}
                                    style={({ pressed }) => [styles.denyButton, (pressed || busy) && styles.pressed]}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Deny update to ${r.product_name}`}
                                >
                                    <Text style={styles.denyText}>Deny</Text>
                                </Pressable>
                                <Pressable
                                    onPress={() => void approve(r)}
                                    disabled={busyId !== null}
                                    style={({ pressed }) => [styles.approveButton, (pressed || busy) && styles.pressed]}
                                    accessibilityRole="button"
                                    accessibilityLabel={`Approve update to ${r.product_name}`}
                                >
                                    {busy ? (
                                        <ActivityIndicator color="#FFFFFF" />
                                    ) : (
                                        <Text style={styles.approveText}>Approve</Text>
                                    )}
                                </Pressable>
                            </View>
                        </View>
                    );
                })
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    panel: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        gap: 10,
    },
    header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    title: { fontSize: 18, fontWeight: "700", color: COLORS.text, flex: 1 },
    link: { color: COLORS.green, fontSize: 15, fontWeight: "600" },
    status: { paddingVertical: 12 },
    empty: { fontSize: 15, color: COLORS.secondaryText },
    errorText: { color: COLORS.danger, fontSize: 14 },
    notice: { backgroundColor: COLORS.successSoft, borderRadius: 10, padding: 10, gap: 4 },
    noticeText: { color: COLORS.successText, fontSize: 14 },
    noticeLink: { color: COLORS.green, fontSize: 14, fontWeight: "700" },
    card: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        padding: 12,
        gap: 3,
    },
    product: { fontSize: 16, fontWeight: "700", color: COLORS.text },
    qty: { fontSize: 15, color: COLORS.secondaryText },
    arrow: { color: COLORS.placeholder },
    newQty: { fontWeight: "700", color: COLORS.green },
    meta: { fontSize: 13, color: COLORS.secondaryText },
    warning: { fontSize: 13, color: COLORS.danger, fontWeight: "600" },
    actions: { flexDirection: "row", gap: 10, marginTop: 8 },
    approveButton: {
        flex: 1,
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        paddingVertical: 11,
        alignItems: "center",
    },
    approveText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
    denyButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.danger,
        borderRadius: 10,
        paddingVertical: 11,
        alignItems: "center",
    },
    denyText: { color: COLORS.danger, fontSize: 15, fontWeight: "700" },
    pressed: { opacity: 0.6 },
});
