import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollViewCompat } from "react-native-keyboard-controller";
import { useColors } from "@/hooks/useColors";
import {
  useWardrobe,
  ClothingCategory,
  StyleTag,
} from "@/context/WardrobeContext";

const CATEGORIES: { id: ClothingCategory; label: string; icon: string }[] = [
  { id: "tops", label: "Tops", icon: "shirt-outline" },
  { id: "bottoms", label: "Bottoms", icon: "git-branch-outline" },
  { id: "dresses", label: "Dresses", icon: "woman-outline" },
  { id: "outerwear", label: "Outerwear", icon: "layers-outline" },
  { id: "shoes", label: "Shoes", icon: "footsteps-outline" },
  { id: "accessories", label: "Accessories", icon: "glasses-outline" },
  { id: "other", label: "Other", icon: "cube-outline" },
];

const STYLE_TAGS: { id: StyleTag; label: string }[] = [
  { id: "casual", label: "Casual" },
  { id: "formal", label: "Formal" },
  { id: "streetwear", label: "Streetwear" },
  { id: "bohemian", label: "Bohemian" },
  { id: "minimalist", label: "Minimalist" },
  { id: "sporty", label: "Sporty" },
  { id: "elegant", label: "Elegant" },
  { id: "vintage", label: "Vintage" },
  { id: "preppy", label: "Preppy" },
];

const COLORS = [
  { label: "Black", value: "#1a1a1a" },
  { label: "White", value: "#f5f5f5" },
  { label: "Gray", value: "#9e9e9e" },
  { label: "Navy", value: "#1a237e" },
  { label: "Blue", value: "#1976d2" },
  { label: "Red", value: "#d32f2f" },
  { label: "Green", value: "#388e3c" },
  { label: "Beige", value: "#d7ccc8" },
  { label: "Brown", value: "#795548" },
  { label: "Pink", value: "#e91e63" },
  { label: "Yellow", value: "#f9a825" },
  { label: "Orange", value: "#e64a19" },
  { label: "Purple", value: "#7b1fa2" },
];

function extractNameFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1] || "";
    return last.replace(/[-_]/g, " ").replace(/\.\w+$/, "").trim().slice(0, 50) || "New Item";
  } catch {
    return "New Item";
  }
}

export default function AddItemScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addItem } = useWardrobe();

  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<ClothingCategory>("tops");
  const [selectedColor, setSelectedColor] = useState<string>("#1a1a1a");
  const [selectedTags, setSelectedTags] = useState<StyleTag[]>([]);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const handleUrlChange = (text: string) => {
    setUrl(text);
    if (text && !name) {
      const extracted = extractNameFromUrl(text);
      if (extracted !== "New Item") setName(extracted);
    }
  };

  const toggleTag = (tag: StyleTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    if (!url.trim()) {
      Alert.alert("Missing URL", "Please paste a link for this item");
      return;
    }
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter a name for this item");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addItem({
      url: url.trim(),
      name: name.trim(),
      brand: brand.trim() || undefined,
      category,
      color: selectedColor,
      tags: selectedTags,
    });

    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.navHeader,
          { paddingTop: topPad + 8, backgroundColor: colors.background, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.foreground }]}>Add Item</Text>
        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius - 4 }]}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save</Text>
        </Pressable>
      </View>

      <KeyboardAwareScrollViewCompat
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <View style={styles.body}>
          <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>ITEM LINK *</Text>
            <TextInput
              value={url}
              onChangeText={handleUrlChange}
              placeholder="Paste URL from any shopping site..."
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground, borderBottomColor: colors.border }]}
              keyboardType="url"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
            <Text style={[styles.hint, { color: colors.mutedForeground }]}>
              e.g. zara.com/product/... or amazon.com/dp/...
            </Text>
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>ITEM NAME *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. White Linen Shirt"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground, borderBottomColor: colors.border }]}
              returnKeyType="next"
            />

            <Text style={[styles.label, { color: colors.mutedForeground, marginTop: 16 }]}>BRAND</Text>
            <TextInput
              value={brand}
              onChangeText={setBrand}
              placeholder="e.g. Zara, H&M, Nike"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground, borderBottomColor: "transparent" }]}
              returnKeyType="done"
            />
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>CATEGORY *</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[
                    styles.categoryBtn,
                    {
                      backgroundColor: category === cat.id ? colors.primary : colors.secondary,
                      borderRadius: colors.radius - 4,
                      borderColor: category === cat.id ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={16}
                    color={category === cat.id ? colors.primaryForeground : colors.secondaryForeground}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      {
                        color:
                          category === cat.id ? colors.primaryForeground : colors.secondaryForeground,
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>COLOR</Text>
            <View style={styles.colorGrid}>
              {COLORS.map((c) => (
                <Pressable
                  key={c.value}
                  onPress={() => setSelectedColor(c.value)}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: c.value, borderColor: colors.border },
                    selectedColor === c.value && { borderColor: colors.primary, borderWidth: 2.5 },
                  ]}
                >
                  {selectedColor === c.value && (
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color={c.value === "#f5f5f5" || c.value === "#d7ccc8" ? "#333" : "#fff"}
                    />
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          <View style={[styles.section, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>STYLE TAGS</Text>
            <Text style={[styles.hint, { color: colors.mutedForeground, marginBottom: 12 }]}>
              Select all that apply — used to match outfits
            </Text>
            <View style={styles.tagsWrap}>
              {STYLE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag.id);
                return (
                  <Pressable
                    key={tag.id}
                    onPress={() => toggleTag(tag.id)}
                    style={[
                      styles.tagBtn,
                      {
                        backgroundColor: active ? colors.tag : colors.secondary,
                        borderRadius: 50,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagLabel,
                        { color: active ? colors.tagText : colors.secondaryForeground },
                      ]}
                    >
                      {tag.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  navTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
  },
  saveBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  body: {
    padding: 16,
    gap: 14,
  },
  section: {
    padding: 16,
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  input: {
    fontSize: 15,
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  hint: {
    fontSize: 12,
    marginTop: 6,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  categoryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  colorGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  colorSwatch: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
  tagLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
});
