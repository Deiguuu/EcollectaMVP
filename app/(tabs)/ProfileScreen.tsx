import React, { useEffect, useRef, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Dimensions,
    Image,
    Platform,
    StatusBar,
    TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Datos de ejemplo (ahora cargados dinámicamente)
interface UserData {
    name: string;
    avatar: string;
    treesScanned: number;
    totalTrees: number;
    hoursPlayed: number;
    level: number;
    experience: number;
}

export default function ProfileScreen() {
    const { userName, team } = useLocalSearchParams(); // Usando useLocalSearchParams
    const [userData, setUserData] = useState<UserData | null>(null);

    const avatarScale = useRef(new Animated.Value(0)).current;
    const treesAnim = useRef(new Animated.Value(0)).current;
    const hoursAnim = useRef(new Animated.Value(0)).current;
    const levelAnim = useRef(new Animated.Value(0)).current;
    const expAnim = useRef(new Animated.Value(0)).current;

    const widgetAnims = [
        useRef(new Animated.Value(0)).current,
        useRef(new Animated.Value(0)).current,
        useRef(new Animated.Value(0)).current,
        useRef(new Animated.Value(0)).current,
    ];

    const iconAnims = [
        useRef(new Animated.Value(1)).current,
        useRef(new Animated.Value(1)).current,
        useRef(new Animated.Value(1)).current,
        useRef(new Animated.Value(1)).current,
    ];

    // Simula la carga de datos
    useEffect(() => {
        if (userName && team) {
            const data: UserData = {
                name: userName as string,
                avatar: "https://i.pravatar.cc/300", // Usar un avatar de ejemplo
                treesScanned: Math.floor(Math.random() * 20),
                totalTrees: 50,
                hoursPlayed: Math.floor(Math.random() * 100),
                level: Math.floor(Math.random() * 20),
                experience: Math.floor(Math.random() * 5000),
            };
            setUserData(data);

            // Animaciones cuando los datos estén disponibles
            Animated.spring(avatarScale, { toValue: 1, useNativeDriver: true, friction: 5 }).start();

            Animated.stagger(
                180,
                widgetAnims.map((anim) =>
                    Animated.timing(anim, { toValue: 1, duration: 400, useNativeDriver: true })
                )
            ).start(() => {
                // Contadores animados
                Animated.timing(treesAnim, {
                    toValue: data.treesScanned,
                    duration: 1000,
                    useNativeDriver: false,
                }).start(() => animateIcon(iconAnims[0]));

                Animated.timing(hoursAnim, {
                    toValue: data.hoursPlayed,
                    duration: 1200,
                    useNativeDriver: false,
                }).start(() => animateIcon(iconAnims[1]));

                Animated.timing(levelAnim, {
                    toValue: data.level,
                    duration: 1000,
                    useNativeDriver: false,
                }).start(() => animateIcon(iconAnims[2]));

                Animated.timing(expAnim, {
                    toValue: data.experience,
                    duration: 1400,
                    useNativeDriver: false,
                }).start(() => animateIcon(iconAnims[3]));
            });
        }
    }, [userName, team]);

    const animateIcon = (anim: Animated.Value) => {
        Animated.sequence([
            Animated.spring(anim, { toValue: 1.1, useNativeDriver: true, friction: 3 }),
            Animated.spring(anim, { toValue: 1, useNativeDriver: true, friction: 3 }),
        ]).start();
    };

    if (!userData) {
        // Agregar pantalla de carga o mensaje de error si los datos no están disponibles
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.userName}>Cargando datos...</Text>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Avatar */}
            <Animated.View style={[styles.avatarContainer, { transform: [{ scale: avatarScale }] }]}>
                <Image source={{ uri: userData.avatar }} style={styles.avatar} />
            </Animated.View>

            {/* Nombre */}
            <Text style={styles.userName}>{userData.name}</Text>

            {/* Grid de widgets */}
            <View style={styles.gridContainer}>
                <AnimatedWidget
                    label="Árboles Escaneados"
                    value={treesAnim}
                    suffix={`/${userData.totalTrees}`}
                    icon="leaf"
                    iconAnim={iconAnims[0]}
                    animValue={widgetAnims[0]}
                />
                <AnimatedWidget
                    label="Horas Jugadas"
                    value={hoursAnim}
                    suffix=" h"
                    icon="time"
                    iconAnim={iconAnims[1]}
                    animValue={widgetAnims[1]}
                />
                <AnimatedWidget
                    label="Nivel"
                    value={levelAnim}
                    icon="star"
                    iconAnim={iconAnims[2]}
                    animValue={widgetAnims[2]}
                />
                <AnimatedWidget
                    label="Experiencia"
                    value={expAnim}
                    suffix=" XP"
                    icon="bar-chart"
                    iconAnim={iconAnims[3]}
                    animValue={widgetAnims[3]}
                />
            </View>
        </SafeAreaView>
    );
}

// Widget con animación de aparición, contador y microinteracción al tocar
function AnimatedWidget({
    label,
    value,
    suffix = "",
    icon,
    iconAnim,
    animValue,
}: {
    label: string;
    value: Animated.Value;
    suffix?: string;
    icon: string;
    iconAnim: Animated.Value;
    animValue: Animated.Value;
}) {
    const [displayNumber, setDisplayNumber] = useState(0);
    const touchAnim = useRef(new Animated.Value(1)).current; // microinteracción

    useEffect(() => {
        const listener = value.addListener(({ value }) => setDisplayNumber(Math.floor(value)));
        return () => value.removeListener(listener);
    }, [value]);

    // Tipo correcto para el mapa de iconos
    const iconMap: Record<string, "leaf-outline" | "time-outline" | "star-outline" | "bar-chart-outline"> = {
        leaf: "leaf-outline",
        time: "time-outline",
        star: "star-outline",
        "bar-chart": "bar-chart-outline",
    };
    const iconName = iconMap[icon] || "ellipse-outline";

    const translateY = animValue.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
    const opacity = animValue;

    const handlePressIn = () => {
        Animated.spring(touchAnim, { toValue: 0.95, useNativeDriver: true, friction: 3 }).start();
    };

    const handlePressOut = () => {
        Animated.spring(touchAnim, { toValue: 1, useNativeDriver: true, friction: 3 }).start();
    };

    return (
        <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut}>
            <Animated.View
                style={[styles.widget, { transform: [{ translateY }, { scale: touchAnim }], opacity }]}>
                <Animated.View style={{ transform: [{ scale: iconAnim }] }}>
                    <Ionicons
                        name={iconName}
                        size={28}
                        color="#111827"
                        style={{ marginBottom: 8 }}
                    />
                </Animated.View>
                <Text style={styles.widgetValue}>
                    {displayNumber}
                    {suffix}
                </Text>
                <Text style={styles.widgetLabel}>{label}</Text>
            </Animated.View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8F8F8",
        alignItems: "center",
        justifyContent: "flex-start",
        paddingTop: Platform.OS === "ios" ? 80 : StatusBar.currentHeight ?? 20, // Valor predeterminado en caso de undefined
    },
    avatarContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        overflow: "hidden",
        borderWidth: 1.5,
        borderColor: "#E5E7EB",
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        marginBottom: 16,
    },
    avatar: { width: "100%", height: "100%" },
    userName: {
        fontSize: 24,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 24,
        textAlign: "center",
    },
    gridContainer: {
        width: SCREEN_WIDTH - 40,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    widget: {
        width: (SCREEN_WIDTH - 60) / 2,
        height: (SCREEN_WIDTH - 60) / 2,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
        backgroundColor: "#FFFFFF",
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
    },
    widgetLabel: {
        fontSize: 13,
        color: "#6B7280",
        textAlign: "center",
        marginTop: 4,
    },
    widgetValue: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
        textAlign: "center",
    },
});
