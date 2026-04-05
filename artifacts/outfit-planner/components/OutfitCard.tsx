import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Outfit, ClothingItem, STYLE_LABELS } from "@/context/WardrobeContext";
import { OutfitMontage } from "@/components/OutfitMontage";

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

  const outfitItems = outfit.itemIds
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
        <OutfitMontage items={outfitItems} size={120} style={{ margin: 12, borderRadius: colors.radius - 4 }} />

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.foreground }]}>{outfit.name}</Text>
              <View style={[styles.tag, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                <Text style={[styles.tagText, { color: colors.tagText }]}>
                  {STYLE_LABELS[outfit.style] ?? outfit.style}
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
                style={[styles.actionBtn, { backgroundColor: colors.primary, borderRadius: 50 }]}
              >
                <Ionicons name="heart-outline" size={14} color={colors.primaryForeground} />
                <Text style={[styles.actionText, { color: colors.primaryForeground }]}>Save</Text>
              </Pressable>
            )}
            {outfit.saved && (
              <View style={[styles.savedBadge, { backgroundColor: colors.accent, borderRadius: 50 }]}>
                <Ionicons name="heart" size={14} color={colors.accentForeground} />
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
    flexDirection: "row",
  },
  content: {
    flex: 1,
    padding: 14,
    gap: 10,
    justifyContent: "center",
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  name: { fontSize: 15, fontWeight: "700", marginBottom: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 3, alignSelf: "flex-start" },
  tagText: { fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  count: { fontSize: 12, fontWeight: "500", marginTop: 2 },
  actions: { flexDirection: "row", alignItems: "center", gap: 8 },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  savedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  actionText: { fontSize: 12, fontWeight: "600" },
  deleteBtn: { padding: 8, marginLeft: "auto" },
});
