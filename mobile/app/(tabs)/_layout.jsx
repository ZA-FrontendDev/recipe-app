import { useAuth } from "@clerk/clerk-expo";
import { Redirect, Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

const TabIcon = ({ name, color, size, focused, label }) => (
  <View style={styles.tabItem}>
    <View
      style={[
        styles.iconWrap,
        focused && { backgroundColor: COLORS.primary, shadowOpacity: 0.18 },
      ]}
    >
      <Ionicons
        name={name}
        size={size}
        color={focused ? COLORS.white : color}
      />
    </View>
    <Text
      style={[
        styles.tabLabel,
        { color: focused ? COLORS.white : COLORS.textLight },
      ]}
    >
      {label}
    </Text>
  </View>
);

const TabsLayout = () => {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) return null;

  if (!isSignedIn) return <Redirect href={"/(auth)/sign-in"} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: COLORS.white,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: {
          position: "absolute",
          left: 16,
          right: 16,
          // bottom: 14,
          height: 65,
          paddingTop: 10,
          paddingBottom: 1,
          margin: 10,
          borderTopWidth: 0,
          borderRadius: 34,
          backgroundColor: COLORS.primary,
          shadowColor: COLORS.shadow,
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: 0.12,
          shadowRadius: 20,
          elevation: 18,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Recipes",
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="restaurant"
              size={size}
              color={color}
              focused={focused}
              label="Recipes"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="search"
              size={size}
              color={color}
              focused={focused}
              label="Search"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favorites",
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="heart"
              size={size}
              color={color}
              focused={focused}
              label="Favorites"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="my-recipes"
        options={{
          title: "My Recipes",
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="book"
              size={size}
              color={color}
              focused={focused}
              label="My Recipes"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <TabIcon
              name="person"
              size={size}
              color={color}
              focused={focused}
              label="Profile"
            />
          ),
        }}
      />
    </Tabs>
  );
};

const styles = StyleSheet.create({
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minWidth: 56,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "700",
  },
});

export default TabsLayout;
