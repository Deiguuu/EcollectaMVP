import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Image,
  Platform,
  StatusBar,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

const ULSA_LEON: Region = {
  latitude: 12.4282,
  longitude: -86.8783,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

export type Tree = {
  id: number;
  name: string;
  species: string;
  latitude: number;
  longitude: number;
  captured: boolean;
  capturedCount: number;
  totalCount: number;
  level: number;
  image: string;
};

export type Collectible = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  image: string;
};

const STATIC_TREES: Tree[] = [
  {
    id: 1,
    name: 'Roble',
    species: 'Quercus robur',
    latitude: 12.4285,
    longitude: -86.878,
    captured: true,
    capturedCount: 1,
    totalCount: 1,
    level: 1,
    image: 'https://via.placeholder.com/40/34C759/fff?text=R',
  },
  {
    id: 2,
    name: 'Pino',
    species: 'Pinus sylvestris',
    latitude: 12.4278,
    longitude: -86.8775,
    captured: false,
    capturedCount: 0,
    totalCount: 1,
    level: 0,
    image: 'https://via.placeholder.com/40/ff3b30/fff?text=P',
  },
  {
    id: 3,
    name: 'Cedro',
    species: 'Cedrus libani',
    latitude: 12.428,
    longitude: -86.8785,
    captured: true,
    capturedCount: 1,
    totalCount: 1,
    level: 2,
    image: 'https://via.placeholder.com/40/34C759/fff?text=C',
  },
];

const COLLECTIBLES: Collectible[] = [
  { id: 101, name: 'Fruto mágico', latitude: 12.4283, longitude: -86.8782, image: 'https://via.placeholder.com/30/ffd60a/fff?text=F' },
  { id: 102, name: 'Baya brillante', latitude: 12.4279, longitude: -86.8787, image: 'https://via.placeholder.com/30/ff9500/fff?text=B' },
];

export default function Page() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [isMapFocused, setIsMapFocused] = useState(true);
  const [locationPermission, setLocationPermission] = useState(false);
  const [permissionRequested, setPermissionRequested] = useState(false); // Estado para verificar si ya se pidió permiso

  const capturedTrees = STATIC_TREES.filter((t) => t.captured).length;

  useEffect(() => {
    if (!permissionRequested) {
      (async () => {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          setLocationPermission(true);
          Location.watchPositionAsync(
            { accuracy: Location.Accuracy.High, distanceInterval: 10 },
            (location: Location.LocationObject) => {
              const { latitude, longitude } = location.coords;
              setUserLocation({ latitude, longitude });

              if (isMapFocused && mapRef.current) {
                mapRef.current.animateToRegion(
                  {
                    latitude,
                    longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  },
                  500
                );
              }
            }
          );
        } else {
          setLocationPermission(false);
          Alert.alert('Permiso de ubicación', 'Para usar el mapa, es necesario habilitar la ubicación.');
        }
        setPermissionRequested(true); // Marcamos que ya se solicitó el permiso
      })();
    }
  }, [isMapFocused, permissionRequested]); // Dependemos solo de permissionRequested para evitar solicitudes múltiples

  const handleCenterMap = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000
      );
      setIsMapFocused(true);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={{ flex: 1 }} pointerEvents="box-none">
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={ULSA_LEON}
          showsUserLocation={false}
          showsMyLocationButton={false}
          onRegionChangeComplete={() => setIsMapFocused(false)}
        >
          {STATIC_TREES.map((tree) => (
            <Marker key={tree.id} coordinate={{ latitude: tree.latitude, longitude: tree.longitude }}>
              <Image
                source={{ uri: tree.image }}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  borderWidth: tree.captured ? 3 : 1,
                  borderColor: tree.captured ? '#34C759' : '#ff3b30',
                }}
              />
            </Marker>
          ))}

          {COLLECTIBLES.map((c) => (
            <Marker key={c.id} coordinate={{ latitude: c.latitude, longitude: c.longitude }}>
              <Image source={{ uri: c.image }} style={{ width: 30, height: 30 }} />
            </Marker>
          ))}

          {userLocation && (
            <Marker coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}>
              <Animated.View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: '#34C759',
                  borderWidth: 3,
                  borderColor: '#fff',
                }}
              />
            </Marker>
          )}
        </MapView>

        <Animated.View style={[styles.userInfoContainer]} pointerEvents="box-none">
          <BlurView intensity={50} tint="light" style={styles.userCard}>
            <Image source={{ uri: 'https://i.pravatar.cc/100' }} style={styles.avatar} />
            <View style={styles.userInfo}>
              <View style={styles.userHeader}>
                <Text style={styles.userName}>Diego</Text>
                <Text style={styles.userLevel}>Nivel 0</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <Animated.View
                  style={[styles.progressBarFill, { width: `${(capturedTrees / STATIC_TREES.length) * 100}%` }]}
                />
              </View>
              <Text style={styles.statsText}>
                {capturedTrees} capturados · {STATIC_TREES.length - capturedTrees} faltantes
              </Text>
              {userLocation && (
                <Text style={styles.coordsText}>
                  Lat: {userLocation.latitude.toFixed(5)}, Lon: {userLocation.longitude.toFixed(5)}
                </Text>
              )}
            </View>
          </BlurView>
        </Animated.View>

        {/* Botón de ubicación */}
        <TouchableOpacity
          style={[styles.floatingButton, { right: 30, marginBottom: 10 }]}
          onPress={handleCenterMap}
        >
          <FeatherIcon name="target" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Botón de cámara → abre ScanQR.tsx */}
        <TouchableOpacity
          style={[styles.floatingButton, { left: 24, right: 'auto', marginBottom: 10 }]}
        >
          <FeatherIcon name="camera" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  map: { flex: 1 },
  floatingButton: {
    position: 'absolute',
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 9999,
    backgroundColor: '#34C759',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfoContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 6 : StatusBar.currentHeight! + 2,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  userCard: { width: width * 0.92, flexDirection: 'row', alignItems: 'center', backgroundColor: 'transparent', borderRadius: 16, paddingVertical: 14, paddingHorizontal: 18, overflow: 'hidden' },
  avatar: { width: 60, height: 60, borderRadius: 14, marginRight: 16 },
  userInfo: { flex: 1 },
  userHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  userName: { fontSize: 17, fontWeight: '700', color: '#1a1a1a' },
  userLevel: { fontSize: 14, color: '#6b6b6b', fontWeight: '500' },
  progressBarContainer: { height: 5, backgroundColor: '#e6e6e6', borderRadius: 3, overflow: 'hidden', marginBottom: 6 },
  progressBarFill: { height: '100%', backgroundColor: '#34C759' },
  statsText: { fontSize: 13, color: '#666', textAlign: 'right' },
  coordsText: { fontSize: 12, color: '#1a1a1a', marginTop: 2 },
});
