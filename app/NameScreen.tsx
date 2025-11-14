// app/(tabs)/NameScreen.tsx
import React, { useRef, useEffect, useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Animated,
    Dimensions,
    Easing,
    KeyboardAvoidingView,
    Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFonts, Poppins_700Bold } from "@expo-google-fonts/poppins";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";

const { width, height } = Dimensions.get("window");
const leafEmojis = ["🍃", "🍂", "🍁"];

type Leaf = {
    startX: number;
    x: Animated.Value;
    y: Animated.Value;
    rotate: Animated.Value;
    size: number;
    duration: number;
    emoji: string;
};

const generateLeaves = (count = 15): Leaf[] =>
    Array.from({ length: count }).map(() => ({
        startX: Math.random() * width,
        x: new Animated.Value(Math.random() * width),
        y: new Animated.Value(Math.random() * -height),
        rotate: new Animated.Value(Math.random() * 360),
        size: 16 + Math.random() * 18,
        duration: 12000 + Math.random() * 6000,
        emoji: leafEmojis[Math.floor(Math.random() * leafEmojis.length)],
    }));

const TEAMS = [
    { name: "Verde", color: "#4CAF50" },
    { name: "Azul", color: "#2196F3" },
    { name: "Blanco", color: "#FFFFFF" },
];

export default function NameScreen() {
    const [name, setName] = useState<string>("");
    const [showTeamSelector, setShowTeamSelector] = useState(false);
    const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
    const [showWelcome, setShowWelcome] = useState(false);

    const fadeModal = useRef(new Animated.Value(1)).current;
    const fadeTeam = useRef(new Animated.Value(0)).current;
    const fadeWelcome = useRef(new Animated.Value(0)).current;
    const scaleWelcome = useRef(new Animated.Value(0.8)).current;
    const leaves = useRef<Leaf[]>(generateLeaves()).current;

    const [fontsLoaded] = useFonts({ Poppins_700Bold });
    const router = useRouter();

    useFocusEffect(
        React.useCallback(() => {
            return () => { };
        }, [])
    );

    useEffect(() => {
        const animations = leaves.map((leaf) => {
            const fallAnimation = Animated.loop(
                Animated.parallel([
                    Animated.sequence([
                        Animated.timing(leaf.y, {
                            toValue: height + 50,
                            duration: leaf.duration,
                            easing: Easing.linear,
                            useNativeDriver: true,
                        }),
                        Animated.timing(leaf.y, { toValue: -50, duration: 0, useNativeDriver: true }),
                    ]),
                    Animated.loop(
                        Animated.sequence([
                            Animated.timing(leaf.x, {
                                toValue: leaf.startX + 60,
                                duration: 4000 + Math.random() * 3000,
                                easing: Easing.inOut(Easing.sin),
                                useNativeDriver: true,
                            }),
                            Animated.timing(leaf.x, {
                                toValue: leaf.startX - 60,
                                duration: 4000 + Math.random() * 3000,
                                easing: Easing.inOut(Easing.sin),
                                useNativeDriver: true,
                            }),
                        ])
                    ),
                    Animated.loop(
                        Animated.timing(leaf.rotate, {
                            toValue: 360,
                            duration: 9000 + Math.random() * 4000,
                            easing: Easing.linear,
                            useNativeDriver: true,
                        })
                    ),
                ])
            );
            fallAnimation.start();
            return fallAnimation;
        });
        return () => animations.forEach((a) => a.stop());
    }, []);

    if (!fontsLoaded) return null;

    const handleContinue = async () => {
        if (!name.trim()) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }
        await Haptics.selectionAsync();

        Animated.timing(fadeModal, {
            toValue: 0,
            duration: 500,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        }).start(() => {
            setShowTeamSelector(true);
            Animated.timing(fadeTeam, { toValue: 1, duration: 500, useNativeDriver: true }).start();
        });
    };

    const selectTeam = async (team: string) => {
        await Haptics.selectionAsync();
        setSelectedTeam(team);

        Animated.timing(fadeTeam, { toValue: 0, duration: 500, useNativeDriver: true }).start(() => {
            setShowTeamSelector(false);
            setShowWelcome(true);

            Animated.parallel([
                Animated.timing(fadeWelcome, { toValue: 1, duration: 800, useNativeDriver: true }),
                Animated.spring(scaleWelcome, { toValue: 1, friction: 5, tension: 100, useNativeDriver: true }),
            ]).start(() => {
                setTimeout(() => {
                    Animated.timing(fadeWelcome, { toValue: 0, duration: 600, useNativeDriver: true }).start(() => {
                        // Enviar datos a home usando router con params
                        router.replace({
                            pathname: "/home",
                            params: {
                                userName: name.trim(),
                                team: selectedTeam,
                            },
                        });
                    });
                }, 2000);
            });
        });
    };

    return (
        <LinearGradient colors={["#E8F5E9", "#C8E6C9"]} style={styles.container}>
            {leaves.map((leaf, index) => (
                <Animated.View
                    key={index}
                    style={{
                        position: "absolute",
                        transform: [
                            { translateX: leaf.x },
                            { translateY: leaf.y },
                            { rotate: leaf.rotate.interpolate({ inputRange: [0, 360], outputRange: ["0deg", "360deg"] }) },
                        ],
                    }}
                >
                    <Text style={{ fontSize: leaf.size, opacity: Math.random() * 0.8 + 0.2 }}>{leaf.emoji}</Text>
                </Animated.View>
            ))}

            <SafeAreaView style={styles.content}>
                {!showTeamSelector && !showWelcome && (
                    <Animated.View style={[styles.card, { opacity: fadeModal, transform: [{ scale: fadeModal }] }]}>
                        <Text style={[styles.title, { fontFamily: "Poppins_700Bold" }]}>¿Cómo te llamas?</Text>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === "ios" ? "padding" : undefined}
                            style={{ width: "100%", alignItems: "center" }}
                        >
                            <TextInput
                                style={styles.input}
                                placeholder="Escribe tu nombre..."
                                placeholderTextColor="#888"
                                value={name}
                                onChangeText={setName}
                            />
                            <TouchableOpacity activeOpacity={0.85} style={styles.button} onPress={handleContinue}>
                                <Text style={styles.buttonText}>Continuar</Text>
                            </TouchableOpacity>
                        </KeyboardAvoidingView>
                    </Animated.View>
                )}

                {showTeamSelector && (
                    <Animated.View style={[styles.teamCard, { opacity: fadeTeam, transform: [{ scale: fadeTeam }] }]}>
                        <Text style={[styles.title, { fontFamily: "Poppins_700Bold", color: "#2E7D32", marginBottom: 15 }]}>
                            Elige tu equipo
                        </Text>

                        <View style={styles.teamList}>
                            {TEAMS.map((team) => (
                                <TouchableOpacity
                                    key={team.name}
                                    style={[styles.teamBar, { backgroundColor: team.color }]}
                                    activeOpacity={0.85}
                                    onPress={() => selectTeam(team.name)}
                                >
                                    <Text style={styles.teamBarText}>{team.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </Animated.View>
                )}

                {showWelcome && (
                    <Animated.View style={{ alignItems: "center", opacity: fadeWelcome, transform: [{ scale: scaleWelcome }] }}>
                        <Text style={[styles.welcomeText, { fontFamily: "Poppins_700Bold" }]}>
                            Hola {name.trim()} 🌿
                        </Text>
                        <Text style={[styles.subText, { color: TEAMS.find((t) => t.name === selectedTeam)?.color }]}>
                            Bienvenido al equipo {selectedTeam}.
                        </Text>
                    </Animated.View>
                )}
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    content: { flex: 1, justifyContent: "center", alignItems: "center" },
    card: {
        backgroundColor: "#fff",
        borderRadius: 25,
        paddingVertical: 40,
        paddingHorizontal: 30,
        width: "80%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 4,
    },
    title: { fontSize: 26, color: "#2E7D32", marginBottom: 25 },
    input: {
        backgroundColor: "#F4F4F4",
        borderRadius: 15,
        width: "100%",
        height: 50,
        paddingHorizontal: 15,
        fontSize: 16,
        color: "#333",
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#E0E0E0",
    },
    button: {
        backgroundColor: "#2E7D32",
        borderRadius: 25,
        width: "100%",
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        elevation: 4,
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

    teamCard: {
        backgroundColor: "#fff",
        borderRadius: 25,
        paddingVertical: 30,
        paddingHorizontal: 20,
        width: "90%",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 8,
        overflow: "hidden",
    },
    teamList: {
        marginTop: 20,
        width: "100%",
        justifyContent: "space-between",
    },
    teamBar: {
        width: "100%",
        height: 70,
        borderRadius: 20,
        marginVertical: 10,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
        overflow: "hidden",
    },
    teamBarText: {
        color: "#fff",
        fontSize: 22,
        fontWeight: "bold",
        textShadowColor: "rgba(0,0,0,0.25)",
        textShadowOffset: { width: 2, height: 2 },
        textShadowRadius: 4,
    },

    welcomeText: { fontSize: 32, color: "#2E7D32", marginBottom: 10 },
    subText: { fontSize: 20 },
});
