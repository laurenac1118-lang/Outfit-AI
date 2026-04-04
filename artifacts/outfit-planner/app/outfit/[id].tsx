import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, ClothingItem } from "@/context/WardrobeContext";
import { ItemImage } from "@/components/ItemImage";

export default function OutfitDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { outfits, items, saveOutfit, unsaveOutfit, removeOutfit } = useWardrobe();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const outfit = outfits.find((o) => o.id === id);
  const outfitItems = outfit?.itemIds.map((iid) => items.find((i) => i.id === iid)).filter(Boolean) as ClothingItem[] | undefined;

  if (!outfit || !outfitItems) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={{ padding: 20 }}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.mutedForeground }}>Outfit not found</Text>
        </View>
      </View>
    );
  }

  const handleToggleSave = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (outfit.saved) unsaveOutfit(outfit.id);
    else saveOutfit(outfit.id);
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    removeOutfit(outfit.id);
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.foreground }]} numberOfLines={1}>
          {outfit.name}
        </Text>
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={20} color={colors.destructive} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.body}>
          <View style={styles.nameRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.outfitName, { color: colors.foreground }]}>{outfit.name}</Text>
              <View style={[styles.styleBadge, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                <Text style={[styles.styleText, { color: colors.tagText }]}>{outfit.style}</Text>
              </View>
            </View>
            <Pressable
              onPress={handleToggleSave}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: outfit.saved ? colors.primary : colors.chip,
                  borderRadius: 10,
                },
              ]}
            >
              <Ionicons
                name={outfit.saved ? "bookmark" : "bookmark-outline"}
                size={18}
                color={outfit.saved ? colors.primaryForeground : colors.mutedForeground}
              />
              <Text style={[styles.saveBtnText, { color: outfit.saved ? colors.primaryForeground : colors.mutedForeground }]}>
                {outfit.saved ? "Saved" : "Save"}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            {outfitItems.length} PIECES
          </Text>

          <View style={styles.itemsGrid}>
            {outfitItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/item/${item.id}`)}
                style={[styles.itemCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
              >
                <ItemImage item={item} style={{ width: "100%", aspectRatio: 1 }} borderRadius={colors.radius - 2} />
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={[styles.itemCat, { color: colors.mutedForeground }]}>
                    {item.category}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4, marginRight: 8 },
  topTitle: { flex: 1, fontSize: 17, fontWeight: "700" },
  deleteBtn: { padding: 4 },
  body: { padding: 20, gap: 20 },
  nameRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  outfitName: { fontSize: 24, fontWeight: "800", marginBottom: 8 },
  styleBadge: { paddingHorizontal: 12, paddingVertical: 4, alignSelf: "flex-start" },
  styleText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 4,
  },
  saveBtnText: { fontSize: 13, fontWeight: "700" },
  sectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8 },
  itemsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  itemCard: { width: "47%", borderWidth: 1, overflow: "hidden" },
  itemInfo: { padding: 10 },
  itemName: { fontSize: 13, fontWeight: "600", lineHeight: 17 },
  itemCat: { fontSize: 11, marginTop: 3, textTransform: "capitalize" },
});
