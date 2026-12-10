import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { requireSupabase } from "../lib/supabase";
import type { Database } from "../types/database";

type Mission = Pick<
  Database["public"]["Tables"]["missions"]["Row"],
  "id" | "title" | "reward_points" | "status" | "created_at"
>;
type MissionStatus = Mission["status"];

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }
  return "Operasi misi gagal.";
}

export default function MissionsScreen() {
  const { user, signOut } = useAuth();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [title, setTitle] = useState("");
  const [points, setPoints] = useState("100");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchMissions = useCallback(async () => {
    const { data, error: queryError } = await requireSupabase()
      .from("missions")
      .select("id, title, reward_points, status, created_at")
      .order("created_at", { ascending: false });
    if (queryError) throw queryError;
    return data ?? [];
  }, []);

  const loadMissions = useCallback(async () => {
    try {
      const data = await fetchMissions();
      setMissions(data ?? []);
      setError(null);
    } catch (caughtError: unknown) {
      setError(errorMessage(caughtError));
    } finally {
      setIsLoading(false);
    }
  }, [fetchMissions]);

  useEffect(() => {
    let isMounted = true;
    void fetchMissions()
      .then((data) => {
        if (!isMounted) return;
        setMissions(data);
        setError(null);
      })
      .catch((caughtError: unknown) => {
        if (isMounted) setError(errorMessage(caughtError));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [fetchMissions]);

  const createMission = async () => {
    const cleanTitle = title.trim();
    const rewardPoints = Number(points);
    if (!cleanTitle) {
      setError("Judul misi wajib diisi.");
      return;
    }
    if (!Number.isInteger(rewardPoints) || rewardPoints < 1) {
      setError("Poin harus berupa bilangan bulat lebih besar dari 0.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const { error: insertError } = await requireSupabase()
        .from("missions")
        .insert({ title: cleanTitle, reward_points: rewardPoints });
      if (insertError) throw insertError;
      setTitle("");
      setPoints("100");
      Keyboard.dismiss();
      await loadMissions();
    } catch (caughtError: unknown) {
      setError(errorMessage(caughtError));
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateMissionStatus = async (mission: Mission) => {
    const nextStatus: MissionStatus =
      mission.status === "completed" ? "pending" : "completed";
    setActiveMissionId(mission.id);
    setError(null);
    try {
      const { error: updateError } = await requireSupabase()
        .from("missions")
        .update({ status: nextStatus })
        .eq("id", mission.id);
      if (updateError) throw updateError;
      setMissions((current) =>
        current.map((item) =>
          item.id === mission.id ? { ...item, status: nextStatus } : item
        )
      );
    } catch (caughtError: unknown) {
      setError(errorMessage(caughtError));
    } finally {
      setActiveMissionId(null);
    }
  };

  const deleteMission = async (missionId: string) => {
    setActiveMissionId(missionId);
    setError(null);
    try {
      const { error: deleteError } = await requireSupabase()
        .from("missions")
        .delete()
        .eq("id", missionId);
      if (deleteError) throw deleteError;
      setMissions((current) => current.filter((item) => item.id !== missionId));
    } catch (caughtError: unknown) {
      setError(errorMessage(caughtError));
    } finally {
      setActiveMissionId(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (caughtError: unknown) {
      setError(errorMessage(caughtError));
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>MISI PRIBADI</Text>
            <Text numberOfLines={1} style={styles.email}>
              {user?.email ?? "Akun"}
            </Text>
          </View>
          <Pressable accessibilityRole="button" onPress={handleSignOut}>
            <Text style={styles.signOut}>Keluar</Text>
          </Pressable>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Tambah misi</Text>
          <TextInput
            onChangeText={setTitle}
            placeholder="Contoh: Selesaikan tugas"
            style={styles.input}
            value={title}
          />
          <View style={styles.formRow}>
            <TextInput
              keyboardType="number-pad"
              onChangeText={setPoints}
              placeholder="Poin"
              style={[styles.input, styles.pointsInput]}
              value={points}
            />
            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={createMission}
              style={[styles.addButton, isSubmitting && styles.disabled]}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.addButtonText}>Tambah</Text>
              )}
            </Pressable>
          </View>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Daftar misi</Text>
          <Pressable accessibilityRole="button" onPress={() => void loadMissions()}>
            <Text style={styles.refresh}>Muat ulang</Text>
          </Pressable>
        </View>

        {error && <Text style={styles.error}>{error}</Text>}

        {isLoading ? (
          <View style={styles.loading}>
            <ActivityIndicator color="#B91C1C" />
            <Text style={styles.muted}>Memuat misi...</Text>
          </View>
        ) : (
          <FlatList
            contentContainerStyle={styles.list}
            data={missions}
            keyExtractor={(mission) => mission.id}
            ListEmptyComponent={
              <Text style={styles.empty}>Belum ada misi. Tambahkan misi pertama Anda.</Text>
            }
            renderItem={({ item }) => {
              const isBusy = activeMissionId === item.id;
              return (
                <View style={styles.missionCard}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={isBusy}
                    onPress={() => void updateMissionStatus(item)}
                    style={styles.missionInfo}
                  >
                    <Text
                      style={[
                        styles.missionTitle,
                        item.status === "completed" && styles.completedTitle,
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text style={styles.muted}>
                      {item.status === "completed" ? "Selesai" : "Belum selesai"} ·{" "}
                      {item.reward_points} poin
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel={`Hapus misi ${item.title}`}
                    accessibilityRole="button"
                    disabled={isBusy}
                    onPress={() => void deleteMission(item.id)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteText}>{isBusy ? "…" : "Hapus"}</Text>
                  </Pressable>
                </View>
              );
            }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: "#FFF7ED", flex: 1 },
  container: { flex: 1, padding: 20 },
  header: {
    alignItems: "center",
    borderBottomColor: "#FED7AA",
    borderBottomWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    paddingBottom: 14,
  },
  headerText: { flex: 1, marginRight: 12 },
  eyebrow: { color: "#9A3412", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  email: { color: "#431407", fontSize: 14, fontWeight: "600", marginTop: 3 },
  signOut: { color: "#B91C1C", fontWeight: "700" },
  form: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    elevation: 2,
    marginBottom: 20,
    padding: 14,
  },
  sectionTitle: { color: "#431407", fontSize: 17, fontWeight: "bold" },
  input: {
    backgroundColor: "#FFF7ED",
    borderColor: "#FED7AA",
    borderRadius: 9,
    borderWidth: 1,
    color: "#431407",
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  formRow: { alignItems: "center", flexDirection: "row", marginTop: 10 },
  pointsInput: { flex: 1, marginRight: 10, marginTop: 0 },
  addButton: {
    alignItems: "center",
    backgroundColor: "#B91C1C",
    borderRadius: 9,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 92,
    paddingHorizontal: 12,
  },
  addButtonText: { color: "#FFFFFF", fontWeight: "bold" },
  disabled: { opacity: 0.6 },
  listHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  refresh: { color: "#B91C1C", fontSize: 13, fontWeight: "600" },
  error: { color: "#B91C1C", fontSize: 13, marginBottom: 10 },
  loading: { alignItems: "center", padding: 24 },
  muted: { color: "#9A3412", fontSize: 13, marginTop: 4 },
  list: { paddingBottom: 20 },
  empty: { color: "#9A3412", paddingVertical: 20, textAlign: "center" },
  missionCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    elevation: 1,
    flexDirection: "row",
    marginBottom: 10,
    padding: 14,
  },
  missionInfo: { flex: 1 },
  missionTitle: { color: "#431407", fontSize: 15, fontWeight: "700" },
  completedTitle: { color: "#9A3412", textDecorationLine: "line-through" },
  deleteButton: { paddingHorizontal: 8, paddingVertical: 6 },
  deleteText: { color: "#B91C1C", fontSize: 12, fontWeight: "700" },
});
