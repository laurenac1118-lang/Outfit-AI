import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Outfit, ClothingItem, StyleTag } from "@/context/WardrobeContext";

const PLACEHOLDER_BG = [
  "#e8d5c4",
  "#c4d5e8",
  "#c4e8d5",
  "#e8e4c4",
  "#d8c4e8",
  "#e8d0c4",
  "#c4e8e8",
  "#e8c4d8",
];

const STYLE_TAG_LABELS: Record<StyleTag, string> = {
  casual: "Casual",
  formal: "Formal",
  streetwear: "Streetwear",
  bohemian: "Bohemian",
  minimalist: "Minimalist",
  sporty: "Sporty",
  elegant: "Elegant",
  vintage: "Vintage",
  preppy: "Preppy",
};

interface Props {
  outfit: Outfit;
  allItems: ClothingItem[];
  onPress: () => void;
  onSave?: () => void;
  onDelete?: () => void;
}

export function OutfitCard({ outfit, allItems, onPress, onSave, onDelete }: Props) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const outfitItems = outfit.items
    .map((id) => allItems.find((i) => i.id === id))
    .filter(Boolean) as ClothingItem[];

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true, speed: 20 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 20 }).start();
  };

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSave?.();
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete?.();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            borderColor: colors.border,
            shadowColor: colors.foreground,
          },
        ]}
      >
        <View style={styles.swatchRow}>
          {outfitItems.slice(0, 4).map((item, idx) => (
            <View
              key={item.id}
              style={[
                styles.swatch,
                {
                  backgroundColor:
                    PLACEHOLDER_BG[item.imagePlaceholderIndex % PLACEHOLDER_BG.length],
                  borderRadius: colors.radius - 4,
                  zIndex: 4 - idx,
                  marginLeft: idx > 0 ? -12 : 0,
                },
              ]}
            />
          ))}
          {outfitItems.length === 0 && (
            <View
              style={[
                styles.swatch,
                { backgroundColor: colors.muted, borderRadius: colors.radius - 4 },
              ]}
            />
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View>
              <Text style={[styles.name, { color: colors.foreground }]}>{outfit.name}</Text>
              <View style={[styles.tag, { backgroundColor: colors.tag }]}>
                <Text style={[styles.tagText, { color: colors.tagText }]}>
                  {STYLE_TAG_LABELS[outfit.style]}
                </Text>
              </View>
            </View>
            <Text style={[styles.count, { color: colors.mutedForeground }]}>
              {outfitItems.length} pieces
            </Text>
          </View>

          <View style={styles.actions}>
            {!outfit.saved && onSave && (
              <Pressable
                onPress={handleSave}
                style={[styles.actionBtn, { backgroundColor: colors.primary }]}
              >
                <Ionicons name="bookmark-outline" size={14} color={colors.primaryForeground} />
                <Text style={[styles.actionText, { color: colors.primaryForeground }]}>Save</Text>
              </Pressable>
            )}
            {outfit.saved && (
              <View style={[styles.savedBadge, { backgroundColor: colors.accent }]}>
                <Ionicons name="bookmark" size={14} color={colors.accentForeground} />
                <Text style={[styles.actionText, { color: colors.accentForeground }]}>Saved</Text>
              </View>
            )}
            {onDelete && (
              <Pressable onPress={handleDelete} style={styles.deleteBtn}>
                <Ionicons name="trash-outline" size={16} color={colors.mutedForeground} />
              </Pressable>
            )}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 14,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
    overflow: "hidden",
  },
  swatchRow: {
    flexDirection: "row",
    height: 90,
    padding: 16,
    alignItems: "center",
  },
  swatch: {
    width: 68,
    height: 68,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.8)",
  },
  content: {
    padding: 16,
    paddingTop: 0,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 50,
    alignSelf: "flex-start",
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  count: {
    fontSize: 12,
    fontWeight: "500",
    marginTop: 2,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 50,
  },
  savedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 50,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
  },
  deleteBtn: {
    padding: 8,
    marginLeft: "auto",
  },
});
