import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Navbar from '../../components/ui/Navbar'; // Asegúrate de que el Navbar esté importado correctamente.
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';

// Importamos las pantallas
import HomeScreen from './home';
import MapScreen from './map';
import SearchScreen from './SearchScreen';
import TreedexScreen from './TreedexScreen'; // <-- Nueva pantalla
import ProfileScreen from './ProfileScreen'; // <-- Asegúrate de que la pantalla de ProfileScreen esté importada

export const TabContext = React.createContext<{
  activeTab: string;
  setActiveTab: (tab: string) => void;
}>({
  activeTab: 'home',
  setActiveTab: () => { },
});

export default function Layout() {
  const [activeTab, setActiveTab] = useState('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen />;
      case 'scan':
        return <MapScreen />;
      case 'search':
        return <SearchScreen />;
      case 'treedex':
        return <TreedexScreen />;
      case 'profile':
        return <ProfileScreen />; // Cambié a ProfileScreen aquí
      default:
        return <HomeScreen />;
    }
  };

  return (
    <TabContext.Provider value={{ activeTab, setActiveTab }}>
      <View style={styles.container}>
        <Animated.View
          style={{ flex: 1 }}
          entering={FadeIn.duration(400).springify()}
          exiting={FadeOut.duration(300).springify()}
        >
          <Animated.View
            style={{ flex: 1 }}
            entering={ZoomIn.duration(400)}
            exiting={ZoomOut.duration(300)}
          >
            {renderScreen()}  {/* Renderiza la pantalla según el tab activo */}
          </Animated.View>
        </Animated.View>

        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      </View>
    </TabContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
});
