import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import RecipeCard from "../../components/RecipeCard";
import { COLORS } from "../../constants/colors";
import { UserRecipesAPI } from "../../services/userRecipesAPI";

const emptyForm = {
  title: "",
  description: "",
  image: "",
  cookTime: "",
  servings: "",
  category: "",
  area: "",
  ingredients: "",
  instructions: "",
};

const MyRecipesScreen = () => {
  const { user } = useUser();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pickingImage, setPickingImage] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadRecipes = useCallback(async () => {
    if (!user?.id) return;

    try {
      const data = await UserRecipesAPI.getMyRecipes(user.id);
      setRecipes(data);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to load your recipes");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadRecipes();
    }, [loadRecipes]),
  );

  const resetForm = () => {
    setForm(emptyForm);
  };

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePickImage = async () => {
    setPickingImage(true);

    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission required",
          "Allow gallery access to add a recipe cover photo.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
        base64: true,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      if (!asset?.base64) {
        throw new Error("Failed to read the selected image");
      }

      const mimeType = asset.mimeType || "image/jpeg";
      updateField("image", `data:${mimeType};base64,${asset.base64}`);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to choose image");
    } finally {
      setPickingImage(false);
    }
  };

  const handleCreateRecipe = async () => {
    if (!user?.id) return;

    const ingredients = form.ingredients
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);
    const instructions = form.instructions
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    if (
      !form.title.trim() ||
      !form.image ||
      !ingredients.length ||
      !instructions.length
    ) {
      Alert.alert(
        "Missing details",
        "Title, image, ingredients, and instructions are required.",
      );
      return;
    }

    setSaving(true);

    try {
      const createdRecipe = await UserRecipesAPI.createRecipe({
        userId: user.id,
        title: form.title,
        description: form.description,
        image: form.image,
        cookTime: form.cookTime,
        servings: form.servings,
        category: form.category,
        area: form.area,
        ingredients,
        instructions,
      });

      setRecipes((prev) => [createdRecipe, ...prev]);
      setModalVisible(false);
      resetForm();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create recipe");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecipe = (recipeId) => {
    Alert.alert("Delete Recipe", "Remove this recipe from your collection?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await UserRecipesAPI.deleteRecipe({ recipeId, userId: user.id });
            setRecipes((prev) =>
              prev.filter((recipe) => recipe.id !== recipeId),
            );
          } catch (error) {
            Alert.alert("Error", error.message || "Failed to delete recipe");
          }
        },
      },
    ]);
  };

  const recipeCountLabel = useMemo(
    () => `${recipes.length} ${recipes.length === 1 ? "recipe" : "recipes"}`,
    [recipes.length],
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={recipes}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.cardWrap}>
            <RecipeCard recipe={item} />
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteRecipe(item.id)}
              activeOpacity={0.85}
            >
              <Ionicons name="trash-outline" size={16} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.title}>My Recipes</Text>
                <Text style={styles.subtitle}>
                  Build your own recipe library with custom dishes and kitchen
                  notes.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.createButton}
                onPress={() => setModalVisible(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="add" size={18} color={COLORS.white} />
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{recipeCountLabel}</Text>
              <Text style={styles.metricLabel}>
                Your personal recipes are stored in the app database.
              </Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="document-text-outline"
              size={58}
              color={COLORS.textLight}
            />
            <Text style={styles.emptyTitle}>No recipes yet</Text>
            <Text style={styles.emptyDescription}>
              Start with a favorite dish and save it here for quick access.
            </Text>
          </View>
        }
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.modalAction}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Recipe</Text>
            <TouchableOpacity onPress={handleCreateRecipe} disabled={saving}>
              <Text style={styles.modalAction}>
                {saving ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              style={styles.photoPicker}
              onPress={handlePickImage}
              disabled={pickingImage}
              activeOpacity={0.85}
            >
              {form.image ? (
                <Image
                  source={{ uri: form.image }}
                  style={styles.photoPreview}
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons
                    name="image-outline"
                    size={28}
                    color={COLORS.textLight}
                  />
                  <Text style={styles.photoPlaceholderText}>
                    {pickingImage
                      ? "Opening gallery..."
                      : "Choose recipe photo"}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <FormField
              label="Title"
              value={form.title}
              onChangeText={(value) => updateField("title", value)}
              placeholder="Spicy chicken pasta"
            />
            <FormField
              label="Description"
              value={form.description}
              onChangeText={(value) => updateField("description", value)}
              placeholder="Short summary of the dish"
              multiline
            />
            <View style={styles.inlineFields}>
              <View style={styles.inlineField}>
                <FormField
                  label="Cook Time"
                  value={form.cookTime}
                  onChangeText={(value) => updateField("cookTime", value)}
                  placeholder="40 min"
                />
              </View>
              <View style={styles.inlineField}>
                <FormField
                  label="Servings"
                  value={form.servings}
                  onChangeText={(value) => updateField("servings", value)}
                  placeholder="4"
                />
              </View>
            </View>
            <View style={styles.inlineFields}>
              <View style={styles.inlineField}>
                <FormField
                  label="Category"
                  value={form.category}
                  onChangeText={(value) => updateField("category", value)}
                  placeholder="Dinner"
                />
              </View>
              <View style={styles.inlineField}>
                <FormField
                  label="Cuisine"
                  value={form.area}
                  onChangeText={(value) => updateField("area", value)}
                  placeholder="Italian"
                />
              </View>
            </View>
            <FormField
              label="Ingredients"
              value={form.ingredients}
              onChangeText={(value) => updateField("ingredients", value)}
              placeholder={"One ingredient per line\n2 cups flour\n1 egg"}
              multiline
            />
            <FormField
              label="Instructions"
              value={form.instructions}
              onChangeText={(value) => updateField("instructions", value)}
              placeholder={
                "One step per line\nMix ingredients\nBake for 20 minutes"
              }
              multiline
            />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const FormField = ({ label, multiline = false, ...props }) => (
  <View style={styles.field}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.textArea]}
      placeholderTextColor={COLORS.textLight}
      multiline={multiline}
      textAlignVertical={multiline ? "top" : "center"}
      {...props}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 132,
  },
  header: {
    marginBottom: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textLight,
    maxWidth: 220,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
  },
  createButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },
  metricCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textLight,
  },
  row: {
    justifyContent: "space-between",
  },
  cardWrap: {
    position: "relative",
  },
  deleteButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(26,37,48,0.88)",
    zIndex: 2,
  },
  emptyState: {
    paddingTop: 48,
    paddingHorizontal: 28,
    alignItems: "center",
  },
  emptyTitle: {
    marginTop: 14,
    marginBottom: 8,
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
  },
  emptyDescription: {
    textAlign: "center",
    color: COLORS.textLight,
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
  },
  modalAction: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.primary,
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: 20,
    paddingBottom: 48,
    gap: 16,
  },
  photoPicker: {
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  photoPreview: {
    width: "100%",
    height: 220,
  },
  photoPlaceholder: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  photoPlaceholderText: {
    color: COLORS.textLight,
    fontSize: 14,
    fontWeight: "600",
  },
  field: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 120,
  },
  inlineFields: {
    flexDirection: "row",
    gap: 12,
  },
  inlineField: {
    flex: 1,
  },
});

export default MyRecipesScreen;
