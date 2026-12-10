import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";

export default function PaymentProofScreen() {
  const [proof, setProof] =
    useState<DocumentPicker.DocumentPickerAsset | null>(null);

  async function pickPaymentProof() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        multiple: false,
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setProof(result.assets[0]);
      }
    } catch {
      Alert.alert("Gagal memilih bukti", "Silakan pilih file kembali.");
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bukti Pembayaran</Text>
      <Text style={styles.subtitle}>
        Pilih satu foto struk atau PDF bukti transfer untuk pesanan Mangkoku.
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={pickPaymentProof}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Pilih Dokumen</Text>
      </Pressable>

      {proof && (
        <View style={styles.card}>
          {[
            ["Nama file", proof.name],
            [
              "Ukuran",
              proof.size != null
                ? `${proof.size.toLocaleString("id-ID")} bytes`
                : "Tidak tersedia",
            ],
            ["MIME type", proof.mimeType ?? "Tidak tersedia"],
          ].map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text selectable style={styles.value}>{value}</Text>
            </View>
          ))}
          <Text style={styles.label}>URI</Text>
          <Text selectable style={styles.uri}>{proof.uri}</Text>
        </View>
      )}

      {proof && (
        <Pressable
          accessibilityRole="button"
          onPress={() => setProof(null)}
          style={[styles.button, styles.clearButton]}
        >
          <Text style={styles.buttonText}>Hapus Bukti</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF7ED", padding: 20 },
  title: { color: "#431407", fontSize: 26, fontWeight: "700", marginBottom: 6 },
  subtitle: { color: "#7C2D12", lineHeight: 21, marginBottom: 18 },
  button: { backgroundColor: "#EA580C", borderRadius: 12, paddingVertical: 15 },
  clearButton: { backgroundColor: "#6B7280", marginTop: 12 },
  buttonText: { color: "#FFFFFF", fontWeight: "700", textAlign: "center" },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  row: { borderBottomWidth: 1, borderBottomColor: "#FED7AA", paddingVertical: 14 },
  label: { color: "#9A3412", marginBottom: 4, marginTop: 14 },
  value: { color: "#431407", fontSize: 16, fontWeight: "600" },
  uri: { color: "#431407", lineHeight: 21, marginBottom: 14 },
});
