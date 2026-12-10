import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
//guard
function RootNavigator() {
  const { session, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const isOnLoginScreen = segments[0] === "login";

    if (!session && !isOnLoginScreen) {
      router.replace("/login");
    } else if (session && isOnLoginScreen) {
      router.replace("/");
    }
  }, [isLoading, router, segments, session]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#B91C1C" />
      </View>
    );
  }

  return (
    <CartProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#B91C1C" },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: { fontWeight: "bold" },
        }}
      >
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="index" options={{ title: "Mangkoku" }} />
        <Stack.Screen name="menu/[id]" options={{ title: "Detail Menu" }} />
        <Stack.Screen name="keranjang" options={{ title: "Keranjang" }} />
        <Stack.Screen name="resep/index" options={{ title: "Resep Inspirasi" }} />
        <Stack.Screen name="resep/[id]" options={{ title: "Detail Resep" }} />
        <Stack.Screen name="missions" options={{ title: "Misi Saya" }} />
        <Stack.Screen name="location" options={{ title: "Lokasi Pengiriman" }} />
        <Stack.Screen name="document" options={{ title: "Bukti Pembayaran" }} />
        <Stack.Screen name="camera" options={{ title: "Foto Pesanan" }} />
        <Stack.Screen name="device" options={{ title: "Info Perangkat" }} />
      </Stack>
    </CartProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF7ED",
  },
});