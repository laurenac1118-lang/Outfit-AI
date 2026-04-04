import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, StyleTag, Outfit, ClothingItem } from "@/context/WardrobeContext";
import { OutfitGrid } from "@/components/OutfitGrid";
import { ItemImage } from "@/components/ItemImage";

const STYLES: { id: StyleTag; label: string; icon: string }[] = [
  { id: "casual", label: "Casual", icon: "sunny-outline" },
  { id: "streetwear", label: "Streetwear", icon: "storefront-outline" },
  { id: "business casual", label: "Business Casual", icon: "briefcase-outline" },
  { id: "formal", label: "Formal", icon: "ribbon-outline" },
  { id: "athleisure", label: "Athleisure", icon: "fitness-outline" },
  { id: "bohemian", label: "Bohemian", icon: "leaf-outline" },
  { id: "minimalist", label: "Minimalist", icon: "remove-outline" },
  { id: "vintage", label: "Vintage", icon: "time-outline" },
  { id: "preppy", label: "Preppy", icon: "school-outline" },
];

function OutfitCard({
  outfit,
  items,
  onSave,
  onRefresh,
}: {
  outfit: Outfit;
  items: ClothingItem[];
  onSave: () => void;
  onRefresh: () => void;
}) {
  const colors = useColors();
  const outfitItems = outfit.itemIds
    .map((id) => items.find((i) => i.id === id))
    .filter(Boolean) as ClothingItem[];

  return (
    <Pressable
      onPress={() => router.push(`/outfit/${outfit.id}`)}
      style={[styles.outfitCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
    >
      <View style={styles.outfitLeft}>
        <OutfitGrid items={outfitItems} size={100} />
      </View>
      <View style={styles.outfitRight}>
        <Text style={[styles.outfitName, { color: colors.foreground }]}>{outfit.name}</Text>
        <View style={styles.pieceRow}>
          {outfitItems.slice(0, 3).map((item) => (
            <ItemImage key={item.id} item={item} size={28} borderRadius={6} />
          ))}
          {outfitItems.length > 3 && (
            <View style={[styles.morePieces, { backgroundColor: colors.muted, borderRadius: 6 }]}>
              <Text style={[styles.morePiecesText, { color: colors.mutedForeground }]}>
                +{outfitItems.length - 3}
              </Text>
            </View>
          )}
        </View>
        <Text style={[styles.pieceCount, { color: colors.mutedForeground }]}>
          {outfitItems.length} pieces
        </Text>
        <View style={styles.outfitActions}>
          {!outfit.saved ? (
            <Pressable
              onPress={(e) => { e.stopPropagation?.(); onSave(); }}
              style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: 8 }]}
            >
              <Ionicons name="bookmark-outline" size={13} color={colors.primaryForeground} />
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>Save</Text>
            </Pressable>
          ) : (
            <View style={[styles.savedBadge, { backgroundColor: colors.accent, borderRadius: 8 }]}>
              <Ionicons name="bookmark" size={13} color={colors.accentForeground} />
              <Text style={[styles.saveBtnText, { color: colors.accentForeground }]}>Saved</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default function GenerateScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, outfits, generateOutfits, saveOutfit } = useWardrobe();
  const [selectedStyle, setSelectedStyle] = useState<StyleTag>("casual");
  const [generated, setGenerated] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const generatedOutfits = outfits.filter((o) => generated.includes(o.id));

  const hasEnoughItems = items.some((i) => i.category === "tops" || i.category === "dresses") &&
    (items.some((i) => i.category === "bottoms") || items.some((i) => i.category === "dresses")) &&
    items.some((i) => i.category === "shoes");

  const handleGenerate = () => {
    if (!hasEnoughItems && items.length < 2) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setTimeout(() => {
      const result = generateOutfits(selectedStyle, 4);
      setGenerated(result.map((o) => o.id));
      setLoading(false);
    }, 700);
  };

  const handleRefresh = () => {
    handleGenerate();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottomPad }}>
        <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 20 }]}>
          <Text style={[styles.title, { color: colors.foreground }]}>Outfit Generator</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Pick a style to create combinations from your closet
          </Text>
        </View>

        <View style={[styles.styleSection, { paddingHorizontal: 20, marginTop: 20 }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CHOOSE STYLE</Text>
          <View style={styles.styleGrid}>
            {STYLES.map((s) => {
              const active = s.id === selectedStyle;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => { Haptics.selectionAsync(); setSelectedStyle(s.id); }}
                  style={[
                    styles.styleChip,
                    {
                      backgroundColor: active ? colors.primary : colors.chip,
                      borderRadius: colors.radius - 4,
                    },
                  ]}
                >
                  <Ionicons
                    name={s.icon as any}
                    size={14}
                    color={active ? colors.primaryForeground : colors.mutedForeground}
                  />
                  <Text style={[styles.styleChipText, { color: active ? colors.primaryForeground : colors.mutedForeground }]}>
                    {s.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
          {!hasEnoughItems && items.length < 2 ? (
            <View style={[styles.warningBox, { backgroundColor: colors.muted, borderRadius: colors.radius }]}>
              <Ionicons name="information-circle-outline" size={18} color={colors.mutedForeground} />
              <Text style={[styles.warningText, { color: colors.mutedForeground }]}>
                Add at least tops, bottoms, and shoes to generate outfits
              </Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleGenerate}
            disabled={loading || (items.length < 2)}
            style={[
              styles.generateBtn,
              {
                backgroundColor: items.length < 2 ? colors.muted : colors.primary,
                borderRadius: colors.radius,
                opacity: loading ? 0.85 : 1,
              },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <>
                <Ionicons name="sparkles" size={18} color={items.length < 2 ? colors.mutedForeground : colors.primaryForeground} />
                <Text style={[styles.generateBtnText, { color: items.length < 2 ? colors.mutedForeground : colors.primaryForeground }]}>
                  Generate Outfits
                </Text>
              </>
            )}
          </Pressable>
        </View>

        {generatedOutfits.length > 0 && (
          <View style={{ paddingHorizontal: 20, marginTop: 24 }}>
            <View style={styles.resultHeader}>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                {generatedOutfits.length} OUTFITS GENERATED
              </Text>
              <Pressable onPress={handleRefresh} style={styles.refreshBtn}>
                <Ionicons name="refresh-outline" size={16} color={colors.primary} />
                <Text style={[styles.refreshText, { color: colors.primary }]}>Refresh</Text>
              </Pressable>
            </View>
            <View style={{ gap: 12, marginTop: 14 }}>
              {generatedOutfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  items={items}
                  onSave={() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); saveOutfit(outfit.id); }}
                  onRefresh={handleRefresh}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4, lineHeight: 20 },
  styleSection: {},
  sectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 12 },
  styleGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  styleChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 13, paddingVertical: 8 },
  styleChipText: { fontSize: 13, fontWeight: "600" },
  warningBox: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 14, marginBottom: 14 },
  warningText: { flex: 1, fontSize: 13, lineHeight: 18 },
  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  generateBtnText: { fontSize: 16, fontWeight: "700" },
  resultHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  refreshBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  refreshText: { fontSize: 13, fontWeight: "600" },
  outfitCard: {
    flexDirection: "row",
    borderWidth: 1,
    overflow: "hidden",
    gap: 0,
  },
  outfitLeft: { padding: 12 },
  outfitRight: { flex: 1, padding: 14, paddingLeft: 4, justifyContent: "center", gap: 6 },
  outfitName: { fontSize: 15, fontWeight: "700" },
  pieceRow: { flexDirection: "row", gap: 4, alignItems: "center" },
  morePieces: { width: 28, height: 28, alignItems: "center", justifyContent: "center" },
  morePiecesText: { fontSize: 10, fontWeight: "700" },
  pieceCount: { fontSize: 12 },
  outfitActions: { flexDirection: "row", gap: 8 },
  saveBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "flex-start" },
  savedBadge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "flex-start" },
  saveBtnText: { fontSize: 12, fontWeight: "600" },
});
