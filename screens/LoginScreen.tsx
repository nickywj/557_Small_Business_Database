import { useState } from "react";
import {
    Alert,
    View,
} from "react-native";

import { useAuth } from "../contexts/AuthContext";
import AuthLayout, {
    AuthButton,
    AuthDivider,
    AuthField,
} from "../components/auth/AuthLayout";

interface Props {
    onRegisterPress: () => void;
}

export default function LoginScreen({ onRegisterPress }: Props) {
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleLogin() {
        if (!email.trim() || !password) {
            Alert.alert("Missing information", "Enter your email and password.");
            return;
        }

        setSubmitting(true);

        try {
            await login({ email: email.trim(), password });
        } catch (error) {
            Alert.alert(
                "Login failed",
                error instanceof Error
                    ? error.message
                    : "Unable to sign in. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            tagline="Track your inventory with ease"
            title="Welcome back"
            subtitle="Sign in to your account"
        >
            <View style={{ gap: 17 }}>
                <AuthField
                    label="Email"
                    icon="email"
                    placeholder="you@example.com"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    editable={!submitting}
                />
                <AuthField
                    label="Password"
                    icon="lock"
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoComplete="current-password"
                    editable={!submitting}
                />
                <AuthButton
                    title="Log In"
                    loading={submitting}
                    disabled={submitting}
                    onPress={handleLogin}
                />
                <AuthDivider label="New here?" />
                <AuthButton
                    title="Create an account"
                    variant="secondary"
                    disabled={submitting}
                    onPress={onRegisterPress}
                />
            </View>
        </AuthLayout>
    );
}