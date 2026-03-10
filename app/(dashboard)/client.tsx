"use client";
import SideDrawer from "@/components/side-drawer";
import ClientList from "@/components/client-list";
import { supabase } from "@/lib/supabase";
import { Client } from "@/types/client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { clientSchema } from "@/lib/schema";

const DEFAULT_VALUES = {
    full_name: "",
    email: "",
    phone: "",
    full_address: "",
    date_of_birth: "",
    cnic: "",
};

type ClientForm = z.infer<typeof clientSchema>;

const UsersPage = () => {
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [users, setUsers] = useState<Client[]>([]);
    const [editingUser, setEditingUser] = useState<Client | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ClientForm>({
        resolver: zodResolver(clientSchema),
        defaultValues: DEFAULT_VALUES,
    });

    const formatDateForDB = (dateString: string): string => {
        const [day, month, year] = dateString.split('-');
        return `${year}-${month}-${day}`;
    };

    const formatDateForDisplay = (dateString: string): string => {
        try {
            const [year, month, day] = dateString.split('-');
            return `${day}-${month}-${year}`;
        } catch {
            return dateString;
        }
    };

    const formatDateInput = (text: string): string => {
        const numericOnly = text.replace(/\D/g, '');

        if (numericOnly.length <= 2) return numericOnly;
        if (numericOnly.length <= 4) {
            return `${numericOnly.slice(0, 2)}-${numericOnly.slice(2)}`;
        }
        return `${numericOnly.slice(0, 2)}-${numericOnly.slice(2, 4)}-${numericOnly.slice(4, 8)}`;
    };

    const formatCnicInput = (text: string): string => {
        const numericOnly = text.replace(/\D/g, '');

        if (numericOnly.length <= 5) return numericOnly;
        if (numericOnly.length <= 12) {
            return `${numericOnly.slice(0, 5)}-${numericOnly.slice(5)}`;
        }
        return `${numericOnly.slice(0, 5)}-${numericOnly.slice(5, 12)}-${numericOnly.slice(12, 13)}`;
    };

    const fetchUsers = useCallback(async () => {
        try {
            setIsLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from("clients")
                .select("*")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false });

            if (error) {
                console.error("Error fetching users:", error);
                return;
            }

            setUsers(data || []);
        } catch (error) {
            console.error("Unexpected error:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const onSave = async (values: ClientForm) => {
        try {
            setIsLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const dataToSave = {
                ...values,
                date_of_birth: formatDateForDB(values.date_of_birth),
            };

            let error;

            if (editingUser) {
                ({ error } = await supabase
                    .from("clients")
                    .update({
                        ...dataToSave,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", editingUser.id)
                    .eq("user_id", user.id));
            } else {
                ({ error } = await supabase
                    .from("clients")
                    .insert([{ ...dataToSave, user_id: user.id }]));
            }

            if (error) {
                console.error(`Error ${editingUser ? 'updating' : 'creating'} user:`, error);
                return;
            }

            handleCloseDrawer();
            await fetchUsers();
        } catch (error) {
            console.error("Unexpected error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteUser = async (client: Client) => {
        try {
            setIsLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase
                .from("clients")
                .delete()
                .eq("id", client.id)
                .eq("user_id", user.id);

            if (error) {
                console.error("Error deleting user:", error);
                return;
            }

            await fetchUsers();
        } catch (error) {
            console.error("Unexpected error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCloseDrawer = () => {
        setDrawerVisible(false);
        setEditingUser(null);
        reset(DEFAULT_VALUES);
    };

    const handleAddUser = () => {
        reset(DEFAULT_VALUES);
        setEditingUser(null);
        setDrawerVisible(true);
    };

    const handleEditUser = (user: Client) => {
        setEditingUser(user);

        const formData = {
            full_name: user.full_name || "",
            email: user.email || "",
            phone: String(user.phone || ""),
            full_address: user.full_address || "",
            date_of_birth: user.date_of_birth ? formatDateForDisplay(user.date_of_birth) : "",
            cnic: user.cnic || "",
        };

        reset(formData);
        setDrawerVisible(true);
    };

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const filteredUsers = useMemo(() => {
        if (!searchQuery.trim()) return users;
        const q = searchQuery.toLowerCase().trim();
        return users.filter(u =>
            u.full_name?.toLowerCase().includes(q) ||
            u.cnic?.toLowerCase().includes(q) ||
            String(u.phone || '').includes(q)
        );
    }, [users, searchQuery]);

    return (
        <View className="flex-1 bg-white">
            <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
                <Text className="text-xl font-bold">Clients ({filteredUsers.length})</Text>
                <TouchableOpacity
                    className="bg-[#14b8a6] px-4 py-2 rounded-lg"
                    onPress={handleAddUser}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-semibold">Add new </Text>
                    )}
                </TouchableOpacity>
            </View>

            <View className="px-4 py-3 border-b border-gray-100">
                <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    placeholder="Search by name, CNIC, or phone..."
                    className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50"
                    autoCorrect={false}
                    autoCapitalize="none"
                />
            </View>

            <ClientList
                users={filteredUsers}
                onEdit={handleEditUser}
                onDelete={handleDeleteUser}
                loading={isLoading}
            />

            <SideDrawer
                visible={drawerVisible}
                onClose={handleCloseDrawer}
                onSave={handleSubmit(onSave)}
                title={editingUser ? "Edit Client" : "Add Client"}
                loading={isLoading}
            >
                <View className="flex-1">
                    <View className="gap-4 flex-1">
                        <Controller
                            control={control}
                            name="full_name"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <Text className="font-medium mb-1">Full Name</Text>
                                    <TextInput
                                        value={value}
                                        onChangeText={onChange}
                                        placeholder="Enter full name"
                                        className="border border-gray-300 rounded-lg px-3 py-2"
                                        editable={!isLoading}
                                    />
                                    {errors.full_name && (
                                        <Text className="text-red-500 text-sm mt-1">
                                            {errors.full_name.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />

                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <Text className="font-medium mb-1">Email</Text>
                                    <TextInput
                                        value={value}
                                        onChangeText={onChange}
                                        placeholder="Enter email"
                                        className="border border-gray-300 rounded-lg px-3 py-2"
                                        keyboardType="email-address"
                                        autoCapitalize="none"
                                        editable={!isLoading}
                                    />
                                    {errors.email && (
                                        <Text className="text-red-500 text-sm mt-1">
                                            {errors.email.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />

                        <Controller
                            control={control}
                            name="phone"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <Text className="font-medium mb-1">Phone</Text>
                                    <TextInput
                                        value={value}
                                        onChangeText={onChange}
                                        placeholder="Enter phone number"
                                        className="border border-gray-300 rounded-lg px-3 py-2"
                                        keyboardType="phone-pad"
                                        editable={!isLoading}
                                    />
                                    {errors.phone && (
                                        <Text className="text-red-500 text-sm mt-1">
                                            {errors.phone.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />

                        <Controller
                            control={control}
                            name="full_address"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <Text className="font-medium mb-1">Full Address</Text>
                                    <TextInput
                                        value={value}
                                        onChangeText={onChange}
                                        placeholder="Enter full address"
                                        className="border border-gray-300 rounded-lg px-3 py-2 h-20"
                                        multiline
                                        textAlignVertical="top"
                                        editable={!isLoading}
                                    />
                                    {errors.full_address && (
                                        <Text className="text-red-500 text-sm mt-1">
                                            {errors.full_address.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />

                        <Controller
                            control={control}
                            name="date_of_birth"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <Text className="font-medium mb-1">Date of Birth</Text>
                                    <TextInput
                                        value={value}
                                        onChangeText={(text) => onChange(formatDateInput(text))}
                                        placeholder="DD-MM-YYYY"
                                        className="border border-gray-300 rounded-lg px-3 py-2"
                                        keyboardType="numeric"
                                        maxLength={10}
                                        editable={!isLoading}
                                    />
                                    <Text className="text-xs text-gray-500 mt-1">
                                        Format: DD-MM-YYYY (e.g., 25-12-1990)
                                    </Text>
                                    {errors.date_of_birth && (
                                        <Text className="text-red-500 text-sm mt-1">
                                            {errors.date_of_birth.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />

                        <Controller
                            control={control}
                            name="cnic"
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <Text className="font-medium mb-1">CNIC (Optional)</Text>
                                    <TextInput
                                        value={value}
                                        onChangeText={(text) => onChange(formatCnicInput(text))}
                                        placeholder="12345-1234567-1"
                                        className="border border-gray-300 rounded-lg px-3 py-2"
                                        keyboardType="numeric"
                                        maxLength={15}
                                        editable={!isLoading}
                                    />
                                    <Text className="text-xs text-gray-500 mt-1">
                                        Format: 12345-1234567-1 (13 digits)
                                    </Text>
                                    {errors.cnic && (
                                        <Text className="text-red-500 text-sm mt-1">
                                            {errors.cnic.message}
                                        </Text>
                                    )}
                                </View>
                            )}
                        />
                    </View>
                </View>
            </SideDrawer>
        </View>
    );
};

export default UsersPage;