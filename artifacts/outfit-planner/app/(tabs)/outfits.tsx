import React, { useState } from "react";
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
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, StyleTag } from "@/context/WardrobeContext";
import { StyleChip } from "@/components/StyleChip";
import { OutfitCard } from "@/components/OutfitCard";
import { EmptyState } from "@/components/EmptyState";

const ALL_STYLES: StyleTag[] = [
  "casual",
  "formal",
  "streetwear",
  "bohemian",
  "minimalist",
  "sporty",
  "elegant",
  "vintage",
  "preppy",
];

export default function OutfitsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, outfits, generateOutfits, saveOutfit, removeOutfit } = useWardrobe();

  const [selectedStyle, setSelectedStyle] = useState<StyleTag>("casual");
  const [generated, setGenerated] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  const currentOutfits = generated.length
    ? outfits.filter((o) => generated.includes(o.id))
    : outfits.filter((o) => o.saved).slice(0, 10);

  const handleGenerate = () => {
    if (items.length < 2) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsGenerating(true);

    setTimeout(() => {
      const result = generateOutfits(selectedStyle);
      setGenerated(result.map((o) => o.id));
      setIsGenerating(false);
    }, 600);
  };

  const savedOutfits = outfits.filter((o) => o.saved);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 20 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Outfits</Text>
        {savedOutfits.length > 0 && (
          <Text style={[styles.savedCount, { color: colors.mutedForeground }]}>
            {savedOutfits.length} saved
          </Text>
        )}
      </View>

      <View style={styles.generateSection}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground, paddingHorizontal: 20 }]}>
          Choose a style
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.styleRow}
          style={{ marginTop: 10 }}
        >
          {ALL_STYLES.map((s) => (
            <StyleChip
              key={s}
              style={s}
              selected={selectedStyle === s}
              onPress={() => setSelectedStyle(s)}
            />
          ))}
        </ScrollView>

        <Pressable
          onPress={handleGenerate}
          disabled={items.length < 2 || isGenerating}
          style={[
            styles.generateBtn,
            {
              backgroundColor:
                items.length < 2 ? colors.muted : colors.primary,
              borderRadius: colors.radius,
              marginHorizontal: 20,
            },
          ]}
        >
          <Text
            style={[
              styles.generateBtnText,
              { color: items.length < 2 ? colors.mutedForeground : colors.primaryForeground },
            ]}
          >
            {isGenerating
              ? "Generating..."
              : items.length < 2
              ? "Add at least 2 items to generate"
              : "Generate Outfits"}
          </Text>
        </Pressable>
      </View>

      {generated.length === 0 && savedOutfits.length === 0 ? (
        <View style={{ flex: 1 }}>
          <EmptyState
            icon="sparkles-outline"
            title="No outfits yet"
            subtitle="Choose a style above and tap Generate to create outfit combinations from your wardrobe"
          />
        </View>
      ) : (
        <FlatList
          data={currentOutfits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 100 }]}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            generated.length > 0 ? (
              <View style={styles.listHeader}>
                <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                  Generated outfits
                </Text>
              </View>
            ) : savedOutfits.length > 0 ? (
              <View style={styles.listHeader}>
                <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
                  Saved outfits
                </Text>
              </View>
            ) : null
          }
          renderItem={({ item }) => (
            <OutfitCard
              outfit={item}
              allItems={items}
              onPress={() => {}}
              onSave={!item.saved ? () => saveOutfit(item.id) : undefined}
              onDelete={() => {
                removeOutfit(item.id);
                setGenerated((prev) => prev.filter((id) => id !== item.id));
              }}
            />
          )}
          scrollEnabled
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
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  savedCount: {
    fontSize: 14,
    fontWeight: "500",
  },
  generateSection: {
    marginTop: 20,
    gap: 0,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  styleRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  generateBtn: {
    marginTop: 16,
    paddingVertical: 14,
    alignItems: "center",
  },
  generateBtnText: {
    fontSize: 15,
    fontWeight: "700",
  },
  list: {
    padding: 20,
  },
  listHeader: {
    marginBottom: 16,
  },
});
