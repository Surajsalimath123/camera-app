import { Stack, router, useLocalSearchParams } from "expo-router";
import { View, Image, Alert } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { MaterialIcons } from "@expo/vector-icons";
import { Video, ResizeMode } from "expo-av";
import { getMediaType } from "../utils/media";

let MediaLibrary: typeof import("expo-media-library") | null = null;
try {
  MediaLibrary = require("expo-media-library");
} catch {
  MediaLibrary = null;
}

export default function MediaPreview() {
  const { name } = useLocalSearchParams<{ name: string }>();

  const dir = FileSystem.documentDirectory;

  // Safety check (native module always exists now, but good practice)
  if (!dir || !name) {
    return <View style={{ flex: 1, backgroundColor: "black" }} />;
  }

  const fullUri = dir + name;
  const type = getMediaType(name);

  const onSave = async () => {
    try {
      if (!MediaLibrary) {
        Alert.alert(
          "Not available",
          "Media Library module is not available in this build. Rebuild the iOS dev client."
        );
        return;
      }

      const current = await MediaLibrary.getPermissionsAsync();
      if (current.status !== "granted") {
        const res = await MediaLibrary.requestPermissionsAsync();
        if (res.status !== "granted") {
          Alert.alert("Permission required", "Please allow photo library access to save media.");
          return;
        }
      }

      await MediaLibrary.createAssetAsync(fullUri);
      Alert.alert("Saved", "Saved to your Photos library.");
    } catch (e: any) {
      Alert.alert("Save failed", e?.message ?? String(e));
    }
  };

  const onDelete = async () => {
    try {
      await FileSystem.deleteAsync(fullUri, { idempotent: true });
      router.back(); // go back to grid
    } catch (e: any) {
      Alert.alert("Delete failed", e?.message ?? String(e));
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "black" }}>
      <Stack.Screen
        options={{
          title: type === "video" ? "Video" : "Image",
          headerRight: () => (
            <View style={{ flexDirection: "row", gap: 14 }}>
              <MaterialIcons
                onPress={onSave}
                name="save-alt"
                size={26}
                color={MediaLibrary ? "#111" : "#999"}
              />
              <MaterialIcons
                onPress={onDelete}
                name="delete"
                size={26}
                color="crimson"
              />
            </View>
          ),
        }}
      />

      {type === "image" ? (
        <Image
          source={{ uri: fullUri }}
          style={{ width: "100%", height: "100%" }}
          resizeMode="contain"
        />
      ) : (
        <Video
          source={{ uri: fullUri }}
          style={{ width: "100%", height: "100%" }}
          resizeMode={ResizeMode.CONTAIN}
          useNativeControls
          shouldPlay
          isLooping
        />
      )}
    </View>
  );
}
