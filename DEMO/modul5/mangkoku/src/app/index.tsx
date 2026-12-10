import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useNavigation, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { styles } from "../constants/styles";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { menus } from "../data/menus";
import { MenuItem, MenuType } from "../types/menu";

const LOGO_URL =
  "https://img.magnific.com/premium-vector/bakso-indonesian-meatball-bowl-hand-drawn-logo_513640-1467.jpg?w=2000";

type Filter = "semua" | MenuType;
const filters: Filter[] = ["semua", "bakso", "minuman", "tambahan"];

export default function Index() {
  const router = useRouter();
  const navigation = useNavigation();
  const { user, signOut } = useAuth();
  const { addToCart, totalItems } = useCart();

  // useState: kategori yang sedang dipilih
  const [filter, setFilter] = useState<Filter>("semua");

  // useEffect: judul header ikut berubah saat jumlah keranjang berubah
  useEffect(() => {
    navigation.setOptions({
      title: totalItems > 0 ? `Mangkoku (${totalItems})` : "Mangkoku",
    });
  }, [totalItems, navigation]);

  // Loop primitif: hitung menu yang tersedia
  let availableCount = 0;
  for (let i = 0; i < menus.length; i++) {
    if (menus[i].isAvailable) {
      availableCount++;
    }
  }

  const shownMenus =
    filter === "semua" ? menus : menus.filter((m) => m.type === filter);

  const handleOrder = (item: MenuItem) => {
    addToCart(item);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
      (error: unknown) => {
        console.warn("Getaran tambah ke keranjang tidak tersedia.", error);
      }
    );
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      Alert.alert(
        "Gagal keluar",
        error instanceof Error ? error.message : "Tidak dapat mengakhiri sesi."
      );
    }
  };

  // Function custom: membuat kartu menu dari satu data
  const renderMenuCard = (item: MenuItem) => {
    return (
      <Pressable
        style={styles.card}
        onPress={() => router.push(`/menu/${item.id}`)}
      >
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.type}>{item.type ?? "menu"}</Text>
          {/* Inline style dinamis: warna harga sesuai ketersediaan */}
          <Text
            style={{
              fontSize: 15,
              fontWeight: "bold",
              marginTop: 6,
              color: item.isAvailable ? "#15803D" : "#9CA3AF",
              textDecorationLine: item.isAvailable ? "none" : "line-through",
            }}
          >
            Rp {item.price.toLocaleString("id-ID")}
          </Text>
        </View>

        {/* Ternary: tombol pesan atau label habis */}
        {item.isAvailable ? (
          <Pressable style={styles.button} onPress={() => handleOrder(item)}>
            <Ionicons name="add-circle" size={18} color="white" />
            <Text style={styles.buttonText}>Pesan</Text>
          </Pressable>
        ) : (
          <Text style={{ color: "#DC2626", fontWeight: "bold" }}>Habis</Text>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={{ uri: LOGO_URL }} style={styles.logo} />
        <Text style={styles.title}>Mangkoku</Text>
        <Text style={styles.tagline}>Mari Makan Bakso!</Text>
        <Text style={styles.summary}>
          {availableCount} dari {menus.length} menu tersedia hari ini
        </Text>
        <View style={styles.accountRow}>
          <Text numberOfLines={1} style={styles.accountEmail}>
            {user?.email}
          </Text>
          <Pressable onPress={handleSignOut}>
            <Text style={styles.accountAction}>Keluar</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => router.push("/missions")}
          style={styles.missionButton}
        >
          <Text style={styles.missionButtonText}>Buka Misi Saya</Text>
        </Pressable>
        <View style={deviceAccessStyles.accessGrid}>
          <Pressable
            onPress={() => router.push("/location")}
            style={deviceAccessStyles.accessButton}
          >
            <Ionicons name="location" size={18} color="#FFFFFF" />
            <Text style={deviceAccessStyles.accessButtonText}>Lokasi</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/document")}
            style={deviceAccessStyles.accessButton}
          >
            <Ionicons name="document-text" size={18} color="#FFFFFF" />
            <Text style={deviceAccessStyles.accessButtonText}>Bukti</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/camera")}
            style={deviceAccessStyles.accessButton}
          >
            <Ionicons name="camera" size={18} color="#FFFFFF" />
            <Text style={deviceAccessStyles.accessButtonText}>Foto</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/device")}
            style={deviceAccessStyles.accessButton}
          >
            <Ionicons name="hardware-chip" size={18} color="#FFFFFF" />
            <Text style={deviceAccessStyles.accessButtonText}>Perangkat</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.filterRow}>
        {filters.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.chip, filter === f && styles.chipActive]}
          >
            <Text
              style={[styles.chipText, filter === f && styles.chipTextActive]}
            >
              {f}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={shownMenus}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => renderMenuCard(item)}
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        style={[styles.cartBar, { backgroundColor: "#EA580C" }]}
        onPress={() => router.push("/resep")}
      >
        <Ionicons name="book" size={20} color="white" />
        <Text style={styles.cartBarText}>Resep Inspirasi (dari API)</Text>
      </Pressable>

      {totalItems > 0 && (
        <Pressable
          style={styles.cartBar}
          onPress={() => router.push("/keranjang")}
        >
          <Ionicons name="cart" size={20} color="white" />
          <Text style={styles.cartBarText}>
            Lihat Keranjang ({totalItems} item)
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const deviceAccessStyles = StyleSheet.create({
  accessGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  accessButton: {
    alignItems: "center",
    backgroundColor: "#7C2D12",
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    minWidth: 88,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  accessButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    marginLeft: 5,
  },
});
