import { useRef, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import {
  CameraView,
  useCameraPermissions,
  type CameraCapturedPicture,
} from "expo-camera";

export default function OrderPhotoScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [isReady, setIsReady] = useState(false);
  const [photo, setPhoto] = useState<CameraCapturedPicture | null>(null);
  const cameraRef = useRef<CameraView>(null);

  async function takePhoto() {
    if (!cameraRef.current || !isReady) {
      Alert.alert("Kamera belum siap", "Tunggu pratinjau kamera aktif.");
      return;
    }
    try {
      const captured = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });
      setPhoto(captured);
    } catch {
      Alert.alert("Gagal mengambil foto", "Silakan coba lagi.");
    }
  }

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>Memeriksa izin kamera...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>
          Izin kamera diperlukan untuk foto pesanan.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={requestPermission}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Izinkan Kamera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {photo ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: photo.uri }} style={styles.preview} resizeMode="contain" />
          <Text style={styles.photoInfo}>{photo.width} x {photo.height}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPhoto(null)}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Ambil Foto Lagi</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            facing={facing}
            onCameraReady={() => setIsReady(true)}
            onMountError={() => setIsReady(false)}
          />
          <View style={styles.toolbar}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setFacing((current) => (current === "back" ? "front" : "back"))}
              style={styles.toolButton}
            >
              <Text style={styles.toolButtonText}>Ganti Kamera</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={!isReady}
              onPress={takePhoto}
              style={[styles.captureButton, !isReady && styles.disabled]}
            >
              <View style={styles.captureInner} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF7ED", padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  message: { color: "#431407", fontSize: 18, textAlign: "center", marginBottom: 18 },
  button: { backgroundColor: "#EA580C", borderRadius: 12, padding: 15 },
  buttonText: { color: "#FFFFFF", fontWeight: "700", textAlign: "center" },
  cameraContainer: { flex: 1, borderRadius: 16, overflow: "hidden", backgroundColor: "#000" },
  camera: { flex: 1 },
  toolbar: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  toolButton: {
    backgroundColor: "rgba(67, 20, 7, 0.78)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  toolButtonText: { color: "#FFFFFF", fontWeight: "700" },
  captureButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  captureInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: "#FFFFFF" },
  disabled: { opacity: 0.55 },
  previewContainer: { flex: 1 },
  preview: { flex: 1, borderRadius: 16, backgroundColor: "#111111" },
  photoInfo: { color: "#7C2D12", textAlign: "center", marginTop: 10 },
});
