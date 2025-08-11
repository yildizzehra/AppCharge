import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function FavoritesPage({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const favoritesData = await AsyncStorage.getItem('favorites');
      console.log('FavoritesPage - AsyncStorage verileri:', favoritesData);
      if (favoritesData) {
        const parsedFavorites = JSON.parse(favoritesData);
        
        // Eski verileri yeni formata çevir
        const migratedFavorites = parsedFavorites.map(fav => {
          if (fav.type === 'charging_station') {
            return {
              id: fav.id,
              name: fav.name,
              address: fav.vicinity || 'Adres bilgisi yok',
              lat: fav.lat,
              lon: fav.lon,
              type: 'station'
            };
          }
          return fav;
        });
        
        console.log('FavoritesPage - Migrated favoriler:', migratedFavorites);
        setFavorites(migratedFavorites);
        
        // Eğer migration yapıldıysa, yeni formatta kaydet
        const needsMigration = parsedFavorites.some(fav => fav.type === 'charging_station');
        if (needsMigration) {
          await AsyncStorage.setItem('favorites', JSON.stringify(migratedFavorites));
          console.log('FavoritesPage - Veriler yeni formatta kaydedildi');
        }
      } else {
        console.log('FavoritesPage - AsyncStorage boş');
        setFavorites([]);
      }
    } catch (error) {
      console.error('Favoriler yüklenirken hata:', error);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (favoriteId) => {
    try {
      const updatedFavorites = favorites.filter(fav => fav.id !== favoriteId);
      setFavorites(updatedFavorites);
      await AsyncStorage.setItem('favorites', JSON.stringify(updatedFavorites));
    } catch (error) {
      console.error('Favori kaldırılırken hata:', error);
      Alert.alert('Hata', 'Favori kaldırılırken bir hata oluştu');
    }
  };

  const confirmRemove = (favorite) => {
    Alert.alert(
      'Favoriden Kaldır',
      `${favorite.name} favorilerinizden kaldırılsın mı?`,
      [
        { text: 'İptal', style: 'cancel' },
        { text: 'Kaldır', style: 'destructive', onPress: () => removeFavorite(favorite.id) }
      ]
    );
  };

  const navigateToLocation = (favorite) => {
    if (favorite.type === 'station' || favorite.type === 'charging_station') {
      navigation.navigate('GasStations');
    } else if (favorite.type === 'place') {
      navigation.navigate('TouristPlaces');
    }
  };

  const renderFavoriteCard = (favorite) => (
    <TouchableOpacity
      key={favorite.id}
      style={styles.favoriteCard}
      onPress={() => navigateToLocation(favorite)}
    >
      <View style={styles.favoriteHeader}>
        <View style={styles.favoriteMainInfo}>
          <Ionicons 
            name={favorite.type === 'station' || favorite.type === 'charging_station' ? 'car' : 'location'} 
            size={24} 
            color="#8B0000" 
          />
          <View style={styles.favoriteTextInfo}>
            <Text style={styles.favoriteName}>{favorite.name}</Text>
            <Text style={styles.favoriteType}>
              {favorite.type === 'station' || favorite.type === 'charging_station' ? 'Şarj İstasyonu' : 'Gezilecek Yer'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => confirmRemove(favorite)}
        >
          <Ionicons name="heart" size={24} color="#8B0000" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.favoriteAddress}>{favorite.address || favorite.vicinity || 'Adres bilgisi yok'}</Text>
      
      <View style={styles.favoriteFooter}>
        <Text style={styles.favoriteCoordinates}>
          {favorite.lat?.toFixed(4)}, {favorite.lon?.toFixed(4)}
        </Text>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => navigateToLocation(favorite)}
        >
          <Text style={styles.viewButtonText}>Görüntüle</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const stationFavorites = favorites.filter(fav => fav.type === 'station' || fav.type === 'charging_station');
  const placeFavorites = favorites.filter(fav => fav.type === 'place');

  if (loading) {
    return (
      <LinearGradient
        colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Favoriler yükleniyor...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Favorilerim</Text>
          <Text style={styles.subtitle}>
            Toplam {favorites.length} favori
          </Text>
        </View>

        {favorites.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="heart-outline" size={80} color="#ccc" />
            <Text style={styles.emptyTitle}>Henüz favori yok</Text>
            <Text style={styles.emptyText}>
              Beğendiğiniz yerleri kalp butonuna tıklayarak favorilerinize ekleyebilirsiniz.
            </Text>
          </View>
        ) : (
          <>
            {stationFavorites.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Şarj İstasyonları ({stationFavorites.length})
                </Text>
                {stationFavorites.map(renderFavoriteCard)}
              </View>
            )}

            {placeFavorites.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Gezilecek Yerler ({placeFavorites.length})
                </Text>
                {placeFavorites.map(renderFavoriteCard)}
              </View>
            )}
          </>
        )}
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
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  favoriteCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  favoriteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  favoriteMainInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteTextInfo: {
    marginLeft: 12,
    flex: 1,
  },
  favoriteName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  favoriteType: {
    fontSize: 12,
    color: '#8B0000',
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  removeButton: {
    padding: 8,
  },
  favoriteAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 18,
  },
  favoriteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favoriteCoordinates: {
    fontSize: 12,
    color: '#999',
  },
  viewButton: {
    backgroundColor: '#8B0000',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    marginTop: 50,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
});
