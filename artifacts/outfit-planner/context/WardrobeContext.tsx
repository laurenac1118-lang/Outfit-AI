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
  | "jewelry"
  | "dresses"
  | "other";

export type StyleTag =
  | "casual"
  | "streetwear"
  | "business casual"
  | "business professional"
  | "old money"
  | "minimalist"
  | "comfortable"
  | "going out"
  | "formal"
  | "coastal"
  | "semi formal";

export const ALL_STYLE_TAGS: StyleTag[] = [
  "casual",
  "streetwear",
  "business casual",
  "business professional",
  "old money",
  "minimalist",
  "comfortable",
  "going out",
  "formal",
  "coastal",
  "semi formal",
];

export const STYLE_LABELS: Record<StyleTag, string> = {
  casual: "Casual",
  streetwear: "Streetwear",
  "business casual": "Business Casual",
  "business professional": "Business Professional",
  "old money": "Old Money",
  minimalist: "Minimalist",
  comfortable: "Comfortable",
  "going out": "Going Out",
  formal: "Formal",
  coastal: "Coastal",
  "semi formal": "Semi Formal",
};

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

const STORAGE_ITEMS = "@closet_items_v3";
const STORAGE_OUTFITS = "@closet_outfits_v3";

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

const OUTFIT_NAMES: Record<StyleTag, string[]> = {
  casual: ["Weekend Edit", "Easy Sunday", "Off Duty", "Low Key Look", "Everyday Ease"],
  streetwear: ["Street Stack", "Urban Drop", "City Flex", "Block Ready", "Hype Edit"],
  "business casual": ["Smart Day", "Work Mode", "Desk to Dinner", "Office Edit", "9 to 5 Look"],
  "business professional": ["Power Suit", "Board Room", "Executive Edit", "Corner Office", "C-Suite Look"],
  "old money": ["Quiet Luxury", "Heritage Look", "Country Club", "Understated", "Classic Edit"],
  minimalist: ["Clean Edit", "Less is More", "Tonal Look", "Stripped Back", "Neutral Ground"],
  comfortable: ["Soft Life", "Cozy Day", "Cloud Nine", "Ease Mode", "Relaxed Fit"],
  "going out": ["Night Out", "After Dark", "Club Ready", "Girls Night", "Party Edit"],
  formal: ["Black Tie", "Dressed Up", "Power Look", "Gala Ready", "Red Carpet"],
  coastal: ["Beach Day", "Shore Thing", "Island Bound", "Salt Air", "Coastal Edit"],
  "semi formal": ["Cocktail Hour", "Garden Party", "Date Night", "Smart Evening", "Elevated Look"],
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
    (style: StyleTag, count = 5): Outfit[] => {
      const pool = items.filter(
        (item) => item.tags.length === 0 || item.tags.includes(style)
      );
      const src = pool.length >= 2 ? pool : items;

      const pick = (cats: ClothingCategory[], from: ClothingItem[], exclude: Set<string>): ClothingItem | null => {
        const candidates = from.filter((i) => cats.includes(i.category) && !exclude.has(i.id));
        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
      };

      const results: Outfit[] = [];
      const names = OUTFIT_NAMES[style];

      for (let i = 0; i < count; i++) {
        const used = new Set<string>();
        const outfitItems: string[] = [];

        const dress = pick(["dresses"], src, used);
        if (dress) {
          outfitItems.push(dress.id);
          used.add(dress.id);
        } else {
          const top = pick(["tops"], src, used);
          if (top) { outfitItems.push(top.id); used.add(top.id); }
          const bottom = pick(["bottoms"], src, used);
          if (bottom) { outfitItems.push(bottom.id); used.add(bottom.id); }
        }

        const shoes = pick(["shoes"], src, used);
        if (shoes) { outfitItems.push(shoes.id); used.add(shoes.id); }

        const coat = pick(["outerwear"], src, used);
        if (coat) { outfitItems.push(coat.id); used.add(coat.id); }

        const jewel = pick(["jewelry"], src, used);
        if (jewel) { outfitItems.push(jewel.id); used.add(jewel.id); }

        const acc = pick(["accessories"], src, used);
        if (acc) { outfitItems.push(acc.id); used.add(acc.id); }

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
