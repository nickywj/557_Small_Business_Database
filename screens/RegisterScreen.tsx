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
    onLoginPress: () => void;
}

export default function RegisterScreen({ onLoginPress }: Props) {
    const { register } = useAuth();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleRegister() {
        if (!name.trim() || !email.trim() || !password) {
            Alert.alert("Missing information", "Complete all required fields.");
            return;
        }

        if (password.length < 8) {
            Alert.alert(
                "Password too short",
                "Your password must contain at least 8 characters."
            );
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Passwords don't match", "Please enter matching passwords.");
            return;
        }

        setSubmitting(true);

        try {
            await register({
                name: name.trim(),
                email: email.trim(),
                password,
            });

            Alert.alert(
                "Account created",
                "Your account is ready. Please log in.",
                [{ text: "Continue", onPress: onLoginPress }]
            );
        } catch (error) {
            Alert.alert(
                "Registration failed",
                error instanceof Error
                    ? error.message
                    : "Unable to create your account. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            tagline="Join us!"
            title="Create account"
            subtitle="Get set up in less than a minute"
        >
            <View style={{ gap: 16 }}>
                <AuthField
                    label="Full name"
                    icon="person"
                    placeholder="Your name"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    autoComplete="name"
                    editable={!submitting}
                />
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
                    placeholder="At least 8 characters"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    autoComplete="new-password"
                    editable={!submitting}
                />
                <AuthField
                    label="Confirm password"
                    icon="check"
                    placeholder="Enter your password again"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    autoComplete="new-password"
                    editable={!submitting}
                />
                <AuthButton
                    title="Create account"
                    loading={submitting}
                    disabled={submitting}
                    onPress={handleRegister}
                />
                <AuthDivider label="Already have an account?" />
                <AuthButton
                    title="Log in instead"
                    variant="secondary"
                    disabled={submitting}
                    onPress={onLoginPress}
                />
            </View>
        </AuthLayout>
    );
}