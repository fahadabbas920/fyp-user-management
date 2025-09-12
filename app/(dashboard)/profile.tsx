import { Text, View } from 'react-native';
import React from 'react';
import { AlertCircle } from 'lucide-react-native';

const Profile = () => {
  return (
    <View className="flex-1 justify-center items-center bg-white px-6">
      <View className="items-center bg-gray-50 rounded-2xl p-8 shadow-md">
        <AlertCircle size={48} color="#10b981" />
        <Text className="text-2xl font-bold mt-4">Profile Coming Soon</Text>
        <Text className="text-gray-600 text-center mt-2">
          The profile page is currently under construction.
          Soon you’ll be able to view and manage your{" "}
          <Text className="font-semibold text-emerald-600">personal details</Text> and account settings here.
        </Text>
      </View>
    </View>
  );
};

export default Profile;
