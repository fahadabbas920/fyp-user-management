import React from "react";
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions, ActivityIndicator, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { Home, Users, FileText, DollarSign, CheckSquare, Bell, User, X, TrendingUp } from "lucide-react-native";

interface DrawerProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    children?: React.ReactNode;
    onSave?: () => void;
    loading?: boolean;
}

const { width } = Dimensions.get("window");

const NAVIGATION_ITEMS = [
    { label: "Dashboard", route: "/home", icon: Home, color: "#14b8a6" },
    { label: "Clients", route: "/client", icon: Users, color: "#14b8a6" },
    { label: "Policies", route: "/policy", icon: FileText, color: "#0d9488" },
    { label: "Payments", route: "/payment", icon: DollarSign, color: "#2dd4bf" },
    { label: "Tasks", route: "/task", icon: CheckSquare, color: "#5eead4" },
    { label: "Reminders", route: "/reminder", icon: Bell, color: "#14b8a6" },
    { label: "Performance", route: "/performance", icon: TrendingUp, color: "#0d9488" },
    { label: "Profile", route: "/profile", icon: User, color: "#0d9488" },
];

const SideDrawer: React.FC<DrawerProps> = ({
    visible,
    onClose,
    title = "Drawer",
    children,
    onSave,
    loading
}) => {
    const router = useRouter();
    const translateX = React.useRef(new Animated.Value(width)).current;
    const opacity = React.useRef(new Animated.Value(0)).current;

    const handleNavigation = (route: string) => {
        onClose();
        setTimeout(() => {
            router.push(route as any);
        }, 300);
    };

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
                    {/* Teal Header */}
                    <View style={{
                        backgroundColor: "#14b8a6",
                        paddingTop: 50,
                        paddingBottom: 20,
                        paddingHorizontal: 20,
                        borderTopLeftRadius: 20,
                    }}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                            <Text style={{ fontSize: 24, fontWeight: "bold", color: "white" }}>
                                {title}
                            </Text>
                            <TouchableOpacity
                                onPress={onClose}
                                style={{ padding: 8 }}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <X size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                        <Text style={{ color: "rgba(255,255,255,0.8)", fontSize: 14 }}>
                            Fill in the details below
                        </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                        {/* Content - Scrollable area */}
                        <ScrollView style={{ flex: 1, paddingHorizontal: 20, paddingTop: 20 }}>
                            {children}
                        </ScrollView>

                        {/* Quick Navigation Section */}
                        <View style={{
                            borderTopWidth: 1,
                            borderTopColor: "#e5e7eb",
                            paddingHorizontal: 20,
                            paddingVertical: 15,
                            backgroundColor: "#f9fafb"
                        }}>
                            <Text style={{ fontSize: 12, fontWeight: "600", color: "#6b7280", marginBottom: 10, textTransform: "uppercase" }}>
                                Quick Navigation
                            </Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                <View style={{ flexDirection: "row", gap: 10 }}>
                                    {NAVIGATION_ITEMS.map((item) => (
                                        <TouchableOpacity
                                            key={item.route}
                                            onPress={() => handleNavigation(item.route)}
                                            style={{
                                                backgroundColor: "white",
                                                paddingVertical: 10,
                                                paddingHorizontal: 15,
                                                borderRadius: 12,
                                                flexDirection: "row",
                                                alignItems: "center",
                                                gap: 8,
                                                borderWidth: 1,
                                                borderColor: "#e5e7eb",
                                            }}
                                            activeOpacity={0.7}
                                        >
                                            <item.icon size={18} color={item.color} />
                                            <Text style={{ fontSize: 14, fontWeight: "500", color: "#374151" }}>
                                                {item.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </ScrollView>
                        </View>

                        {/* Footer - Action Buttons */}
                        <View style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            paddingHorizontal: 20,
                            paddingVertical: 20,
                            borderTopWidth: 1,
                            borderTopColor: "#e5e7eb",
                            backgroundColor: "white",
                        }}>
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    paddingVertical: 16,
                                    paddingHorizontal: 20,
                                    backgroundColor: "white",
                                    borderRadius: 12,
                                    marginRight: 10,
                                    alignItems: "center",
                                    borderWidth: 2,
                                    borderColor: "#e5e7eb",
                                }}
                                disabled={loading}
                                onPress={onClose}
                                activeOpacity={0.7}
                            >
                                <Text style={{ fontWeight: "700", color: "#6b7280", fontSize: 16 }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={{
                                    flex: 1,
                                    paddingVertical: 16,
                                    paddingHorizontal: 20,
                                    backgroundColor: "#14b8a6",
                                    borderRadius: 12,
                                    alignItems: "center",
                                    shadowColor: "#14b8a6",
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 8,
                                    elevation: 5,
                                }}
                                disabled={loading}
                                onPress={onSave}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text style={{ color: "white", fontWeight: "700", fontSize: 16 }}>Save</Text>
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