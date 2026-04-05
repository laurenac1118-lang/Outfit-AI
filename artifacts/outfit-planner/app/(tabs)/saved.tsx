import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo } from "react";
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
import { useWardrobe, ClothingItem, StyleTag, ALL_STYLE_TAGS, STYLE_LABELS } from "@/context/WardrobeContext";
import { OutfitMontage } from "@/components/OutfitMontage";

const CARD_W = 180;
const MONTAGE = 148;

export default function SavedScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { outfits, items, unsaveOutfit } = useWardrobe();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const saved = outfits.filter((o) => o.saved);

  const byStyle = useMemo(() => {
    const groups: Partial<Record<StyleTag, typeof saved>> = {};
    for (const outfit of saved) {
      if (!groups[outfit.style]) groups[outfit.style] = [];
      groups[outfit.style]!.push(outfit);
    }
    return ALL_STYLE_TAGS
      .filter((s) => groups[s] && groups[s]!.length > 0)
      .map((s) => ({ style: s, outfits: groups[s]! }));
  }, [saved]);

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
            Generate outfits and tap the heart to save them here
          </Text>
          <Pressable
            onPress={() => router.push("/(tabs)/generate")}
            style={[styles.ctaBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Ionicons name="sparkles" size={16} color={colors.primaryForeground} />
            <Text style={[styles.ctaBtnText, { color: colors.primaryForeground }]}>Generate Outfits</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }]}
        >
          {byStyle.map(({ style, outfits: group }) => (
            <View key={style} style={styles.group}>
              <View style={styles.groupHeader}>
                <Text style={[styles.groupTitle, { color: colors.foreground }]}>
                  {STYLE_LABELS[style]}
                </Text>
                <View style={[styles.groupBadge, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                  <Text style={[styles.groupBadgeText, { color: colors.tagText }]}>
                    {group.length}
                  </Text>
                </View>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.groupRow}
              >
                {group.map((outfit) => {
                  const outfitItems = outfit.itemIds
                    .map((id) => items.find((i) => i.id === id))
                    .filter(Boolean) as ClothingItem[];
                  return (
                    <Pressable
                      key={outfit.id}
                      onPress={() => router.push(`/outfit/${outfit.id}`)}
                      style={[
                        styles.card,
                        {
                          backgroundColor: colors.card,
                          borderRadius: colors.radius,
                          borderColor: colors.border,
                          width: CARD_W,
                        },
                      ]}
                    >
                      <OutfitMontage
                        items={outfitItems}
                        size={MONTAGE}
                        style={{ margin: 16, borderRadius: colors.radius - 2 }}
                      />
                      <View style={styles.cardBody}>
                        <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>
                          {outfit.name}
                        </Text>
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
                        <Ionicons name="heart" size={18} color={colors.primary} />
                      </Pressable>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {},
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  scroll: { paddingTop: 8 },
  group: { marginBottom: 8 },
  groupHeader: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
  groupTitle: { fontSize: 17, fontWeight: "700" },
  groupBadge: { paddingHorizontal: 8, paddingVertical: 2 },
  groupBadgeText: { fontSize: 12, fontWeight: "700" },
  groupRow: { paddingHorizontal: 20, gap: 12 },
  card: { borderWidth: 1, overflow: "hidden", position: "relative" },
  cardBody: { paddingHorizontal: 12, paddingBottom: 12 },
  cardName: { fontSize: 14, fontWeight: "700", marginBottom: 2 },
  cardCount: { fontSize: 12 },
  unsaveBtn: { position: "absolute", top: 8, right: 8, padding: 6, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.85)" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: "700", textAlign: "center" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  ctaBtn: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 13 },
  ctaBtnText: { fontSize: 15, fontWeight: "700" },
});
