import React from 'react';
import { View, Text, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

type NavItem = {
    key: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    label: string;
};

const NAV_ITEMS: NavItem[] = [
    { key: 'home', icon: 'home', label: 'Inicio' },
    { key: 'scan', icon: 'qr-code-scanner', label: 'Capturar' },
    { key: 'search', icon: 'search', label: 'Buscar' },
    { key: 'treedex', icon: 'eco', label: 'TreeDex' },
    { key: 'profile', icon: 'person', label: 'Perfil' },
];

type NavbarProps = {
    activeTab: string;
    setActiveTab: (tab: string) => void;
};

export default function Navbar({ activeTab, setActiveTab }: NavbarProps) {
    const handleTabPress = (item: NavItem) => {
        setActiveTab(item.key); // Cambia el estado para cambiar de pantalla
    };

    return (
        <BlurView intensity={90} tint="light" style={styles.navbar}>
            {NAV_ITEMS.map((item) => (
                <TouchableOpacity
                    key={item.key}
                    style={[styles.navButton, activeTab === item.key && styles.activeButton]}
                    onPress={() => handleTabPress(item)} // Cambia el estado cuando se presiona un botón
                >
                    <MaterialIcons
                        name={item.icon}
                        size={28}
                        color={activeTab === item.key ? '#2a9d8f' : '#777'}
                    />
                    <Text style={[styles.navText, { color: activeTab === item.key ? '#2a9d8f' : '#777' }]}>
                        {item.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </BlurView>
    );
}

const styles = StyleSheet.create({
    navbar: {
        position: 'absolute',
        bottom: 25,
        left: 20,
        right: 20,
        height: 75,
        flexDirection: 'row',
        borderRadius: 40,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        alignItems: 'center',
        paddingHorizontal: 10,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 8,
        elevation: 10,
    },
    navButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
    },
    navText: {
        fontSize: 12,
        marginTop: 4,
        fontWeight: '600',
    },
    activeButton: {
        backgroundColor: 'rgba(42, 157, 175, 0.1)',
        borderRadius: 30,
    },
});
