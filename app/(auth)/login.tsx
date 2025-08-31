import { Link, useRouter } from 'expo-router'
import React, { useState } from 'react'
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Alert,
  ImageBackground,
} from 'react-native'
import { useForm, Controller } from 'react-hook-form'
import { supabase } from '@/lib/supabase';

const Login = () => {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    control,
    handleSubmit,
    resetField,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const email = watch('email')

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      setLoading(true)

      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (error) {
        Alert.alert('Login failed', error.message)
        return
      }

      router.replace("/(dashboard)/home");
    } catch (err: any) {
      Alert.alert('Unexpected error', err.message)
    } finally {
      setLoading(false)
    }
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
          className="w-full h-64 justify-center items-center"
          resizeMode="contain">
          <Text className="text-white text-xl font-bold">ABC</Text>
        </ImageBackground>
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
                  autoCapitalize="none"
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
                  autoCapitalize="none"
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

          <TouchableOpacity className="self-end mt-3">
            <Link
              href={'/(auth)/forgot-password'}
              className="text-gray-500 text-sm">
              forgot password?
            </Link>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          className="bg-black flex justify-center rounded-2xl items-center my-8 h-14"
          onPress={handleSubmit(onSubmit)}
          disabled={loading}>
          <Text className="text-white font-semibold">
            {loading ? 'Loading...' : 'Login'}
          </Text>
        </TouchableOpacity>

        {/* Signup Link */}
        <View className="flex-row justify-center items-center mb-4">
          <Text className="text-gray-500">Don't have an account? </Text>
          <Link href="/(auth)/register" className="font-bold">
            Sign Up
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export default Login
