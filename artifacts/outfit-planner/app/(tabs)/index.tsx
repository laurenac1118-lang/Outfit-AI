import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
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
import { useWardrobe, STYLE_LABELS } from "@/context/WardrobeContext";
import { useInspo } from "@/context/InspoContext";
import { ItemImage } from "@/components/ItemImage";
import { OutfitMontage } from "@/components/OutfitMontage";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, outfits } = useWardrobe();
  const { images: inspoImages } = useInspo();
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const savedOutfits = outfits.filter((o) => o.saved);
  const recent = items.slice(0, 6);
  const featuredOutfit = savedOutfits[0] ?? null;
  const featuredItems = featuredOutfit
    ? featuredOutfit.itemIds.map((id) => items.find((i) => i.id === id)).filter(Boolean) as any[]
    : [];

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero */}
      <LinearGradient
        colors={["#e4dcfb", "#f2eeff", "#f8f7fc"]}
        locations={[0, 0.5, 1]}
        style={[styles.hero, { paddingTop: topPad + 16 }]}
      >
        <Text style={[styles.greeting, { color: colors.primary }]}>{getGreeting()} ✦</Text>
        <Text style={[styles.heroTitle, { color: colors.foreground }]}>
          What's the{"\n"}vibe today?
        </Text>

        <View style={styles.statsRow}>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.75)", borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{items.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Items</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.75)", borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{savedOutfits.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Saved</Text>
          </View>
          <View style={[styles.stat, { backgroundColor: "rgba(255,255,255,0.75)", borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{inspoImages.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Inspo</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {/* Quick actions */}
        <View style={styles.quickActions}>
          <Pressable
            onPress={() => router.push("/add-item")}
            style={[styles.quickAction, styles.quickActionPrimary, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Ionicons name="add-circle" size={18} color={colors.primaryForeground} />
            <Text style={[styles.quickActionText, { color: colors.primaryForeground }]}>Add Item</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/generate")}
            style={[styles.quickAction, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}
          >
            <Ionicons name="sparkles" size={18} color={colors.primary} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>Generate</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/inspo")}
            style={[styles.quickAction, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderWidth: 1 }]}
          >
            <Ionicons name="images-outline" size={18} color={colors.primary} />
            <Text style={[styles.quickActionText, { color: colors.foreground }]}>Inspo</Text>
          </Pressable>
        </View>

        {/* Featured outfit */}
        {featuredOutfit && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Outfit of the Day</Text>
              <Pressable onPress={() => router.push("/(tabs)/saved")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </Pressable>
            </View>
            <Pressable
              onPress={() => router.push(`/outfit/${featuredOutfit.id}`)}
              style={[styles.featuredCard, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}
            >
              <OutfitMontage items={featuredItems} size={160} style={{ borderRadius: colors.radius }} />
              <View style={styles.featuredInfo}>
                <View style={[styles.stylePill, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                  <Text style={[styles.stylePillText, { color: colors.tagText }]}>
                    {STYLE_LABELS[featuredOutfit.style]}
                  </Text>
                </View>
                <Text style={[styles.featuredName, { color: colors.foreground }]}>{featuredOutfit.name}</Text>
                <Text style={[styles.featuredPieces, { color: colors.mutedForeground }]}>
                  {featuredItems.length} pieces
                </Text>
                <View style={[styles.viewBtn, { backgroundColor: colors.secondary, borderRadius: 50 }]}>
                  <Ionicons name="expand-outline" size={14} color={colors.secondaryForeground} />
                  <Text style={[styles.viewBtnText, { color: colors.secondaryForeground }]}>View</Text>
                </View>
              </View>
            </Pressable>
          </View>
        )}

        {/* Recent items */}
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
                    <ItemImage item={item} size={100} borderRadius={colors.radius - 2} />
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

        {/* Saved outfits horizontal */}
        {savedOutfits.length > 1 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Saved Outfits</Text>
              <Pressable onPress={() => router.push("/(tabs)/saved")}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
              <View style={{ flexDirection: "row", gap: 12 }}>
                {savedOutfits.slice(1, 6).map((outfit) => {
                  const oi = outfit.itemIds.map((id) => items.find((i) => i.id === id)).filter(Boolean) as any[];
                  return (
                    <Pressable
                      key={outfit.id}
                      onPress={() => router.push(`/outfit/${outfit.id}`)}
                      style={[styles.savedCard, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
                    >
                      <OutfitMontage items={oi} size={120} style={{ borderRadius: colors.radius - 2 }} />
                      <Text style={[styles.savedName, { color: colors.foreground }]} numberOfLines={1}>
                        {outfit.name}
                      </Text>
                      <Text style={[styles.savedStyle, { color: colors.mutedForeground }]}>
                        {STYLE_LABELS[outfit.style]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Empty state */}
        {items.length === 0 && (
          <View style={[styles.emptyHero, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}>
            <Text style={styles.emptyEmoji}>👗</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Build your digital closet</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Paste a product link to import clothes automatically, or upload your own photos
            </Text>
          </View>
        )}

        {/* Generate CTA */}
        {items.length >= 2 && (
          <Pressable
            onPress={() => router.push("/(tabs)/generate")}
            style={[styles.generateCTA, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Ionicons name="sparkles" size={18} color={colors.primaryForeground} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.generateTitle, { color: colors.primaryForeground }]}>Generate Outfits</Text>
              <Text style={[styles.generateSub, { color: "rgba(255,255,255,0.7)" }]}>
                5 styled looks from your closet
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  hero: { paddingHorizontal: 20, paddingBottom: 32 },
  greeting: { fontSize: 14, fontWeight: "700", letterSpacing: 0.3, marginBottom: 8 },
  heroTitle: { fontSize: 34, fontWeight: "800", lineHeight: 40, letterSpacing: -0.8 },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 22 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 12 },
  statNum: { fontSize: 26, fontWeight: "800" },
  statLabel: { fontSize: 11, fontWeight: "500", marginTop: 2 },
  body: { padding: 20, gap: 28 },
  quickActions: { flexDirection: "row", gap: 10 },
  quickAction: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 13 },
  quickActionPrimary: {},
  quickActionText: { fontSize: 13, fontWeight: "700" },
  section: {},
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  seeAll: { fontSize: 13, fontWeight: "600" },
  featuredCard: { marginTop: 12, flexDirection: "row", borderWidth: 1, overflow: "hidden", gap: 0 },
  featuredInfo: { flex: 1, padding: 16, gap: 6, justifyContent: "center" },
  stylePill: { paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" },
  stylePillText: { fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  featuredName: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  featuredPieces: { fontSize: 12 },
  viewBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 6, alignSelf: "flex-start", marginTop: 4 },
  viewBtnText: { fontSize: 12, fontWeight: "600" },
  recentCard: { width: 118, borderWidth: 1, overflow: "hidden" },
  recentName: { fontSize: 12, fontWeight: "600", paddingHorizontal: 8, paddingTop: 7 },
  recentCat: { fontSize: 11, paddingHorizontal: 8, paddingBottom: 8, textTransform: "capitalize" },
  savedCard: { width: 140, borderWidth: 1, overflow: "hidden", padding: 8 },
  savedName: { fontSize: 12, fontWeight: "700", marginTop: 8 },
  savedStyle: { fontSize: 11, textTransform: "capitalize", marginTop: 2 },
  emptyHero: { borderWidth: 1, padding: 28, alignItems: "center", gap: 10 },
  emptyEmoji: { fontSize: 44 },
  emptyTitle: { fontSize: 17, fontWeight: "700", textAlign: "center" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  generateCTA: { flexDirection: "row", alignItems: "center", gap: 14, padding: 18 },
  generateTitle: { fontSize: 15, fontWeight: "700" },
  generateSub: { fontSize: 12, marginTop: 1 },
});
