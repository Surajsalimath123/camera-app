// utils/media.ts

export const videoExtensions = [".m4v", ".mp4", ".mov"] as const;

export type MediaType = "image" | "video";

/**
 * Decide if a file is a video or image based on the filename or uri extension.
 * Works without Node `path` (safe for React Native).
 */
export const getMediaType = (nameOrUri: string): MediaType => {
  const lower = nameOrUri.toLowerCase().split("?")[0]; // strip query if any
  return videoExtensions.some((ext) => lower.endsWith(ext)) ? "video" : "image";
};
