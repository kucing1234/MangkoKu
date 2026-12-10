import { ScrollView, StyleSheet, Text, View } from "react-native";
import * as Device from "expo-device";

export default function DeviceScreen() {
  const rows = [
    ["Nama perangkat", Device.deviceName ?? "Tidak tersedia"],
    ["Brand", Device.brand ?? "Tidak tersedia"],
    ["Model", Device.modelName ?? "Tidak tersedia"],
    ["Jenis", Device.deviceType != null ? Device.deviceType.toString() : "Tidak tersedia"],
    ["OS", `${Device.osName ?? "Tidak tersedia"} ${Device.osVersion ?? ""}`],
    ["Arsitektur", Device.supportedCpuArchitectures?.join(", ") ?? "Tidak tersedia"],
    ["Fisik", Device.isDevice ? "Perangkat fisik" : "Emulator/simulator"],
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Informasi Perangkat</Text>
      <Text style={styles.subtitle}>
        Expo Device digunakan sebagai library Device Access tambahan.
      </Text>
      {rows.map(([label, value]) => (
        <View key={label} style={styles.row}>
          <Text style={styles.label}>{label}</Text>
          <Text selectable style={styles.value}>{value}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF7ED" },
  content: { padding: 20 },
  title: { color: "#431407", fontSize: 26, fontWeight: "700", marginBottom: 6 },
  subtitle: { color: "#7C2D12", lineHeight: 21, marginBottom: 18 },
  row: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    marginBottom: 10,
    padding: 14,
  },
  label: { color: "#9A3412", marginBottom: 4 },
  value: { color: "#431407", fontSize: 16, fontWeight: "600" },
});
