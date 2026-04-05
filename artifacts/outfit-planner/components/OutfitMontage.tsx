import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { ClothingItem, ClothingCategory } from "@/context/WardrobeContext";
import { useColors } from "@/hooks/useColors";

const PLACEHOLDER_COLORS = [
  "#ddd5f5", "#f5d5d5", "#d5f5e5", "#f5ead5",
  "#d5e8f5", "#f5d5ea", "#e5f5d5", "#f0d5f5",
];
const CATEGORY_ICONS: Record<string, string> = {
  tops: "shirt-outline", bottoms: "git-branch-outline",
  outerwear: "layers-outline", shoes: "footsteps-outline",
  accessories: "glasses-outline", jewelry: "diamond-outline",
  dresses: "woman-outline", other: "cube-outline",
};
const CATEGORY_ORDER: ClothingCategory[] = [
  "dresses", "tops", "bottoms", "outerwear", "shoes", "jewelry", "accessories", "other",
];

function ItemCell({
  item,
  width,
  height,
  radius = 12,
}: {
  item: ClothingItem;
  width: number | string;
  height: number | string;
  radius?: number;
}) {
  const [err, setErr] = React.useState(false);
  const bg = PLACEHOLDER_COLORS[item.placeholderIndex % PLACEHOLDER_COLORS.length];
  const icon = CATEGORY_ICONS[item.category] ?? "cube-outline";

  const cellStyle: ViewStyle = {
    width: width as any,
    height: height as any,
    borderRadius: radius,
    backgroundColor: bg,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  };

  if (item.imageUrl && !err) {
    return (
      <View style={cellStyle}>
        <Image
          source={{ uri: item.imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          onError={() => setErr(true)}
        />
      </View>
    );
  }
  return (
    <View style={cellStyle}>
      <Ionicons name={icon as any} size={Math.min(Number(width) * 0.35, 40)} color="rgba(80,60,130,0.4)" />
    </View>
  );
}

interface Props {
  items: ClothingItem[];
  size?: number;
  style?: ViewStyle;
}

export function OutfitMontage({ items, size = 320, style }: Props) {
  const colors = useColors();
  const sorted = [...items].sort(
    (a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category)
  );
  const shown = sorted.slice(0, 5);
  const gap = 4;
  const r = 14;

  if (shown.length === 0) {
    return (
      <View style={[{ width: size, height: size, borderRadius: r, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }, style]}>
        <Ionicons name="shirt-outline" size={56} color={colors.mutedForeground} />
      </View>
    );
  }

  if (shown.length === 1) {
    return (
      <View style={[{ width: size, height: size }, style]}>
        <ItemCell item={shown[0]} width={size} height={size} radius={r} />
      </View>
    );
  }

  if (shown.length === 2) {
    const w = (size - gap) / 2;
    return (
      <View style={[{ width: size, height: size, flexDirection: "row", gap }, style]}>
        <ItemCell item={shown[0]} width={w} height={size} radius={r} />
        <ItemCell item={shown[1]} width={w} height={size} radius={r} />
      </View>
    );
  }

  if (shown.length === 3) {
    const topH = size * 0.58;
    const botH = size - topH - gap;
    const botW = (size - gap) / 2;
    return (
      <View style={[{ width: size, height: size, gap }, style]}>
        <ItemCell item={shown[0]} width={size} height={topH} radius={r} />
        <View style={{ flexDirection: "row", gap }}>
          <ItemCell item={shown[1]} width={botW} height={botH} radius={r} />
          <ItemCell item={shown[2]} width={botW} height={botH} radius={r} />
        </View>
      </View>
    );
  }

  if (shown.length === 4) {
    const half = (size - gap) / 2;
    return (
      <View style={[{ width: size, height: size, gap }, style]}>
        <View style={{ flexDirection: "row", gap }}>
          <ItemCell item={shown[0]} width={half} height={half} radius={r} />
          <ItemCell item={shown[1]} width={half} height={half} radius={r} />
        </View>
        <View style={{ flexDirection: "row", gap }}>
          <ItemCell item={shown[2]} width={half} height={half} radius={r} />
          <ItemCell item={shown[3]} width={half} height={half} radius={r} />
        </View>
      </View>
    );
  }

  // 5 items: big one left, 4 stacked right
  const leftW = size * 0.56;
  const rightW = size - leftW - gap;
  const rightH = (size - gap * 3) / 4;
  return (
    <View style={[{ width: size, height: size, flexDirection: "row", gap }, style]}>
      <ItemCell item={shown[0]} width={leftW} height={size} radius={r} />
      <View style={{ flex: 1, gap }}>
        {shown.slice(1).map((item) => (
          <ItemCell key={item.id} item={item} width={rightW} height={rightH} radius={r} />
        ))}
      </View>
    </View>
  );
}
