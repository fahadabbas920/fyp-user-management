import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { supabase } from '@/lib/supabase';
import { Alert } from 'react-native'


const Register = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    resetField,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })

      if (error) {
        Alert.alert('Registration failed', error.message)
        return
      }

      if (!session) {
        Alert.alert('Verify your email', 'Please check your inbox for a confirmation link.')
        return
      }

      router.replace('/(auth)/login')
    } catch (err: any) {
      Alert.alert('Unexpected error', err.message)
    }
  }

  const email = watch('email');

  return (
    <KeyboardAvoidingView
      className="p-4 flex flex-1 items-center justify-center h-full bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
        className="w-[90%]"
        showsVerticalScrollIndicator={false}>
        <View className="mb-3">

          {/* Email */}
          <Text className="text-base mb-2 mt-4">Enter your email</Text>
          <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
            <Controller
              control={control}
              name="email"
              rules={{
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email format',
                },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="flex-1"
                  keyboardType="email-address"
                  placeholder="..."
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

          {/* Password */}
          <Text className="text-base mb-2 mt-4">Enter your password</Text>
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
                  placeholder="..."
                  secureTextEntry={!showPassword}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text className="text-gray-500">
                {showPassword ? '🙈' : '👁️'}
              </Text>
            </TouchableOpacity>
          </View>
          {errors.password && (
            <Text className="text-red-500 text-sm mt-1">
              {errors.password.message}
            </Text>
          )}

          {/* Confirm Password */}
          <Text className="text-base mb-2 mt-4">Re-enter your password</Text>
          <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14 3mb-6">
            <Controller
              control={control}
              name="confirmPassword"
              rules={{
                required: 'Please confirm your password',
                validate: val =>
                  val === watch('password') || 'Passwords do not match',
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="flex-1"
                  placeholder="..."
                  secureTextEntry={!showPassword}
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Text className="text-gray-500">
                {showPassword ? '🙈' : '👁️'}
              </Text>
            </TouchableOpacity>
          </View>
          {errors.confirmPassword && (
            <Text className="text-red-500 text-sm mt-1">
              {errors.confirmPassword.message}
            </Text>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          className="bg-black flex justify-center rounded-2xl items-center my-8 h-14"
          onPress={handleSubmit(onSubmit)}>
          <Text className="text-white font-semibold">Register</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View className="flex-row justify-center items-center mb-4">
          <Text className="text-gray-500">Already have an account? </Text>
          <Link href="/(auth)/login" className="font-bold">
            Login
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Register;
