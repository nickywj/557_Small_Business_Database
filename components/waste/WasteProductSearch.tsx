import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useDebouncedSearch } from "../../hooks/useDebouncedSearch";
import { searchWasteProducts } from "../../services/waste";
import type { WasteProductOption } from "../../types/waste";
import { COLORS } from "../../theme/colors";

interface Props {
    selected: WasteProductOption | null;
    onSelect: (product: WasteProductOption | null) => void;
    placeholder?: string;
    hasError?: boolean;
    clearLabel?: string; // text of the button that clears the selection
}

// Search bar with a dropdown of matching items; shows the chosen item once picked.
export default function WasteProductSearch({
    selected,
    onSelect,
    placeholder = "Search inventory items",
    hasError,
    clearLabel = "Change",
}: Props) {
    const [query, setQuery] = useState("");
    const { results, loading, error } = useDebouncedSearch(
        selected ? "" : query,
        searchWasteProducts
    );

    if (selected) {
        return (
            <View style={styles.selected}>
                <View style={styles.flex}>
                    <Text style={styles.selectedName}>{selected.name}</Text>
                    <Text style={styles.meta}>
                        SKU {selected.sku} · measured in {selected.unit}
                    </Text>
                </View>
                <Pressable onPress={() => onSelect(null)} hitSlop={8} accessibilityRole="button">
                    <Text style={styles.link}>{clearLabel}</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View>
            <TextInput
                style={[styles.input, hasError && styles.inputError]}
                placeholder={placeholder}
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
                                onPress={() => {
                                    setQuery("");
                                    onSelect(option);
                                }}
                                style={({ pressed }) => [
                                    styles.option,
                                    index > 0 && styles.divider,
                                    pressed && styles.pressed,
                                ]}
                                accessibilityRole="button"
                            >
                                <Text style={[styles.flex, styles.optionName]} numberOfLines={1}>
                                    {option.name}
                                </Text>
                                <Text style={styles.meta}>{option.unit}</Text>
                            </Pressable>
                        ))
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    flex: { flex: 1 },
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
    dropdown: {
        marginTop: 6,
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: "hidden",
    },
    option: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13, gap: 12 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border },
    pressed: { backgroundColor: COLORS.greenSoft },
    optionName: { fontSize: 16, color: COLORS.text },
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
});
