import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React, { useState } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useColors } from "@/hooks/useColors";
import { ClothingItem } from "@/context/WardrobeContext";

const PLACEHOLDER_COLORS = [
  "#ddd5f5", "#f5d5d5", "#d5f5e5", "#f5ead5",
  "#d5e8f5", "#f5d5ea", "#e5f5d5", "#f0d5f5",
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
  size?: number;
  style?: ViewStyle;
  iconSize?: number;
  borderRadius?: number;
}

export function ItemImage({ item, size, style, iconSize, borderRadius }: Props) {
  const colors = useColors();
  const [imgError, setImgError] = useState(false);

  const bg = PLACEHOLDER_COLORS[item.placeholderIndex % PLACEHOLDER_COLORS.length];
  const icon = CATEGORY_ICONS[item.category] ?? "cube-outline";
  const radius = borderRadius ?? colors.radius;
  const resolvedIconSize = iconSize ?? (size ? size * 0.36 : 28);

  const containerStyle: ViewStyle = {
    backgroundColor: bg,
    borderRadius: radius,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    ...(size ? { width: size, height: size } : { flex: 1, aspectRatio: 1 }),
    ...(style || {}),
  };

  if (item.imageUrl && !imgError) {
    return (
      <View style={containerStyle}>
        <Image
          source={{ uri: item.imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          onError={() => setImgError(true)}
        />
      </View>
    );
  }

  return (
    <View style={containerStyle}>
      <Ionicons
        name={icon as any}
        size={resolvedIconSize}
        color="rgba(80,60,130,0.45)"
      />
    </View>
  );
}
