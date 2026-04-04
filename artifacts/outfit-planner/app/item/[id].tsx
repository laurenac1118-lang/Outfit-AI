import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useWardrobe } from "@/context/WardrobeContext";
import { ItemImage } from "@/components/ItemImage";

export default function ItemDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, removeItem, updateItem } = useWardrobe();
  const isWeb = Platform.OS === "web";
  const topPad = isWeb ? 67 : insets.top;

  const item = items.find((i) => i.id === id);

  if (!item) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <Pressable onPress={() => router.back()} style={{ padding: 20 }}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: colors.mutedForeground }}>Item not found</Text>
        </View>
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert("Remove Item", "Remove this item from your closet?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          removeItem(item.id);
          router.back();
        },
      },
    ]);
  };

  const handleChangePhoto = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Allow photo access to pick a product image.");
        return;
      }
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      updateItem(item.id, { imageUrl: result.assets[0].uri });
    }
  };

  const showUrl = item.url && item.url !== "manual";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.foreground }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Pressable onPress={handleDelete} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={20} color={colors.destructive} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Image area — tappable to change photo */}
        <Pressable onPress={handleChangePhoto} style={styles.imageWrap}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.heroImage}
              contentFit="cover"
              onError={() => updateItem(item.id, { imageUrl: null })}
            />
          ) : (
            <ItemImage
              item={item}
              style={{ width: "100%", height: 300 }}
              borderRadius={0}
              iconSize={64}
            />
          )}
          {/* Change photo overlay badge */}
          <View style={[styles.photoBadge, { backgroundColor: "rgba(0,0,0,0.45)" }]}>
            <Ionicons name="camera-outline" size={15} color="#fff" />
            <Text style={styles.photoBadgeText}>
              {item.imageUrl ? "Change Photo" : "Add Photo"}
            </Text>
          </View>
        </Pressable>

        <View style={styles.body}>
          <View>
            <Text style={[styles.itemName, { color: colors.foreground }]}>{item.name}</Text>
            {item.brand && (
              <Text style={[styles.brand, { color: colors.mutedForeground }]}>{item.brand}</Text>
            )}
          </View>

          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: colors.chip, borderRadius: colors.radius - 4 }]}>
              <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>
                {item.category}
              </Text>
            </View>
            <View
              style={[
                styles.colorDot,
                { backgroundColor: item.color, borderColor: colors.border },
              ]}
            />
          </View>

          {item.tags.length > 0 && (
            <View>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>STYLE TAGS</Text>
              <View style={styles.tagRow}>
                {item.tags.map((tag) => (
                  <View key={tag} style={[styles.tag, { backgroundColor: colors.tag, borderRadius: 50 }]}>
                    <Text style={[styles.tagText, { color: colors.tagText }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {showUrl && (
            <View>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SOURCE LINK</Text>
              <Pressable
                onPress={() => Linking.openURL(item.url)}
                style={[styles.linkBtn, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
              >
                <Ionicons name="link-outline" size={16} color={colors.primary} />
                <Text style={[styles.linkText, { color: colors.primary }]} numberOfLines={1}>
                  {item.url}
                </Text>
                <Ionicons name="open-outline" size={14} color={colors.mutedForeground} />
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4, marginRight: 8 },
  topTitle: { flex: 1, fontSize: 17, fontWeight: "700" },
  deleteBtn: { padding: 4 },
  imageWrap: { width: "100%", height: 300, position: "relative" },
  heroImage: { width: "100%", height: 300 },
  photoBadge: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  photoBadgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },
  body: { padding: 20, gap: 20 },
  itemName: { fontSize: 24, fontWeight: "800", marginBottom: 4 },
  brand: { fontSize: 16, fontWeight: "500" },
  badges: { flexDirection: "row", alignItems: "center", gap: 10 },
  badge: { paddingHorizontal: 12, paddingVertical: 6 },
  badgeText: { fontSize: 13, fontWeight: "600", textTransform: "capitalize" },
  colorDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2 },
  sectionLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 10 },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 13, fontWeight: "600", textTransform: "capitalize" },
  linkBtn: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderWidth: 1 },
  linkText: { flex: 1, fontSize: 13 },
});
