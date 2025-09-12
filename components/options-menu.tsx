import React, { useEffect, useRef } from "react";
import {
    View,
    TouchableOpacity,
    Text,
    Modal,
    TouchableWithoutFeedback,
    Animated,
    Dimensions,
    Platform,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export type DropdownMenuProps = {
    visible: boolean;
    onClose: () => void;
    anchorPosition?: { x: number; y: number };
    children: React.ReactNode;
};

export type DropdownMenuItemProps = {
    label: string;
    onPress?: () => void;
    
    danger?: boolean;
    disabled?: boolean;
};

export const DropdownMenuItem = ({
    label,
    onPress,
    danger,
    disabled,
}: DropdownMenuItemProps) => {
    return (
        <TouchableOpacity
            disabled={disabled}
            onPress={onPress}
            className={`px-4 py-3 ${disabled
                    ? "opacity-40"
                    : danger
                        ? "active:bg-red-50"
                        : "active:bg-gray-50"
                }`}
        >
            <Text
                className={`font-medium ${danger ? "text-red-600" : "text-gray-800"
                    }`}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
};

export const DropdownMenuSeparator = () => (
    <View className="h-px bg-gray-200 mx-1" />
);

export const DropdownMenuLabel = ({ children }: { children: string }) => (
    <View className="px-4 py-2">
        <Text className="text-xs uppercase text-gray-500">{children}</Text>
    </View>
);

const DropdownMenu = ({
    visible,
    onClose,
    anchorPosition = { x: 0, y: 0 },
    children,
}: DropdownMenuProps) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 150,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 150,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 100,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 0.95,
                    duration: 100,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    const getMenuPosition = () => {
        const menuWidth = 180;
        const menuHeight = 200; // adjust if dynamic
        const padding = 16;

        let left = anchorPosition.x;
        let top = anchorPosition.y;

        if (left + menuWidth > screenWidth - padding) {
            left = screenWidth - menuWidth - padding;
        }
        if (left < padding) {
            left = padding;
        }

        if (top + menuHeight > screenHeight - padding) {
            top = screenHeight - menuHeight - padding;
        }
        if (top < padding) {
            top = padding;
        }

        return { left, top };
    };

    const menuPosition = getMenuPosition();

    if (!visible) return null;

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View className="flex-1 bg-black/20">
                    <TouchableWithoutFeedback>
                        <Animated.View
                            style={{
                                position: "absolute",
                                left: menuPosition.left,
                                top: menuPosition.top,
                                opacity: fadeAnim,
                                transform: [{ scale: scaleAnim }],
                            }}
                            className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden"
                        >
                            {children}
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
};

export default DropdownMenu;
