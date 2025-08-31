import { Drawer } from "expo-router/drawer";
import { DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { View, TouchableOpacity, Text, Alert } from "react-native";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";

function CustomDrawerContent(props: any) {
  const router = useRouter();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      router.replace("/(auth)/login"); // navigate to login screen
    }
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      {/* Default drawer items */}
      <DrawerItemList {...props} />

      {/* Spacer to push logout button to bottom */}
      <View style={{ flex: 1 }} />

      {/* Logout button */}
      <TouchableOpacity
        onPress={handleLogout}
        style={{
          padding: 15,
          borderTopWidth: 1,
          borderColor: "#ccc",
        }}
      >
        <Text style={{ color: "red", fontWeight: "bold" }}>Logout</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

export default function DashboardLayout() {
  return (
    <Drawer
      screenOptions={{ headerShown: true }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen name="home" options={{ title: "Home" }} />
      <Drawer.Screen name="user" options={{ title: "Users" }} />
      <Drawer.Screen name="profile" options={{ title: "Profile" }} />
    </Drawer>
  );
}
