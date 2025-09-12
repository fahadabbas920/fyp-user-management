import React from "react";
import { TouchableOpacity } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";

type PasswordToggleProps = {
    showPassword: boolean;
    setShowPassword: (value: boolean) => void;
};

export default function PasswordToggle({
    showPassword,
    setShowPassword,
}: PasswordToggleProps) {
    return (
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? (
                <EyeOff size={22} color="#555" />
            ) : (
                <Eye size={22} color="#555" />
            )}
        </TouchableOpacity>
    );
}
