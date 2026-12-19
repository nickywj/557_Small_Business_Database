import { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { useInventorySearch } from "../../hooks/useInventorySearch";
import type { InventorySearchResult } from "../../types/inventory";
import type { DraftInventoryUpdate } from "../../types/inventoryUpdate";
import { formatQuantity, parseAmount } from "../../utils/format";
import { COLORS } from "../../theme/colors";

interface Props {
    initial?: DraftInventoryUpdate; // set when editing a saved item
    excludeIds: number[]; // items already on the page
    showCancel: boolean;
    onSave: (item: DraftInventoryUpdate) => void;
    onCancel: () => void;
}

let nextKey = 1;

export default function UpdateItemForm({
    initial,
    excludeIds,
    showCancel,
    onSave,
    onCancel,
}: Props) {
    const [product, setProduct] = useState<InventorySearchResult | null>(
        initial?.product ?? null
    );
    const [query, setQuery] = useState("");
    const [quantity, setQuantity] = useState(
        initial ? String(initial.newQuantity) : ""
    );
    const [outOfStock, setOutOfStock] = useState(initial?.newQuantity === 0);
    const [productError, setProductError] = useState<string | null>(null);
    const [quantityError, setQuantityError] = useState<string | null>(null);

    const { results, loading, error } = useInventorySearch(product ? "" : query);

    function selectProduct(option: InventorySearchResult) {
        if (excludeIds.includes(option.id)) {
            setProductError(`${option.name} is already on this page. Edit it there.`);
            return;
        }
        setProduct(option);
        setQuery("");
        setProductError(null);
    }

    function handleSave() {
        const qty = outOfStock ? 0 : parseAmount(quantity);
        const pError = product ? null : "Select an item from the list.";
        const qError =
            qty === null ? "Enter a quantity of 0 or more (up to 2 decimals)." : null;
        setProductError(pError);
        setQuantityError(qError);
        if (!product || qty === null) return;

        onSave({
            key: initial?.key ?? `update-${nextKey++}`,
            product,
            newQuantity: qty,
        });
    }

    return (
        <View style={styles.card}>
            <Text style={styles.cardTitle}>{initial ? "Edit item" : "Add item"}</Text>

            <Text style={styles.label}>Inventory item</Text>
            {product ? (
                <View style={styles.selected}>
                    <View style={styles.flex}>
                        <Text style={styles.selectedName}>{product.name}</Text>
                        <Text style={styles.meta}>
                            Currently recorded: {formatQuantity(product.quantity, product.unit)}
                        </Text>
                    </View>
                    <Pressable
                        onPress={() => setProduct(null)}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Change item"
                    >
                        <Text style={styles.link}>Change</Text>
                    </Pressable>
                </View>
            ) : (
                <View>
                    <TextInput
                        style={[styles.input, productError && styles.inputError]}
                        placeholder="Search inventory items"
                        placeholderTextColor={COLORS.placeholder}
                        value={query}
                        onChangeText={setQuery}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="search"
                    />
                    {query.trim().length > 0 && (
                        <View style={styles.dropdown}>
                            {loading && results.length === 0 ? (
                                <ActivityIndicator style={styles.status} color={COLORS.green} />
                            ) : error ? (
                                <Text style={[styles.status, styles.errorText]}>{error}</Text>
                            ) : results.length === 0 ? (
                                <Text style={styles.status}>No items found</Text>
                            ) : (
                                results.map((option, index) => (
                                    <Pressable
                                        key={option.id}
                                        onPress={() => selectProduct(option)}
                                        style={({ pressed }) => [
                                            styles.option,
                                            index > 0 && styles.optionDivider,
                                            pressed && styles.optionPressed,
                                        ]}
                                        accessibilityRole="button"
                                    >
                                        <Text style={[styles.flex, styles.optionName]} numberOfLines={1}>
                                            {option.name}
                                        </Text>
                                        <Text style={styles.optionQty}>
                                            {formatQuantity(option.quantity, option.unit)}
                                        </Text>
                                    </Pressable>
                                ))
                            )}
                        </View>
                    )}
                </View>
            )}
            {productError && <Text style={styles.fieldError}>{productError}</Text>}

            <Text style={styles.label}>
                New quantity on hand{product ? ` (${product.unit})` : ""}
            </Text>
            <TextInput
                style={[
                    styles.input,
                    quantityError && styles.inputError,
                    outOfStock && styles.inputDisabled,
                ]}
                placeholder="0"
                placeholderTextColor={COLORS.placeholder}
                value={outOfStock ? "0" : quantity}
                onChangeText={(text) => {
                    setQuantity(text);
                    setQuantityError(null);
                }}
                editable={!outOfStock}
                keyboardType="decimal-pad"
            />
            {quantityError ? (
                <Text style={styles.fieldError}>{quantityError}</Text>
            ) : (
                <Text style={styles.hint}>
                    Enter the total amount you counted, not the change.
                </Text>
            )}

            {/* Quick way to report that none is left (same as entering 0). */}
            <Pressable
                onPress={() => {
                    setOutOfStock((v) => !v);
                    setQuantityError(null);
                }}
                style={[styles.outToggle, outOfStock && styles.outToggleOn]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: outOfStock }}
                accessibilityLabel="Mark as out of stock"
            >
                <View style={[styles.checkbox, outOfStock && styles.checkboxOn]}>
                    {outOfStock && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={[styles.outText, outOfStock && styles.outTextOn]}>
                    Out of stock (none left)
                </Text>
            </Pressable>

            <View style={styles.actions}>
                {showCancel && (
                    <Pressable
                        onPress={onCancel}
                        style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                        accessibilityRole="button"
                    >
                        <Text style={styles.secondaryText}>Cancel</Text>
                    </Pressable>
                )}
                <Pressable
                    onPress={handleSave}
                    style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                >
                    <Text style={styles.primaryText}>Save Item</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.green,
        padding: 16,
        gap: 6,
    },
    cardTitle: { fontSize: 17, fontWeight: "700", color: COLORS.text, marginBottom: 4 },
    label: { fontSize: 14, fontWeight: "600", color: COLORS.text, marginTop: 8 },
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
    inputError: { borderColor: COLORS.danger },
    inputDisabled: { backgroundColor: COLORS.background, color: COLORS.placeholder },
    outToggle: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginTop: 6,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    outToggleOn: { borderColor: COLORS.danger, backgroundColor: COLORS.dangerWash },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: COLORS.placeholder,
        alignItems: "center",
        justifyContent: "center",
    },
    checkboxOn: { borderColor: COLORS.danger, backgroundColor: COLORS.danger },
    checkmark: { color: "#FFFFFF", fontSize: 14, fontWeight: "800", lineHeight: 16 },
    outText: { fontSize: 15, color: COLORS.text, fontWeight: "600" },
    outTextOn: { color: COLORS.danger },
    fieldError: { color: COLORS.danger, fontSize: 13 },
    hint: { color: COLORS.secondaryText, fontSize: 13 },
    dropdown: {
        marginTop: 6,
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: "hidden",
    },
    option: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 13,
        gap: 12,
    },
    optionDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border },
    optionPressed: { backgroundColor: COLORS.greenSoft },
    optionName: { fontSize: 16, color: COLORS.text },
    optionQty: { fontSize: 15, fontWeight: "700", color: COLORS.green },
    status: { padding: 14, fontSize: 15, color: COLORS.secondaryText, textAlign: "center" },
    errorText: { color: COLORS.danger },
    selected: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        backgroundColor: COLORS.background,
        paddingHorizontal: 14,
        paddingVertical: 10,
        gap: 12,
    },
    selectedName: { fontSize: 16, fontWeight: "600", color: COLORS.text },
    meta: { fontSize: 13, color: COLORS.secondaryText },
    link: { color: COLORS.green, fontSize: 15, fontWeight: "600" },
    actions: { flexDirection: "row", gap: 12, marginTop: 14 },
    primaryButton: {
        flex: 1,
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
    },
    primaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "700" },
    secondaryButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    secondaryText: { color: COLORS.text, fontSize: 16, fontWeight: "600" },
    pressed: { opacity: 0.75 },
});
