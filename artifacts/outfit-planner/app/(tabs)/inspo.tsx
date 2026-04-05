import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useInspo, InspoImage } from "@/context/InspoContext";
import { ALL_STYLE_TAGS, STYLE_LABELS, StyleTag } from "@/context/WardrobeContext";

const { width: SW } = Dimensions.get("window");
const COLS = 2;
const GAP = 12;
const IMG_W = (Math.min(SW, 480) - 40 - GAP) / COLS;

export default function InspoScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { images, addImage, updateImage, removeImage } = useInspo();
  const [showAdd, setShowAdd] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [tagModal, setTagModal] = useState<InspoImage | null>(null);
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 + 84 : insets.bottom + 84;

  const handlePickPhoto = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Allow photo access to add inspiration images.");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      addImage({ uri: result.assets[0].uri });
      setShowAdd(false);
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    addImage({ uri: trimmed });
    setUrlInput("");
    setShowAdd(false);
  };

  const handleGenerateFromStyle = (style: StyleTag) => {
    router.push("/(tabs)/generate");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
      <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 20 }]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Style Inspo</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Save looks that inspire you
          </Text>
        </View>
        <Pressable
          onPress={() => setShowAdd((v) => !v)}
          style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: 50 }]}
        >
          <Ionicons name={showAdd ? "close" : "add"} size={22} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {showAdd && (
        <View style={[styles.addPanel, { backgroundColor: colors.card, borderColor: colors.border, marginHorizontal: 20, borderRadius: colors.radius }]}>
          <Pressable
            onPress={handlePickPhoto}
            style={[styles.addOption, { borderBottomColor: colors.border }]}
          >
            <View style={[styles.addOptionIcon, { backgroundColor: colors.secondary, borderRadius: 10 }]}>
              <Ionicons name="image-outline" size={20} color={colors.secondaryForeground} />
            </View>
            <View>
              <Text style={[styles.addOptionTitle, { color: colors.foreground }]}>Pick from Photos</Text>
              <Text style={[styles.addOptionSub, { color: colors.mutedForeground }]}>Choose from your camera roll</Text>
            </View>
          </Pressable>
          <View style={styles.addOption}>
            <View style={[styles.addOptionIcon, { backgroundColor: colors.secondary, borderRadius: 10 }]}>
              <Ionicons name="link-outline" size={20} color={colors.secondaryForeground} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.addOptionTitle, { color: colors.foreground }]}>Paste Image URL</Text>
              <View style={styles.urlRow}>
                <TextInput
                  value={urlInput}
                  onChangeText={setUrlInput}
                  placeholder="https://..."
                  placeholderTextColor={colors.mutedForeground}
                  style={[styles.urlInput, { color: colors.foreground, borderColor: colors.border }]}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleAddUrl}
                />
                <Pressable
                  onPress={handleAddUrl}
                  style={[styles.urlBtn, { backgroundColor: colors.primary, borderRadius: 8 }]}
                >
                  <Ionicons name="checkmark" size={16} color={colors.primaryForeground} />
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      )}

      {images.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="images-outline" size={48} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No inspo yet</Text>
          <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
            Save looks from Pinterest, Instagram, or anywhere for style inspiration
          </Text>
          <Pressable
            onPress={() => setShowAdd(true)}
            style={[styles.emptyBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          >
            <Ionicons name="add" size={18} color={colors.primaryForeground} />
            <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>Add Inspiration</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={images}
          keyExtractor={(img) => img.id}
          numColumns={COLS}
          contentContainerStyle={[styles.grid, { paddingBottom: bottomPad }]}
          columnWrapperStyle={{ gap: GAP }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={[styles.imgCard, { borderRadius: colors.radius, backgroundColor: colors.card, borderColor: colors.border }]}>
              <Image
                source={{ uri: item.uri }}
                style={[styles.img, { width: IMG_W, height: IMG_W * 1.25, borderTopLeftRadius: colors.radius, borderTopRightRadius: colors.radius }]}
                contentFit="cover"
              />
              <View style={styles.imgFooter}>
                <Pressable
                  onPress={() => setTagModal(item)}
                  style={[styles.styleTag, { backgroundColor: item.style ? colors.tag : colors.chip, borderRadius: 50, flex: 1 }]}
                >
                  <Text style={[styles.styleTagText, { color: item.style ? colors.tagText : colors.mutedForeground }]} numberOfLines={1}>
                    {item.style ? STYLE_LABELS[item.style] : "Tag style"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => Alert.alert("Remove", "Remove this inspiration?", [
                    { text: "Cancel", style: "cancel" },
                    { text: "Remove", style: "destructive", onPress: () => removeImage(item.id) },
                  ])}
                  style={styles.removeBtn}
                >
                  <Ionicons name="trash-outline" size={15} color={colors.mutedForeground} />
                </Pressable>
              </View>
              {item.style && (
                <Pressable
                  onPress={() => handleGenerateFromStyle(item.style!)}
                  style={[styles.generateBtn, { backgroundColor: colors.primary, borderRadius: colors.radius - 4, margin: 8, marginTop: 0 }]}
                >
                  <Ionicons name="sparkles" size={13} color={colors.primaryForeground} />
                  <Text style={[styles.generateBtnText, { color: colors.primaryForeground }]}>Generate this vibe</Text>
                </Pressable>
              )}
            </View>
          )}
        />
      )}

      {/* Style tag modal */}
      {tagModal && (
        <View style={[StyleSheet.absoluteFill, styles.modal]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setTagModal(null)} />
          <View style={[styles.modalBox, { backgroundColor: colors.card, borderRadius: colors.radius + 4, borderColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>Tag this look</Text>
            <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
              <View style={styles.tagGrid}>
                {ALL_STYLE_TAGS.map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => {
                      updateImage(tagModal.id, { style: s });
                      setTagModal(null);
                    }}
                    style={[
                      styles.tagOption,
                      {
                        backgroundColor: tagModal.style === s ? colors.primary : colors.chip,
                        borderRadius: 50,
                      },
                    ]}
                  >
                    <Text style={[styles.tagOptionText, { color: tagModal.style === s ? colors.primaryForeground : colors.mutedForeground }]}>
                      {STYLE_LABELS[s]}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: 2 },
  addBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  addPanel: { borderWidth: 1, marginBottom: 14, overflow: "hidden" },
  addOption: { flexDirection: "row", gap: 12, alignItems: "flex-start", padding: 16, borderBottomWidth: 1 },
  addOptionIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  addOptionTitle: { fontSize: 14, fontWeight: "600", marginBottom: 4 },
  addOptionSub: { fontSize: 12 },
  urlRow: { flexDirection: "row", gap: 8, alignItems: "center", marginTop: 6 },
  urlInput: { flex: 1, fontSize: 14, borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  urlBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  grid: { padding: 20, gap: GAP },
  imgCard: { flex: 1, borderWidth: 1, overflow: "hidden" },
  img: {},
  imgFooter: { flexDirection: "row", alignItems: "center", gap: 6, padding: 8 },
  styleTag: { paddingHorizontal: 10, paddingVertical: 5 },
  styleTagText: { fontSize: 11, fontWeight: "600" },
  removeBtn: { padding: 4 },
  generateBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 8 },
  generateBtnText: { fontSize: 12, fontWeight: "700" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: "700" },
  emptySub: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  emptyBtn: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 24, paddingVertical: 13, marginTop: 8 },
  emptyBtnText: { fontSize: 15, fontWeight: "700" },
  modal: { backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end", zIndex: 100 },
  modalBox: { margin: 16, padding: 20, borderWidth: 1 },
  modalTitle: { fontSize: 18, fontWeight: "700", marginBottom: 16 },
  tagGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tagOption: { paddingHorizontal: 14, paddingVertical: 8 },
  tagOptionText: { fontSize: 13, fontWeight: "600" },
});
