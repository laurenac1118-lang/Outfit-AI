import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, ClothingCategory, StyleTag } from "@/context/WardrobeContext";
import { useScrapeUrl } from "@workspace/api-client-react";

const CATEGORIES: { id: ClothingCategory; label: string; icon: string }[] = [
  { id: "tops", label: "Tops", icon: "shirt-outline" },
  { id: "bottoms", label: "Bottoms", icon: "git-branch-outline" },
  { id: "dresses", label: "Dresses", icon: "woman-outline" },
  { id: "outerwear", label: "Outerwear", icon: "layers-outline" },
  { id: "shoes", label: "Shoes", icon: "footsteps-outline" },
  { id: "jewelry", label: "Jewelry", icon: "diamond-outline" },
  { id: "accessories", label: "Accessories", icon: "glasses-outline" },
  { id: "other", label: "Other", icon: "cube-outline" },
];

const STYLE_TAGS: StyleTag[] = [
  "casual", "streetwear", "business casual", "business professional",
  "old money", "minimalist", "comfortable", "going out",
  "formal", "coastal", "semi formal",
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
  { label: "Pink", value: "#f06292" },
  { label: "Yellow", value: "#f9a825" },
  { label: "Orange", value: "#e64a19" },
  { label: "Purple", value: "#7b1fa2" },
];

export default function AddItemScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addItem } = useWardrobe();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const [url, setUrl] = useState("");
  const [scrapeUrl, setScrapeUrl] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [showImageUrlInput, setShowImageUrlInput] = useState(false);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState<ClothingCategory>("tops");
  const [selectedColor, setSelectedColor] = useState("#1a1a1a");
  const [selectedTags, setSelectedTags] = useState<StyleTag[]>([]);

  const { data: scrapeData, isLoading: isScraping } = useScrapeUrl(
    { url: scrapeUrl || "" },
    {
      query: {
        enabled: !!scrapeUrl,
        queryKey: ["scrape", scrapeUrl],
        retry: false,
        staleTime: Infinity,
      },
    }
  );

  React.useEffect(() => {
    if (scrapeData) {
      if (scrapeData.imageUrl) setImageUrl(scrapeData.imageUrl);
      if (scrapeData.title && !name) setName(scrapeData.title.slice(0, 80));
      if (scrapeData.brand && !brand) setBrand(scrapeData.brand);
    }
  }, [scrapeData]);

  const handleFetchUrl = () => {
    if (!url.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setScrapeUrl(url.trim());
  };

  const handlePickImage = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Allow photo access to pick a product image.");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUrl(result.assets[0].uri);
      setShowImageUrlInput(false);
    }
  };

  const handleImageUrlSave = () => {
    const trimmed = imageUrlInput.trim();
    if (trimmed) {
      setImageUrl(trimmed);
      setShowImageUrlInput(false);
      setImageUrlInput("");
    }
  };

  const toggleTag = (tag: StyleTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Missing Name", "Please enter a name for this item");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addItem({
      url: url.trim() || "manual",
      imageUrl: imageUrl || null,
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
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.foreground }]}>Add Item</Text>
        <Pressable
          onPress={handleSave}
          style={[styles.doneBtn, { backgroundColor: colors.primary, borderRadius: 20 }]}
        >
          <Text style={[styles.doneBtnText, { color: colors.primaryForeground }]}>Save</Text>
        </Pressable>
      </View>

      <KeyboardAwareScrollViewCompat
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <View style={styles.body}>

          {/* URL Input */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>PRODUCT LINK (OPTIONAL)</Text>
            <View style={styles.urlRow}>
              <TextInput
                value={url}
                onChangeText={setUrl}
                placeholder="Paste link from any shopping site..."
                placeholderTextColor={colors.mutedForeground}
                style={[styles.urlInput, { color: colors.foreground }]}
                keyboardType="url"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="go"
                onSubmitEditing={handleFetchUrl}
              />
              <Pressable
                onPress={handleFetchUrl}
                style={[styles.fetchBtn, { backgroundColor: colors.primary, borderRadius: 10 }]}
              >
                {isScraping ? (
                  <ActivityIndicator size="small" color={colors.primaryForeground} />
                ) : (
                  <Ionicons name="download-outline" size={18} color={colors.primaryForeground} />
                )}
              </Pressable>
            </View>
            <Text style={[styles.hint, { color: colors.mutedForeground }]}>
              Auto-imports image and name. Works best with Zara, ASOS, Nike, H&M.
            </Text>
          </View>

          {/* Image Section */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>PHOTO</Text>

            {imageUrl ? (
              <View style={styles.imagePreviewWrap}>
                <Image
                  source={{ uri: imageUrl }}
                  style={[styles.imagePreview, { borderRadius: colors.radius - 2 }]}
                  contentFit="cover"
                  onError={() => setImageUrl(null)}
                />
                <Pressable
                  onPress={() => setImageUrl(null)}
                  style={[styles.removeImage, { backgroundColor: colors.destructive }]}
                >
                  <Ionicons name="close" size={14} color="#fff" />
                </Pressable>
              </View>
            ) : (
              <View style={styles.imageActions}>
                <Pressable
                  onPress={handlePickImage}
                  style={[styles.imageActionBtn, { backgroundColor: colors.secondary, borderRadius: colors.radius - 2 }]}
                >
                  <Ionicons name="image-outline" size={20} color={colors.secondaryForeground} />
                  <Text style={[styles.imageActionText, { color: colors.secondaryForeground }]}>
                    Pick from Photos
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setShowImageUrlInput((v) => !v)}
                  style={[styles.imageActionBtn, { backgroundColor: colors.secondary, borderRadius: colors.radius - 2 }]}
                >
                  <Ionicons name="link-outline" size={20} color={colors.secondaryForeground} />
                  <Text style={[styles.imageActionText, { color: colors.secondaryForeground }]}>
                    Paste Image URL
                  </Text>
                </Pressable>
              </View>
            )}

            {showImageUrlInput && !imageUrl && (
              <View style={[styles.urlRow, { marginTop: 10 }]}>
                <TextInput
                  value={imageUrlInput}
                  onChangeText={setImageUrlInput}
                  placeholder="https://..."
                  placeholderTextColor={colors.mutedForeground}
                  style={[styles.urlInput, { color: colors.foreground }]}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleImageUrlSave}
                  autoFocus
                />
                <Pressable
                  onPress={handleImageUrlSave}
                  style={[styles.fetchBtn, { backgroundColor: colors.primary, borderRadius: 10 }]}
                >
                  <Ionicons name="checkmark" size={18} color={colors.primaryForeground} />
                </Pressable>
              </View>
            )}

            <Text style={[styles.hint, { color: colors.mutedForeground, marginTop: imageUrl ? 8 : 10 }]}>
              Screenshot the product and pick it, or paste a direct image URL.
            </Text>
          </View>

          {/* Name & Brand */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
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
              placeholder="e.g. Zara, Nike, H&M"
              placeholderTextColor={colors.mutedForeground}
              style={[styles.input, { color: colors.foreground, borderBottomColor: "transparent" }]}
              returnKeyType="done"
            />
          </View>

          {/* Category */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>CATEGORY *</Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setCategory(cat.id)}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: active ? colors.primary : colors.chip,
                        borderRadius: colors.radius - 4,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={14}
                      color={active ? colors.primaryForeground : colors.mutedForeground}
                    />
                    <Text style={[styles.catLabel, { color: active ? colors.primaryForeground : colors.mutedForeground }]}>
                      {cat.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Color */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>COLOR</Text>
            <View style={styles.colorGrid}>
              {COLORS.map((c) => (
                <Pressable
                  key={c.value}
                  onPress={() => setSelectedColor(c.value)}
                  style={[
                    styles.colorSwatch,
                    {
                      backgroundColor: c.value,
                      borderColor: selectedColor === c.value ? colors.primary : "transparent",
                      borderWidth: selectedColor === c.value ? 3 : 0,
                    },
                  ]}
                >
                  {selectedColor === c.value && (
                    <Ionicons name="checkmark" size={13} color={c.value === "#f5f5f5" || c.value === "#d7ccc8" ? "#333" : "#fff"} />
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          {/* Style Tags */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.label, { color: colors.mutedForeground }]}>STYLE TAGS</Text>
            <Text style={[styles.hint, { color: colors.mutedForeground, marginBottom: 10 }]}>
              Select all that apply — used for outfit matching
            </Text>
            <View style={styles.tagGrid}>
              {STYLE_TAGS.map((tag) => {
                const active = selectedTags.includes(tag);
                return (
                  <Pressable
                    key={tag}
                    onPress={() => toggleTag(tag)}
                    style={[
                      styles.tagChip,
                      {
                        backgroundColor: active ? colors.tag : colors.chip,
                        borderRadius: 50,
                      },
                    ]}
                  >
                    <Text style={[styles.tagLabel, { color: active ? colors.tagText : colors.mutedForeground }]}>
                      {tag}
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
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4, marginRight: 6 },
  topTitle: { flex: 1, fontSize: 17, fontWeight: "700" },
  doneBtn: { paddingHorizontal: 18, paddingVertical: 8 },
  doneBtnText: { fontSize: 14, fontWeight: "700" },
  body: { padding: 16, gap: 12 },
  section: { borderRadius: 14, borderWidth: 1, padding: 16 },
  label: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 10 },
  urlRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  urlInput: { flex: 1, fontSize: 14, paddingVertical: 4 },
  fetchBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  hint: { fontSize: 12, marginTop: 8 },
  imageActions: { flexDirection: "row", gap: 10 },
  imageActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  imageActionText: { fontSize: 13, fontWeight: "600" },
  imagePreviewWrap: { position: "relative", alignSelf: "flex-start" },
  imagePreview: { width: 120, height: 120 },
  removeImage: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  input: { fontSize: 15, paddingVertical: 6, borderBottomWidth: 1 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8 },
  catLabel: { fontSize: 13, fontWeight: "600" },
  colorGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  colorSwatch: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  tagGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagChip: { paddingHorizontal: 14, paddingVertical: 7 },
  tagLabel: { fontSize: 13, fontWeight: "600" },
});
