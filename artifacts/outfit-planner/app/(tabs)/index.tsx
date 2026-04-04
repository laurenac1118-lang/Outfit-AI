import { Ionicons } from "@expo/vector-icons";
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
import { useWardrobe, StyleTag } from "@/context/WardrobeContext";
import { ClothingCard } from "@/components/ClothingCard";
import { EmptyState } from "@/components/EmptyState";

const QUICK_STYLES: { style: StyleTag; label: string; icon: string }[] = [
  { style: "casual", label: "Casual", icon: "sunny-outline" },
  { style: "formal", label: "Formal", icon: "briefcase-outline" },
  { style: "streetwear", label: "Street", icon: "storefront-outline" },
  { style: "elegant", label: "Elegant", icon: "diamond-outline" },
  { style: "sporty", label: "Sporty", icon: "fitness-outline" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, outfits } = useWardrobe();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const savedOutfits = outfits.filter((o) => o.saved);
  const recentItems = items.slice(0, 6);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad + 100 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.heroSection, { paddingTop: topPad + 20, backgroundColor: colors.surface }]}>
        <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
          Good morning
        </Text>
        <Text style={[styles.heroTitle, { color: colors.foreground }]}>
          What will you wear today?
        </Text>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{items.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Items</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{savedOutfits.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Saved Outfits</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderRadius: colors.radius }]}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{outfits.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Generated</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Quick Generate</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
          Tap a style to instantly generate outfits
        </Text>
        <View style={styles.quickStylesGrid}>
          {QUICK_STYLES.map((s) => (
            <Pressable
              key={s.style}
              onPress={() => router.push({ pathname: "/(tabs)/outfits" })}
              style={[
                styles.quickStyleCard,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name={s.icon as any} size={22} color={colors.primary} />
              <Text style={[styles.quickStyleLabel, { color: colors.foreground }]}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent Items</Text>
          <Pressable onPress={() => router.push({ pathname: "/(tabs)/wardrobe" })}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
          </Pressable>
        </View>

        {recentItems.length === 0 ? (
          <View style={{ height: 160 }}>
            <EmptyState
              icon="shirt-outline"
              title="No items yet"
              subtitle="Add clothing items to your wardrobe"
            />
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
            <View style={{ flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingBottom: 4 }}>
              {recentItems.map((item) => (
                <View key={item.id} style={{ width: 140 }}>
                  <ClothingCard
                    item={item}
                    onPress={() => router.push(`/item/${item.id}`)}
                  />
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      <View style={[styles.section, { paddingBottom: 0 }]}>
        <Pressable
          onPress={() => router.push("/add-item")}
          style={[
            styles.addCTA,
            { backgroundColor: colors.primary, borderRadius: colors.radius },
          ]}
        >
          <Ionicons name="add-circle-outline" size={22} color={colors.primaryForeground} />
          <Text style={[styles.addCTAText, { color: colors.primaryForeground }]}>
            Add Clothing Item
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 20,
  },
  statCard: {
    flex: 1,
    padding: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statNum: {
    fontSize: 24,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 2,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sectionSub: {
    fontSize: 13,
    marginTop: 2,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
  },
  quickStylesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 14,
  },
  quickStyleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    minWidth: 100,
  },
  quickStyleLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  addCTA: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
  },
  addCTAText: {
    fontSize: 16,
    fontWeight: "700",
  },
});
