import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function HomePage({ navigation }) {
  const { user } = useAuth();

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Merhaba,</Text>
          <Text style={styles.nameText}>{user?.displayName || 'Kullanıcı'}!</Text>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Hızlı Erişim</Text>
          
          <View style={styles.actionGrid}>
            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('GasStations')}
            >
              <Ionicons name="flash" size={30} color="#8B0000" />
              <Text style={styles.actionText}>Şarj İstasyonları</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('TouristSpots')}
            >
              <Ionicons name="location" size={30} color="#8B0000" />
              <Text style={styles.actionText}>Harita</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('TouristPlaces')}
            >
              <Ionicons name="compass" size={30} color="#8B0000" />
              <Text style={styles.actionText}>Gezilecek Yerler</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionCard}
              onPress={() => navigation.navigate('Favorites')}
            >
              <Ionicons name="heart" size={30} color="#8B0000" />
              <Text style={styles.actionText}>Favoriler</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>Rota Planlayıcı</Text>
          
          <TouchableOpacity 
            style={styles.searchCard}
            onPress={() => navigation.navigate('RouteMap')}
          >
            <View style={styles.searchContent}>
              <Ionicons name="search" size={24} color="#8B0000" />
              <Text style={styles.searchText}>Nereye gitmek istiyorsunuz?</Text>
              <Ionicons name="arrow-forward" size={20} color="#8B0000" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>Son Aktiviteler</Text>
          
          <View style={styles.activityCard}>
            <Ionicons name="time" size={20} color="#666" />
            <Text style={styles.activityText}>Henüz aktivite yok</Text>
          </View>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>İstatistikler</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Ziyaret Edilen</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Favoriler</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Puanlar</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100, // Bottom navigation için boşluk
  },
  header: {
    marginBottom: 30,
    marginTop: 40,
  },
  welcomeText: {
    fontSize: 24,
    color: '#666',
    fontWeight: '400',
  },
  nameText: {
    fontSize: 32,
    color: '#8B0000',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  quickActions: {
    marginBottom: 30,
  },
  searchSection: {
    marginBottom: 30,
  },
  searchCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  searchText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
    fontWeight: '500',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    width: '48%',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  recentSection: {
    marginBottom: 30,
  },
  activityCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 20,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activityText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#666',
  },
  statsSection: {
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    flex: 1,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B0000',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
});
