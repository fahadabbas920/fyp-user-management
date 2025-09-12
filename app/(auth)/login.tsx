import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { AuthFlowManager } from '@/lib/auth-flow-manager';
import { Eye, EyeOff } from "lucide-react-native";
import PasswordToggle from '@/components/password-visibility';

const Login = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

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
  });

  const email = watch('email');

  const onSubmit = async (data: { email: string; password: string }) => {
    if (!AuthFlowManager.validateEmail(data.email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    try {
      setLoading(true);

      const result = await AuthFlowManager.handleLogin(data.email, data.password);

      if (!result.success) {
        if (result.nextStep === 'verify_email') {
          Alert.alert(
            'Email Verification Required',
            result.message,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Verify Now',
                onPress: () => router.push({
                  pathname: '/(auth)/verify-otp',
                  params: result.params
                })
              }
            ]
          );
        } else {
          Alert.alert('Login Failed', result.message);
        }
        return;
      }

      // Success - navigate to dashboard
      switch (result.nextStep) {
        case 'dashboard':
          router.replace('/(dashboard)/home');
          break;
        default:
          Alert.alert('Login Successful', result.message);
          router.replace('/(dashboard)/home');
      }

    } catch (err: any) {
      Alert.alert('Unexpected Error', err.message || 'Something went wrong');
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
          className="w-full h-64 justify-center items-center"
          resizeMode="contain">
        </ImageBackground>

        <Text className="text-center text-3xl font-bold mb-2">Welcome Back</Text>
        <Text className="text-center text-gray-600 mb-6">Sign in to your account</Text>

        <View className="mb-3">
          {/* Email */}
          <Text className="text-base mb-2 mt-4 font-medium">Enter your email</Text>
          <View className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14">
            <Controller
              control={control}
              name="email"
              rules={{
                required: 'Email is required',
                validate: (value) =>
                  AuthFlowManager.validateEmail(value) || 'Invalid email format',
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="flex-1"
                  keyboardType="email-address"
                  placeholder="Enter your email"
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                  autoComplete="email"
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
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  value={value}
                  onChangeText={onChange}
                  autoCapitalize="none"
                  autoComplete="password"
                />
              )}
            />
            <PasswordToggle
              showPassword={showPassword}
              setShowPassword={setShowPassword}
            />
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
              Forgot password?
            </Link>
          </TouchableOpacity>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          className={`flex justify-center rounded-2xl items-center my-8 h-14 ${loading ? 'bg-gray-400' : 'bg-black'
            }`}
          onPress={handleSubmit(onSubmit)}
          disabled={loading}>
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-lg">Login</Text>
          )}
        </TouchableOpacity>

        {/* Signup Link */}
        <View className="flex-row justify-center items-center mb-4">
          <Text className="text-gray-500">Don't have an account? </Text>
          <Link href="/(auth)/register" className="font-bold text-black">
            Sign Up
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Login;