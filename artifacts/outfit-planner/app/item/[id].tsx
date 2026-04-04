import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Linking,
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

const PLACEHOLDER_BG = [
  "#e8d5c4", "#c4d5e8", "#c4e8d5", "#e8e4c4",
  "#d8c4e8", "#e8d0c4", "#c4e8e8", "#e8c4d8",
];

const CATEGORY_ICONS: Record<string, string> = {
  tops: "shirt-outline",
  bottoms: "git-branch-outline",
  outerwear: "layers-outline",
  shoes: "footsteps-outline",
  accessories: "glasses-outline",
  dresses: "woman-outline",
  other: "cube-outline",
};

export default function ItemDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, removeItem } = useWardrobe();

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const item = items.find((i) => i.id === id);

  const handleDelete = () => {
    Alert.alert("Remove Item", "Remove this item from your wardrobe?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          removeItem(id);
          router.back();
        },
      },
    ]);
  };

  const handleOpenLink = () => {
    if (item?.url) Linking.openURL(item.url);
  };

  if (!item) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={{ padding: 20 }}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.mutedForeground }}>Item not found</Text>
        </View>
      </View>
    );
  }

  const bgColor = PLACEHOLDER_BG[item.imagePlaceholderIndex % PLACEHOLDER_BG.length];
  const iconName = CATEGORY_ICONS[item.category] || "cube-outline";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.navHeader,
          { paddingTop: topPad + 8, borderBottomColor: colors.border },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.navTitle, { color: colors.foreground }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={20} color={colors.destructive} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[styles.imagePlaceholder, { backgroundColor: bgColor }]}>
          <Ionicons name={iconName as any} size={64} color="rgba(255,255,255,0.85)" />
          <View
            style={[
              styles.colorDot,
              { backgroundColor: item.color, borderColor: "rgba(255,255,255,0.8)" },
            ]}
          />
        </View>

        <View style={styles.infoSection}>
          <Text style={[styles.itemName, { color: colors.foreground }]}>{item.name}</Text>
          {item.brand && (
            <Text style={[styles.brand, { color: colors.mutedForeground }]}>{item.brand}</Text>
          )}

          <View style={styles.metaRow}>
            <View style={[styles.metaBadge, { backgroundColor: colors.secondary, borderRadius: colors.radius - 4 }]}>
              <Ionicons name={iconName as any} size={14} color={colors.secondaryForeground} />
              <Text style={[styles.metaText, { color: colors.secondaryForeground }]}>
                {item.category}
              </Text>
            </View>
          </View>

          {item.tags.length > 0 && (
            <View style={styles.tagsSection}>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>STYLE TAGS</Text>
              <View style={styles.tagsWrap}>
                {item.tags.map((tag) => (
                  <View
                    key={tag}
                    style={[styles.tag, { backgroundColor: colors.tag, borderRadius: 50 }]}
                  >
                    <Text style={[styles.tagText, { color: colors.tagText }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.linkSection}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SOURCE LINK</Text>
            <Pressable
              onPress={handleOpenLink}
              style={[
                styles.linkBtn,
                { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius },
              ]}
            >
              <Ionicons name="link-outline" size={16} color={colors.primary} />
              <Text style={[styles.linkText, { color: colors.primary }]} numberOfLines={1}>
                {item.url}
              </Text>
              <Ionicons name="open-outline" size={14} color={colors.mutedForeground} />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  navTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
  },
  deleteBtn: {
    padding: 4,
  },
  imagePlaceholder: {
    height: 260,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  colorDot: {
    position: "absolute",
    bottom: 16,
    right: 16,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  infoSection: {
    padding: 20,
    gap: 8,
  },
  itemName: {
    fontSize: 24,
    fontWeight: "800",
  },
  brand: {
    fontSize: 16,
    fontWeight: "500",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  metaBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  metaText: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  tagsSection: {
    marginTop: 16,
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  linkSection: {
    marginTop: 20,
    gap: 10,
  },
  linkBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderWidth: 1,
  },
  linkText: {
    flex: 1,
    fontSize: 13,
  },
});
