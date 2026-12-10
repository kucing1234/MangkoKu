import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import * as Location from "expo-location";
import { useState } from "react";
import { Alert, FlatList, Pressable, Text, View } from "react-native";
import { styles } from "../constants/styles";
import { useCart } from "../context/CartContext";

export default function Keranjang() {
  const router = useRouter();
  const { cart, totalPrice, clearCart } = useCart();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  const handleUseLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Izin lokasi ditolak", "Lokasi pengantaran tidak ditambahkan.");
      return;
    }

    try {
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
    } catch (error) {
      Alert.alert(
        "Lokasi tidak tersedia",
        error instanceof Error
          ? error.message
          : "Pastikan layanan GPS aktif, lalu coba lagi."
      );
    }
  };

  const handleCheckout = () => {
    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    ).catch((error: unknown) => {
      console.warn("Getaran konfirmasi pesanan tidak tersedia.", error);
    });
    const locationMessage = location
      ? `\nLokasi pengantaran: ${location.coords.latitude.toFixed(6)}, ${location.coords.longitude.toFixed(6)} (akurasi ${
          location.coords.accuracy === null
            ? "tidak tersedia"
            : `${location.coords.accuracy.toFixed(0)} m`
        })`
      : "";
    Alert.alert(
      "Pesanan Masuk",
      `Pesananmu sedang disiapkan!${locationMessage}`
    );
    clearCart();
    // replace: mengganti halaman, jadi tidak bisa kembali ke keranjang
    router.replace("/");
  };

  return (
    <View style={styles.detailContainer}>
      <Pressable style={styles.bigButton} onPress={handleUseLocation}>
        <Text style={styles.buttonText}>Gunakan Lokasi Saya</Text>
      </Pressable>
      {location && (
        <Text style={styles.bodyText}>
          Lokasi pengantaran: {location.coords.latitude.toFixed(6)},{" "}
          {location.coords.longitude.toFixed(6)} (akurasi{" "}
          {location.coords.accuracy === null
            ? "tidak tersedia"
            : `${location.coords.accuracy.toFixed(0)} m`}
          )
        </Text>
      )}

      {cart.length === 0 ? (
        <Text style={styles.type}>Keranjang masih kosong.</Text>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(c) => c.item.id}
            renderItem={({ item: c }) => (
              <View style={styles.card}>
                <View style={styles.cardInfo}>
                  <Text style={styles.name}>{c.item.name}</Text>
                  <Text style={styles.type}>
                    {c.qty} x Rp {c.item.price.toLocaleString("id-ID")}
                  </Text>
                </View>
                <Text style={styles.name}>
                  Rp {(c.qty * c.item.price).toLocaleString("id-ID")}
                </Text>
              </View>
            )}
          />
          <Text style={styles.totalText}>
            Total: Rp {totalPrice.toLocaleString("id-ID")}
          </Text>
          <Pressable style={styles.bigButton} onPress={handleCheckout}>
            <Text style={styles.buttonText}>Pesan Sekarang</Text>
          </Pressable>
        </>
      )}

      <Pressable
        style={[styles.bigButton, { backgroundColor: "#6B7280" }]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>Kembali</Text>
      </Pressable>
    </View>
  );
}