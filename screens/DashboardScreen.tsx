import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import AppHeader from "../components/dashboard/AppHeader";
import InventorySearch from "../components/dashboard/InventorySearch";
import InventoryUpdateRequests from "../components/dashboard/InventoryUpdateRequests";
import SideMenu from "../components/dashboard/SideMenu";
import { useAuth } from "../contexts/AuthContext";
import type { ScreenName } from "../types/navigation";
import { isManager } from "../utils/roles";

interface Props {
    onNavigate: (screen: ScreenName) => void;
}

export default function DashboardScreen({ onNavigate }: Props) {
    const { logout, user } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const openMenu = useCallback(() => setMenuOpen(true), []);
    const closeMenu = useCallback(() => setMenuOpen(false), []);

    return (
        <View style={styles.screen}>
            {/* Light icons because the banner is dark blue. */}
            <StatusBar style="light" />
            <AppHeader onMenuPress={openMenu} />

            <ScrollView
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >
                {/* Search always sits first, right under the app banner. */}
                <InventorySearch />

                {/* Managers/owners review employees' inventory updates next. */}
                {isManager(user) && (
                    <InventoryUpdateRequests onViewLowStock={() => onNavigate("lowStock")} />
                )}

                {/* Placeholder for features we build later. */}
                <View style={styles.featuresArea}>
                    <Text style={styles.featuresText}>
                        Dashboard features coming soon
                    </Text>
                </View>

                {/* TEMPORARY: the side menu is empty for now, so keep logout
                    here until it gets a permanent home in the menu. */}
                <Pressable
                    style={styles.logoutButton}
                    onPress={() => {
                        void logout().catch(() => {});
                    }}
                >
                    <Text style={styles.logoutText}>Log Out</Text>
                </Pressable>
            </ScrollView>

            {/* Rendered last so it draws on top of everything else. */}
            <SideMenu
                visible={menuOpen}
                onClose={closeMenu}
                currentScreen="dashboard"
                onNavigate={onNavigate}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#F3F5F7",
    },
    content: {
        padding: 16,
        gap: 16,
    },
    featuresArea: {
        minHeight: 240,
        borderRadius: 12,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: "#B8C1CE",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
    },
    featuresText: {
        fontSize: 16,
        color: "#687386",
    },
    logoutButton: {
        alignItems: "center",
        padding: 12,
    },
    logoutText: {
        color: "#2457A7",
        fontSize: 15,
        fontWeight: "600",
    },
});
