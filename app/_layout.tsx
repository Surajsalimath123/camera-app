import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: "Home" }} />
      <Stack.Screen name="camera" options={{ headerShown: false }} />
      <Stack.Screen name="[name]" options={{ title: "Image" }} />
    </Stack>
  );
}
