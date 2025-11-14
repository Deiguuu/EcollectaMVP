// app/login.tsx
import React, { useEffect, useRef, useState } from "react";
import { Feather } from "@expo/vector-icons";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useFonts, Poppins_700Bold } from "@expo-google-fonts/poppins";
import { useRouter } from "expo-router";

const { width, height } = Dimensions.get("window");

const generateLeaves = (count = 20) =>
  Array.from({ length: count }).map(() => ({
    startX: Math.random() * width,
    x: new Animated.Value(Math.random() * width),
    y: new Animated.Value(Math.random() * -height),
    rotate: Math.random() * 360,
    size: 18 + Math.random() * 20,
    duration: 12000 + Math.random() * 6000,
  }));

export default function Login() {
  const leaves = useRef(generateLeaves()).current;
  const [fontsLoaded] = useFonts({ Poppins_700Bold });
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(1)).current; // para transición de salida
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    leaves.forEach((leaf) => {
      const fall = () => {
        leaf.y.setValue(-50);
        leaf.x.setValue(Math.random() * width);
        Animated.parallel([
          Animated.timing(leaf.y, {
            toValue: height + 50,
            duration: leaf.duration,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.loop(
            Animated.sequence([
              Animated.timing(leaf.x, {
                toValue: leaf.startX + 60,
                duration: 3000 + Math.random() * 2000,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
              Animated.timing(leaf.x, {
                toValue: leaf.startX - 60,
                duration: 3000 + Math.random() * 2000,
                easing: Easing.inOut(Easing.sin),
                useNativeDriver: true,
              }),
            ])
          ),
        ]).start(() => fall());
      };
      fall();
    });
  }, []);

  // Función para animación y navegación
  const navigateToNameScreen = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.replace("/NameScreen"); // redirige a NameScreen
    });
  };

  const handleLogin = () => navigateToNameScreen();
  const handleGoogleLogin = () => navigateToNameScreen();

  if (!fontsLoaded) {
    // Mostrar un indicador de carga mientras las fuentes se cargan
    return <ActivityIndicator size="large" color="#0000ff" style={{ flex: 1 }} />;
  }

  return (
    <LinearGradient colors={["#F4F3EE", "#C8E6C9"]} style={styles.container}>
      {leaves.map((leaf, index) => (
        <Animated.View
          key={index}
          style={{
            position: "absolute",
            transform: [
              { translateX: leaf.x },
              { translateY: leaf.y },
              { rotate: `${leaf.rotate}deg` },
            ],
          }}
        >
          <Text style={{ fontSize: leaf.size }}>🍃</Text>
        </Animated.View>
      ))}

      <Animated.View
        style={[styles.centerContent, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <Text style={[styles.logo, { fontFamily: "Poppins_700Bold" }]}>ecollecta.</Text>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.buttonBase, styles.googleButton]}
          onPress={handleGoogleLogin}
        >
          <Feather name="globe" size={20} color="#000" />
          <Text style={styles.googleText}>Continuar con Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.buttonBase, styles.loginButton]}
          onPress={handleLogin}
        >
          <Text style={styles.loginText}>Iniciar sesión</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContent: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: "25%",
  },
  logo: {
    fontSize: 50,
    color: "#2E7D32",
    marginBottom: 60,
    alignSelf: "flex-end",
    textShadowColor: "rgba(0,0,0,0.1)",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  buttonBase: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    elevation: 5,
    width: 270,
    height: 50,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  googleButton: {},
  googleText: { marginLeft: 8, color: "#000", fontSize: 16 },
  loginButton: {},
  loginText: { color: "#000", fontSize: 16 },
});
