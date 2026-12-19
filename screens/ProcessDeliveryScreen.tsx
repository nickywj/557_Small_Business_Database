// This is different from the update inventory screen (update inventory changes the value of that item's quantity).
// The Process Delivery screen lets a Manager or Owner enter multiple items at once and, instead of setting the
// quantity of an item to a value, ADDS the delivered amount to the existing quantity.
//
// Logging a delivery creates (in one transaction on the backend):
//   purchaseorders (status 'Received') -> purchaseorderitems -> inventorybatches -> stockmovement ('Received')
// so every item delivered together shares the same purchase order (ord_id).
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    BackHandler,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

import AppHeader from "../components/dashboard/AppHeader";
import SideMenu from "../components/dashboard/SideMenu";
import DeliveryItemCard from "../components/delivery/DeliveryItemCard";
import DeliveryItemForm from "../components/delivery/DeliveryItemForm";
import { getSuppliers, logDelivery } from "../services/deliveries";
import type {
    DeliveryLogged,
    DraftDeliveryItem,
    SupplierOption,
} from "../types/delivery";
import type { ScreenName } from "../types/navigation";
import {
    formatMoney,
    formatQuantity,
    isValidDateString,
    todayString,
} from "../utils/format";
import { COLORS } from "../theme/colors";

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

// `null` = form closed, "new" = adding, otherwise the key of the item being edited.
type FormState = null | "new" | string;

export default function ProcessDeliveryScreen({ onNavigate }: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const openMenu = useCallback(() => setMenuOpen(true), []);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
    const [suppliersLoading, setSuppliersLoading] = useState(true);
    const [suppliersError, setSuppliersError] = useState<string | null>(null);
    const [supplierId, setSupplierId] = useState<number | null>(null);
    const [supplierPickerOpen, setSupplierPickerOpen] = useState(false);

    const [receivedDate, setReceivedDate] = useState(todayString());
    const [items, setItems] = useState<DraftDeliveryItem[]>([]);
    const [form, setForm] = useState<FormState>(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [lastLogged, setLastLogged] = useState<DeliveryLogged | null>(null);

    const loadSuppliers = useCallback(async () => {
        setSuppliersLoading(true);
        setSuppliersError(null);
        try {
            setSuppliers(await getSuppliers());
        } catch (err) {
            setSuppliersError(
                err instanceof Error ? err.message : "Could not load suppliers."
            );
        } finally {
            setSuppliersLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSuppliers();
    }, [loadSuppliers]);

    // Android back: close the item form first, otherwise go back to the dashboard.
    // (The side menu registers its own handler, which runs first while it is open.)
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

    const supplier = suppliers.find((s) => s.id === supplierId) ?? null;
    const receivedDateValid =
        isValidDateString(receivedDate) && receivedDate <= todayString();
    const deliveryTotal = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0),
        [items]
    );

    function handleSaveItem(item: DraftDeliveryItem) {
        setItems((current) => {
            const index = current.findIndex((i) => i.key === item.key);
            if (index === -1) return [...current, item];
            const copy = [...current];
            copy[index] = item;
            return copy;
        });
        setForm(null);
        setSubmitError(null);
    }

    function handleRemoveItem(key: string) {
        setItems((current) => current.filter((i) => i.key !== key));
    }

    function validateDelivery(): string | null {
        if (supplierId === null) return "Select the supplier this delivery came from.";
        if (!receivedDateValid) {
            return "Enter a valid received date (YYYY-MM-DD), not in the future.";
        }
        if (form !== null) return "Save or cancel the item you are editing first.";
        if (items.length === 0) return "Add at least one item to the delivery.";
        const tooEarly = items.find(
            (i) => i.expirationDate !== null && i.expirationDate < receivedDate
        );
        if (tooEarly) {
            return `${tooEarly.product.name}: expiration date is before the received date.`;
        }
        return null;
    }

    async function submitDelivery() {
        if (supplierId === null) return;
        setSubmitting(true);
        setSubmitError(null);
        try {
            const result = await logDelivery({
                supplier_id: supplierId,
                received_date: receivedDate,
                items: items.map((item) => ({
                    product_id: item.product.id,
                    quantity: item.quantity,
                    unit_cost: item.unitCost,
                    expiration_date: item.expirationDate,
                    storage_location: item.storageLocation || null,
                })),
            });
            setLastLogged(result);
            setItems([]);
            setReceivedDate(todayString());
        } catch (err) {
            setSubmitError(
                err instanceof Error ? err.message : "Could not log the delivery."
            );
        } finally {
            setSubmitting(false);
        }
    }

    function handleLogDelivery() {
        const problem = validateDelivery();
        if (problem) {
            setSubmitError(problem);
            return;
        }
        setSubmitError(null);

        const summary = `${items.length} item${items.length === 1 ? "" : "s"} from ${
            supplier?.name ?? "supplier"
        }, total ${formatMoney(deliveryTotal)}.`;

        // Multi-button Alert is not supported on web, so submit directly there.
        if (Platform.OS === "web") {
            void submitDelivery();
            return;
        }
        Alert.alert("Log this delivery?", `${summary}\n\nInventory quantities will be updated.`, [
            { text: "Cancel", style: "cancel" },
            { text: "Log Delivery", onPress: () => void submitDelivery() },
        ]);
    }

    return (
        <View style={styles.screen}>
            <StatusBar style="light" />
            <AppHeader onMenuPress={openMenu} />

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={styles.title}>Process Delivery</Text>
                    <Text style={styles.subtitle}>
                        Add each item that arrived. Quantities are added to current stock
                        when you log the delivery.
                    </Text>

                    {lastLogged && (
                        <View style={styles.successBox}>
                            <Text style={styles.successTitle}>
                                Delivery logged · Purchase order #{lastLogged.ord_id}
                            </Text>
                            <Text style={styles.successText}>
                                {lastLogged.supplier_name} · received {lastLogged.received_date}
                            </Text>
                            {lastLogged.items.map((item) => (
                                <Text key={item.batch_id} style={styles.successText}>
                                    • {item.product_name}: +
                                    {formatQuantity(item.quantity, item.unit)} (now{" "}
                                    {formatQuantity(item.new_quantity_on_hand, item.unit)})
                                </Text>
                            ))}
                            <Pressable onPress={() => setLastLogged(null)} hitSlop={8}>
                                <Text style={styles.dismiss}>Dismiss</Text>
                            </Pressable>
                        </View>
                    )}

                    {/* ---- Delivery details ---- */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Supplier</Text>
                        {suppliersLoading ? (
                            <ActivityIndicator color={COLORS.green} style={styles.inlineStatus} />
                        ) : suppliersError ? (
                            <View style={styles.inlineStatus}>
                                <Text style={styles.errorText}>{suppliersError}</Text>
                                <Pressable onPress={() => void loadSuppliers()} hitSlop={8}>
                                    <Text style={styles.link}>Try again</Text>
                                </Pressable>
                            </View>
                        ) : (
                            <View>
                                <Pressable
                                    style={styles.picker}
                                    onPress={() => setSupplierPickerOpen((open) => !open)}
                                    disabled={submitting}
                                    accessibilityRole="button"
                                    accessibilityLabel="Choose supplier"
                                >
                                    <Text
                                        style={[
                                            styles.pickerText,
                                            !supplier && styles.placeholder,
                                        ]}
                                    >
                                        {supplier?.name ?? "Select a supplier"}
                                    </Text>
                                    <Text style={styles.chevron}>
                                        {supplierPickerOpen ? "▲" : "▼"}
                                    </Text>
                                </Pressable>
                                {supplierPickerOpen && (
                                    <View style={styles.dropdown}>
                                        {suppliers.map((s, index) => (
                                            <Pressable
                                                key={s.id}
                                                onPress={() => {
                                                    setSupplierId(s.id);
                                                    setSupplierPickerOpen(false);
                                                }}
                                                style={({ pressed }) => [
                                                    styles.option,
                                                    index > 0 && styles.optionDivider,
                                                    (pressed || s.id === supplierId) &&
                                                        styles.optionActive,
                                                ]}
                                            >
                                                <Text style={styles.optionText}>{s.name}</Text>
                                            </Pressable>
                                        ))}
                                    </View>
                                )}
                            </View>
                        )}

                        <Text style={styles.label}>Received date</Text>
                        <TextInput
                            style={[styles.input, !receivedDateValid && styles.inputError]}
                            value={receivedDate}
                            onChangeText={setReceivedDate}
                            placeholder="YYYY-MM-DD"
                            placeholderTextColor={COLORS.placeholder}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="numbers-and-punctuation"
                            maxLength={10}
                            editable={!submitting}
                        />
                    </View>

                    {/* ---- Items in this delivery ---- */}
                    <Text style={styles.sectionTitle}>
                        Items in this delivery ({items.length})
                    </Text>

                    {items.length === 0 && form === null && (
                        <Text style={styles.empty}>No items added yet.</Text>
                    )}

                    {items.map((item) =>
                        form === item.key ? (
                            <DeliveryItemForm
                                key={item.key}
                                supplierId={supplierId}
                                receivedDate={receivedDate}
                                initial={item}
                                onSave={handleSaveItem}
                                onCancel={() => setForm(null)}
                            />
                        ) : (
                            <DeliveryItemCard
                                key={item.key}
                                item={item}
                                disabled={form !== null || submitting}
                                onEdit={() => setForm(item.key)}
                                onRemove={() => handleRemoveItem(item.key)}
                            />
                        )
                    )}

                    {form === "new" ? (
                        <DeliveryItemForm
                            supplierId={supplierId}
                            receivedDate={receivedDate}
                            onSave={handleSaveItem}
                            onCancel={() => setForm(null)}
                        />
                    ) : form === null ? (
                        <Pressable
                            onPress={() => {
                                setForm("new");
                                setLastLogged(null);
                            }}
                            disabled={submitting}
                            style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}
                            accessibilityRole="button"
                            accessibilityLabel="Add item to delivery"
                        >
                            <View style={styles.plusCircle}>
                                <Text style={styles.plus}>+</Text>
                            </View>
                            <Text style={styles.addText}>Add item</Text>
                        </Pressable>
                    ) : null}

                    {/* ---- Log delivery ---- */}
                    <View style={styles.footer}>
                        {items.length > 0 && (
                            <Text style={styles.total}>
                                Delivery total: {formatMoney(deliveryTotal)}
                            </Text>
                        )}
                        {submitError && <Text style={styles.errorText}>{submitError}</Text>}
                        <Pressable
                            onPress={handleLogDelivery}
                            disabled={submitting}
                            style={({ pressed }) => [
                                styles.logButton,
                                (submitting || items.length === 0) && styles.logButtonDisabled,
                                pressed && styles.pressed,
                            ]}
                            accessibilityRole="button"
                        >
                            {submitting ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.logText}>Log Delivery</Text>
                            )}
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <SideMenu
                visible={menuOpen}
                onClose={closeMenu}
                currentScreen="processDelivery"
                onNavigate={onNavigate}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    flex: {
        flex: 1,
    },
    content: {
        padding: 16,
        gap: 12,
        paddingBottom: 48,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: COLORS.text,
    },
    subtitle: {
        fontSize: 15,
        color: COLORS.secondaryText,
    },
    section: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        gap: 6,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: COLORS.text,
        marginTop: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: COLORS.text,
        marginTop: 4,
    },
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
    inputError: {
        borderColor: COLORS.danger,
    },
    picker: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 13,
        backgroundColor: COLORS.field,
    },
    pickerText: {
        fontSize: 16,
        color: COLORS.text,
    },
    placeholder: {
        color: COLORS.placeholder,
    },
    chevron: {
        fontSize: 12,
        color: COLORS.secondaryText,
    },
    dropdown: {
        marginTop: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
    },
    option: {
        paddingHorizontal: 14,
        paddingVertical: 13,
    },
    optionDivider: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: COLORS.border,
    },
    optionActive: {
        backgroundColor: COLORS.greenSoft,
    },
    optionText: {
        fontSize: 16,
        color: COLORS.text,
    },
    inlineStatus: {
        paddingVertical: 8,
        gap: 4,
    },
    empty: {
        fontSize: 15,
        color: COLORS.secondaryText,
    },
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
    plus: {
        color: "#FFFFFF",
        fontSize: 24,
        fontWeight: "600",
        lineHeight: 26,
    },
    addText: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.green,
    },
    footer: {
        marginTop: 16,
        gap: 10,
    },
    total: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.text,
        textAlign: "right",
    },
    logButton: {
        backgroundColor: COLORS.orange,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: "center",
    },
    logButtonDisabled: {
        opacity: 0.5,
    },
    logText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "700",
    },
    errorText: {
        color: COLORS.danger,
        fontSize: 14,
    },
    link: {
        color: COLORS.green,
        fontSize: 15,
        fontWeight: "600",
    },
    successBox: {
        backgroundColor: COLORS.successSoft,
        borderColor: COLORS.success,
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        gap: 4,
    },
    successTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: COLORS.successText,
    },
    successText: {
        fontSize: 14,
        color: COLORS.successText,
    },
    dismiss: {
        marginTop: 6,
        color: COLORS.successText,
        fontWeight: "600",
        textAlign: "right",
    },
    pressed: {
        opacity: 0.75,
    },
});
