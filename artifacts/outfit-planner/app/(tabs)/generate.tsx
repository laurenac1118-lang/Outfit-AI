import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe, StyleTag, Outfit, ClothingItem, ALL_STYLE_TAGS, STYLE_LABELS } from "@/context/WardrobeContext";
import { OutfitMontage } from "@/components/OutfitMontage";

const { width: SCREEN_W } = Dimensions.get("window");
const CARD_W = Math.min(SCREEN_W - 40, 400);
const MONTAGE_SIZE = CARD_W - 32;

const STYLE_ICONS: Record<StyleTag, string> = {
  casual: "sunny-outline",
  streetwear: "storefront-outline",
  "business casual": "briefcase-outline",
  "business professional": "business-outline",
  "old money": "diamond-outline",
  minimalist: "remove-outline",
  comfortable: "heart-outline",
  "going out": "moon-outline",
  formal: "ribbon-outline",
  coastal: "water-outline",
  "semi formal": "rose-outline",
};

export default function GenerateScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { items, outfits, generateOutfits, saveOutfit } = useWardrobe();
  const [selectedStyle, setSelectedStyle] = useState<StyleTag>("casual");
  const [deck, setDeck] = useState<Outfit[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const slideAnim = useRef(new Animated.Value(0)).current;

  const hasEnough = items.length >= 2;

  const handleGenerate = () => {
    if (!hasEnough) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setTimeout(() => {
      const result = generateOutfits(selectedStyle, 5);
      setDeck(result);
      setCurrentIdx(0);
      setDismissed(new Set());
      setDone(false);
      setLoading(false);
    }, 600);
  };

  const animateOut = (direction: "left" | "right" | "up", cb: () => void) => {
    const toX = direction === "left" ? -SCREEN_W : direction === "right" ? SCREEN_W : 0;
    const toY = direction === "up" ? -300 : 0;
    Animated.timing(slideAnim, {
      toValue: direction === "up" ? -300 : (direction === "left" ? -SCREEN_W : SCREEN_W),
      duration: 260,
      useNativeDriver: true,
    }).start(() => {
      slideAnim.setValue(0);
      cb();
    });
  };

  const advance = () => {
    const next = currentIdx + 1;
    if (next >= deck.length) {
      setDone(true);
    } else {
      setCurrentIdx(next);
    }
  };

  const handleSave = () => {
    if (!currentOutfit) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    saveOutfit(currentOutfit.id);
    animateOut("right", advance);
  };

  const handleDismiss = () => {
    if (!currentOutfit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDismissed((prev) => new Set([...prev, currentOutfit.id]));
    animateOut("left", advance);
  };

  const currentOutfit = deck[currentIdx];
  const currentItems = currentOutfit
    ? (currentOutfit.itemIds.map((id) => items.find((i) => i.id === id)).filter(Boolean) as ClothingItem[])
    : [];
  const isSaved = currentOutfit ? outfits.find((o) => o.id === currentOutfit.id)?.saved : false;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Outfit Generator</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Pick a vibe, get 5 looks</Text>
      </View>

      {/* Style selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.styleBar}
        style={styles.styleScroll}
      >
        {ALL_STYLE_TAGS.map((s) => {
          const active = s === selectedStyle;
          return (
            <Pressable
              key={s}
              onPress={() => { Haptics.selectionAsync(); setSelectedStyle(s); setDeck([]); setDone(false); }}
              style={[
                styles.styleChip,
                { backgroundColor: active ? colors.primary : colors.chip, borderRadius: 50 },
              ]}
            >
              <Ionicons name={STYLE_ICONS[s] as any} size={13} color={active ? colors.primaryForeground : colors.mutedForeground} />
              <Text style={[styles.styleChipText, { color: active ? colors.primaryForeground : colors.mutedForeground }]}>
                {STYLE_LABELS[s]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Main content */}
      <View style={[styles.cardArea, { paddingBottom: bottomPad }]}>
        {!hasEnough && (
          <View style={[styles.emptyBox, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Ionicons name="shirt-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Add more items first</Text>
            <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
              Add at least tops, bottoms, and shoes to generate outfits
            </Text>
            <Pressable
              onPress={() => router.push("/add-item")}
              style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            >
              <Text style={[styles.addBtnText, { color: colors.primaryForeground }]}>Add Items</Text>
            </Pressable>
          </View>
        )}

        {hasEnough && deck.length === 0 && !done && (
          <Pressable
            onPress={handleGenerate}
            disabled={loading}
            style={[styles.generateBtn, { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: loading ? 0.8 : 1 }]}
          >
            {loading ? (
              <Text style={[styles.generateBtnText, { color: colors.primaryForeground }]}>Styling your look...</Text>
            ) : (
              <>
                <Ionicons name="sparkles" size={20} color={colors.primaryForeground} />
                <Text style={[styles.generateBtnText, { color: colors.primaryForeground }]}>Generate 5 Outfits</Text>
              </>
            )}
          </Pressable>
        )}

        {/* Card deck view */}
        {deck.length > 0 && !done && currentOutfit && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Progress dots */}
            <View style={styles.dotsRow}>
              {deck.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor: i < currentIdx
                        ? colors.mutedForeground
                        : i === currentIdx
                        ? colors.primary
                        : colors.border,
                      width: i === currentIdx ? 20 : 8,
                    },
                  ]}
                />
              ))}
            </View>

            {/* The card */}
            <Animated.View
              style={[
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderRadius: colors.radius + 4,
                  borderColor: colors.border,
                  width: CARD_W,
                  alignSelf: "center",
                  transform: [{ translateX: slideAnim }],
                },
              ]}
            >
              <OutfitMontage items={currentItems} size={MONTAGE_SIZE} style={{ margin: 16, borderRadius: colors.radius }} />

              <View style={styles.cardBody}>
                <View style={[styles.stylePill, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                  <Text style={[styles.stylePillText, { color: colors.tagText }]}>
                    {STYLE_LABELS[currentOutfit.style]}
                  </Text>
                </View>
                <Text style={[styles.outfitName, { color: colors.foreground }]}>{currentOutfit.name}</Text>
                <Text style={[styles.pieceCount, { color: colors.mutedForeground }]}>
                  {currentItems.length} pieces · {currentIdx + 1} of {deck.length}
                </Text>
              </View>

              {/* Action buttons */}
              <View style={styles.actions}>
                <Pressable
                  onPress={handleDismiss}
                  style={[styles.actionBtn, styles.dismissBtn, { backgroundColor: colors.muted, borderRadius: 50 }]}
                >
                  <Ionicons name="close" size={28} color={colors.mutedForeground} />
                </Pressable>
                <Pressable
                  onPress={() => router.push(`/outfit/${currentOutfit.id}`)}
                  style={[styles.detailBtn, { backgroundColor: colors.secondary, borderRadius: 50 }]}
                >
                  <Ionicons name="expand-outline" size={18} color={colors.secondaryForeground} />
                </Pressable>
                <Pressable
                  onPress={isSaved ? undefined : handleSave}
                  style={[styles.actionBtn, styles.saveBtn, { backgroundColor: isSaved ? colors.accent : colors.primary, borderRadius: 50 }]}
                >
                  <Ionicons name={isSaved ? "heart" : "heart-outline"} size={28} color={isSaved ? colors.accentForeground : colors.primaryForeground} />
                </Pressable>
              </View>
            </Animated.View>
          </ScrollView>
        )}

        {/* Done state */}
        {done && (
          <View style={[styles.doneBox, { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border }]}>
            <Text style={styles.doneEmoji}>✨</Text>
            <Text style={[styles.doneTitle, { color: colors.foreground }]}>All 5 reviewed!</Text>
            <Text style={[styles.doneSub, { color: colors.mutedForeground }]}>
              {deck.filter((o) => outfits.find((x) => x.id === o.id)?.saved).length} outfit{deck.filter((o) => outfits.find((x) => x.id === o.id)?.saved).length !== 1 ? "s" : ""} saved
            </Text>
            <View style={styles.doneActions}>
              <Pressable
                onPress={handleGenerate}
                style={[styles.doneBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
              >
                <Ionicons name="sparkles" size={16} color={colors.primaryForeground} />
                <Text style={[styles.doneBtnText, { color: colors.primaryForeground }]}>Generate 5 More</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/(tabs)/saved")}
                style={[styles.doneBtn, { backgroundColor: colors.secondary, borderRadius: colors.radius }]}
              >
                <Ionicons name="bookmark" size={16} color={colors.secondaryForeground} />
                <Text style={[styles.doneBtnText, { color: colors.secondaryForeground }]}>View Saved</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  sub: { fontSize: 14, marginTop: 2 },
  styleScroll: { flexGrow: 0, marginTop: 14 },
  styleBar: { paddingHorizontal: 20, gap: 8, paddingBottom: 4 },
  styleChip: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 13, paddingVertical: 8 },
  styleChipText: { fontSize: 13, fontWeight: "600" },
  cardArea: { flex: 1, paddingTop: 20 },
  emptyBox: { marginHorizontal: 20, padding: 32, alignItems: "center", gap: 10, borderWidth: 1 },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  addBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12 },
  addBtnText: { fontSize: 14, fontWeight: "700" },
  generateBtn: {
    marginHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  generateBtnText: { fontSize: 17, fontWeight: "700" },
  dotsRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 6, marginBottom: 16 },
  dot: { height: 8, borderRadius: 4 },
  card: { borderWidth: 1, overflow: "hidden" },
  cardBody: { paddingHorizontal: 20, paddingBottom: 12, gap: 6 },
  stylePill: { paddingHorizontal: 12, paddingVertical: 4, alignSelf: "flex-start" },
  stylePillText: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  outfitName: { fontSize: 22, fontWeight: "800", letterSpacing: -0.3 },
  pieceCount: { fontSize: 13 },
  actions: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 16, paddingHorizontal: 20, paddingVertical: 20 },
  actionBtn: { width: 64, height: 64, alignItems: "center", justifyContent: "center" },
  dismissBtn: {},
  detailBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  saveBtn: {},
  doneBox: { marginHorizontal: 20, padding: 32, alignItems: "center", gap: 8, borderWidth: 1 },
  doneEmoji: { fontSize: 40 },
  doneTitle: { fontSize: 22, fontWeight: "800" },
  doneSub: { fontSize: 14 },
  doneActions: { flexDirection: "row", gap: 10, marginTop: 12, flexWrap: "wrap", justifyContent: "center" },
  doneBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
  doneBtnText: { fontSize: 14, fontWeight: "700" },
});
