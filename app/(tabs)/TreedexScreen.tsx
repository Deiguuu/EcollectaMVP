// app/(tabs)/TreedexScreen.tsx
import React, { useState, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Animated,
    Easing,
    Image,
    UIManager,
    Platform,
    Dimensions,
    StatusBar,
    Modal,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { trees, Tree as TreeType } from "../../data/trees";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

/* --- Tipos --- */
type TreeItemProps = {
    item: TreeType;
    onPress: (tree: TreeType) => void;
};

/* --- Item de la lista --- */
const TreeItemComponent: React.FC<TreeItemProps> = ({ item, onPress }) => {
    const isCaptured = item.captured;
    const safeName = item.name || "Nombre desconocido";
    const safeId = item.id?.toString().padStart(3, "0") || "000";
    const safeImage = item.image || "default_image_url";

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={styles.cardPress}
            onPress={() => onPress(item)}
        >
            <View style={styles.row}>
                <View style={styles.avatarContainer}>
                    {isCaptured ? (
                        <Image source={{ uri: safeImage }} style={styles.avatar} resizeMode="cover" />
                    ) : (
                        <View style={styles.placeholder}>
                            <Text style={styles.placeholderText}>?</Text>
                        </View>
                    )}
                </View>
                <View style={styles.nameContainer}>
                    <Text style={[styles.name, { color: isCaptured ? "#111827" : "#9CA3AF" }]}>
                        {isCaptured ? safeName : "???"}
                    </Text>
                    <Text style={styles.idText}>#{safeId}</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#9CA3AF" />
            </View>
        </TouchableOpacity>
    );
};

/* --- Componente principal --- */
export default function TreedexScreen() {
    const [selectedTree, setSelectedTree] = useState<TreeType | null>(null);
    const modalAnim = useRef(new Animated.Value(0)).current;

    const openModal = (tree: TreeType) => {
        setSelectedTree(tree);
        Animated.timing(modalAnim, {
            toValue: 1,
            duration: 400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
        }).start();
    };

    const closeModal = () => {
        Animated.timing(modalAnim, {
            toValue: 0,
            duration: 300,
            easing: Easing.in(Easing.cubic),
            useNativeDriver: true,
        }).start(() => setSelectedTree(null));
    };

    const modalTranslateY = modalAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [SCREEN_HEIGHT, 0],
    });

    const modalScale = modalAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.95, 1],
    });

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>TreeDex</Text>
                <Text style={styles.subtitle}>Tu colección de árboles</Text>
            </View>

            <FlatList
                data={trees}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => <TreeItemComponent item={item} onPress={openModal} />}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 60 }}
            />

            {selectedTree && (
                <Modal transparent animationType="none" visible={!!selectedTree}>
                    <Animated.View style={[styles.modalBackground, { opacity: modalAnim }]} />
                    <Animated.View
                        style={[styles.modalContainer, { transform: [{ translateY: modalTranslateY }, { scale: modalScale }] }]}
                    >
                        <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 50 }}>
                            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                                <Ionicons name="close" size={28} color="#111827" />
                            </TouchableOpacity>

                            <View style={styles.modalContent}>
                                {selectedTree.image && (
                                    <Image source={{ uri: selectedTree.image }} style={styles.modalImage} />
                                )}
                                <Text style={styles.modalName}>
                                    {selectedTree.name || "Nombre desconocido"}
                                </Text>
                                <Text style={styles.modalScientific}>
                                    {selectedTree.scientificName || "Nombre científico desconocido"}
                                </Text>

                                <View style={styles.modalInfoContainer}>
                                    <View style={styles.modalInfoRow}>
                                        <Text style={styles.modalLabel}>Familia:</Text>
                                        <Text style={styles.modalValue}>
                                            {selectedTree.family || "Familia desconocida"}
                                        </Text>
                                    </View>
                                    <View style={styles.modalInfoRow}>
                                        <Text style={styles.modalLabel}>Tipo:</Text>
                                        <Text style={styles.modalValue}>
                                            {selectedTree.type || "Tipo desconocido"}
                                        </Text>
                                    </View>
                                    <View style={styles.modalInfoRow}>
                                        <Text style={styles.modalLabel}>Altura:</Text>
                                        <Text style={styles.modalValue}>
                                            {selectedTree.botanical?.height || "-"}
                                        </Text>
                                    </View>
                                    <Text style={styles.modalDesc}>
                                        {selectedTree.description || "Descripción no disponible"}
                                    </Text>
                                </View>
                            </View>
                        </ScrollView>
                    </Animated.View>
                </Modal>
            )}
        </SafeAreaView>
    );
}

/* --- Estilos --- */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F2F2F7", paddingHorizontal: 20, paddingTop: Platform.OS === "ios" ? 10 : (StatusBar.currentHeight || 0) + 10 },
    header: { marginBottom: 16, alignItems: "flex-start" },
    title: { fontSize: 36, fontWeight: "800", color: "#111827", marginBottom: 2 },
    subtitle: { fontSize: 18, color: "#6B7280", marginTop: 0 },
    cardPress: { flex: 1, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 20, backgroundColor: "#fff", marginBottom: 14, shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
    row: { flexDirection: "row", alignItems: "center" },
    avatarContainer: { width: 55, height: 55, borderRadius: 28, overflow: "hidden", backgroundColor: "#E5E7EB", borderWidth: 2, borderColor: "#D1D5DB", justifyContent: "center", alignItems: "center" },
    avatar: { width: "100%", height: "100%" },
    placeholder: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#D1D5DB" },
    placeholderText: { fontSize: 22, fontWeight: "600", color: "#6B7280" },
    nameContainer: { flex: 1, marginLeft: 12 },
    name: { fontSize: 18, fontWeight: "600" },
    idText: { fontSize: 13, color: "#9CA3AF", marginTop: 2, fontWeight: "500" },
    modalBackground: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.4)" },
    modalContainer: { position: "absolute", top: 0, left: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT, backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: "hidden" },
    closeButton: { position: "absolute", top: Platform.OS === "ios" ? 50 : 20, right: 20, zIndex: 2 },
    modalContent: { alignItems: "center" },
    modalImage: { width: 150, height: 150, borderRadius: 75, marginBottom: 16 },
    modalName: { fontSize: 28, fontWeight: "700", color: "#111827", marginBottom: 4 },
    modalScientific: { fontSize: 18, fontStyle: "italic", color: "#6B7280", marginBottom: 16 },
    modalInfoContainer: { width: "100%", paddingHorizontal: 10 },
    modalInfoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
    modalLabel: { fontSize: 16, fontWeight: "500", color: "#6B7280" },
    modalValue: { fontSize: 16, fontWeight: "600", color: "#111827" },
    modalDesc: { marginTop: 12, fontSize: 16, lineHeight: 22, color: "#4B5563" },
});
