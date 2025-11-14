// components/ui/UserInfo.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';

// ✅ Ahora el componente acepta userName como prop
type UserInfoProps = {
  userName?: string;
  avatarUrl?: string;
  captured?: number;
  total?: number;
  level?: number;
  team?: 'blue' | 'green' | 'red';
};

const TEAM_COLORS: Record<'blue' | 'green' | 'red', string> = {
  blue: '#2196F3',
  green: '#4CAF50',
  red: '#F44336',
};

export default function UserInfo({
  userName = 'Deigu',
  avatarUrl,
  captured = 0,
  total = 0,
  level = 0,
  team: propTeam,
}: UserInfoProps) {
  // ✅ Si no se pasa team por props, se intenta leer desde los parámetros (por compatibilidad)
  const params = useLocalSearchParams<{ team?: string }>();
  const teamParam = (propTeam || params.team || 'green').toLowerCase();
  const team: 'blue' | 'green' | 'red' =
    ['blue', 'green', 'red'].includes(teamParam)
      ? (teamParam as any)
      : 'green';

  // Validación de datos de progreso
  const progress = total > 0 ? Math.max(0, Math.min(captured / total, 1)) : 0;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const remaining = Math.max(total - captured, 0);

  return (
    <View style={styles.container}>
      <View style={styles.userRow}>
        <View style={styles.avatarContainer}>
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={styles.avatarInitial}>{userName.charAt(0)}</Text>
            </View>
          )}
        </View>

        <View style={styles.userInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.userName}>{userName || 'Usuario'}</Text>
            {/* Indicador de equipo */}
            <View
              style={[styles.teamBadge, { backgroundColor: TEAM_COLORS[team] }]}
            />
          </View>
          <Text style={styles.userLevel}>Nivel {level}</Text>
        </View>
      </View>

      {/* Barra de progreso */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          >
            <LinearGradient
              colors={['#FFD700', '#FF8C00', '#FFD700']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradient}
            />
          </Animated.View>
        </View>
        <Text style={styles.progressText}>
          {captured} capturados • {remaining} faltantes
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarContainer: {
    width: 70,
    height: 70,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: '#fff',
  },
  avatarPlaceholder: {
    backgroundColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: { fontSize: 26, fontWeight: '700', color: '#fff' },
  userInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  userName: { fontSize: 18, fontWeight: '700', color: '#1d1d1d', marginRight: 6 },
  teamBadge: { width: 16, height: 16, borderRadius: 9999 },
  userLevel: { fontSize: 14, color: '#555', marginTop: 2 },
  progressContainer: { marginTop: 8 },
  progressBackground: {
    height: 14,
    backgroundColor: '#eee',
    borderRadius: 7,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: { height: 14 },
  gradient: { flex: 1, borderRadius: 7 },
  progressText: { fontSize: 12, color: '#555', textAlign: 'right' },
});
