import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { StyleTag } from "@/context/WardrobeContext";

const STYLE_LABELS: Record<StyleTag, string> = {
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
  style: StyleTag;
  selected: boolean;
  onPress: () => void;
}

export function StyleChip({ style, selected, onPress }: Props) {
  const colors = useColors();

  const handlePress = () => {
    Haptics.selectionAsync();
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.secondary,
          borderRadius: 50,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? colors.primaryForeground : colors.secondaryForeground },
        ]}
      >
        {STYLE_LABELS[style]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
});
