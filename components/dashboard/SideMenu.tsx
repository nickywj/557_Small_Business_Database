import { useEffect, useRef, useState } from "react";
import {
    Animated,
    BackHandler,
    Pressable,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "../../contexts/AuthContext";
import type { ScreenName } from "../../types/navigation";
import { isManager } from "../../utils/roles";
import { COLORS } from "../../theme/colors";

interface Props {
    visible: boolean;
    onClose: () => void;
    currentScreen?: ScreenName;
    onNavigate?: (screen: ScreenName) => void;
}

interface MenuLink {
    screen: ScreenName;
    label: string;
    managerOnly?: boolean;
}

const LINKS: MenuLink[] = [
    { screen: "dashboard", label: "Dashboard" },
    { screen: "updateInventory", label: "Update Inventory" },
    { screen: "enterWaste", label: "Enter Waste" },
    { screen: "processDelivery", label: "Process Delivery", managerOnly: true },
    { screen: "lowStock", label: "Low Stock Items", managerOnly: true },
    { screen: "wasteManager", label: "Waste Manager", managerOnly: true },
];

export default function SideMenu({
    visible,
    onClose,
    currentScreen = "dashboard",
    onNavigate,
}: Props) {
    const { user, logout } = useAuth();
    const links = LINKS.filter((link) => !link.managerOnly || isManager(user));
    const { width } = useWindowDimensions();
    const insets = useSafeAreaInsets();
    const menuWidth = Math.min(width * 0.8, 320);

    const progress = useRef(new Animated.Value(0)).current; // 0 closed, 1 open
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        if (visible) {
            setMounted(true);
        }

        Animated.timing(progress, {
            toValue: visible ? 1 : 0,
            duration: 220,
            useNativeDriver: true,
        }).start(({ finished }) => {
            if (finished && !visible) {
                setMounted(false); // unmount once the close animation ends
            }
        });
    }, [visible, progress]);

    // Android hardware back button closes the menu first.
    useEffect(() => {
        if (!visible) return;

        const subscription = BackHandler.addEventListener(
            "hardwareBackPress",
            () => {
                onClose();
                return true;
            }
        );

        return () => subscription.remove();
    }, [visible, onClose]);

    if (!mounted) return null;

    const translateX = progress.interpolate({
        inputRange: [0, 1],
        outputRange: [-menuWidth, 0],
    });

    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
            <Animated.View style={[styles.backdrop, { opacity: progress }]}>
                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={onClose}
                    accessibilityLabel="Close navigation menu"
                />
            </Animated.View>

            <Animated.View
                style={[
                    styles.menu,
                    {
                        width: menuWidth,
                        paddingTop: insets.top + 8,
                        paddingBottom: insets.bottom + 12,
                        transform: [{ translateX }],
                    },
                ]}
            >
                <View style={styles.menuHeader}>
                    <Pressable
                        onPress={onClose}
                        style={styles.closeButton}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel="Close navigation menu"
                    >
                        <Text style={styles.closeArrow}>←</Text>
                    </Pressable>
                </View>

                <View style={[styles.links, styles.flex]}>
                    {links.map((link) => {
                        const active = link.screen === currentScreen;
                        return (
                            <Pressable
                                key={link.screen}
                                onPress={() => {
                                    onClose();
                                    if (!active) onNavigate?.(link.screen);
                                }}
                                style={({ pressed }) => [
                                    styles.link,
                                    active && styles.linkActive,
                                    pressed && styles.linkPressed,
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{ selected: active }}
                            >
                                <Text
                                    style={[styles.linkText, active && styles.linkTextActive]}
                                >
                                    {link.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                {/* Logout lives at the bottom of the menu. */}
                <View style={styles.footer}>
                    {user && (
                        <Text style={styles.userText} numberOfLines={1}>
                            Signed in as {user.name} ({user.role})
                        </Text>
                    )}
                    <Pressable
                        onPress={() => {
                            onClose();
                            void logout().catch(() => {});
                        }}
                        style={({ pressed }) => [styles.link, pressed && styles.linkPressed]}
                        accessibilityRole="button"
                        accessibilityLabel="Log out"
                    >
                        <Text style={styles.logoutText}>Log Out</Text>
                    </Pressable>
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "rgba(0, 0, 0, 0.4)",
    },
    menu: {
        position: "absolute",
        top: 0,
        bottom: 0,
        left: 0,
        backgroundColor: "#FFFFFF",
        shadowColor: "#000000",
        shadowOpacity: 0.25,
        shadowRadius: 8,
        shadowOffset: { width: 2, height: 0 },
        elevation: 16,
    },
    menuHeader: {
        flexDirection: "row",
        justifyContent: "flex-end",
        paddingHorizontal: 12,
        paddingBottom: 8,
    },
    closeButton: {
        width: 40,
        height: 40,
        alignItems: "center",
        justifyContent: "center",
    },
    closeArrow: {
        fontSize: 26,
        color: COLORS.text,
    },
    flex: {
        flex: 1,
    },
    footer: {
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: COLORS.border,
        paddingTop: 12,
        paddingHorizontal: 12,
        gap: 8,
    },
    userText: {
        fontSize: 13,
        color: COLORS.secondaryText,
        paddingHorizontal: 12,
    },
    logoutText: {
        fontSize: 17,
        fontWeight: "600",
        color: COLORS.danger,
    },
    links: {
        paddingHorizontal: 12,
        gap: 4,
    },
    link: {
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 10,
    },
    linkActive: {
        backgroundColor: COLORS.greenSoft,
    },
    linkPressed: {
        backgroundColor: COLORS.background,
    },
    linkText: {
        fontSize: 17,
        color: COLORS.text,
    },
    linkTextActive: {
        color: COLORS.green,
        fontWeight: "700",
    },
});
