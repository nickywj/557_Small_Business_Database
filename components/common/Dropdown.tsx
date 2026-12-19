import { useState } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { COLORS } from "../../theme/colors";

export interface DropdownOption<V> {
    value: V;
    label: string;
}

interface Props<V> {
    value: V;
    options: DropdownOption<V>[];
    onChange: (value: V) => void;
    placeholder?: string;
    disabled?: boolean;
    accessibilityLabel?: string;
    style?: StyleProp<ViewStyle>;
}

// A simple select: tap to expand the options inline below the field.
export default function Dropdown<V extends string | number | null>({
    value,
    options,
    onChange,
    placeholder = "Select",
    disabled,
    accessibilityLabel,
    style,
}: Props<V>) {
    const [open, setOpen] = useState(false);
    const selected = options.find((o) => o.value === value);
    const single = options.length <= 1;

    return (
        <View style={style}>
            <Pressable
                style={[styles.field, (disabled || single) && styles.fieldStatic]}
                onPress={() => setOpen((o) => !o)}
                disabled={disabled || single}
                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel}
                accessibilityState={{ expanded: open }}
            >
                <Text style={[styles.text, !selected && styles.placeholder]} numberOfLines={1}>
                    {selected?.label ?? placeholder}
                </Text>
                {!single && <Text style={styles.chevron}>{open ? "▲" : "▼"}</Text>}
            </Pressable>
            {open && (
                <View style={styles.list}>
                    {options.map((option, index) => (
                        <Pressable
                            key={String(option.value)}
                            onPress={() => {
                                onChange(option.value);
                                setOpen(false);
                            }}
                            style={({ pressed }) => [
                                styles.option,
                                index > 0 && styles.divider,
                                (pressed || option.value === value) && styles.active,
                            ]}
                        >
                            <Text style={styles.text} numberOfLines={1}>
                                {option.label}
                            </Text>
                        </Pressable>
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    field: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        backgroundColor: COLORS.field,
    },
    fieldStatic: { backgroundColor: COLORS.background },
    text: { flexShrink: 1, fontSize: 16, color: COLORS.text },
    placeholder: { color: COLORS.placeholder },
    chevron: { fontSize: 11, color: COLORS.secondaryText },
    list: {
        marginTop: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
    },
    option: { paddingHorizontal: 14, paddingVertical: 12 },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border },
    active: { backgroundColor: COLORS.greenSoft },
});
