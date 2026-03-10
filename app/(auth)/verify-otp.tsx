import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    ImageBackground,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    // Dimensions
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';

// const { width } = Dimensions.get('window');

// interface OtpVerificationProps {
//     email: string;
//     type: 'email_confirmation' | 'password_reset' | 'phone_confirmation';
//     onSuccess?: () => void;
//     onResend?: () => void;
// }

const OtpVerification = () => {
    const router = useRouter();
    const { email, type } = useLocalSearchParams();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [timer, setTimer] = useState(60);
    const inputRefs = useRef<(TextInput | null)[]>([]);

    // Timer for resend functionality
    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleOtpChange = (value: string, index: number) => {
        if (value.length > 1) {
            // Handle pasted OTP
            const pastedOtp = value.slice(0, 6).split('');
            const newOtp = [...otp];
            pastedOtp.forEach((digit, i) => {
                if (index + i < 6) {
                    newOtp[index + i] = digit;
                }
            });
            setOtp(newOtp);
            // Focus on the last filled input or next empty one
            const nextIndex = Math.min(index + pastedOtp.length, 5);
            inputRefs.current[nextIndex]?.focus();
        } else {
            // Handle single digit input
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);

            // Auto-focus next input
            if (value && index < 5) {
                inputRefs.current[index + 1]?.focus();
            }
        }
    };

    const handleKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async () => {
        const otpCode = otp.join('');

        if (otpCode.length !== 6) {
            Alert.alert('Error', 'Please enter a complete 6-digit code');
            return;
        }

        try {
            setLoading(true);

            let result;
            const otpType = type as string;

            switch (otpType) {
                case 'email_confirmation':
                    result = await supabase.auth.verifyOtp({
                        email: email as string,
                        token: otpCode,
                        type: 'signup',
                    });
                    break;

                case 'password_reset':
                    result = await supabase.auth.verifyOtp({
                        email: email as string,
                        token: otpCode,
                        type: 'recovery',
                    });
                    break;

                case 'phone_confirmation':
                    result = await supabase.auth.verifyOtp({
                        phone: email as string,
                        token: otpCode,
                        type: 'sms',
                    });
                    break;

                default:
                    throw new Error('Invalid OTP type');
            }

            if (result.error) {
                Alert.alert('Verification Failed', result.error.message);
                return;
            }

            // Handle successful verification based on type
            switch (otpType) {
                case 'email_confirmation':
                    // Alert.alert(
                    //     'Email Verified!',
                    //     'Your email has been successfully verified.',
                    //     [
                    //         {
                    //             text: 'Continue to ',
                    //             onPress: () => router.replace('/(dashboard)/home')
                    //         }
                    //     ]
                    // );
                    router.replace('/(dashboard)/home')
                    break;

                case 'password_reset':
                    Alert.alert(
                        'Verification Successful!',
                        'You can now set your new password.',
                        [
                            {
                                text: 'Continue',
                                onPress: () => router.replace({
                                    pathname: '/(auth)/update-password',
                                    params: { email, verified: 'true' }
                                })
                            }
                        ]
                    );
                    break;

                case 'phone_confirmation':
                    Alert.alert(
                        'Phone Verified!',
                        'Your phone number has been successfully verified.',
                        [
                            {
                                text: 'Continue',
                                onPress: () => router.replace('/(dashboard)/home')
                            }
                        ]
                    );
                    break;
            }

        } catch (err: any) {
            Alert.alert('Error', err.message || 'Verification failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        try {
            setResending(true);
            const otpType = type as string;

            let result;
            switch (otpType) {
                case 'email_confirmation':
                    result = await supabase.auth.resend({
                        type: 'signup',
                        email: email as string,
                    });
                    break;

                case 'password_reset':
                    result = await supabase.auth.resetPasswordForEmail(email as string, {
                        redirectTo: 'insurasync://reset-password',
                    });
                    break;

                case 'phone_confirmation':
                    result = await supabase.auth.signInWithOtp({
                        phone: email as string,
                    });
                    break;

                default:
                    throw new Error('Invalid OTP type');
            }

            if (result.error) {
                Alert.alert('Error', result.error.message);
                return;
            }

            Alert.alert('Code Sent', 'A new verification code has been sent.');
            setTimer(60);
            setOtp(['', '', '', '', '', '']);
            inputRefs.current[0]?.focus();

        } catch (err: any) {
            Alert.alert('Error', err.message || 'Failed to resend code.');
        } finally {
            setResending(false);
        }
    };

    const getTitle = () => {
        switch (type) {
            case 'email_confirmation': return 'Verify Email';
            case 'password_reset': return 'Verify Reset Code';
            case 'phone_confirmation': return 'Verify Phone';
            default: return 'Verify Code';
        }
    };

    const getSubtitle = () => {
        switch (type) {
            case 'email_confirmation':
                return `We've sent a verification code to\n${email}`;
            case 'password_reset':
                return `Enter the verification code sent to\n${email}`;
            case 'phone_confirmation':
                return `We've sent a verification code to\n${email}`;
            default:
                return `Enter the verification code sent to\n${email}`;
        }
    };

    return (
        <KeyboardAvoidingView
            className="flex-1 bg-white"
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View className="flex-1 justify-center items-center p-4">
                <ImageBackground
                    source={require('../../assets/images/enter-otp.png')}
                    className="w-full h-64 justify-center items-center mb-8"
                    resizeMode="contain">
                </ImageBackground>

                <Text className="text-3xl font-bold mb-4 text-center">
                    {getTitle()}
                </Text>

                <Text className="text-gray-600 text-center mb-8 leading-6">
                    {getSubtitle()}
                </Text>

                {/* OTP Input Fields */}
                <View className="flex-row justify-center items-center mb-8" style={{ gap: 12 }}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => (inputRefs.current[index] = ref)}
                            className="w-12 h-14 border-2 border-gray-300 rounded-2xl text-center text-xl font-semibold bg-gray-50"
                            style={{
                                borderColor: digit ? '#000' : '#D1D5DB',
                                backgroundColor: digit ? '#F9FAFB' : '#F9FAFB'
                            }}
                            value={digit}
                            onChangeText={(value) => handleOtpChange(value, index)}
                            onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                            keyboardType="numeric"
                            maxLength={6}
                            selectTextOnFocus
                        />
                    ))}
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                    className="bg-black flex justify-center rounded-2xl items-center h-14 w-full mb-6"
                    onPress={handleVerify}
                    disabled={loading || otp.join('').length !== 6}>
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-semibold text-lg">
                            Verify Code
                        </Text>
                    )}
                </TouchableOpacity>

                {/* Resend Section */}
                <View className="items-center">
                    <Text className="text-gray-600 mb-2">Didn't receive the code?</Text>
                    {timer > 0 ? (
                        <Text className="text-gray-500">
                            Resend code in {timer} seconds
                        </Text>
                    ) : (
                        <TouchableOpacity onPress={handleResendOtp} disabled={resending}>
                            {resending ? (
                                <ActivityIndicator size="small" />
                            ) : (
                                <Text className="text-blue-600 font-semibold">Resend Code</Text>
                            )}
                        </TouchableOpacity>
                    )}
                </View>

                {/* Back Button */}
                <TouchableOpacity
                    className="mt-8"
                    onPress={() => router.back()}>
                    <Text className="text-gray-500">
                        Back to previous step
                    </Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
};

export default OtpVerification;