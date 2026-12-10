import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import * as Location from "expo-location";

export default function DeliveryLocationScreen() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function getDeliveryLocation() {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Lokasi ditolak", "Aktifkan izin lokasi untuk menentukan alamat pengiriman.");
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);
    } catch {
      Alert.alert("Lokasi gagal dibaca", "Pastikan GPS aktif lalu coba kembali.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lokasi Pengiriman</Text>
      <Text style={styles.subtitle}>
        Ambil koordinat perangkat untuk data pengiriman pesanan Mangkoku.
      </Text>

      <Pressable
        accessibilityRole="button"
        disabled={isLoading}
        onPress={getDeliveryLocation}
        style={[styles.button, isLoading && styles.disabled]}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Membaca Lokasi..." : "Gunakan Lokasi Ini"}
        </Text>
      </Pressable>

      {location && (
        <View style={styles.card}>
          {[
            ["Latitude", location.coords.latitude.toString()],
            ["Longitude", location.coords.longitude.toString()],
            [
              "Akurasi",
              location.coords.accuracy != null
                ? `${location.coords.accuracy.toFixed(2)} meter`
                : "Tidak tersedia",
            ],
          ].map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text selectable style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF7ED", padding: 20 },
  title: { color: "#431407", fontSize: 26, fontWeight: "700", marginBottom: 6 },
  subtitle: { color: "#7C2D12", lineHeight: 21, marginBottom: 18 },
  button: {
    backgroundColor: "#EA580C",
    borderRadius: 12,
    paddingVertical: 15,
  },
  disabled: { opacity: 0.6 },
  buttonText: { color: "#FFFFFF", fontWeight: "700", textAlign: "center" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  row: { borderBottomWidth: 1, borderBottomColor: "#FED7AA", paddingVertical: 14 },
  label: { color: "#9A3412", marginBottom: 4 },
  value: { color: "#431407", fontSize: 16, fontWeight: "600" },
});
