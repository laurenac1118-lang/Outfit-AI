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
  | "outerwear"
  | "shoes"
  | "accessories"
  | "dresses"
  | "other";

export type StyleTag =
  | "casual"
  | "formal"
  | "streetwear"
  | "bohemian"
  | "minimalist"
  | "sporty"
  | "elegant"
  | "vintage"
  | "preppy";

export interface ClothingItem {
  id: string;
  url: string;
  name: string;
  category: ClothingCategory;
  color: string;
  brand?: string;
  imagePlaceholderIndex: number;
  tags: StyleTag[];
  dateAdded: number;
}

export interface Outfit {
  id: string;
  style: StyleTag;
  items: string[];
  dateGenerated: number;
  name: string;
  saved: boolean;
}

interface WardrobeContextType {
  items: ClothingItem[];
  outfits: Outfit[];
  addItem: (item: Omit<ClothingItem, "id" | "dateAdded" | "imagePlaceholderIndex">) => void;
  removeItem: (id: string) => void;
  generateOutfits: (style: StyleTag) => Outfit[];
  saveOutfit: (id: string) => void;
  removeOutfit: (id: string) => void;
  isLoading: boolean;
}

const WardrobeContext = createContext<WardrobeContextType | undefined>(undefined);

const STORAGE_KEY_ITEMS = "@wardrobe_items";
const STORAGE_KEY_OUTFITS = "@wardrobe_outfits";

const PLACEHOLDER_COLORS = [
  "#d4a5a5",
  "#a5b4d4",
  "#a5d4b4",
  "#d4cda5",
  "#c4a5d4",
  "#d4b8a5",
  "#a5d4d4",
  "#d4a5c4",
];

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const STYLE_OUTFIT_NAMES: Record<StyleTag, string[]> = {
  casual: ["Weekend Vibes", "Easy Sunday", "Laid Back Look", "Comfy Classic"],
  formal: ["Power Meeting", "Black Tie Ready", "Executive Edge", "Polished Pro"],
  streetwear: ["Street Heat", "Urban Drop", "City Flex", "Block Fresh"],
  bohemian: ["Free Spirit", "Festival Ready", "Wanderlust", "Earth Child"],
  minimalist: ["Clean Lines", "Less is More", "Pure Form", "Quiet Luxury"],
  sporty: ["On the Move", "Active Day", "Training Mode", "Sport Stack"],
  elegant: ["Evening Grace", "Soirée Ready", "Refined Glow", "Chic Edit"],
  vintage: ["Retro Remix", "Archive Find", "Throwback Set", "Classic Pull"],
  preppy: ["Campus Cool", "Country Club", "Varsity Edit", "Ivy League"],
};

const CATEGORY_PRIORITY: ClothingCategory[] = [
  "dresses",
  "tops",
  "bottoms",
  "outerwear",
  "shoes",
  "accessories",
  "other",
];

export function WardrobeProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [rawItems, rawOutfits] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_ITEMS),
          AsyncStorage.getItem(STORAGE_KEY_OUTFITS),
        ]);
        if (rawItems) setItems(JSON.parse(rawItems));
        if (rawOutfits) setOutfits(JSON.parse(rawOutfits));
      } catch {
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const persistItems = useCallback(async (updated: ClothingItem[]) => {
    await AsyncStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(updated));
  }, []);

  const persistOutfits = useCallback(async (updated: Outfit[]) => {
    await AsyncStorage.setItem(STORAGE_KEY_OUTFITS, JSON.stringify(updated));
  }, []);

  const addItem = useCallback(
    (itemData: Omit<ClothingItem, "id" | "dateAdded" | "imagePlaceholderIndex">) => {
      const newItem: ClothingItem = {
        ...itemData,
        id: generateId(),
        dateAdded: Date.now(),
        imagePlaceholderIndex: Math.floor(Math.random() * PLACEHOLDER_COLORS.length),
      };
      setItems((prev) => {
        const updated = [newItem, ...prev];
        persistItems(updated);
        return updated;
      });
    },
    [persistItems]
  );

  const removeItem = useCallback(
    (id: string) => {
      setItems((prev) => {
        const updated = prev.filter((i) => i.id !== id);
        persistItems(updated);
        return updated;
      });
    },
    [persistItems]
  );

  const generateOutfits = useCallback(
    (style: StyleTag): Outfit[] => {
      const relevantItems = items.filter(
        (item) => item.tags.length === 0 || item.tags.includes(style)
      );

      if (relevantItems.length < 2) {
        if (items.length < 2) return [];
        const generated = buildOutfits(items, style, 4);
        setOutfits((prev) => {
          const withoutOld = prev.filter((o) => !generated.find((g) => g.id === o.id));
          const updated = [...generated, ...withoutOld];
          persistOutfits(updated);
          return updated;
        });
        return generated;
      }

      const generated = buildOutfits(relevantItems, style, 4);
      setOutfits((prev) => {
        const withoutOld = prev.filter((o) => !generated.find((g) => g.id === o.id));
        const updated = [...generated, ...withoutOld];
        persistOutfits(updated);
        return updated;
      });
      return generated;
    },
    [items, persistOutfits]
  );

  const saveOutfit = useCallback(
    (id: string) => {
      setOutfits((prev) => {
        const updated = prev.map((o) => (o.id === id ? { ...o, saved: true } : o));
        persistOutfits(updated);
        return updated;
      });
    },
    [persistOutfits]
  );

  const removeOutfit = useCallback(
    (id: string) => {
      setOutfits((prev) => {
        const updated = prev.filter((o) => o.id !== id);
        persistOutfits(updated);
        return updated;
      });
    },
    [persistOutfits]
  );

  return (
    <WardrobeContext.Provider
      value={{ items, outfits, addItem, removeItem, generateOutfits, saveOutfit, removeOutfit, isLoading }}
    >
      {children}
    </WardrobeContext.Provider>
  );
}

function buildOutfits(items: ClothingItem[], style: StyleTag, count: number): Outfit[] {
  const results: Outfit[] = [];
  const names = STYLE_OUTFIT_NAMES[style];

  for (let i = 0; i < count; i++) {
    const outfitItems: string[] = [];

    for (const category of CATEGORY_PRIORITY) {
      if (category === "dresses" && outfitItems.length > 0) continue;
      const inCategory = items.filter((it) => it.category === category);
      if (inCategory.length > 0) {
        const pick = inCategory[Math.floor(Math.random() * inCategory.length)];
        outfitItems.push(pick.id);
      }
      if (outfitItems.length >= 4) break;
    }

    if (outfitItems.length < 2) continue;

    results.push({
      id: generateId(),
      style,
      items: outfitItems,
      dateGenerated: Date.now(),
      name: names[i % names.length],
      saved: false,
    });
  }

  return results;
}

export function useWardrobe() {
  const ctx = useContext(WardrobeContext);
  if (!ctx) throw new Error("useWardrobe must be used within WardrobeProvider");
  return ctx;
}
