import { Text, View } from 'react-native';
import React from 'react';
import { AlertCircle } from 'lucide-react-native';

const Profile = () => {
    return (
        <View className="flex-1 justify-center items-center bg-white px-6">
            <View className="items-center bg-gray-50 rounded-2xl p-8 shadow-md">
                <AlertCircle size={48} color="#3b82f6" />
                <Text className="text-2xl font-bold mt-4">Dashboard Coming Soon</Text>
                <Text className="text-gray-600 text-center mt-2">
                    The dashboard is under construction.
                    In the meantime, please visit the{" "}
                    <Text className="font-semibold text-blue-600">Clients</Text> page from the sidebar to add your clients’ information.
                </Text>
            </View>
        </View>
    );
};

export default Profile;
