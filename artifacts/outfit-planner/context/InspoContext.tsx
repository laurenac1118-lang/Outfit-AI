import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { StyleTag } from "@/context/WardrobeContext";

export interface InspoImage {
  id: string;
  uri: string;
  style?: StyleTag;
  note?: string;
  dateAdded: number;
}

interface InspoContextType {
  images: InspoImage[];
  addImage: (data: Omit<InspoImage, "id" | "dateAdded">) => void;
  updateImage: (id: string, updates: Partial<Omit<InspoImage, "id">>) => void;
  removeImage: (id: string) => void;
  isLoading: boolean;
}

const InspoContext = createContext<InspoContextType | undefined>(undefined);
const STORAGE_KEY = "@inspo_images_v1";

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function InspoProvider({ children }: { children: React.ReactNode }) {
  const [images, setImages] = useState<InspoImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => { if (raw) setImages(JSON.parse(raw)); })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const persist = useCallback((updated: InspoImage[]) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const addImage = useCallback((data: Omit<InspoImage, "id" | "dateAdded">) => {
    setImages((prev) => {
      const next = [{ ...data, id: uid(), dateAdded: Date.now() }, ...prev];
      persist(next);
      return next;
    });
  }, [persist]);

  const updateImage = useCallback((id: string, updates: Partial<Omit<InspoImage, "id">>) => {
    setImages((prev) => {
      const next = prev.map((img) => img.id === id ? { ...img, ...updates } : img);
      persist(next);
      return next;
    });
  }, [persist]);

  const removeImage = useCallback((id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id);
      persist(next);
      return next;
    });
  }, [persist]);

  return (
    <InspoContext.Provider value={{ images, addImage, updateImage, removeImage, isLoading }}>
      {children}
    </InspoContext.Provider>
  );
}

export function useInspo() {
  const ctx = useContext(InspoContext);
  if (!ctx) throw new Error("useInspo must be used within InspoProvider");
  return ctx;
}
