import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { Client } from "@/types/client";
import { Pencil, Trash2, User2 } from "lucide-react-native";

type UserListProps = {
    users: Client[];
    onEdit: (user: Client) => void;
    onDelete: (user: Client) => void;
    loading?: boolean;
};

const ClientList = ({ users, onEdit, onDelete, loading = false }: UserListProps) => {
    if (loading) {
        return (
            <View className="flex-1 justify-center items-center py-10">
                <ActivityIndicator size="large" color="black" />
                <Text className="text-gray-500 mt-2">Loading...</Text>
            </View>
        );
    }

    if (users.length === 0) {
        return (
            <View className="flex-1 justify-center items-center py-10">
                <Text className="text-gray-500">No clients match your search.</Text>
            </View>
        );
    }

    // Confirm delete handler
    const confirmDelete = (user: Client) => {
        Alert.alert(
            "Delete User",
            `Are you sure you want to delete ${user.full_name}?`,
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => onDelete(user) }
            ]
        );
    };

    return (
        <View className="w-full px-4 mt-4">
            {users.map((user) => (
                <View
                    key={user.id}
                    className="flex-row justify-between items-center p-4 bg-gray-100 rounded-lg mb-2"
                >
                    {/* User Icon */}
                    <User2 size={20} color={"#000"} style={{
                        marginRight: 8,
                        padding: 2
                    }} />

                    {/* User Info */}
                    <View className="flex justify-start flex-1">
                        <Text className="text-lg font-semibold">{user.full_name}</Text>
                        <Text className="text-sm text-gray-500">{user.email}</Text>
                    </View>

                    {/* Action Buttons */}
                    <View className="flex-row gap-4">
                        <TouchableOpacity
                            onPress={() => onEdit(user)}
                            className="p-2"
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Pencil size={20} color="black" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => confirmDelete(user)}
                            className="p-2"
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Trash2 size={20} color="red" />
                        </TouchableOpacity>
                    </View>
                </View>
            ))}
        </View>
    );
};

export default ClientList;
