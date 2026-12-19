import { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { useDeliveryProductSearch } from "../../hooks/useDeliveryProductSearch";
import type {
    DeliveryProductOption,
    DraftDeliveryItem,
} from "../../types/delivery";
import {
    addDays,
    formatMoney,
    formatQuantity,
    isValidDateString,
    parseAmount,
} from "../../utils/format";
import { COLORS } from "../../theme/colors";

interface Props {
    supplierId: number | null;
    receivedDate: string;
    initial?: DraftDeliveryItem; // set when editing a saved item
    onSave: (item: DraftDeliveryItem) => void;
    onCancel: () => void;
}

type Errors = Partial<
    Record<"product" | "quantity" | "unitCost" | "expiration" | "location", string>
>;

let nextKey = 1;

export default function DeliveryItemForm({
    supplierId,
    receivedDate,
    initial,
    onSave,
    onCancel,
}: Props) {
    const [product, setProduct] = useState<DeliveryProductOption | null>(
        initial?.product ?? null
    );
    const [query, setQuery] = useState("");
    const [quantity, setQuantity] = useState(
        initial ? String(initial.quantity) : ""
    );
    const [unitCost, setUnitCost] = useState(
        initial ? initial.unitCost.toFixed(2) : ""
    );
    const [expiration, setExpiration] = useState(initial?.expirationDate ?? "");
    const [location, setLocation] = useState(initial?.storageLocation ?? "");
    const [errors, setErrors] = useState<Errors>({});

    const { results, loading, error } = useDeliveryProductSearch(
        product ? "" : query, // stop searching once an item is picked
        supplierId
    );

    function selectProduct(option: DeliveryProductOption) {
        setProduct(option);
        setQuery("");
        setErrors((e) => ({ ...e, product: undefined }));

        // Helpful defaults; the manager can still change them.
        if (!unitCost && option.supplier_unit_cost !== null) {
            setUnitCost(option.supplier_unit_cost.toFixed(2));
        }
        if (
            !expiration &&
            option.expected_shelf_life_days !== null &&
            isValidDateString(receivedDate)
        ) {
            setExpiration(addDays(receivedDate, option.expected_shelf_life_days));
        }
    }

    function handleSave() {
        const next: Errors = {};
        const qty = parseAmount(quantity);
        const cost = parseAmount(unitCost);
        const exp = expiration.trim();
        const loc = location.trim();

        if (!product) next.product = "Select an item from the list.";
        if (qty === null || qty <= 0) {
            next.quantity = "Enter a quantity greater than 0 (up to 2 decimals).";
        }
        if (cost === null) {
            next.unitCost = "Enter a cost of 0 or more (up to 2 decimals).";
        }
        if (exp) {
            if (!isValidDateString(exp)) {
                next.expiration = "Use the format YYYY-MM-DD.";
            } else if (isValidDateString(receivedDate) && exp < receivedDate) {
                next.expiration = "Cannot be before the received date.";
            }
        }
        if (loc.length > 100) next.location = "Keep it under 100 characters.";

        setErrors(next);
        if (Object.keys(next).length > 0 || !product || qty === null || cost === null) {
            return;
        }

        onSave({
            key: initial?.key ?? `item-${nextKey++}`,
            product,
            quantity: qty,
            unitCost: cost,
            expirationDate: exp || null,
            storageLocation: loc,
        });
    }

    return (
        <View style={styles.card}>
            <Text style={styles.cardTitle}>
                {initial ? "Edit item" : "Add item"}
            </Text>

            {/* ---- Item picker ---- */}
            <Text style={styles.label}>Inventory item</Text>
            {product ? (
                <View style={styles.selected}>
                    <View style={styles.selectedInfo}>
                        <Text style={styles.selectedName}>{product.name}</Text>
                        <Text style={styles.selectedMeta}>
                            SKU {product.sku} · On hand{" "}
                            {formatQuantity(product.quantity, product.unit)}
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
                        style={[styles.input, errors.product && styles.inputError]}
                        placeholder="Search by item name or SKU"
                        placeholderTextColor={COLORS.placeholder}
                        value={query}
                        onChangeText={setQuery}
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoFocus={!initial}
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
                                        <View style={styles.selectedInfo}>
                                            <Text style={styles.optionName} numberOfLines={1}>
                                                {option.name}
                                            </Text>
                                            <Text style={styles.selectedMeta}>{option.sku}</Text>
                                        </View>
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
            {errors.product && <Text style={styles.fieldError}>{errors.product}</Text>}

            {/* ---- Quantity + unit cost ---- */}
            <View style={styles.row}>
                <View style={styles.half}>
                    <Text style={styles.label}>
                        Quantity delivered{product ? ` (${product.unit})` : ""}
                    </Text>
                    <TextInput
                        style={[styles.input, errors.quantity && styles.inputError]}
                        placeholder="0"
                        placeholderTextColor={COLORS.placeholder}
                        value={quantity}
                        onChangeText={setQuantity}
                        keyboardType="decimal-pad"
                    />
                </View>
                <View style={styles.half}>
                    <Text style={styles.label}>Unit cost ($)</Text>
                    <TextInput
                        style={[styles.input, errors.unitCost && styles.inputError]}
                        placeholder="0.00"
                        placeholderTextColor={COLORS.placeholder}
                        value={unitCost}
                        onChangeText={setUnitCost}
                        keyboardType="decimal-pad"
                    />
                </View>
            </View>
            {errors.quantity && <Text style={styles.fieldError}>{errors.quantity}</Text>}
            {errors.unitCost && <Text style={styles.fieldError}>{errors.unitCost}</Text>}
            {product?.supplier_unit_cost != null && (
                <Text style={styles.hint}>
                    Usual price from this supplier:{" "}
                    {formatMoney(product.supplier_unit_cost)} / {product.unit}
                </Text>
            )}

            {/* ---- Expiration ---- */}
            <Text style={styles.label}>Expiration date (optional)</Text>
            <TextInput
                style={[styles.input, errors.expiration && styles.inputError]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.placeholder}
                value={expiration}
                onChangeText={setExpiration}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
            />
            {errors.expiration ? (
                <Text style={styles.fieldError}>{errors.expiration}</Text>
            ) : product?.expected_shelf_life_days != null ? (
                <Text style={styles.hint}>
                    Typical shelf life: {product.expected_shelf_life_days} days
                </Text>
            ) : null}

            {/* ---- Storage location ---- */}
            <Text style={styles.label}>Storage location (optional)</Text>
            <TextInput
                style={[styles.input, errors.location && styles.inputError]}
                placeholder="e.g. Walk-in cooler"
                placeholderTextColor={COLORS.placeholder}
                value={location}
                onChangeText={setLocation}
                maxLength={100}
            />
            {errors.location && <Text style={styles.fieldError}>{errors.location}</Text>}

            {/* ---- Actions ---- */}
            <View style={styles.actions}>
                <Pressable
                    onPress={onCancel}
                    style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                >
                    <Text style={styles.secondaryText}>Cancel</Text>
                </Pressable>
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
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.green,
        padding: 16,
        gap: 6,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: "700",
        color: COLORS.text,
        marginBottom: 4,
    },
    label: {
        fontSize: 14,
        fontWeight: "600",
        color: COLORS.text,
        marginTop: 8,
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
    fieldError: {
        color: COLORS.danger,
        fontSize: 13,
    },
    hint: {
        color: COLORS.secondaryText,
        fontSize: 13,
    },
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
        paddingVertical: 12,
        gap: 12,
    },
    optionDivider: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: COLORS.border,
    },
    optionPressed: {
        backgroundColor: COLORS.greenSoft,
    },
    optionName: {
        fontSize: 16,
        color: COLORS.text,
    },
    optionQty: {
        fontSize: 15,
        fontWeight: "700",
        color: COLORS.green,
    },
    status: {
        padding: 14,
        fontSize: 15,
        color: COLORS.secondaryText,
        textAlign: "center",
    },
    errorText: {
        color: COLORS.danger,
    },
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
    selectedInfo: {
        flex: 1,
    },
    selectedName: {
        fontSize: 16,
        fontWeight: "600",
        color: COLORS.text,
    },
    selectedMeta: {
        fontSize: 13,
        color: COLORS.secondaryText,
    },
    link: {
        color: COLORS.green,
        fontSize: 15,
        fontWeight: "600",
    },
    row: {
        flexDirection: "row",
        gap: 12,
    },
    half: {
        flex: 1,
        gap: 6,
    },
    actions: {
        flexDirection: "row",
        gap: 12,
        marginTop: 14,
    },
    primaryButton: {
        flex: 1,
        backgroundColor: COLORS.orange,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
    },
    primaryText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    secondaryButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingVertical: 13,
        alignItems: "center",
        backgroundColor: "#FFFFFF",
    },
    secondaryText: {
        color: COLORS.text,
        fontSize: 16,
        fontWeight: "600",
    },
    pressed: {
        opacity: 0.75,
    },
});
