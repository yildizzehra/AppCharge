import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LocationService from '../services/LocationService';

export default function TouristSpotsPage() {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [touristSpots, setTouristSpots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [showMap, setShowMap] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [mapRegion, setMapRegion] = useState(null);

  // Sayfa yüklendiğinde mevcut konumu al
  useEffect(() => {
    getCurrentLocation();
    loadFavorites();
  }, []);

  // Mevcut konumu al
  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Konum izni verilmedi.');
        // Varsayılan konum olarak Ankara kullan
        const defaultLocation = { latitude: 39.9334, longitude: 32.8597 };
        setCurrentLocation(defaultLocation);
        setMapRegion({
          ...defaultLocation,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
        setLocationLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const newLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      
      setCurrentLocation(newLocation);
      setMapRegion({
        ...newLocation,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      
      // Mevcut konumdaki turistik yerleri yükle
      await loadNearbyTouristSpots(newLocation.latitude, newLocation.longitude);
    } catch (error) {
      console.error('Konum alınırken hata:', error);
      Alert.alert('Hata', 'Konum alınamadı. Varsayılan konum kullanılıyor.');
      // Varsayılan konum olarak Ankara kullan
      const defaultLocation = { latitude: 39.9334, longitude: 32.8597 };
      setCurrentLocation(defaultLocation);
      setMapRegion({
        ...defaultLocation,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } finally {
      setLocationLoading(false);
    }
  };

  // Yakındaki turistik yerleri yükle
  const loadNearbyTouristSpots = async (latitude, longitude) => {
    setLoading(true);
    try {
      const spots = await LocationService.searchTouristSpots(latitude, longitude);
      
      const spotsWithDistance = spots.map((spot, index) => ({
        ...spot,
        id: `spot-${index}`,
        distance: `${LocationService.calculateDistance(
          latitude,
          longitude,
          spot.latitude,
          spot.longitude
        )} km`,
        category: getCategoryFromTypes(spot.types || []),
        description: `${spot.name} - ${spot.address}`,
        visitTime: '1-2 saat',
        image: null,
        isOpen: true,
        rating: (Math.random() * 2 + 3).toFixed(1), // 3.0-5.0 arası rastgele rating
      }));

      setTouristSpots(spotsWithDistance);
    } catch (error) {
      console.error('Turistik yerler yüklenirken hata:', error);
      // Örnek veri göster
      setTouristSpots([
        {
          id: 'example-1',
          name: 'Anıtkabir',
          latitude: 39.9255,
          longitude: 32.8369,
          category: 'Tarihi',
          description: 'Atatürk\'ün anıtmezarı',
          distance: '5.2 km',
          rating: '4.8',
          isOpen: true,
          visitTime: '2-3 saat'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Favoriler yönetimi
  const loadFavorites = async () => {
    try {
      const favoritesData = await AsyncStorage.getItem('favorites');
      if (favoritesData) {
        setFavorites(JSON.parse(favoritesData));
      }
    } catch (error) {
      console.error('Favoriler yüklenirken hata:', error);
    }
  };

  const saveFavorites = async (newFavorites) => {
    try {
      await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Favoriler kaydedilirken hata:', error);
      Alert.alert('Hata', 'Favoriler kaydedilemedi');
    }
  };

  const toggleSpotFavorite = async (spot) => {
    try {
      const spotData = {
        id: spot.id,
        name: spot.name,
        address: spot.description,
        lat: spot.latitude,
        lon: spot.longitude,
        type: 'place'
      };

      const isFavorite = favorites.some(fav => fav.id === spot.id);
      let newFavorites;

      if (isFavorite) {
        newFavorites = favorites.filter(fav => fav.id !== spot.id);
      } else {
        newFavorites = [...favorites, spotData];
      }

      setFavorites(newFavorites);
      await saveFavorites(newFavorites);
    } catch (error) {
      console.error('Favori işlemi hatası:', error);
      Alert.alert('Hata', 'Favori işlemi gerçekleştirilemedi');
    }
  };

  const isSpotFavorite = (spot) => {
    return favorites.some(fav => fav.id === spot.id);
  };

  // Arama fonksiyonu
  const searchTouristSpots = async (location) => {
    if (!location.trim()) {
      Alert.alert('Hata', 'Lütfen bir şehir veya ilçe adı girin.');
      return;
    }

    setLoading(true);
    try {
      const coordinates = await LocationService.getCoordinatesFromCity(location);
      
      if (!coordinates) {
        Alert.alert('Hata', 'Girilen şehir bulunamadı. Lütfen geçerli bir şehir adı girin.');
        setLoading(false);
        return;
      }

      await loadNearbyTouristSpots(coordinates.latitude, coordinates.longitude);
      
      // Haritayı yeni konuma odakla
      setMapRegion({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.error('Turistik yerler aranırken hata:', error);
      Alert.alert('Hata', 'Turistik yerler aranırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  // Google Places types'dan kategori belirle
  const getCategoryFromTypes = (types) => {
    if (types.includes('museum')) return 'Müze';
    if (types.includes('park')) return 'Park';
    if (types.includes('church') || types.includes('place_of_worship')) return 'Tarihi';
    if (types.includes('natural_feature')) return 'Doğa';
    if (types.includes('restaurant')) return 'Restoran';
    return 'Tarihi'; // varsayılan
  };

  const categories = ['Tümü', 'Tarihi', 'Doğa', 'Müze', 'Park', 'Restoran'];
  const filteredSpots = selectedCategory === 'Tümü' 
    ? touristSpots 
    : touristSpots.filter(spot => spot.category === selectedCategory);

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Harita</Text>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Yer ara..."
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={() => searchTouristSpots(searchText)}
          />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                selectedCategory === category && styles.selectedCategoryButton
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[
                styles.categoryText,
                selectedCategory === category && styles.selectedCategoryText
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Harita/Liste görünüm toggle butonları */}
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.toggleButton, showMap && styles.activeToggleButton]}
            onPress={() => setShowMap(true)}
          >
            <Ionicons name="map" size={20} color={showMap ? '#fff' : '#8B0000'} />
            <Text style={[styles.toggleText, showMap && styles.activeToggleText]}>Harita</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleButton, !showMap && styles.activeToggleButton]}
            onPress={() => setShowMap(false)}
          >
            <Ionicons name="list" size={20} color={!showMap ? '#fff' : '#8B0000'} />
            <Text style={[styles.toggleText, !showMap && styles.activeToggleText]}>Liste</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Loading göstergesi */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Veriler yükleniyor...</Text>
        </View>
      )}

      {/* Harita Görünümü */}
      {showMap ? (
        <View style={styles.mapContainer}>
          {mapRegion ? (
            <>
              <MapView
                style={styles.map}
                region={mapRegion}
                showsUserLocation={true}
                showsMyLocationButton={false}
                onRegionChangeComplete={setMapRegion}
              >
                {/* Mevcut konum marker'ı */}
                {currentLocation && (
                  <Marker
                    coordinate={currentLocation}
                    title="Mevcut Konumunuz"
                    description="Şu anda burada bulunuyorsunuz"
                    pinColor="blue"
                  />
                )}
                
                {/* Turistik yerler marker'ları */}
                {filteredSpots.map((spot, index) => (
                  <Marker
                    key={`marker-${index}`}
                    coordinate={{
                      latitude: spot.latitude,
                      longitude: spot.longitude,
                    }}
                    title={spot.name}
                    description={`${spot.category} - ${spot.distance}`}
                    pinColor="red"
                  />
                ))}
              </MapView>
              
              {/* Harita üzerindeki kontrol butonları */}
              <View style={styles.mapControls}>
                <TouchableOpacity style={styles.controlButton} onPress={getCurrentLocation}>
                  <Ionicons name="location" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
              
              {/* Harita altında yakındaki yerler listesi */}
              <View style={styles.nearbyPlaces}>
                <Text style={styles.nearbyTitle}>Yakınındaki Yerler ({filteredSpots.length})</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {filteredSpots.slice(0, 5).map((spot, index) => (
                    <TouchableOpacity key={`nearby-${index}`} style={styles.nearbyCard}>
                      <Text style={styles.nearbyName}>{spot.name}</Text>
                      <Text style={styles.nearbyDistance}>{spot.distance}</Text>
                      <Text style={styles.nearbyCategory}>{spot.category}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </>
          ) : (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8B0000" />
              <Text style={styles.loadingText}>
                {locationLoading ? 'Konumunuz alınıyor...' : 'Harita yükleniyor...'}
              </Text>
            </View>
          )}
        </View>
      ) : (
        // Liste Görünümü
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
          {filteredSpots.map((spot, index) => (
            <View key={`list-${index}`} style={styles.spotCard}>
              <View style={styles.spotHeader}>
                <View style={styles.spotMainInfo}>
                  <Text style={styles.spotName}>{spot.name}</Text>
                  <View style={styles.categoryContainer}>
                    <Text style={styles.categoryTag}>{spot.category}</Text>
                  </View>
                </View>
                
                <View style={styles.spotRightInfo}>
                  <TouchableOpacity
                    style={styles.favoriteButton}
                    onPress={() => toggleSpotFavorite(spot)}
                  >
                    <Ionicons 
                      name={isSpotFavorite(spot) ? "heart" : "heart-outline"} 
                      size={24} 
                      color="#8B0000" 
                    />
                  </TouchableOpacity>
                  <View style={styles.ratingContainer}>
                    <Ionicons name="star" size={14} color="#FFD700" />
                    <Text style={styles.rating}>{spot.rating}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <View style={[
                      styles.statusDot, 
                      { backgroundColor: spot.isOpen ? '#4CAF50' : '#F44336' }
                    ]} />
                    <Text style={styles.statusText}>
                      {spot.isOpen ? 'Açık' : 'Kapalı'}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.description} numberOfLines={2}>
                {spot.description}
              </Text>

              <View style={styles.detailsRow}>
                <View style={styles.locationInfo}>
                  <Ionicons name="location-outline" size={14} color="#666" />
                  <Text style={styles.distance}>{spot.distance}</Text>
                </View>
                
                <View style={styles.timeInfo}>
                  <Ionicons name="time-outline" size={14} color="#666" />
                  <Text style={styles.visitTime}>{spot.visitTime}</Text>
                </View>
                
                <TouchableOpacity style={styles.favoriteButton}>
                  <Ionicons name="heart-outline" size={18} color="#8B0000" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#8B0000',
    marginBottom: 20,
    textAlign: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  categoriesContainer: {
    marginBottom: 10,
  },
  categoryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  selectedCategoryButton: {
    backgroundColor: '#8B0000',
  },
  categoryText: {
    fontSize: 14,
    color: '#8B0000',
    fontWeight: '600',
  },
  selectedCategoryText: {
    color: '#fff',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 25,
    padding: 3,
    marginTop: 10,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 22,
  },
  activeToggleButton: {
    backgroundColor: '#8B0000',
  },
  toggleText: {
    marginLeft: 5,
    fontSize: 14,
    fontWeight: '600',
    color: '#8B0000',
  },
  activeToggleText: {
    color: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#8B0000',
  },
  mapContainer: {
    flex: 1,
    margin: 20,
    borderRadius: 15,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
    minHeight: 300,
  },
  mapControls: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
  controlButton: {
    backgroundColor: '#8B0000',
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  nearbyPlaces: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 15,
    margin: 20,
    marginTop: 10,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  nearbyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  nearbyCard: {
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    padding: 10,
    marginRight: 10,
    minWidth: 120,
    borderLeftWidth: 3,
    borderLeftColor: '#8B0000',
  },
  nearbyName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  nearbyDistance: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  nearbyCategory: {
    fontSize: 10,
    color: '#8B0000',
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  spotCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  spotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  spotMainInfo: {
    flex: 1,
    marginRight: 10,
  },
  spotRightInfo: {
    alignItems: 'flex-end',
  },
  spotName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  categoryContainer: {
    marginBottom: 5,
  },
  categoryTag: {
    fontSize: 12,
    color: '#8B0000',
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  rating: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#333',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 12,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  distance: {
    marginLeft: 4,
    fontSize: 12,
    color: '#666',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  visitTime: {
    marginLeft: 4,
    fontSize: 12,
    color: '#666',
  },
  favoriteButton: {
    padding: 8,
  },
});
