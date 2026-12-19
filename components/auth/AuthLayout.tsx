import { useState, type ReactNode } from "react";
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
    type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../../theme/colors";

type FieldIconName = "person" | "email" | "lock" | "check";

interface AuthLayoutProps {
    tagline: string;
    title: string;
    subtitle: string;
    children: ReactNode;
}

interface AuthFieldProps {
    label: string;
    icon: FieldIconName;
    value: string;
    placeholder: string;
    editable: boolean;
    onChangeText: (value: string) => void;
    keyboardType?: TextInputProps["keyboardType"];
    autoCapitalize?: TextInputProps["autoCapitalize"];
    autoCorrect?: TextInputProps["autoCorrect"];
    autoComplete?: TextInputProps["autoComplete"];
    secureTextEntry?: boolean;
}

interface AuthButtonProps {
    title: string;
    variant?: "primary" | "secondary";
    disabled?: boolean;
    loading?: boolean;
    onPress: () => void;
}

export default function AuthLayout({
    tagline,
    title,
    subtitle,
    children,
}: AuthLayoutProps) {
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.root}>
            <View pointerEvents="none" style={styles.headerBackground}>
                <View style={styles.topCircle} />
                <View style={styles.sideCircle} />
            </View>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={[
                        styles.scrollContent,
                        {
                            paddingTop: insets.top + 16,
                            paddingBottom: Math.max(insets.bottom, 20) + 16,
                        },
                    ]}
                    keyboardDismissMode="on-drag"
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.brand}>
                        <Image
                            source={require("../../assets/stockleaf-brand.jpg")}
                            style={styles.brandImage}
                            resizeMode="cover"
                            accessible
                            accessibilityLabel="Stockleaf leaf pattern"
                        />
                        <Text style={styles.brandName}>Stockleaf</Text>
                        <Text style={styles.tagline}>{tagline}</Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.title}>{title}</Text>
                        <Text style={styles.subtitle}>{subtitle}</Text>
                        {children}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

export function AuthField({
    label,
    icon,
    value,
    placeholder,
    editable,
    onChangeText,
    keyboardType,
    autoCapitalize,
    autoCorrect,
    autoComplete,
    secureTextEntry = false,
}: AuthFieldProps) {
    const [passwordVisible, setPasswordVisible] = useState(false);

    return (
        <View>
            <Text style={styles.fieldLabel}>{label.toUpperCase()}</Text>
            <View style={styles.inputFrame}>
                <FieldIcon name={icon} />
                <TextInput
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.placeholder}
                    value={value}
                    onChangeText={onChangeText}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    autoCorrect={autoCorrect}
                    autoComplete={autoComplete}
                    secureTextEntry={secureTextEntry && !passwordVisible}
                    editable={editable}
                    selectionColor={COLORS.green}
                />
                {secureTextEntry && (
                    <Pressable
                        style={styles.visibilityButton}
                        onPress={() => setPasswordVisible((visible) => !visible)}
                        disabled={!editable}
                        accessibilityRole="button"
                        accessibilityLabel={
                            passwordVisible ? "Hide password" : "Show password"
                        }
                    >
                        <View style={styles.eye}>
                            <View style={styles.eyePupil} />
                        </View>
                    </Pressable>
                )}
            </View>
        </View>
    );
}

export function AuthButton({
    title,
    variant = "primary",
    disabled = false,
    loading = false,
    onPress,
}: AuthButtonProps) {
    const isPrimary = variant === "primary";

    return (
        <Pressable
            style={({ pressed }) => [
                styles.button,
                isPrimary ? styles.primaryButton : styles.secondaryButton,
                (disabled || loading) && styles.buttonDisabled,
                pressed && !disabled && !loading && styles.buttonPressed,
            ]}
            onPress={onPress}
            disabled={disabled || loading}
            accessibilityRole="button"
        >
            {loading ? (
                <ActivityIndicator color={isPrimary ? "#FFFFFF" : COLORS.green} />
            ) : (
                <View style={styles.buttonContent}>
                    <Text
                        style={
                            isPrimary
                                ? styles.primaryButtonText
                                : styles.secondaryButtonText
                        }
                    >
                        {title}
                    </Text>
                    {isPrimary && (
                        <Text style={styles.arrow} accessibilityElementsHidden>
                            →
                        </Text>
                    )}
                </View>
            )}
        </Pressable>
    );
}

export function AuthDivider({ label }: { label: string }) {
    return (
        <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{label}</Text>
            <View style={styles.dividerLine} />
        </View>
    );
}

function FieldIcon({ name }: { name: FieldIconName }) {
    if (name === "person") {
        return (
            <View style={styles.iconBox}>
                <View style={styles.personHead} />
                <View style={styles.personShoulders} />
            </View>
        );
    }

    if (name === "email") {
        return <Text style={styles.mailIcon}>✉</Text>;
    }

    if (name === "lock") {
        return (
            <View style={styles.iconBox}>
                <View style={styles.lockArch} />
                <View style={styles.lockBody} />
            </View>
        );
    }

    return (
        <View style={styles.checkCircle}>
            <Text style={styles.checkMark}>✓</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    flex: {
        flex: 1,
    },
    headerBackground: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 314,
        overflow: "hidden",
        backgroundColor: COLORS.dark,
        borderBottomLeftRadius: 48,
        borderBottomRightRadius: 48,
    },
    topCircle: {
        position: "absolute",
        width: 230,
        height: 230,
        borderRadius: 115,
        top: -82,
        right: -74,
        backgroundColor: COLORS.darkAccent,
    },
    sideCircle: {
        position: "absolute",
        width: 192,
        height: 192,
        borderRadius: 96,
        left: -82,
        top: 164,
        backgroundColor: COLORS.greenDeep,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 21,
    },
    brand: {
        alignItems: "center",
        marginBottom: 25,
    },
    brandImage: {
        width: 66,
        height: 66,
        borderRadius: 21,
        borderWidth: 2,
        borderColor: COLORS.logoBorder,
    },
    brandName: {
        marginTop: 10,
        color: "#FFFFFF",
        fontSize: 30,
        fontWeight: "800",
        letterSpacing: 0.2,
    },
    tagline: {
        marginTop: 2,
        color: "#A9B9AD",
        fontSize: 15,
        letterSpacing: 0.35,
    },
    card: {
        width: "100%",
        paddingHorizontal: 23,
        paddingTop: 25,
        paddingBottom: 27,
        borderRadius: 24,
        backgroundColor: COLORS.card,
        shadowColor: "#263229",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.09,
        shadowRadius: 22,
        elevation: 5,
    },
    title: {
        color: COLORS.text,
        fontSize: 28,
        lineHeight: 34,
        fontWeight: "800",
    },
    subtitle: {
        marginTop: 5,
        marginBottom: 22,
        color: COLORS.secondaryText,
        fontSize: 16,
        lineHeight: 23,
    },
    fieldLabel: {
        marginBottom: 8,
        color: COLORS.text,
        fontSize: 13,
        lineHeight: 18,
        fontWeight: "700",
        letterSpacing: 1.1,
    },
    inputFrame: {
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        borderWidth: 1.5,
        borderColor: COLORS.border,
        borderRadius: 14,
        backgroundColor: COLORS.field,
    },
    iconBox: {
        width: 22,
        height: 22,
        marginRight: 13,
        alignItems: "center",
        justifyContent: "center",
    },
    personHead: {
        position: "absolute",
        top: 1,
        width: 9,
        height: 9,
        borderWidth: 1.6,
        borderColor: COLORS.secondaryText,
        borderRadius: 5,
    },
    personShoulders: {
        position: "absolute",
        bottom: 0,
        width: 19,
        height: 10,
        borderWidth: 1.6,
        borderBottomWidth: 0,
        borderColor: COLORS.secondaryText,
        borderTopLeftRadius: 11,
        borderTopRightRadius: 11,
    },
    mailIcon: {
        width: 22,
        marginRight: 13,
        color: COLORS.secondaryText,
        fontSize: 21,
        lineHeight: 23,
        textAlign: "center",
    },
    lockArch: {
        position: "absolute",
        top: 0,
        width: 13,
        height: 13,
        borderWidth: 1.6,
        borderBottomWidth: 0,
        borderColor: COLORS.secondaryText,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    lockBody: {
        position: "absolute",
        bottom: 0,
        width: 20,
        height: 14,
        borderWidth: 1.6,
        borderColor: COLORS.secondaryText,
        borderRadius: 3,
    },
    checkCircle: {
        width: 20,
        height: 20,
        marginHorizontal: 1,
        marginRight: 14,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.6,
        borderColor: COLORS.secondaryText,
        borderRadius: 7,
    },
    checkMark: {
        color: COLORS.secondaryText,
        fontSize: 13,
        fontWeight: "700",
        lineHeight: 16,
    },
    input: {
        flex: 1,
        minWidth: 0,
        minHeight: 49,
        paddingVertical: 8,
        color: COLORS.text,
        fontSize: 16,
    },
    visibilityButton: {
        width: 34,
        height: 40,
        marginLeft: 6,
        alignItems: "center",
        justifyContent: "center",
    },
    eye: {
        width: 21,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1.7,
        borderColor: COLORS.secondaryText,
        borderRadius: 10,
        transform: [{ rotate: "-4deg" }],
    },
    eyePupil: {
        width: 6,
        height: 6,
        borderWidth: 1.5,
        borderColor: COLORS.secondaryText,
        borderRadius: 3,
    },
    button: {
        minHeight: 54,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 14,
    },
    primaryButton: {
        backgroundColor: COLORS.orange,
        shadowColor: COLORS.orange,
        shadowOffset: { width: 0, height: 9 },
        shadowOpacity: 0.22,
        shadowRadius: 13,
        elevation: 4,
    },
    secondaryButton: {
        borderWidth: 1.6,
        borderColor: COLORS.green,
        backgroundColor: "#FFFFFF",
    },
    buttonDisabled: {
        opacity: 0.62,
    },
    buttonPressed: {
        opacity: 0.82,
    },
    buttonContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    secondaryButtonText: {
        color: COLORS.green,
        fontSize: 16,
        fontWeight: "700",
    },
    arrow: {
        color: "#FFFFFF",
        fontSize: 22,
        lineHeight: 24,
    },
    divider: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        color: COLORS.secondaryText,
        fontSize: 13,
    },
});
