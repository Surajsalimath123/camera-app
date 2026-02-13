import React, { createContext, useContext, useMemo, useState } from "react";

export type PhotoItem = {
  id: string;      // unique id
  uri: string;     // image uri
  createdAt: number;
};

type PhotosContextValue = {
  photos: PhotoItem[];
  addPhoto: (uri: string) => PhotoItem;
  clearPhotos: () => void;
};

const PhotosContext = createContext<PhotosContextValue | null>(null);

export function PhotosProvider({ children }: { children: React.ReactNode }) {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);

  const value = useMemo<PhotosContextValue>(() => {
    return {
      photos,
      addPhoto: (uri: string) => {
        const item: PhotoItem = {
          id: String(Date.now()),
          uri,
          createdAt: Date.now(),
        };
        setPhotos((prev) => [item, ...prev]);
        return item;
      },
      clearPhotos: () => setPhotos([]),
    };
  }, [photos]);

  return <PhotosContext.Provider value={value}>{children}</PhotosContext.Provider>;
}

export function usePhotos() {
  const ctx = useContext(PhotosContext);
  if (!ctx) throw new Error("usePhotos must be used inside PhotosProvider");
  return ctx;
}
