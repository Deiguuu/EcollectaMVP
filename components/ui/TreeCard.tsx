// components/ui/TreeCard.tsx
import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableWithoutFeedback,
    Animated,
    Easing,
    Modal,
    Dimensions,
    ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

export type Tree = {
    name: string;
    image: string;
    location: string;
    type?: string;
    rarity?: string;
    description?: string;
    captured: boolean;
};

type TreeCardProps = {
    tree: Tree;
    onPress?: () => void;
    onPressIn?: () => void;
    onPressOut?: () => void;
};

export default function TreeCard({ tree }: TreeCardProps) {
    const glowAnim = useRef(new Animated.Value(0)).current;
    const [modalVisible, setModalVisible] = useState(false);

    // Animación de "glow" si el árbol está capturado
    useEffect(() => {
        if (tree.captured) {
            const pulse = Animated.loop(
                Animated.sequence([
                    Animated.timing(glowAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                        easing: Easing.inOut(Easing.quad),
                    }),
                    Animated.timing(glowAnim, {
                        toValue: 0,
                        duration: 800,
                        useNativeDriver: true,
                        easing: Easing.inOut(Easing.quad),
                    }),
                ])
            );
            pulse.start();
            return () => pulse.stop();
        }
    }, [tree.captured]);

    const glowScale = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.4] });
    const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.5] });

    const handlePressIn = () => setModalVisible(true);
    const handlePressOut = () => setModalVisible(false);

    const handleTouchOutside = () => setModalVisible(false); // Cierra el modal al tocar fuera

    return (
        <>
            <TouchableWithoutFeedback onPress={() => { }} onPressIn={handlePressIn} onPressOut={handlePressOut}>
                <View style={styles.card}>
                    <Image source={{ uri: tree.image }} style={styles.cardImage} />
                    {tree.captured && (
                        <Animated.View
                            style={[styles.glowOverlay, { transform: [{ scale: glowScale }], opacity: glowOpacity }]}
                        />
                    )}
                    <View style={styles.cardBody}>
                        <Text style={styles.cardTitle}>{tree.name}</Text>
                        <Text style={styles.cardSubtitle}>{tree.location}</Text>
                        <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(tree.rarity) }]}>
                            <Text style={styles.rarityText}>{tree.rarity || 'Común'}</Text>
                        </View>
                    </View>
                </View>
            </TouchableWithoutFeedback>

            {modalVisible && (
                <Modal transparent animationType="fade" visible={modalVisible}>
                    <TouchableWithoutFeedback onPress={handleTouchOutside}>
                        <BlurView intensity={80} style={styles.blurContainer}>
                            <View style={styles.modalCard}>
                                <ScrollView>
                                    <Image source={{ uri: tree.image }} style={styles.modalImage} />
                                    <Text style={styles.modalTitle}>{tree.name}</Text>
                                    <Text style={styles.modalSubtitle}>{tree.location}</Text>
                                    <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(tree.rarity) }]}>
                                        <Text style={styles.rarityText}>{tree.rarity || 'Común'}</Text>
                                    </View>
                                    {tree.type && (
                                        <>
                                            <Text style={styles.infoTitle}>Tipo:</Text>
                                            <Text style={styles.infoText}>{tree.type}</Text>
                                        </>
                                    )}
                                    {tree.description && (
                                        <>
                                            <Text style={styles.infoTitle}>Descripción:</Text>
                                            <Text style={styles.infoText}>{tree.description}</Text>
                                        </>
                                    )}
                                </ScrollView>
                            </View>
                        </BlurView>
                    </TouchableWithoutFeedback>
                </Modal>
            )}
        </>
    );
}

const getRarityColor = (rarity?: string) => {
    switch (rarity?.toLowerCase()) {
        case 'raro':
            return '#2a9d8f';
        case 'épico':
            return '#e76f51';
        case 'legendario':
            return '#9b5de5';
        default:
            return '#778599';
    }
};

const CARD_WIDTH = 180;
const CARD_HEIGHT = CARD_WIDTH * 1.3;

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        borderRadius: 16,
        backgroundColor: '#fff',
        marginHorizontal: 12,
        marginVertical: 6,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 10,
        elevation: 3,
        overflow: 'hidden',
    },
    cardImage: { width: '100%', height: '55%', borderTopLeftRadius: 16, borderTopRightRadius: 16 },
    glowOverlay: {
        position: 'absolute',
        top: '10%',
        left: '10%',
        width: CARD_WIDTH * 0.8,
        height: CARD_HEIGHT * 0.5,
        borderRadius: 16,
        backgroundColor: '#2a9d8f',
    },
    cardBody: { padding: 8 },
    cardTitle: { fontSize: 16, fontWeight: '700', color: '#121a26' },
    cardSubtitle: { fontSize: 13, fontWeight: '500', color: '#555', marginTop: 2 },
    rarityBadge: {
        minWidth: 60,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 12,
        alignSelf: 'flex-start',
        marginTop: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rarityText: { fontSize: 10, fontWeight: '700', color: '#fff', textAlign: 'center' },
    blurContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    modalCard: {
        width: width * 0.85,
        maxHeight: height * 0.75,
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 12,
        elevation: 5,
    },
    modalImage: { width: '100%', height: 200, borderRadius: 16, marginBottom: 12 },
    modalTitle: { fontSize: 20, fontWeight: '700', color: '#121a26' },
    modalSubtitle: { fontSize: 14, fontWeight: '500', color: '#555', marginBottom: 8 },
    infoTitle: { fontSize: 12, fontWeight: '700', color: '#121a26', marginTop: 8, marginBottom: 2 },
    infoText: { fontSize: 12, color: '#555', lineHeight: 16 },
});
