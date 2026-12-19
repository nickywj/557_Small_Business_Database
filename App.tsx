import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import DashboardScreen from "./screens/DashboardScreen";
import LoginScreen from "./screens/LoginScreen";
import LogWasteScreen from "./screens/LogWasteScreen";
import LowStockScreen from "./screens/LowStockScreen";
import ProcessDeliveryScreen from "./screens/ProcessDeliveryScreen";
import RegisterScreen from "./screens/RegisterScreen";
import UpdateInventoryScreen from "./screens/UpdateInventoryScreen";
import WasteManagerScreen from "./screens/WasteManagerScreen";
import { MANAGER_ONLY_SCREENS, type ScreenName } from "./types/navigation";
import { isManager } from "./utils/roles";
import { COLORS } from "./theme/colors";

function AppContent() {
  const { user, loading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);
  const [screen, setScreen] = useState<ScreenName>("dashboard");

  // Always land on the dashboard after logging in again.
  useEffect(() => {
    if (!user) setScreen("dashboard");
  }, [user]);

  if (loading) {
    return (
      <>
        <StatusBar style="dark" />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.green} />
          <Text style={styles.loadingText}>Checking session...</Text>
        </View>
      </>
    );
  }

  if (user) {
    // Manager/owner-only screens fall back to the dashboard for employees.
    const allowed = isManager(user) || !MANAGER_ONLY_SCREENS.includes(screen);
    let activeScreen: ReactNode;
    switch (allowed ? screen : "dashboard") {
      case "updateInventory":
        activeScreen = <UpdateInventoryScreen onNavigate={setScreen} />;
        break;
      case "processDelivery":
        activeScreen = <ProcessDeliveryScreen onNavigate={setScreen} />;
        break;
      case "lowStock":
        activeScreen = <LowStockScreen onNavigate={setScreen} />;
        break;
      case "enterWaste":
        activeScreen = <LogWasteScreen onNavigate={setScreen} />;
        break;
      case "wasteManager":
        activeScreen = <WasteManagerScreen onNavigate={setScreen} />;
        break;
      default:
        activeScreen = <DashboardScreen onNavigate={setScreen} />;
    }
    return (
      <>
        <StatusBar style="dark" />
        {activeScreen}
      </>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      {showRegister ? (
        <RegisterScreen onLoginPress={() => setShowRegister(false)} />
      ) : (
        <LoginScreen onRegisterPress={() => setShowRegister(true)} />
      )}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.secondaryText,
  },
});
