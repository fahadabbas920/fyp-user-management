import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Text,
    View,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { supabase } from '@/lib/supabase';

const UpdatePassword = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const {
        control,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        defaultValues: {
            password: '',
            confirmPassword: '',
        },
    });

    const password = watch('password');
    // const confirmPassword = watch('confirmPassword');

    const onSubmit = async (data: any) => {
        if (data.password !== data.confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        try {
            setLoading(true);
            const { error } = await supabase.auth.updateUser({
                password: data.password,
            });

            if (error) {
                Alert.alert('Error', error.message);
            } else {
                Alert.alert('Success', 'Your password has been updated.');
                router.replace('/(auth)/login');
            }
        } finally {
            setLoading(false);
        }
    };


    return (
        <KeyboardAvoidingView
            className="p-4 flex flex-1 items-center justify-center h-full bg-white"
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView
                contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                keyboardShouldPersistTaps="handled"
                className="w-[90%]"
                showsVerticalScrollIndicator={false}>

                <Text className="text-center text-3xl font-bold mb-6">
                    Set New Password
                </Text>
                <Text className="text-center leading-6 mb-6">
                    Please enter your new password and confirm it below.
                </Text>

                {/* Password */}
                <View className="my-3">
                    <Text className="text-base mb-2">New Password</Text>
                    <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
                        <Controller
                            control={control}
                            name="password"
                            rules={{
                                required: 'Password is required',
                                minLength: {
                                    value: 6,
                                    message: 'Password must be at least 6 characters',
                                },
                            }}
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    className="flex-1"
                                    secureTextEntry
                                    placeholder="Enter new password"
                                    value={value}
                                    onChangeText={onChange}
                                />
                            )}
                        />
                    </View>
                    {errors.password && (
                        <Text className="text-red-500 text-sm mt-1">
                            {errors.password.message}
                        </Text>
                    )}
                </View>

                {/* Confirm Password */}
                <View className="my-3">
                    <Text className="text-base mb-2">Confirm Password</Text>
                    <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
                        <Controller
                            control={control}
                            name="confirmPassword"
                            rules={{
                                required: 'Confirm password is required',
                                validate: (val) =>
                                    val === password || 'Passwords do not match',
                            }}
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    className="flex-1"
                                    secureTextEntry
                                    placeholder="Confirm new password"
                                    value={value}
                                    onChangeText={onChange}
                                />
                            )}
                        />
                    </View>
                    {errors.confirmPassword && (
                        <Text className="text-red-500 text-sm mt-1">
                            {errors.confirmPassword.message}
                        </Text>
                    )}
                </View>

                {/* Submit */}
                <TouchableOpacity
                    disabled={loading}
                    className="bg-black flex justify-center rounded-2xl items-center mt-6 h-14"
                    onPress={handleSubmit(onSubmit)}>
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-semibold">Update Password</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default UpdatePassword;
