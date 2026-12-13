import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { AuthProvider, useAuth } from "./contexts/AuthContext";
import DashboardScreen from "./screens/DashboardScreen";
import LoginScreen from "./screens/LoginScreen";
import ProcessDeliveryScreen from "./screens/ProcessDeliveryScreen";
import RegisterScreen from "./screens/RegisterScreen";
import type { ScreenName } from "./types/navigation";
import { isManager } from "./utils/roles";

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
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2457A7" />
        <Text style={styles.loadingText}>Checking session...</Text>
      </View>
    );
  }

  if (user) {
    // Manager/owner-only screens fall back to the dashboard for employees.
    if (screen === "processDelivery" && isManager(user)) {
      return <ProcessDeliveryScreen onNavigate={setScreen} />;
    }
    return <DashboardScreen onNavigate={setScreen} />;
  }

  return showRegister ? (
    <RegisterScreen onLoginPress={() => setShowRegister(false)} />
  ) : (
    <LoginScreen onRegisterPress={() => setShowRegister(true)} />
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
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
    backgroundColor: "#F3F5F7",
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: "#687386",
  },
});
