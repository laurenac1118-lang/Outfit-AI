import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { ItemImage } from "@/components/ItemImage";
import { ClothingItem } from "@/context/WardrobeContext";
import { useColors } from "@/hooks/useColors";

interface Props {
  items: ClothingItem[];
  size?: number;
  containerStyle?: ViewStyle;
}

export function OutfitGrid({ items, size = 120, containerStyle }: Props) {
  const colors = useColors();
  const shown = items.slice(0, 4);
  const half = Math.floor(size / 2) - 2;
  const r = Math.floor(colors.radius * 0.65);

  if (shown.length === 0) {
    return (
      <View
        style={[
          styles.empty,
          { width: size, height: size, borderRadius: colors.radius, backgroundColor: colors.muted },
          containerStyle,
        ]}
      />
    );
  }

  if (shown.length === 1) {
    return (
      <View style={[{ width: size, height: size }, containerStyle]}>
        <ItemImage item={shown[0]} style={{ flex: 1, borderRadius: colors.radius }} />
      </View>
    );
  }

  if (shown.length === 2) {
    return (
      <View style={[styles.row, { width: size, height: size, gap: 3 }, containerStyle]}>
        <ItemImage item={shown[0]} style={{ flex: 1, height: size, borderRadius: r }} />
        <ItemImage item={shown[1]} style={{ flex: 1, height: size, borderRadius: r }} />
      </View>
    );
  }

  if (shown.length === 3) {
    return (
      <View style={[styles.row, { width: size, height: size, gap: 3 }, containerStyle]}>
        <ItemImage item={shown[0]} style={{ flex: 1, height: size, borderRadius: r }} />
        <View style={[styles.col, { flex: 1, gap: 3 }]}>
          <ItemImage item={shown[1]} style={{ flex: 1, borderRadius: r }} />
          <ItemImage item={shown[2]} style={{ flex: 1, borderRadius: r }} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.grid2x2, { width: size, height: size, gap: 3 }, containerStyle]}>
      {shown.map((item, idx) => (
        <ItemImage
          key={item.id}
          item={item}
          style={{ width: half, height: half, borderRadius: r }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {},
  row: { flexDirection: "row" },
  col: { flexDirection: "column" },
  grid2x2: { flexDirection: "row", flexWrap: "wrap" },
});
