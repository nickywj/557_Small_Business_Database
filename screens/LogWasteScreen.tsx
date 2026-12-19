// Enter Waste (all roles): log items that had to be thrown out.
// Tracking only: this does NOT change inventory quantities. Managers review it on Waste Manager.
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
import WasteItemCard from "../components/waste/WasteItemCard";
import WasteItemForm from "../components/waste/WasteItemForm";
import { logWaste } from "../services/waste";
import type { DraftWasteItem, WasteRecord } from "../types/waste";
import type { ScreenName } from "../types/navigation";
import { formatMoney, formatQuantity } from "../utils/format";
import { COLORS } from "../theme/colors";

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

type FormState = null | "new" | string;

export default function LogWasteScreen({ onNavigate }: Props) {
    const [menuOpen, setMenuOpen] = useState(false);
    const openMenu = useCallback(() => setMenuOpen(true), []);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    const [items, setItems] = useState<DraftWasteItem[]>([]);
    const [form, setForm] = useState<FormState>("new"); // start with the form open
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [logged, setLogged] = useState<WasteRecord[] | null>(null);

    useEffect(() => {
        const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
            if (form !== null && items.length > 0) {
                setForm(null);
            } else {
                onNavigate("dashboard");
            }
            return true;
        });
        return () => subscription.remove();
    }, [form, items.length, onNavigate]);

    function handleSave(item: DraftWasteItem) {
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

    async function handleSubmit() {
        if (form !== null) {
            setSubmitError("Save or cancel the item you are editing first.");
            return;
        }
        if (items.length === 0) {
            setSubmitError("Add at least one item.");
            return;
        }
        setSubmitting(true);
        setSubmitError(null);
        try {
            const result = await logWaste(
                items.map((i) => ({
                    product_id: i.product.id,
                    quantity: i.quantity,
                    entered_unit: i.enteredUnit,
                    reason: i.reason,
                }))
            );
            setLogged(result.records);
            setItems([]);
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "Could not log waste.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <View style={styles.screen}>
            <StatusBar style="light" />
            <AppHeader onMenuPress={openMenu} />

            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                    <Text style={styles.title}>Enter Waste</Text>
                    <Text style={styles.subtitle}>
                        Log anything that had to be thrown out. This is for tracking and does not
                        change inventory quantities.
                    </Text>

                    {logged && (
                        <View style={styles.successBox}>
                            <Text style={styles.successTitle}>
                                Waste logged ({logged.length} item{logged.length === 1 ? "" : "s"})
                            </Text>
                            {logged.map((r) => (
                                <Text key={r.waste_id} style={styles.successText}>
                                    • {r.product_name}: {formatQuantity(r.quantity_wasted, r.unit)}
                                    {r.notes ? ` (${r.notes.replace("Entered as ", "")})` : ""} ·{" "}
                                    {formatMoney(r.waste_cost)}
                                </Text>
                            ))}
                            <Pressable onPress={() => setLogged(null)} hitSlop={8}>
                                <Text style={styles.dismiss}>Dismiss</Text>
                            </Pressable>
                        </View>
                    )}

                    <Text style={styles.sectionTitle}>Items wasted ({items.length})</Text>

                    {items.map((item) =>
                        form === item.key ? (
                            <WasteItemForm
                                key={item.key}
                                initial={item}
                                onSave={handleSave}
                                onCancel={() => setForm(null)}
                            />
                        ) : (
                            <WasteItemCard
                                key={item.key}
                                item={item}
                                disabled={form !== null || submitting}
                                onEdit={() => setForm(item.key)}
                                onRemove={() => setItems((cur) => cur.filter((i) => i.key !== item.key))}
                            />
                        )
                    )}

                    {form === "new" ? (
                        <WasteItemForm onSave={handleSave} onCancel={() => setForm(null)} />
                    ) : form === null ? (
                        <Pressable
                            onPress={() => {
                                setForm("new");
                                setLogged(null);
                            }}
                            disabled={submitting}
                            style={({ pressed }) => [styles.addRow, pressed && styles.pressed]}
                            accessibilityRole="button"
                            accessibilityLabel="Add wasted item"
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
                                (submitting || items.length === 0 || form !== null) && styles.submitDisabled,
                                pressed && styles.pressed,
                            ]}
                            accessibilityRole="button"
                        >
                            {submitting ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.submitText}>Submit Waste</Text>
                            )}
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <SideMenu visible={menuOpen} onClose={closeMenu} currentScreen="enterWaste" onNavigate={onNavigate} />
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
    submitButton: { backgroundColor: COLORS.orange, borderRadius: 12, paddingVertical: 16, alignItems: "center" },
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
    dismiss: { marginTop: 6, color: COLORS.successText, fontWeight: "600", textAlign: "right" },
    pressed: { opacity: 0.75 },
});
