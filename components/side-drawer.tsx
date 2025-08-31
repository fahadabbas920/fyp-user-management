import React from "react";
import { View, Text, TouchableOpacity, Modal, Animated, Dimensions } from "react-native";

interface DrawerProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    children?: React.ReactNode;
    onSave?: () => void;
}

const { width } = Dimensions.get("window");

const SideDrawer: React.FC<DrawerProps> = ({
    visible,
    onClose,
    title = "Drawer",
    children,
    onSave,
}) => {
    const translateX = React.useRef(new Animated.Value(width)).current;

    React.useEffect(() => {
        if (visible) {
            Animated.timing(translateX, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(translateX, {
                toValue: width,
                duration: 250,
                useNativeDriver: true,
            }).start();
        }
    }, [translateX, visible]);

    return (
        <Modal transparent visible={visible} animationType="none">
            {/* Background Overlay */}
            <TouchableOpacity
                activeOpacity={1}
                onPress={onClose}
                style={{
                    flex: 1,
                    backgroundColor: "rgba(0,0,0,0.3)",
                }}
            />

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
                    padding: 20,
                    transform: [{ translateX }],
                }}
            >
                {/* Header */}
                <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 20, fontWeight: "bold" }}>{title}</Text>
                </View>

                {/* Content */}
                <View style={{ flex: 1 }}>{children}</View>

                {/* Footer */}
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
                    <TouchableOpacity
                        style={{
                            flex: 1,
                            padding: 15,
                            backgroundColor: "#f3f3f3",
                            borderRadius: 10,
                            marginRight: 10,
                            alignItems: "center",
                        }}
                        onPress={onClose}
                    >
                        <Text style={{ fontWeight: "600" }}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={{
                            flex: 1,
                            padding: 15,
                            backgroundColor: "black",
                            borderRadius: 10,
                            alignItems: "center",
                        }}
                        onPress={onSave}
                    >
                        <Text style={{ color: "white", fontWeight: "600" }}>Save</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Modal>
    );
};

export default SideDrawer;
