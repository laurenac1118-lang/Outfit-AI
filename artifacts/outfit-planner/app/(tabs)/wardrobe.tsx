import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, ClothingCategory } from "@/context/WardrobeContext";
import { ClothingCard } from "@/components/ClothingCard";
import { EmptyState } from "@/components/EmptyState";

const CATEGORIES: { id: ClothingCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "tops", label: "Tops" },
  { id: "bottoms", label: "Bottoms" },
  { id: "dresses", label: "Dresses" },
  { id: "outerwear", label: "Outerwear" },
  { id: "shoes", label: "Shoes" },
  { id: "accessories", label: "Accessories" },
  { id: "other", label: "Other" },
];

export default function WardrobeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, removeItem } = useWardrobe();
  const [activeCategory, setActiveCategory] = useState<ClothingCategory | "all">("all");

  const isWeb = Platform.OS === "web";

  const filtered =
    activeCategory === "all" ? items : items.filter((i) => i.category === activeCategory);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 20 }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>My Wardrobe</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {items.length} {items.length === 1 ? "item" : "items"}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/add-item")}
          style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
        >
          <Ionicons name="add" size={20} color={colors.primaryForeground} />
          <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>Add Item</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={{ flexGrow: 0, marginTop: 16 }}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setActiveCategory(cat.id)}
            style={[
              styles.filterChip,
              {
                backgroundColor: activeCategory === cat.id ? colors.primary : colors.secondary,
                borderRadius: 50,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                {
                  color:
                    activeCategory === cat.id
                      ? colors.primaryForeground
                      : colors.secondaryForeground,
                },
              ]}
            >
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <EmptyState
          icon="shirt-outline"
          title={items.length === 0 ? "Your wardrobe is empty" : "No items in this category"}
          subtitle={
            items.length === 0
              ? "Tap Add Item to start building your wardrobe"
              : "Add items in this category to see them here"
          }
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={[
            styles.grid,
            { paddingBottom: bottomPad + 100 },
          ]}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ClothingCard
                item={item}
                onPress={() => router.push(`/item/${item.id}`)}
                onLongPress={() => removeItem(item.id)}
              />
            </View>
          )}
          scrollEnabled
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginRight: 4,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
  },
  grid: {
    padding: 16,
  },
  columnWrapper: {
    gap: 12,
    justifyContent: "space-between",
  },
  cardWrapper: {
    flex: 1,
    marginBottom: 12,
  },
});
