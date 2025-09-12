import React from "react";
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions, ActivityIndicator } from "react-native";

interface DrawerProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    children?: React.ReactNode;
    onSave?: () => void;
    loading?: boolean
}

const { width } = Dimensions.get("window");

const SideDrawer: React.FC<DrawerProps> = ({
    visible,
    onClose,
    title = "Drawer",
    children,
    onSave,
    loading
}) => {
    const translateX = React.useRef(new Animated.Value(width)).current;
    const opacity = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(translateX, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(translateX, {
                    toValue: width,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(opacity, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [translateX, opacity, visible]);

    return (
        <Modal transparent visible={visible} animationType="none">
            <View style={{ flex: 1 }}>
                {/* Background Overlay */}
                <Animated.View
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: "rgba(0,0,0,0.5)",
                        opacity,
                    }}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={onClose}
                        style={{ flex: 1 }}
                    />
                </Animated.View>

                {/* Drawer */}
                <Animated.View
                    style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        bottom: 0,
                        width: width * 0.85,
                        backgroundColor: "white",
                        borderTopLeftRadius: 20,
                        borderBottomLeftRadius: 20,
                        elevation: 10,
                        shadowColor: "#000",
                        shadowOffset: {
                            width: -2,
                            height: 0,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 3.84,
                        transform: [{ translateX }],
                    }}
                >
                    <View style={{ flex: 1, padding: 20 }}>
                        {/* Header */}
                        <View style={{ marginBottom: 20, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: "#f0f0f0" }}>
                            <Text style={{ fontSize: 20, fontWeight: "bold", color: "#1a1a1a" }}>
                                {title}
                            </Text>
                        </View>

                        {/* Content - Scrollable area */}
                        <View style={{ flex: 1, marginBottom: 20 }}>
                            {children}
                        </View>

                        {/* Footer - Fixed at bottom */}
                        <View style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            paddingTop: 15,
                            borderTopWidth: 1,
                            borderTopColor: "#f0f0f0",
                        }}>
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    paddingVertical: 15,
                                    paddingHorizontal: 20,
                                    backgroundColor: "#f8f8f8",
                                    borderRadius: 8,
                                    marginRight: 10,
                                    alignItems: "center",
                                }}
                                disabled={loading}
                                onPress={onClose}
                            >
                                <Text style={{ fontWeight: "600", color: "#666" }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    paddingVertical: 15,
                                    paddingHorizontal: 20,
                                    backgroundColor: "#000",
                                    borderRadius: 8,
                                    alignItems: "center",
                                }}
                                onPress={onSave}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={{ color: "white", fontWeight: "600" }}>Save</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

export default SideDrawer;