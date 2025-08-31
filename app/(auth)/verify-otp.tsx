import { supabase } from '@/lib/supabase';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ImageBackground } from 'react-native';

export default function VerifyOtp() {
    const router = useRouter();
    const { email } = useLocalSearchParams(); // 👈 get email from ForgotPassword
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);

    const handleVerify = async () => {
        try {
            setLoading(true);
            const { error } = await supabase.auth.verifyOtp({
                email: email as string,
                token: otp,
                type: 'email',
            });

            if (error) {
                Alert.alert('Error', error.message);
            } else {
                Alert.alert('Success', 'OTP verified');
                router.replace({
                    pathname: "/(auth)/update-password",
                    params: { email },
                });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <View className="flex-1 justify-center items-center p-4 bg-white">
            <ImageBackground
                source={require('../../assets/images/enter-otp.png')}
                className="w-full h-64 justify-center items-center"
                resizeMode="contain">
                <Text className="text-white text-xl font-bold">ABC</Text>
            </ImageBackground>
            <Text className="text-2xl font-bold mb-4">Verify OTP</Text>
            <TextInput
                // className="border w-full p-3 rounded mb-4"
                className="flex-row items-center border border-gray-300 rounded-2xl px-3 h-14 w-full my-8"
                placeholder="Enter 6-digit OTP"
                keyboardType="numeric"
                value={otp}
                onChangeText={setOtp}
            />
            <TouchableOpacity
                className="bg-black flex justify-center rounded-2xl items-center my-8 h-14 w-full"
                onPress={handleVerify}
                disabled={loading}>
                <Text className="text-white font-semibold">
                    {loading ? 'Loading...' : 'Login'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}
