import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect } from 'react';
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
    ImageBackground,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { supabase } from '@/lib/supabase';

const UpdatePassword = () => {
    const router = useRouter();
    const { email, verified } = useLocalSearchParams();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    // Check if user came from verified OTP
    useEffect(() => {
        if (verified !== 'true') {
            Alert.alert(
                'Access Denied',
                'Please verify your email first.',
                [
                    {
                        text: 'OK',
                        onPress: () => router.replace('/(auth)/forgot-password')
                    }
                ]
            );
        }
    }, [verified]);

    // Check if user is authenticated (for password reset flow)
    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session && verified !== 'true') {
                Alert.alert(
                    'Session Expired',
                    'Please restart the password reset process.',
                    [
                        {
                            text: 'OK',
                            onPress: () => router.replace('/(auth)/forgot-password')
                        }
                    ]
                );
            }
        };

        if (verified === 'true') {
            checkAuth();
        }
    }, []);

    const onSubmit = async (data: { password: string; confirmPassword: string }) => {
        if (data.password !== data.confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (data.password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters long');
            return;
        }

        try {
            setLoading(true);

            const { error } = await supabase.auth.updateUser({
                password: data.password,
            });

            if (error) {
                Alert.alert('Error', error.message);
                return;
            }

            Alert.alert(
                'Password Updated Successfully!',
                'Your password has been updated. You can now login with your new password.',
                [
                    {
                        text: 'Continue to Login',
                        onPress: async () => {
                            // Sign out user to ensure they login with new password
                            await supabase.auth.signOut();
                            router.replace('/(auth)/login');
                        }
                    }
                ]
            );

        } catch (err: any) {
            Alert.alert('Error', err.message || 'Something went wrong while updating password.');
        } finally {
            setLoading(false);
        }
    };

    const getPasswordStrength = (password: string) => {
        if (!password) return { strength: 0, text: '', color: '#gray' };

        let strength = 0;
        const checks = {
            length: password.length >= 8,
            lowercase: /[a-z]/.test(password),
            uppercase: /[A-Z]/.test(password),
            numbers: /\d/.test(password),
            symbols: /[^A-Za-z0-9]/.test(password),
        };

        strength = Object.values(checks).filter(Boolean).length;

        if (strength <= 2) return { strength: 1, text: 'Weak', color: '#EF4444' };
        if (strength <= 3) return { strength: 2, text: 'Fair', color: '#F59E0B' };
        if (strength <= 4) return { strength: 3, text: 'Good', color: '#10B981' };
        return { strength: 4, text: 'Strong', color: '#059669' };
    };

    const passwordStrength = getPasswordStrength(password);

    if (verified !== 'true') {
        return (
            <View className="flex-1 justify-center items-center bg-white p-4">
                <ActivityIndicator size="large" />
                <Text className="mt-4 text-gray-600">Verifying access...</Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            className="p-4 flex flex-1 items-center justify-center h-full bg-white"
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView
                contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
                keyboardShouldPersistTaps="handled"
                className="w-[90%]"
                showsVerticalScrollIndicator={false}>

                <ImageBackground
                    source={require('../../assets/images/forgot-password.png')}
                    className="w-full h-48 justify-center items-center mb-4"
                    resizeMode="contain">
                </ImageBackground>

                <Text className="text-center text-3xl font-bold mb-4">
                    Set New Password
                </Text>
                <Text className="text-center leading-6 mb-6 text-gray-600">
                    Create a strong password for your account
                </Text>

                {email && (
                    <View className="bg-blue-50 p-3 rounded-xl mb-6">
                        <Text className="text-blue-800 text-sm text-center">
                            Updating password for: {email}
                        </Text>
                    </View>
                )}

                {/* Password */}
                <View className="mb-4">
                    <Text className="text-base mb-2 font-medium">New Password</Text>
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
                                    secureTextEntry={!showPassword}
                                    placeholder="Enter new password"
                                    value={value}
                                    onChangeText={onChange}
                                    autoCapitalize="none"
                                />
                            )}
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                            <Text className="text-gray-500 text-lg">
                                {showPassword ? '🙈' : '👁️'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Password Strength Indicator */}
                    {password && (
                        <View className="mt-2">
                            <View className="flex-row items-center justify-between mb-1">
                                <Text className="text-sm text-gray-600">Password Strength:</Text>
                                <Text
                                    className="text-sm font-medium"
                                    style={{ color: passwordStrength.color }}>
                                    {passwordStrength.text}
                                </Text>
                            </View>
                            <View className="h-2 bg-gray-200 rounded-full">
                                <View
                                    className="h-full rounded-full transition-all duration-300"
                                    style={{
                                        width: `${(passwordStrength.strength / 4) * 100}%`,
                                        backgroundColor: passwordStrength.color
                                    }}
                                />
                            </View>
                        </View>
                    )}

                    {errors.password && (
                        <Text className="text-red-500 text-sm mt-1">
                            {errors.password.message}
                        </Text>
                    )}
                </View>

                {/* Confirm Password */}
                <View className="mb-6">
                    <Text className="text-base mb-2 font-medium">Confirm Password</Text>
                    <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
                        <Controller
                            control={control}
                            name="confirmPassword"
                            rules={{
                                required: 'Please confirm your password',
                                validate: (val) =>
                                    val === password || 'Passwords do not match',
                            }}
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    className="flex-1"
                                    secureTextEntry={!showConfirmPassword}
                                    placeholder="Confirm new password"
                                    value={value}
                                    onChangeText={onChange}
                                    autoCapitalize="none"
                                />
                            )}
                        />
                        <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                            <Text className="text-gray-500 text-lg">
                                {showConfirmPassword ? '🙈' : '👁️'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                    {errors.confirmPassword && (
                        <Text className="text-red-500 text-sm mt-1">
                            {errors.confirmPassword.message}
                        </Text>
                    )}
                </View>

                {/* Password Requirements */}
                <View className="bg-gray-50 p-4 rounded-xl mb-6">
                    <Text className="font-medium mb-2 text-gray-700">Password Requirements:</Text>
                    <Text className="text-sm text-gray-600">• At least 6 characters long</Text>
                    <Text className="text-sm text-gray-600">• Mix of uppercase and lowercase letters</Text>
                    <Text className="text-sm text-gray-600">• Include numbers and special characters</Text>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    disabled={loading || !password || !watch('confirmPassword')}
                    className={`flex justify-center rounded-2xl items-center h-14 ${loading || !password || !watch('confirmPassword')
                        ? 'bg-gray-400'
                        : 'bg-black'
                        }`}
                    onPress={handleSubmit(onSubmit)}>
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-semibold text-lg">
                            Update Password
                        </Text>
                    )}
                </TouchableOpacity>

                {/* Security Notice */}
                <View className="mt-6 p-4 bg-yellow-50 rounded-xl">
                    <Text className="text-yellow-800 text-sm text-center">
                        🔒 For security, you'll need to login again with your new password
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default UpdatePassword;