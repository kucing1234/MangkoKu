import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Autentikasi gagal.";
}

export default function LoginScreen() {
  const { authError, signIn, signUp } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
//. Supabase Auth Flow
  // login form 
  const handleSubmit = async () => {
    const normalizedEmail = email.trim();//pengisian kolom
    if (!normalizedEmail || !password || (isRegistering && !name.trim())) {
      setError("Lengkapi semua kolom terlebih dahulu.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      if (isRegistering) {
        await signUp(normalizedEmail, password, name.trim());
        setMessage("Akun berhasil dibuat. Verifikasi email bila diminta, lalu masuk.");
        setIsRegistering(false);
        setPassword("");
      } else {
        await signIn(normalizedEmail, password);
      }
    } catch (caughtError: unknown) {
      setError(errorMessage(caughtError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Text style={styles.brand}>MANGKOKU</Text>
            <Text style={styles.title}>
              {isRegistering ? "Buat akun" : "Selamat datang"}
            </Text>
            <Text style={styles.subtitle}>
              Masuk untuk melanjutkan pesanan dan menyimpan misi Anda.
            </Text>

            {isRegistering && (
              <>
                <Text style={styles.label}>Nama lengkap</Text>
                <TextInput
                  accessibilityLabel="Nama lengkap"
                  autoCapitalize="words"
                  onChangeText={setName}
                  placeholder="Masukkan nama lengkap"
                  placeholderTextColor="#8A6A5C"
                  style={styles.input}
                  value={name}
                />
              </>
            )}
            <Text style={styles.label}>Email</Text>
            <TextInput
              accessibilityLabel="Email"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder="contoh@email.com"
              placeholderTextColor="#8A6A5C"
              style={styles.input}
              value={email}
            />
            <Text style={styles.label}>Kata sandi</Text>
            <View style={styles.passwordField}>
              <TextInput
                accessibilityLabel="Kata sandi"
                autoComplete={isRegistering ? "new-password" : "password"}
                onChangeText={setPassword}
                placeholder={
                  isRegistering ? "Minimal 6 karakter" : "Masukkan kata sandi"
                }
                placeholderTextColor="#8A6A5C"
                secureTextEntry={!isPasswordVisible}
                style={[styles.input, styles.passwordInput]}
                value={password}
              />
              <Pressable
                accessibilityLabel={
                  isPasswordVisible
                    ? "Sembunyikan kata sandi"
                    : "Lihat kata sandi"
                }
                accessibilityRole="button"
                onPress={() => setIsPasswordVisible((visible) => !visible)}
                style={styles.passwordToggle}
              >
                <Text style={styles.passwordToggleText}>
                  {isPasswordVisible ? "Sembunyikan" : "Lihat"}
                </Text>
              </Pressable>
            </View>

            {authError && <Text style={styles.error}>{authError}</Text>}
            {error && <Text style={styles.error}>{error}</Text>}
            {message && <Text style={styles.success}>{message}</Text>}

            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={handleSubmit}
              style={[styles.primaryButton, isSubmitting && styles.disabled]}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isRegistering ? "Daftar" : "Masuk"}
                </Text>
              )}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setIsRegistering((current) => !current);
                setError(null);
                setMessage(null);
              }}
              style={styles.switchButton}
            >
              <Text style={styles.switchText}>
                {isRegistering
                  ? "Sudah punya akun? Masuk"
                  : "Belum punya akun? Daftar"}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: "#FFF7ED" },
  scrollContent: { flexGrow: 1, justifyContent: "center", padding: 24 },
  card: {
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    elevation: 3,
    maxWidth: 420,
    padding: 24,
    shadowColor: "#000000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    width: "100%",
  },
  brand: {
    color: "#B91C1C",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 2,
    textAlign: "center",
  },
  title: {
    color: "#431407",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 10,
    textAlign: "center",
  },
  subtitle: {
    color: "#7C2D12",
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
    marginTop: 8,
    textAlign: "center",
  },
  label: {
    color: "#542315",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D6A27D",
    borderRadius: 10,
    borderWidth: 1,
    color: "#431407",
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  passwordField: { position: "relative" },
  passwordInput: { marginBottom: 12, paddingRight: 112 },
  passwordToggle: {
    bottom: 12,
    justifyContent: "center",
    paddingHorizontal: 10,
    position: "absolute",
    right: 4,
    top: 0,
  },
  passwordToggleText: { color: "#9A3412", fontSize: 13, fontWeight: "700" },
  error: {
    color: "#B91C1C",
    fontSize: 13,
    marginBottom: 10,
  },
  success: {
    color: "#15803D",
    fontSize: 13,
    marginBottom: 10,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: "#B91C1C",
    borderRadius: 10,
    justifyContent: "center",
    minHeight: 48,
    marginTop: 4,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "bold" },
  disabled: { opacity: 0.6 },
  switchButton: { alignItems: "center", paddingTop: 18 },
  switchText: { color: "#9A3412", fontSize: 14, fontWeight: "600" },
});
