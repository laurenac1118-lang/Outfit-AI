import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { ClothingItem } from "@/context/WardrobeContext";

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

const CATEGORY_ICONS: Record<string, string> = {
  tops: "shirt-outline",
  bottoms: "git-branch-outline",
  outerwear: "layers-outline",
  shoes: "footsteps-outline",
  accessories: "glasses-outline",
  dresses: "woman-outline",
  other: "cube-outline",
};

interface Props {
  item: ClothingItem;
  onPress?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  compact?: boolean;
}

export function ClothingCard({ item, onPress, onLongPress, selected, compact }: Props) {
  const colors = useColors();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const handleLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onLongPress?.();
  };

  const bgColor = PLACEHOLDER_BG[item.imagePlaceholderIndex % PLACEHOLDER_BG.length];
  const iconName = CATEGORY_ICONS[item.category] || "cube-outline";
  const size = compact ? 80 : 120;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onLongPress={handleLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderRadius: colors.radius,
            borderColor: selected ? colors.primary : colors.border,
            borderWidth: selected ? 2 : 1,
            shadowColor: colors.foreground,
          },
          compact && styles.cardCompact,
        ]}
      >
        <View
          style={[
            styles.imagePlaceholder,
            { backgroundColor: bgColor, height: size, borderRadius: colors.radius - 4 },
          ]}
        >
          <Ionicons name={iconName as any} size={compact ? 24 : 36} color="rgba(255,255,255,0.85)" />
          {selected && (
            <View style={[styles.selectedBadge, { backgroundColor: colors.primary }]}>
              <Ionicons name="checkmark" size={12} color={colors.primaryForeground} />
            </View>
          )}
        </View>
        {!compact && (
          <View style={styles.info}>
            <Text
              style={[styles.name, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
            {item.brand ? (
              <Text style={[styles.brand, { color: colors.mutedForeground }]} numberOfLines={1}>
                {item.brand}
              </Text>
            ) : null}
            <Text style={[styles.category, { color: colors.mutedForeground }]}>
              {item.category}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardCompact: {
    margin: 4,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  selectedBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    padding: 10,
    gap: 2,
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
  },
  brand: {
    fontSize: 11,
    fontWeight: "500",
  },
  category: {
    fontSize: 11,
    textTransform: "capitalize",
  },
});
