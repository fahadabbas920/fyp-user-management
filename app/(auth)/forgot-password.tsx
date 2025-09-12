import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Text, View, TextInput, TouchableOpacity,
  KeyboardAvoidingView, ScrollView, Platform,
  ImageBackground, ActivityIndicator, Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { supabase } from '@/lib/supabase';

const ForgotPassword = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, resetField, watch, formState: { errors } } = useForm({
    defaultValues: { email: '' },
  });

  const email = watch('email');

  const onSubmit = async (data: any) => {
    try {
      setLoading(true);

      const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
        redirectTo: 'insurasync://reset-password',
      });

      if (error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert(
          'Reset Link Sent',
          'Check your email for a password reset link',
          [
            {
              text: 'OK',
              onPress: () => router.push({
                pathname: '/(auth)/verify-otp',
                params: {
                  email: data.email,
                  type: 'password_reset'
                }
              })
            }
          ]
        );
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Something went wrong');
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
        className="w-[90%]"
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={require('../../assets/images/forgot-password.png')}
          className="w-full h-64 justify-center items-center"
          resizeMode="contain">
        </ImageBackground>

        <Text className="text-center text-3xl font-bold my-6 mt-16">Forgot Password?</Text>
        <Text className="text-center leading-6">
          Don't worry! Please enter the email associated with your account
        </Text>

        {/* Email Input */}
        <View className="my-6">
          <Text className="text-base mb-2 mt-4">Enter your email</Text>
          <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
            <Controller
              control={control}
              name="email"
              rules={{
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email format'
                },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="flex-1"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Enter your email"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            {email?.length > 0 && (
              <TouchableOpacity onPress={() => resetField('email')}>
                <Text className="text-lg">×</Text>
              </TouchableOpacity>
            )}
          </View>
          {errors.email && (
            <Text className="text-red-500 text-sm mt-1">
              {errors.email.message}
            </Text>
          )}
        </View>

        {/* Submit */}
        <TouchableOpacity
          disabled={loading}
          className="bg-black flex justify-center rounded-2xl items-center mb-4 h-14"
          onPress={handleSubmit(onSubmit)}>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold">Send Reset Link</Text>
          )}
        </TouchableOpacity>

        {/* Back to login */}
        <TouchableOpacity
          className="mt-4"
          onPress={() => router.back()}>
          <Text className="text-center text-gray-500">
            Remember your password? <Text className="font-bold text-black">Login</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default ForgotPassword;