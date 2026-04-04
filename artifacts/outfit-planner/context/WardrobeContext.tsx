import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ClothingCategory =
  | "tops"
  | "bottoms"
  | "shoes"
  | "outerwear"
  | "accessories"
  | "dresses"
  | "other";

export type StyleTag =
  | "casual"
  | "streetwear"
  | "business casual"
  | "formal"
  | "athleisure"
  | "bohemian"
  | "minimalist"
  | "vintage"
  | "preppy";

export interface ClothingItem {
  id: string;
  url: string;
  imageUrl?: string | null;
  name: string;
  category: ClothingCategory;
  color: string;
  brand?: string;
  tags: StyleTag[];
  dateAdded: number;
  placeholderIndex: number;
}

export interface Outfit {
  id: string;
  style: StyleTag;
  itemIds: string[];
  name: string;
  dateGenerated: number;
  saved: boolean;
}

interface WardrobeContextType {
  items: ClothingItem[];
  outfits: Outfit[];
  addItem: (item: Omit<ClothingItem, "id" | "dateAdded" | "placeholderIndex">) => void;
  updateItem: (id: string, updates: Partial<Omit<ClothingItem, "id">>) => void;
  removeItem: (id: string) => void;
  generateOutfits: (style: StyleTag, count?: number) => Outfit[];
  saveOutfit: (id: string) => void;
  unsaveOutfit: (id: string) => void;
  removeOutfit: (id: string) => void;
  isLoading: boolean;
}

const WardrobeContext = createContext<WardrobeContextType | undefined>(undefined);

const STORAGE_ITEMS = "@closet_items_v2";
const STORAGE_OUTFITS = "@closet_outfits_v2";

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const OUTFIT_NAMES: Record<StyleTag, string[]> = {
  casual: ["Weekend Edit", "Easy Sunday", "Off Duty", "Low Key Look"],
  streetwear: ["Street Stack", "Urban Drop", "City Flex", "Block Ready"],
  "business casual": ["Office Upgrade", "Smart Day", "Work Mode", "Desk to Dinner"],
  formal: ["Black Tie", "Dressed Up", "Power Look", "Gala Ready"],
  athleisure: ["Active Day", "Gym to Street", "Sport Stack", "Move Mode"],
  bohemian: ["Free Spirit", "Festival Set", "Earth Tones", "Wanderlust"],
  minimalist: ["Clean Edit", "Less is More", "Quiet Luxury", "Tonal Look"],
  vintage: ["Archive Pull", "Retro Mix", "Throwback Set", "Era Look"],
  preppy: ["Campus Style", "Country Club", "Ivy League", "Varsity Day"],
};

export function WardrobeProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [rawItems, rawOutfits] = await Promise.all([
          AsyncStorage.getItem(STORAGE_ITEMS),
          AsyncStorage.getItem(STORAGE_OUTFITS),
        ]);
        if (rawItems) setItems(JSON.parse(rawItems));
        if (rawOutfits) setOutfits(JSON.parse(rawOutfits));
      } catch {
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const saveItems = useCallback((updated: ClothingItem[]) => {
    AsyncStorage.setItem(STORAGE_ITEMS, JSON.stringify(updated));
  }, []);

  const saveOutfits = useCallback((updated: Outfit[]) => {
    AsyncStorage.setItem(STORAGE_OUTFITS, JSON.stringify(updated));
  }, []);

  const addItem = useCallback(
    (data: Omit<ClothingItem, "id" | "dateAdded" | "placeholderIndex">) => {
      setItems((prev) => {
        const next: ClothingItem = {
          ...data,
          id: uid(),
          dateAdded: Date.now(),
          placeholderIndex: prev.length % 8,
        };
        const updated = [next, ...prev];
        saveItems(updated);
        return updated;
      });
    },
    [saveItems]
  );

  const updateItem = useCallback(
    (id: string, updates: Partial<Omit<ClothingItem, "id">>) => {
      setItems((prev) => {
        const updated = prev.map((i) => (i.id === id ? { ...i, ...updates } : i));
        saveItems(updated);
        return updated;
      });
    },
    [saveItems]
  );

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const updated = prev.filter((i) => i.id !== id);
        saveItems(updated);
        return updated;
      });
    },
    [saveItems]
  );

  const generateOutfits = useCallback(
    (style: StyleTag, count = 4): Outfit[] => {
      const pool = items.filter(
        (item) => item.tags.length === 0 || item.tags.includes(style)
      );
      const fallback = items;

      const pick = (category: ClothingCategory, from: ClothingItem[]): ClothingItem | null => {
        const candidates = from.filter((i) => i.category === category);
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
      };

      const results: Outfit[] = [];
      const names = OUTFIT_NAMES[style];

      for (let i = 0; i < count; i++) {
        const usedIds = new Set<string>();
        const outfitItems: string[] = [];

        // Try dress first (replaces top+bottom)
        const dress = pick("dresses", pool.length > 0 ? pool : fallback);

        if (dress) {
          outfitItems.push(dress.id);
          usedIds.add(dress.id);
        } else {
          // Need a top
          const top = pick("tops", pool.length > 0 ? pool : fallback);
          if (top) { outfitItems.push(top.id); usedIds.add(top.id); }

          // Need a bottom
          const bottom = pick("bottoms", pool.length > 0 ? pool : fallback);
          if (bottom) { outfitItems.push(bottom.id); usedIds.add(bottom.id); }
        }

        // Shoes
        const shoes = pick("shoes", pool.length > 0 ? pool : fallback);
        if (shoes && !usedIds.has(shoes.id)) {
          outfitItems.push(shoes.id);
          usedIds.add(shoes.id);
        }

        // Optional: outerwear
        const coat = pick("outerwear", pool.length > 0 ? pool : fallback);
        if (coat && !usedIds.has(coat.id)) {
          outfitItems.push(coat.id);
          usedIds.add(coat.id);
        }

        // Optional: accessory
        const acc = pick("accessories", pool.length > 0 ? pool : fallback);
        if (acc && !usedIds.has(acc.id)) {
          outfitItems.push(acc.id);
        }

        if (outfitItems.length < 2) continue;

        results.push({
          id: uid(),
          style,
          itemIds: outfitItems,
          name: names[i % names.length],
          dateGenerated: Date.now(),
          saved: false,
        });
      }

      setOutfits((prev) => {
        const updated = [...results, ...prev.filter((o) => o.saved)];
        saveOutfits(updated);
        return updated;
      });

      return results;
    },
    [items, saveOutfits]
  );

  const saveOutfit = useCallback(
    (id: string) => {
      setOutfits((prev) => {
        const updated = prev.map((o) => (o.id === id ? { ...o, saved: true } : o));
        saveOutfits(updated);
        return updated;
      });
    },
    [saveOutfits]
  );

  const unsaveOutfit = useCallback(
    (id: string) => {
      setOutfits((prev) => {
        const updated = prev.map((o) => (o.id === id ? { ...o, saved: false } : o));
        saveOutfits(updated);
        return updated;
      });
    },
    [saveOutfits]
  );

  const removeOutfit = useCallback(
    (id: string) => {
      setOutfits((prev) => {
        const updated = prev.filter((o) => o.id !== id);
        saveOutfits(updated);
        return updated;
      });
    },
    [saveOutfits]
  );

  return (
    <WardrobeContext.Provider
      value={{
        items,
        outfits,
        addItem,
        updateItem,
        removeItem,
        generateOutfits,
        saveOutfit,
        unsaveOutfit,
        removeOutfit,
        isLoading,
      }}
    >
      {children}
    </WardrobeContext.Provider>
  );
}

export function useWardrobe() {
  const ctx = useContext(WardrobeContext);
  if (!ctx) throw new Error("useWardrobe must be used within WardrobeProvider");
  return ctx;
}
