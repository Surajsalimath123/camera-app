import { Link } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as FileSystem from "expo-file-system/legacy";
import { Video, ResizeMode } from "expo-av";

import { getMediaType, MediaType } from "../utils/media";

type Media = { name: string; uri: string; type: MediaType };

export default function HomeScreen() {
  const [items, setItems] = useState<Media[]>([]);

  const loadFiles = async () => {
    const dir = FileSystem.documentDirectory;
    if (!dir) return;

    const res = await FileSystem.readDirectoryAsync(dir);

    setItems(
      res.map((file) => ({
        name: file,
        uri: dir + file,
        type: getMediaType(file),
      }))
    );
  };

  useFocusEffect(
    useCallback(() => {
      loadFiles();
    }, [])
  );

  const clearAll = async () => {
    const dir = FileSystem.documentDirectory;
    if (!dir) return;

    const res = await FileSystem.readDirectoryAsync(dir);
    await Promise.all(
      res.map((file) => FileSystem.deleteAsync(dir + file, { idempotent: true }))
    );

    loadFiles();
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Home</Text>
        <Pressable onPress={clearAll}>
          <Text style={styles.clear}>Clear</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        numColumns={3}
        contentContainerStyle={{ gap: 8, paddingHorizontal: 12, paddingBottom: 90 }}
        columnWrapperStyle={{ gap: 8 }}
        refreshing={false}
        onRefresh={loadFiles}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <Link href={`/${item.name}`} asChild>
            <Pressable style={styles.card}>
              {item.type === "image" ? (
                <Image source={{ uri: item.uri }} style={styles.media} />
              ) : (
                <View style={{ position: "relative" }}>
                  <Video
                    source={{ uri: item.uri }}
                    resizeMode={ResizeMode.COVER}
                    positionMillis={200}
                    shouldPlay={false}
                    isLooping={false}
                    style={styles.media}
                  />
                  <View style={styles.playBadge}>
                    <MaterialIcons name="play-arrow" size={18} color="white" />
                  </View>
                </View>
              )}
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          <View style={{ paddingHorizontal: 12, paddingTop: 24 }}>
            <Text style={{ color: "#666" }}>No media yet. Tap the camera button.</Text>
          </View>
        }
      />

      <Link href="/camera" asChild>
        <Pressable style={styles.floatingButton}>
          <MaterialIcons name="photo-camera" size={26} color="white" />
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "white" },
  headerRow: {
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 22, fontWeight: "700" },
  clear: { color: "royalblue", fontWeight: "600" },

  card: { flex: 1, maxWidth: "33.3%" },
  media: {
    width: "100%",
    aspectRatio: 3 / 4,
    borderRadius: 10,
    backgroundColor: "#eee",
  },

  playBadge: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: "#00000088",
    alignItems: "center",
    justifyContent: "center",
  },

  floatingButton: {
    backgroundColor: "royalblue",
    padding: 16,
    borderRadius: 999,
    position: "absolute",
    bottom: 18,
    right: 18,
    elevation: 6,
  },
});
