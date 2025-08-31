import SideDrawer from "@/components/side-drawer";
import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";

const UsersPage = () => {
    const [drawerVisible, setDrawerVisible] = useState(false);

    return (
        <View className="flex-1 items-center justify-center bg-white">
            <Text className="text-xl font-bold mb-6">Users Page</Text>

            <TouchableOpacity
                className="bg-black px-6 py-3 rounded-xl"
                onPress={() => setDrawerVisible(true)}
            >
                <Text className="text-white font-semibold">Add User</Text>
            </TouchableOpacity>

            {/* Drawer */}
            <SideDrawer
                visible={drawerVisible}
                onClose={() => setDrawerVisible(false)}
                onSave={() => {
                    console.log("Save user info");
                    setDrawerVisible(false);
                }}
                title="Add User"
            >
                <Text>This is where your form will go later.</Text>
            </SideDrawer>
        </View>
    );
};

export default UsersPage;
