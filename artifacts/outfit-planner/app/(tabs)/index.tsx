import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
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
import { useWardrobe } from "@/context/WardrobeContext";
import { ItemImage } from "@/components/ItemImage";
import { OutfitGrid } from "@/components/OutfitGrid";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, outfits } = useWardrobe();
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;
  const savedOutfits = outfits.filter((o) => o.saved);
  const recent = items.slice(0, 5);

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad }}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={["#e8e4fc", "#f8f7fc"]}
        style={[styles.hero, { paddingTop: topPad + 20 }]}
      >
        <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
          Your digital closet
        </Text>
        <Text style={[styles.heroTitle, { color: colors.foreground }]}>
          What's the{"\n"}vibe today?
        </Text>

        <View style={styles.statsRow}>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.7)", borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{items.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Items</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.7)", borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{savedOutfits.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Saved</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.7)", borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{outfits.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Outfits</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        <Pressable
          onPress={() => router.push("/add-item")}
          style={[styles.addCTA, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
        >
          <Ionicons name="add-circle" size={20} color={colors.primaryForeground} />
          <Text style={[styles.addCTAText, { color: colors.primaryForeground }]}>
            Add Item to Closet
          </Text>
        </Pressable>

        {recent.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Items</Text>
              <Pressable onPress={() => router.push("/(tabs)/closet")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {recent.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(`/item/${item.id}`)}
                    style={[styles.recentCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
                  >
                    <ItemImage item={item} size={90} borderRadius={colors.radius - 4} />
                    <Text style={[styles.recentName, { color: colors.foreground }]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={[styles.recentCat, { color: colors.mutedForeground }]}>
                      {item.category}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {savedOutfits.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Saved Outfits</Text>
              <Pressable onPress={() => router.push("/(tabs)/saved")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                {savedOutfits.slice(0, 5).map((outfit) => {
                  const outfitItems = outfit.itemIds.map((id) => items.find((i) => i.id === id)).filter(Boolean) as any[];
                  return (
                    <Pressable
                      key={outfit.id}
                      onPress={() => router.push(`/outfit/${outfit.id}`)}
                      style={[styles.outfitCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
                    >
                      <OutfitGrid items={outfitItems} size={110} />
                      <Text style={[styles.outfitName, { color: colors.foreground }]} numberOfLines={1}>
                        {outfit.name}
                      </Text>
                      <Text style={[styles.outfitStyle, { color: colors.mutedForeground }]}>
                        {outfit.style}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        )}

        {items.length === 0 && (
          <View style={[styles.emptyHero, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Ionicons name="shirt-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Start building your closet</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Paste any product link to add clothes — we'll pull in the image automatically
            </Text>
          </View>
        )}

        <Pressable
          onPress={() => router.push("/(tabs)/generate")}
          style={[styles.generateCTA, { backgroundColor: colors.secondary, borderRadius: colors.radius, borderColor: colors.border }]}
        >
          <View style={[styles.generateIcon, { backgroundColor: colors.primary, borderRadius: 10 }]}>
            <Ionicons name="sparkles" size={18} color={colors.primaryForeground} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.generateTitle, { color: colors.foreground }]}>Generate Outfits</Text>
            <Text style={[styles.generateSub, { color: colors.mutedForeground }]}>
              Mix and match your closet items
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  hero: { paddingHorizontal: 20, paddingBottom: 28 },
  greeting: { fontSize: 13, fontWeight: "600", marginBottom: 6, letterSpacing: 0.3 },
  heroTitle: { fontSize: 32, fontWeight: "800", lineHeight: 38, letterSpacing: -0.5 },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 20 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 12 },
  statNum: { fontSize: 26, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "500", marginTop: 2 },
  body: { padding: 20, gap: 24 },
  addCTA: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  addCTAText: { fontSize: 15, fontWeight: "700" },
  section: {},
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  seeAll: { fontSize: 13, fontWeight: "600" },
  recentCard: { width: 110, borderWidth: 1, overflow: "hidden" },
  recentName: { fontSize: 12, fontWeight: "600", paddingHorizontal: 8, paddingTop: 6 },
  recentCat: { fontSize: 11, paddingHorizontal: 8, paddingBottom: 8, textTransform: "capitalize" },
  outfitCard: { width: 130, borderWidth: 1, overflow: "hidden", padding: 8 },
  outfitName: { fontSize: 12, fontWeight: "600", marginTop: 8 },
  outfitStyle: { fontSize: 11, textTransform: "capitalize", marginTop: 2 },
  emptyHero: {
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  generateCTA: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
  },
  generateIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  generateTitle: { fontSize: 15, fontWeight: "700" },
  generateSub: { fontSize: 12, marginTop: 2 },
});
