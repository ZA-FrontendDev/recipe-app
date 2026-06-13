import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { API_URL } from "../../constants/api";
import { COLORS } from "../../constants/colors";
import { useAppProfile } from "../../hooks/useAppProfile";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  image: "",
  bio: "",
  dateOfBirth: "",
};

const ProfileScreen = () => {
  const { user, isLoaded } = useUser();
  const { profile, setProfile, loading } = useAppProfile(user?.id);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [pickingImage, setPickingImage] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const fallbackEmail = useMemo(
    () =>
      user?.primaryEmailAddress?.emailAddress ||
      user?.emailAddresses?.[0]?.emailAddress ||
      "",
    [user],
  );

  useEffect(() => {
    if (!isLoaded) return;

    if (!user?.id) {
      setForm(emptyForm);
      return;
    }

    setForm({
      firstName: profile?.firstName || "",
      lastName: profile?.lastName || "",
      email: profile?.email || fallbackEmail,
      phone: profile?.phone || "",
      image: profile?.image || user?.imageUrl || "",
      bio: profile?.bio || "",
      dateOfBirth: profile?.dateOfBirth || "",
    });
  }, [fallbackEmail, isLoaded, profile, user]);

  const handlePickImage = async () => {
    setPickingImage(true);

    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission required",
          "Allow gallery access to choose a profile picture.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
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
      Alert.alert("Error", error.message || "Failed to select image");
    } finally {
      setPickingImage(false);
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;

    setSaving(true);
    try {
      const payload = {
        ...form,
        dateOfBirth: form.dateOfBirth.trim() || null,
      };

      const response = await fetch(`${API_URL}/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update profile");
      }

      setProfile(data);
      setForm({
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        email: data.email || "",
        phone: data.phone || "",
        image: data.image || "",
        bio: data.bio || "",
        dateOfBirth: data.dateOfBirth || "",
      });

      Alert.alert("Success", "Profile updated successfully");
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const imageSource = form.image || profile?.image || user?.imageUrl;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        {imageSource ? (
          <Image source={{ uri: imageSource }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={36} color={COLORS.textLight} />
          </View>
        )}
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>
          View and update your account details
        </Text>
        <TouchableOpacity
          style={styles.imageButton}
          onPress={handlePickImage}
          disabled={pickingImage}
          activeOpacity={0.8}
        >
          <Ionicons name="image-outline" size={18} color={COLORS.white} />
          <Text style={styles.imageButtonText}>
            {pickingImage ? "Opening Gallery..." : "Choose Photo"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <Field
          label="First Name"
          value={form.firstName}
          onChangeText={(value) => updateField("firstName", value)}
        />
        <Field
          label="Last Name"
          value={form.lastName}
          onChangeText={(value) => updateField("lastName", value)}
        />
        <Field
          label="Email"
          value={form.email}
          onChangeText={(value) => updateField("email", value)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Field
          label="Phone"
          value={form.phone}
          onChangeText={(value) => updateField("phone", value)}
          keyboardType="phone-pad"
        />
        <Field
          label="Date of Birth"
          value={form.dateOfBirth}
          onChangeText={(value) => updateField("dateOfBirth", value)}
          placeholder="YYYY-MM-DD"
        />
        <Field
          label="Bio"
          value={form.bio}
          onChangeText={(value) => updateField("bio", value)}
          multiline
        />

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {saving ? "Saving..." : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const Field = ({
  label,
  multiline = false,
  placeholder,
  ...props
}) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.textArea]}
      placeholder={placeholder}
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
    backgroundColor: COLORS.white,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  form: {
    gap: 16,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: "#111827",
    backgroundColor: COLORS.white,
  },
  textArea: {
    minHeight: 110,
  },
  button: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "700",
  },
  imageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 12,
  },
  imageButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
  },
});

export default ProfileScreen;
