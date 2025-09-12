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
  ImageBackground,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { supabase } from '@/lib/supabase';
import PasswordToggle from '@/components/password-visibility';

const Register = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const email = watch('email');
  const password = watch('password');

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

  const onSubmit = async (data: { email: string; password: string; confirmPassword: string }) => {
    if (data.password !== data.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      setLoading(true);

      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: 'insurasync://email-confirmed',
        },
      });

      if (error) {
        Alert.alert('Registration Failed', error.message);
        return;
      }

      if (!authData.session) {
        // Email confirmation required
        Alert.alert(
          'Registration Successful!',
          'Please check your email for a verification code to complete your registration.',
          [
            {
              text: 'Verify Email',
              onPress: () => router.push({
                pathname: '/(auth)/verify-otp',
                params: {
                  email: data.email,
                  type: 'email_confirmation'
                }
              })
            }
          ]
        );
      } else {
        // Auto-signed in (email confirmation disabled)
        Alert.alert(
          'Registration Successful!',
          'Welcome to our app!',
          [
            {
              text: 'Continue',
              onPress: () => router.replace('/(dashboard)/home')
            }
          ]
        );
      }
    } catch (err: any) {
      Alert.alert('Unexpected Error', err.message || 'Something went wrong during registration');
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

        <ImageBackground
          source={require('../../assets/images/forgot-password.png')}
          className="w-full h-48 justify-center items-center mb-4"
          resizeMode="contain">
        </ImageBackground>

        <Text className="text-center text-3xl font-bold mb-2">Create Account</Text>
        <Text className="text-center text-gray-600 mb-6">Join today and get started!</Text>

        <View className="mb-3">
          {/* Email */}
          <Text className="text-base mb-2 font-medium">Enter your email</Text>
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
                  placeholder="Enter your email"
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                />
              )}
            />
            {email?.length > 0 && (
              <TouchableOpacity onPress={() => resetField('email')}>
                <Text className="text-lg text-gray-400">×</Text>
              </TouchableOpacity>
            )}
          </View>
          {errors.email && (
            <Text className="text-red-500 text-sm mt-1">
              {errors.email.message}
            </Text>
          )}

          {/* Password */}
          <Text className="text-base mb-2 mt-4 font-medium">Enter your password</Text>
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
                  placeholder="Enter password"
                  secureTextEntry={!showPassword}
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                />
              )}
            />
            <PasswordToggle
              showPassword={showPassword}
              setShowPassword={setShowPassword}
            />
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

          {/* Confirm Password */}
          <Text className="text-base mb-2 mt-4 font-medium">Re-enter your password</Text>
          <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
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
                  placeholder="Confirm password"
                  secureTextEntry={!showConfirmPassword}
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                />
              )}
            />
            <PasswordToggle
              showPassword={showConfirmPassword}
              setShowPassword={setShowConfirmPassword}
            />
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
          <Text className="text-sm text-gray-600">• Mix of uppercase and lowercase letters recommended</Text>
          <Text className="text-sm text-gray-600">• Include numbers and special characters for better security</Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          className={`flex justify-center rounded-2xl items-center my-6 h-14 ${loading ? 'bg-gray-400' : 'bg-black'
            }`}
          onPress={handleSubmit(onSubmit)}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-lg">Create Account</Text>
          )}
        </TouchableOpacity>

        {/* Footer */}
        <View className="flex-row justify-center items-center mb-4">
          <Text className="text-gray-500">Already have an account? </Text>
          <Link href="/(auth)/login" className="font-bold text-black">
            Login
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Register;