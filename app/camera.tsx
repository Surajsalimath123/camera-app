import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { router } from "expo-router";
import {
  CameraCapturedPicture,
  CameraType,
  CameraView,
  useCameraPermissions,
  useMicrophonePermissions,
} from "expo-camera";
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system/legacy";
import { Video, ResizeMode } from "expo-av";

export default function CameraScreen() {
  const camera = useRef<CameraView>(null);
  const recordStartTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isRecordingRef = useRef(false);

  const [permission, requestPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [facing, setFacing] = useState<CameraType>("back");

  const [picture, setPicture] = useState<CameraCapturedPicture | null>(null);
  const [video, setVideo] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    if (micPermission && !micPermission.granted && micPermission.canAskAgain) {
      requestMicPermission();
    }
  }, [micPermission, requestMicPermission]);

  const toggleCameraFacing = () => {
    setFacing((c) => (c === "back" ? "front" : "back"));
  };

  const takePicture = async () => {
    if (!camera.current) return;
    const res = await camera.current.takePictureAsync();
    setPicture(res);
  };

  const startRecording = async () => {
    if (!camera.current) return;

    if (Platform.OS === "web") {
      Alert.alert(
        "Record failed",
        "Video recording is not supported in this app on Web. Please test on a real device."
      );
      return;
    }

    if (!micPermission?.granted) {
      if (micPermission?.canAskAgain) {
        await requestMicPermission();
      }

      if (!micPermission?.granted) {
        Alert.alert("Microphone permission", "Microphone permission is required to record video.");
        return;
      }
    }

    if (isRecordingRef.current) return;

    try {
      isRecordingRef.current = true;
      setIsRecording(true);

      // recordAsync resolves when stopRecording is called
      const res = await camera.current.recordAsync();
      if (!res?.uri) {
        Alert.alert("Record failed", "No video URI returned");
        return;
      }
      setVideo(res.uri);
    } catch (e: any) {
      Alert.alert("Record failed", e?.message ?? String(e));
    } finally {
      isRecordingRef.current = false;
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (!camera.current) return;
    if (!isRecordingRef.current) return;
    camera.current.stopRecording();
  };

  const onPressInCapture = () => {
    if (recordStartTimeout.current) {
      clearTimeout(recordStartTimeout.current);
      recordStartTimeout.current = null;
    }

    recordStartTimeout.current = setTimeout(() => {
      recordStartTimeout.current = null;
      startRecording();
    }, 250);
  };

  const onPressOutCapture = () => {
    if (recordStartTimeout.current) {
      clearTimeout(recordStartTimeout.current);
      recordStartTimeout.current = null;
      takePicture();
      return;
    }

    stopRecording();
  };

  const saveFile = async (uri: string) => {
    try {
      const dir = FileSystem.documentDirectory;
      if (!dir) {
        Alert.alert("Error", "documentDirectory is not available");
        return;
      }

      const filename = uri.split("/").pop() ?? `media-${Date.now()}`;
      const dest = dir + `${Date.now()}-${filename}`;

      await FileSystem.copyAsync({ from: uri, to: dest });

      // reset preview state
      setPicture(null);
      setVideo(null);

      router.back(); // go back to home; your useFocusEffect will refresh list
    } catch (e: any) {
      Alert.alert("Save failed", e?.message ?? String(e));
    }
  };

  if (!permission?.granted) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Preview mode (photo OR video)
  if (picture || video) {
    return (
      <View style={{ flex: 1, backgroundColor: "black" }}>
        {picture && (
          <Image source={{ uri: picture.uri }} style={{ width: "100%", flex: 1 }} />
        )}

        {video && (
          <Video
            source={{ uri: video }}
            style={{ width: "100%", flex: 1 }}
            resizeMode={ResizeMode.COVER}
            useNativeControls
            shouldPlay
            isLooping
          />
        )}

        <MaterialIcons
          onPress={() => {
            setPicture(null);
            setVideo(null);
          }}
          name="close"
          size={34}
          color="white"
          style={{ position: "absolute", top: 60, left: 20 }}
        />

        <View style={{ padding: 12 }}>
          <SafeAreaView edges={["bottom"]}>
            <Button
              title="Save"
              onPress={() => saveFile(picture?.uri ?? video!)}
            />
          </SafeAreaView>
        </View>
      </View>
    );
  }

  // Live camera mode
  return (
    <View style={{ flex: 1, backgroundColor: "black" }}>
      <CameraView ref={camera} style={styles.camera} facing={facing} />

      <MaterialIcons
        onPress={() => router.back()}
        name="close"
        size={34}
        color="white"
        style={{ position: "absolute", top: 60, left: 20 }}
      />

      <View style={styles.footerOverlay}>
        <MaterialIcons
          onPress={toggleCameraFacing}
          name="flip-camera-ios"
          size={26}
          color="white"
        />

        <Pressable
          style={[
            styles.recordButton,
            { backgroundColor: isRecording ? "crimson" : "white" },
          ]}
          onPressIn={onPressInCapture}
          onPressOut={onPressOutCapture}
        />

        <View style={{ width: 26 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  camera: { width: "100%", height: "100%" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  footerOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#00000099",
    padding: 20,
    paddingBottom: 40,
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
  },
  recordButton: {
    width: 60,
    height: 60,
    borderRadius: 999,
  },
});
