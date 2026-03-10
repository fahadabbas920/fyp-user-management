import { Drawer } from "expo-router/drawer";
import {
  DrawerContentScrollView,
} from "@react-navigation/drawer";
import { View, TouchableOpacity, Text, Alert, StatusBar } from "react-native";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";

function CustomDrawerContent(props: any) {
  const router = useRouter();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      router.replace("/(auth)/login");
    }
  };

  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1 }}>
      <View style={{ gap: 10, marginVertical: 10 }}>
        {props.state.routes.map((route: any, index: number) => {
          const isFocused = props.state.index === index;

          return (
            <TouchableOpacity
              key={route.key}
              className="bg-teal-50 rounded-full"
              onPress={() => props.navigation.navigate(route.name)}
              style={{
                padding: 15,
                opacity: isFocused ? 0.8 : 1,
              }}
            >
              <Text className="text-teal-600 font-semibold text-lg">
                {props.descriptors[route.key].options.title || route.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ flex: 1 }} />

      {/* Logout button */}
      <TouchableOpacity
        className="bg-red-50 rounded-full"
        onPress={handleLogout}
        style={{
          padding: 15,
        }}
      >
        <Text className="text-red-500 font-semibold text-lg">Logout</Text>
      </TouchableOpacity>
    </DrawerContentScrollView>
  );
}

export default function DashboardLayout() {
  return (
    <>
      <StatusBar backgroundColor="#1e1e1e" translucent={false} />
      <Drawer
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: '#14b8a6' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
        drawerContent={(props) => <CustomDrawerContent {...props} />}
      >
        <Drawer.Screen name="home" options={{ title: "Dashboard" }} />
        <Drawer.Screen name="client" options={{ title: "Clients" }} />
        <Drawer.Screen name="policy" options={{ title: "Policies" }} />
        <Drawer.Screen name="payment" options={{ title: "Payments" }} />
        <Drawer.Screen name="task" options={{ title: "Tasks" }} />
        <Drawer.Screen name="reminder" options={{ title: "Reminders" }} />
        <Drawer.Screen name="profile" options={{ title: "Profile" }} />
        <Drawer.Screen name="performance" options={{ title: "Performance" }} />
      </Drawer>
    </>
  );
}
