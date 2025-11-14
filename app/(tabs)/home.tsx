import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeatherIcon from '@expo/vector-icons/Feather';
import { BlurView } from 'expo-blur';
import TreeCard, { Tree } from '../../components/ui/TreeCard';
import { TabContext } from './_layout';
import * as SecureStore from 'expo-secure-store';
import UserInfo from '../../components/ui/UserInfo'; // <-- Importa tu componente

const { width } = Dimensions.get('window');
const CARD_WIDTH = 180;
const CARD_HEIGHT = 234;
const SPACING = 20;

type HomeProps = {
  trees?: Tree[];
};

export default function Home({ trees = [] }: HomeProps) {
  const { setActiveTab } = useContext(TabContext);
  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [userName, setUserName] = useState<string>('Usuario');
  const scrollX = useRef(new Animated.Value(0)).current;

  const blurAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const sampleTrees: Tree[] = [
    {
      name: 'Roble Ancestral',
      image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
      location: 'Bosque Central',
      type: 'Roble',
      rarity: 'Raro',
      description: 'Un árbol majestuoso que ha visto pasar generaciones.',
      captured: true,
    },
    {
      name: 'Pino Dorado',
      image: 'https://images.unsplash.com/photo-1610878180933-1f5a7b8b34f2',
      location: 'Sierra Verde',
      type: 'Pino',
      rarity: 'Épico',
      description: 'Destaca por sus agujas doradas brillantes al sol.',
      captured: false,
    },
    {
      name: 'Ceiba Legendaria',
      image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
      location: 'Selva Sur',
      type: 'Ceiba',
      rarity: 'Legendario',
      description: 'Considerado un árbol sagrado por los pueblos antiguos.',
      captured: true,
    },
  ];

  const displayTrees = trees.length ? trees : sampleTrees;

  useEffect(() => {
    (async () => {
      const savedName = await SecureStore.getItemAsync('username');
      if (savedName) setUserName(savedName);
    })();
  }, []);

  const navigateWithTab = (tabName: string) => {
    setActiveTab(tabName);
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => slideAnim.setValue(0));
  };

  const openTreeModal = (tree: Tree) => {
    setSelectedTree(tree);
    progressAnim.setValue(tree.captured ? 100 : 0);
    Animated.timing(blurAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();
  };

  const closeTreeModal = () => {
    Animated.timing(blurAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
      easing: Easing.in(Easing.cubic),
    }).start(() => setSelectedTree(null));
  };

  const blurOpacity = blurAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const modalTranslateY = blurAnim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] });
  const progressWidth = progressAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  const slideTranslateX = slideAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -60] });

  const totalTrees = displayTrees.length;
  const capturedTrees = displayTrees.filter(t => t.captured).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fb' }}>
      <Animated.View style={{ flex: 1, transform: [{ translateX: slideTranslateX }] }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <View style={{ paddingTop: 20 }}>
            <Text style={styles.headerTitle}>Ecollecta</Text>
          </View>

          {/* HUD usuario reemplazado por UserInfo */}
          <TouchableOpacity onPress={() => navigateWithTab('perfil')} activeOpacity={0.8}>
            <UserInfo
              userName={userName}
              captured={capturedTrees}
              total={totalTrees}
            />
          </TouchableOpacity>

          {/* Sección Recientes */}
          <View style={styles.sectionHeader}>
            <TouchableOpacity style={styles.recientesRow} onPress={() => navigateWithTab('search')}>
              <Text style={styles.recientesTitle}>Recientes</Text>
              <FeatherIcon name="chevron-right" size={28} color="#2a9d8f" />
            </TouchableOpacity>
          </View>

          {/* Carrusel con efecto */}
          <Animated.ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 18 }}
            snapToInterval={CARD_WIDTH + SPACING}
            decelerationRate="fast"
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: true }
            )}
            scrollEventThrottle={16}
          >
            {displayTrees.map((tree, index) => {
              const inputRange = [
                (index - 1) * (CARD_WIDTH + SPACING),
                index * (CARD_WIDTH + SPACING),
                (index + 1) * (CARD_WIDTH + SPACING),
              ];
              const scale = scrollX.interpolate({
                inputRange,
                outputRange: [0.9, 1, 0.9],
                extrapolate: 'clamp',
              });
              const opacity = scrollX.interpolate({
                inputRange,
                outputRange: [0.6, 1, 0.6],
                extrapolate: 'clamp',
              });
              return (
                <Animated.View key={index} style={{ transform: [{ scale }], opacity, marginRight: SPACING / 2 }}>
                  <TreeCard
                    tree={tree}
                    onPressIn={() => openTreeModal(tree)}
                    onPressOut={() => closeTreeModal()}
                  />
                </Animated.View>
              );
            })}

            {/* Botón Mapa integrado al carrusel */}
            <Animated.View
              style={{
                width: CARD_WIDTH,
                height: 190,
                borderRadius: 16,
                backgroundColor: '#d0f0e0',
                justifyContent: 'center',
                alignItems: 'center',
                marginHorizontal: SPACING / 2,
                shadowColor: '#2a9d8f',
                shadowOpacity: 0.3,
                shadowOffset: { width: 0, height: 6 },
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <TouchableOpacity
                style={{ flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' }}
                onPress={() => navigateWithTab('map')}
              >
                <FeatherIcon name="map" size={40} color="#2a9d8f" />
                <Text style={[styles.mapButtonText, { fontWeight: '700', marginTop: 10 }]}>Explorar Mapa</Text>
              </TouchableOpacity>
            </Animated.View>
          </Animated.ScrollView>
        </ScrollView>
      </Animated.View>

      {/* Blur modal */}
      {selectedTree && (
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: blurOpacity, zIndex: 10 }]}>
          <BlurView intensity={80} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}

      {/* Modal Tree */}
      {selectedTree && (
        <Animated.View style={[styles.modalContainer, { transform: [{ translateY: modalTranslateY }] }]}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selectedTree.name}</Text>
            <Text style={styles.modalSubtitle}>Ubicación: {selectedTree.location}</Text>
            {selectedTree.type && <Text style={styles.modalSubtitle}>Tipo: {selectedTree.type}</Text>}
            <Text style={styles.modalSubtitle}>Rareza: {selectedTree.rarity || 'Común'}</Text>
            {selectedTree.description && <Text style={styles.modalSubtitle}>Descripción: {selectedTree.description}</Text>}

            <View style={styles.progressBar}>
              <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
            </View>
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerTitle: { paddingHorizontal: 24, fontSize: 34, fontWeight: '800', color: '#1d1d1d', marginBottom: 12 },
  sectionHeader: { marginBottom: 12 },
  recientesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginTop: 10 },
  recientesTitle: { fontSize: 24, fontWeight: '700', color: '#1d1d1d' },
  mapButtonText: { fontSize: 16, color: '#2a9d8f', textAlign: 'center' },
  modalContainer: { position: 'absolute', top: '20%', left: 16, right: 16, zIndex: 20 },
  modalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20, shadowColor: '#000', shadowOpacity: 0.15, shadowOffset: { width: 0, height: 4 }, shadowRadius: 12, elevation: 10 },
  modalTitle: { fontSize: 22, fontWeight: '700', color: '#121a26', marginBottom: 8 },
  modalSubtitle: { fontSize: 14, fontWeight: '500', color: '#555', marginBottom: 6 },
  progressBar: { height: 8, borderRadius: 8, backgroundColor: '#e0f0f5', marginTop: 12, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#2a9d8f' },
});
