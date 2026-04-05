import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, ClothingCategory } from "@/context/WardrobeContext";
import { ItemImage } from "@/components/ItemImage";

const CATEGORIES: { id: ClothingCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "tops", label: "Tops" },
  { id: "bottoms", label: "Bottoms" },
  { id: "dresses", label: "Dresses" },
  { id: "outerwear", label: "Outerwear" },
  { id: "shoes", label: "Shoes" },
  { id: "jewelry", label: "Jewelry" },
  { id: "accessories", label: "Accessories" },
  { id: "other", label: "Other" },
];

export default function ClosetScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items } = useWardrobe();
  const [activeFilter, setActiveFilter] = useState<ClothingCategory | "all">("all");
  const isWeb = Platform.OS === "web";

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const filtered = useMemo(
    () => (activeFilter === "all" ? items : items.filter((i) => i.category === activeFilter)),
    [items, activeFilter]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 20 }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>My Closet</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {items.length} {items.length === 1 ? "item" : "items"}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/add-item")}
          style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: 50 }]}
        >
          <Ionicons name="add" size={20} color={colors.primaryForeground} />
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterBar}
        style={styles.filterScroll}
      >
        {CATEGORIES.map((c) => {
          const active = c.id === activeFilter;
          return (
            <Pressable
              key={c.id}
              onPress={() => setActiveFilter(c.id)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.chip,
                  borderRadius: 50,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: active ? colors.primaryForeground : colors.mutedForeground }]}>
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="shirt-outline" size={40} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
            {items.length === 0 ? "Your closet is empty" : "No items here"}
          </Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            {items.length === 0
              ? "Tap + to add your first clothing item"
              : "Add items in this category"}
          </Text>
          {items.length === 0 && (
            <Pressable
              onPress={() => router.push("/add-item")}
              style={[styles.emptyBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>Add Item</Text>
            </Pressable>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={[styles.grid, { paddingBottom: bottomPad }]}
          columnWrapperStyle={{ gap: 12 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/item/${item.id}`)}
              style={[styles.card, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}
            >
              <ItemImage item={item} style={{ width: "100%", aspectRatio: 1 }} borderRadius={colors.radius - 2} />
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, { color: colors.foreground }]} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.brand ? (
                  <Text style={[styles.cardBrand, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {item.brand}
                  </Text>
                ) : null}
                <Text style={[styles.cardCat, { color: colors.mutedForeground }]}>
                  {item.category}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  addBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  filterScroll: { marginTop: 14, flexGrow: 0 },
  filterBar: { paddingHorizontal: 20, gap: 8, paddingBottom: 2 },
  chip: { paddingHorizontal: 14, paddingVertical: 7 },
  chipText: { fontSize: 13, fontWeight: "600" },
  grid: { padding: 16, gap: 12 },
  card: { flex: 1, borderWidth: 1, overflow: "hidden" },
  cardInfo: { padding: 10, gap: 2 },
  cardName: { fontSize: 13, fontWeight: "600" },
  cardBrand: { fontSize: 11 },
  cardCat: { fontSize: 11, textTransform: "capitalize" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText: { fontSize: 14, fontWeight: "700" },
});
