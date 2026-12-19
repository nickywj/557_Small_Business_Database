// Update Inventory: set an item's quantity to what is actually on hand (a stock count).
//   * Managers/owners: can add several items (+ button); saved to the database immediately.
//     Any item that ends up under its minimum_quantity shows on the Low Stock Items page.
//   * Employees: one item at a time; it becomes an inventory update request that a manager
//     approves or denies from their dashboard. Stock does not change until it is approved.
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    BackHandler,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

import AppHeader from "../components/dashboard/AppHeader";
import SideMenu from "../components/dashboard/SideMenu";
import UpdateItemCard from "../components/inventoryUpdate/UpdateItemCard";
import UpdateItemForm from "../components/inventoryUpdate/UpdateItemForm";
import { useAuth } from "../contexts/AuthContext";
import { submitInventoryUpdates } from "../services/inventoryUpdates";
import type {
    DraftInventoryUpdate,
    InventoryUpdateResult,
} from "../types/inventoryUpdate";
import type { ScreenName } from "../types/navigation";
import { formatQuantity, formatStockLevel } from "../utils/format";
import { isManager } from "../utils/roles";
import { COLORS } from "../theme/colors";

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

// `null` = no form open, "new" = adding, otherwise the key of the item being edited.
type FormState = null | "new" | string;

export default function UpdateInventoryScreen({ onNavigate }: Props) {
    const { user } = useAuth();
    const manager = isManager(user);

    const [menuOpen, setMenuOpen] = useState(false);
    const openMenu = useCallback(() => setMenuOpen(true), []);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    const [items, setItems] = useState<DraftInventoryUpdate[]>([]);
    const [form, setForm] = useState<FormState>(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [result, setResult] = useState<InventoryUpdateResult | null>(null);

    // Employees always see the form while nothing has been saved (they get no + button).
    const employeeFormOpen = !manager && items.length === 0;
    const newFormOpen = form === "new" || employeeFormOpen;
    const editing = form !== null || employeeFormOpen;

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            if (form !== null) {
                setForm(null);
            } else {
                onNavigate("dashboard");
            }
            return true;
        });
        return () => subscription.remove();
    }, [form, onNavigate]);

    function handleSave(item: DraftInventoryUpdate) {
        setItems((current) => {
            const index = current.findIndex((i) => i.key === item.key);
            if (index === -1) return [...current, item];
            const copy = [...current];
            copy[index] = item;
            return copy;
        });
        setForm(null);
        setSubmitError(null);
        setResult(null);
    }

    async function handleSubmit() {
        if (items.length === 0) {
            setSubmitError("Save an item first.");
            return;
        }
        if (form !== null) {
            setSubmitError("Save or cancel the item you are editing first.");
            return;
        }
        setSubmitting(true);
        setSubmitError(null);
        try {
            const response = await submitInventoryUpdates(
                items.map((i) => ({ product_id: i.product.id, new_quantity: i.newQuantity }))
            );
            setResult(response);
            setItems([]);
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "Could not submit the update.");
        } finally {
            setSubmitting(false);
        }
    }

    const lowStockItems = result?.applied.filter((a) => a.is_low_stock) ?? [];

    return (
        <View style={styles.screen}>
            <StatusBar style="light" />
            <AppHeader onMenuPress={openMenu} />

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>Update Inventory</Text>
                    <Text style={styles.subtitle}>
                        {manager
                            ? "Set the counted quantity for one or more items. Changes are saved right away."
                            : "Set the counted quantity for an item. A manager will review it before stock changes."}
                    </Text>

                    {result?.status === "pending" && (
                        <View style={styles.successBox}>
                            <Text style={styles.successTitle}>Sent for approval</Text>
                            {result.requests.map((r) => (
                                <Text key={r.request_id} style={styles.successText}>
                                    {r.product_name}: {formatQuantity(r.current_quantity, r.unit)} →{" "}
                                    {formatStockLevel(r.requested_quantity, r.unit)}
                                </Text>
                            ))}
                            <Text style={styles.successText}>
                                Stock will update once a manager approves it.
                            </Text>
                        </View>
                    )}

                    {result?.status === "applied" && (
                        <View style={styles.successBox}>
                            <Text style={styles.successTitle}>Inventory updated</Text>
                            {result.applied.map((a) => (
                                <Text key={a.product_id} style={styles.successText}>
                                    • {a.product_name}: {formatQuantity(a.previous_quantity, a.unit)} →{" "}
                                    {formatStockLevel(a.new_quantity, a.unit)}
                                    {a.is_low_stock && a.new_quantity > 0 ? "  (low stock)" : ""}
                                </Text>
                            ))}
                            {lowStockItems.length > 0 && (
                                <Pressable onPress={() => onNavigate("lowStock")} hitSlop={8}>
                                    <Text style={styles.successLink}>
                                        {lowStockItems.length} item{lowStockItems.length === 1 ? " is" : "s are"}{" "}
                                        now under minimum. View Low Stock Items →
                                    </Text>
                                </Pressable>
                            )}
                        </View>
                    )}

                    <Text style={styles.sectionTitle}>
                        {manager ? `Items to update (${items.length})` : "Item to update"}
                    </Text>

                    {items.map((item) =>
                        form === item.key ? (
                            <UpdateItemForm
                                key={item.key}
                                initial={item}
                                excludeIds={items.filter((i) => i.key !== item.key).map((i) => i.product.id)}
                                showCancel
                                onSave={handleSave}
                                onCancel={() => setForm(null)}
                            />
                        ) : (
                            <UpdateItemCard
                                key={item.key}
                                item={item}
                                disabled={form !== null || submitting}
                                onEdit={() => setForm(item.key)}
                                onRemove={() => setItems((cur) => cur.filter((i) => i.key !== item.key))}
                            />
                        )
                    )}

                    {newFormOpen ? (
                        <UpdateItemForm
                            excludeIds={items.map((i) => i.product.id)}
                            showCancel={manager}
                            onSave={handleSave}
                            onCancel={() => setForm(null)}
                        />
                    ) : manager && form === null ? (
                        <Pressable
                            onPress={() => {
                                setForm("new");
                                setResult(null);
                            }}
                            disabled={submitting}
                            style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}
                            accessibilityRole="button"
                            accessibilityLabel="Add item to update"
                        >
                            <View style={styles.plusCircle}>
                                <Text style={styles.plus}>+</Text>
                            </View>
                            <Text style={styles.addText}>Add item</Text>
                        </Pressable>
                    ) : null}

                    <View style={styles.footer}>
                        {submitError && <Text style={styles.errorText}>{submitError}</Text>}
                        <Pressable
                            onPress={() => void handleSubmit()}
                            disabled={submitting}
                            style={({ pressed }) => [
                                styles.submitButton,
                                (submitting || items.length === 0 || editing) && styles.submitDisabled,
                                pressed && styles.pressed,
                            ]}
                            accessibilityRole="button"
                        >
                            {submitting ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.submitText}>
                                    {manager ? "Submit" : "Submit for Approval"}
                                </Text>
                            )}
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <SideMenu
                visible={menuOpen}
                onClose={closeMenu}
                currentScreen="updateInventory"
                onNavigate={onNavigate}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.background },
    flex: { flex: 1 },
    content: { padding: 16, gap: 12, paddingBottom: 48 },
    title: { fontSize: 24, fontWeight: "700", color: COLORS.text },
    subtitle: { fontSize: 15, color: COLORS.secondaryText },
    sectionTitle: { fontSize: 18, fontWeight: "700", color: COLORS.text, marginTop: 8 },
    addRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: COLORS.borderStrong,
    },
    plusCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: COLORS.green,
        alignItems: "center",
        justifyContent: "center",
    },
    plus: { color: "#FFFFFF", fontSize: 24, fontWeight: "600", lineHeight: 26 },
    addText: { fontSize: 16, fontWeight: "600", color: COLORS.green },
    footer: { marginTop: 16, gap: 10 },
    submitButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
    },
    submitDisabled: { opacity: 0.5 },
    submitText: { color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
    errorText: { color: COLORS.danger, fontSize: 14 },
    successBox: {
        backgroundColor: COLORS.successSoft,
        borderColor: COLORS.success,
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        gap: 4,
    },
    successTitle: { fontSize: 16, fontWeight: "700", color: COLORS.successText },
    successText: { fontSize: 14, color: COLORS.successText },
    successLink: { marginTop: 6, fontSize: 14, fontWeight: "700", color: COLORS.green },
    pressed: { opacity: 0.75 },
});
