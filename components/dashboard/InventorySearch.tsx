import { useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

import { useInventorySearch } from "../../hooks/useInventorySearch";
import { COLORS } from "../../theme/colors";

function formatQuantity(quantity: number, unit: string): string {
    // 45.00 -> "45", 12.50 -> "12.5"
    return `${Number(quantity.toFixed(2))} ${unit}`;
}

export default function InventorySearch() {
    const [query, setQuery] = useState("");
    const { results, loading, error } = useInventorySearch(query);

    const hasQuery = query.trim().length > 0;

    return (
        <View>
            <TextInput
                style={styles.input}
                placeholder="Search inventory items"
                placeholderTextColor={COLORS.placeholder}
                value={query}
                onChangeText={setQuery}
                autoCapitalize="none"
                autoCorrect={false}
                clearButtonMode="while-editing"
                returnKeyType="search"
            />

            {hasQuery && (
                <View style={styles.dropdown}>
                    {loading && results.length === 0 ? (
                        <ActivityIndicator style={styles.status} color={COLORS.green} />
                    ) : error ? (
                        <Text style={[styles.status, styles.errorText]}>{error}</Text>
                    ) : results.length === 0 ? (
                        <Text style={styles.status}>No items found</Text>
                    ) : (
                        results.map((item, index) => (
                            <View
                                key={item.id}
                                style={[
                                    styles.row,
                                    index > 0 && styles.rowDivider,
                                ]}
                            >
                                <Text style={styles.name} numberOfLines={1}>
                                    {item.name}
                                </Text>
                                <Text style={styles.quantity}>
                                    {formatQuantity(item.quantity, item.unit)}
                                </Text>
                            </View>
                        ))
                    )}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 13,
        fontSize: 16,
        backgroundColor: COLORS.field,
        color: COLORS.text,
    },
    dropdown: {
        marginTop: 6,
        backgroundColor: "#FFFFFF",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: "hidden",
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 13,
        gap: 12,
    },
    rowDivider: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: COLORS.border,
    },
    name: {
        flex: 1,
        fontSize: 16,
        color: COLORS.text,
    },
    quantity: {
        fontSize: 16,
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
});
