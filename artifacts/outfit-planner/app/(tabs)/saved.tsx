import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, ClothingItem } from "@/context/WardrobeContext";
import { OutfitGrid } from "@/components/OutfitGrid";

export default function SavedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { outfits, items, removeOutfit, unsaveOutfit } = useWardrobe();
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const saved = outfits.filter((o) => o.saved);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 20 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Saved Outfits</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {saved.length} {saved.length === 1 ? "outfit" : "outfits"}
        </Text>
      </View>

      {saved.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bookmark-outline" size={44} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No saved outfits</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            Generate and save outfits from your closet to see them here
          </Text>
          <Pressable
            onPress={() => router.push("/(tabs)/generate")}
            style={[styles.ctaBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>Generate Outfits</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad }]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: outfit }) => {
            const outfitItems = outfit.itemIds
              .map((id) => items.find((i) => i.id === id))
              .filter(Boolean) as ClothingItem[];

            return (
              <Pressable
                onPress={() => router.push(`/outfit/${outfit.id}`)}
                style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
              >
                <OutfitGrid items={outfitItems} size={140} containerStyle={{ borderRadius: colors.radius - 2 }} />
                <View style={styles.cardBody}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardName, { color: colors.foreground }]}>{outfit.name}</Text>
                    <View style={[styles.styleBadge, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                      <Text style={[styles.styleText, { color: colors.tagText }]}>{outfit.style}</Text>
                    </View>
                    <Text style={[styles.cardCount, { color: colors.mutedForeground }]}>
                      {outfitItems.length} pieces
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      unsaveOutfit(outfit.id);
                    }}
                    style={styles.unsaveBtn}
                  >
                    <Ionicons name="bookmark" size={20} color={colors.primary} />
                  </Pressable>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  list: { padding: 16, gap: 14 },
  card: { borderWidth: 1, overflow: "hidden", flexDirection: "row" },
  cardBody: { flex: 1, padding: 14, flexDirection: "row", alignItems: "flex-start", gap: 8 },
  cardName: { fontSize: 16, fontWeight: "700", marginBottom: 6 },
  styleBadge: { paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start", marginBottom: 6 },
  styleText: { fontSize: 11, fontWeight: "600", textTransform: "capitalize" },
  cardCount: { fontSize: 12 },
  unsaveBtn: { padding: 4, marginTop: 2 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: "700", textAlign: "center" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  ctaBtn: { marginTop: 8, paddingHorizontal: 28, paddingVertical: 13 },
  ctaBtnText: { fontSize: 15, fontWeight: "700" },
});
