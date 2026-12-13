import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props {
    onMenuPress: () => void;
}

export default function AppHeader({ onMenuPress }: Props) {
    const insets = useSafeAreaInsets();

    return (
        <View style={[styles.banner, { paddingTop: insets.top + 8 }]}>
            <Pressable
                onPress={onMenuPress}
                style={styles.menuButton}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Open navigation menu"
            >
                <View style={styles.line} />
                <View style={styles.line} />
                <View style={styles.line} />
            </Pressable>

            <Text style={styles.title}>Stock86</Text>

            {/* Same width as the menu button so the title stays centered. */}
            <View style={styles.menuButton} />
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        backgroundColor: "#2457A7",
        paddingBottom: 12,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    menuButton: {
        width: 40,
        height: 40,
        justifyContent: "center",
        gap: 5,
    },
    line: {
        width: 24,
        height: 3,
        borderRadius: 2,
        backgroundColor: "#FFFFFF",
    },
    title: {
        color: "#FFFFFF",
        fontSize: 22,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
});
