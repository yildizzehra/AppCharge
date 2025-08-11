import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Alert,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';
import LocationService from '../services/LocationService';

export default function MapPage({ navigation }) {
  const [stations, setStations] = useState([]);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [isTrackingLocation, setIsTrackingLocation] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [showMap, setShowMap] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [mapRegion, setMapRegion] = useState({
    latitude: 39.9334,
    longitude: 32.8597,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const locationSubscription = useRef(null);

  useEffect(() => {
    // API durumunu kontrol et
    setApiStatus(LocationService.getApiStatus());
    
    // Favorileri yükle
    loadFavorites();
    
    // Sayfa açıldığında gerçek konumu al
    getCurrentLocationAndLoadData();
    
    // Cleanup function
    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  // Mevcut konumu al ve harita verilerini yükle
  const getCurrentLocationAndLoadData = async () => {
    setLocationLoading(true);
    try {
      // Konum iznini iste
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Konum İzni Gerekli',
          'Gerçek konumunuzu görmek için konum iznine ihtiyacımız var.',
          [{ text: 'Tamam' }]
        );
        // İzin yoksa Ankara'yı varsayılan olarak kullan
        const ankaraCoords = { latitude: 39.9334, longitude: 32.8597 };
        setCurrentLocation(ankaraCoords);
        setMapRegion({
          ...ankaraCoords,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
        await loadMapDataForLocation(ankaraCoords);
        return;
      }

      // Mevcut konumu al
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude
      };

      setCurrentLocation(coords);
      setMapRegion({
        ...coords,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      await loadMapDataForLocation(coords);

    } catch (error) {
      console.error('Konum alma hatası:', error);
      Alert.alert('Hata', 'Konum alınamadı. Varsayılan şehir kullanılıyor.');
      
      // Hata durumunda varsayılan koordinatları kullan
      const defaultCoords = { latitude: 39.9334, longitude: 32.8597 };
      setCurrentLocation(defaultCoords);
      setMapRegion({
        ...defaultCoords,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      await loadMapDataForLocation(defaultCoords);
    } finally {
      setLocationLoading(false);
    }
  };

  // Canlı konum takibini başlat/durdur
  const toggleLocationTracking = async () => {
    if (isTrackingLocation) {
      // Takibi durdur
      if (locationSubscription.current) {
        locationSubscription.current.remove();
        locationSubscription.current = null;
      }
      setIsTrackingLocation(false);
      Alert.alert('Bilgi', 'Konum takibi durduruldu.');
    } else {
      // Takibi başlat
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Hata', 'Konum izni verilmedi');
          return;
        }

        // Konum değişikliklerini dinle
        locationSubscription.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 10000, // 10 saniyede bir kontrol et
            distanceInterval: 100, // 100 metre hareket ettiğinde güncelle
          },
          (newLocation) => {
            const newCoords = {
              latitude: newLocation.coords.latitude,
              longitude: newLocation.coords.longitude
            };
            
            setCurrentLocation(newCoords);
            setMapRegion({
              ...newCoords,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            });
            console.log('Konum güncellendi:', newCoords);
            
            // Yeni konuma göre yakındaki yerleri güncelle
            loadMapDataForLocation(newCoords);
          }
        );

        setIsTrackingLocation(true);
        Alert.alert('Bilgi', 'Konum takibi başlatıldı. Hareket ettiğinizde harita güncellenecek.');
        
      } catch (error) {
        console.error('Konum takibi başlatılamadı:', error);
        Alert.alert('Hata', 'Konum takibi başlatılamadı');
      }
    }
  };

  // Belirli bir konum için harita verilerini yükle
  const loadMapDataForLocation = async (coordinates) => {
    setLoading(true);
    try {
      // Şarj istasyonlarını al
      const stationsData = await LocationService.searchChargingStations(
        coordinates.latitude, 
        coordinates.longitude,
        5000 // 5km radius
      );
      setStations(stationsData);

      // Yakındaki turistik yerleri al
      const touristSpots = await LocationService.searchTouristSpots(
        coordinates.latitude,
        coordinates.longitude,
        8000 // 8km radius
      );

      // Her yer için mevcut konumdan uzaklığı hesapla
      const placesWithDistance = touristSpots.map(place => ({
        stationTitle: 'Mevcut Konumunuz',
        stationLat: coordinates.latitude,
        stationLng: coordinates.longitude,
        placeTitle: place.name,
        category: place.types?.[0]?.replace(/_/g, ' ') || 'Yer',
        description: place.vicinity || '',
        distance: LocationService.calculateDistance(
          coordinates.latitude,
          coordinates.longitude,
          place.geometry.location.lat,
          place.geometry.location.lng
        ),
        externalUrl: `https://maps.google.com/?q=${place.geometry.location.lat},${place.geometry.location.lng}`,
        rating: place.rating || 0,
        isOpen: place.opening_hours?.open_now
      })).sort((a, b) => a.distance - b.distance); // Yakından uzağa sırala

      setPlaces(placesWithDistance);
      
    } catch (error) {
      console.error('Harita verisi yüklenirken hata:', error);
      Alert.alert('Hata', 'Veriler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const openExternalUrl = (url) => {
    Linking.openURL(url).catch(err => {
      console.error('URL açılamadı:', err);
      Alert.alert('Hata', 'Link açılamadı');
    });
  };

  // Harita görünümünü aç ve şarj istasyonlarını göster
  const openMapWithLocation = () => {
    if (!currentLocation) {
      Alert.alert('Hata', 'Konum bilgisi bulunamadı. Önce konumu yenileyin.');
      return;
    }

    // Harita görünümünü aç
    setShowMap(true);
    
    // Haritayı mevcut konuma odakla
    setMapRegion({
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    });

    // Kullanıcıya bilgi ver
    if (stations.length > 0) {
      Alert.alert(
        'Harita Görünümü', 
        `Konumunuz (mavi) ve yakındaki ${stations.length} şarj istasyonu (kırmızı) haritada gösteriliyor.`,
        [{ text: 'Tamam' }]
      );
    } else {
      Alert.alert(
        'Harita Görünümü', 
        'Konumunuz haritada gösteriliyor. Yakında şarj istasyonu bulunamadı.',
        [{ text: 'Tamam' }]
      );
    }
  };

  // Favorileri AsyncStorage'dan yükle
  const loadFavorites = async () => {
    try {
      const savedFavorites = await AsyncStorage.getItem('favorites');
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    } catch (error) {
      console.error('Favoriler yüklenirken hata:', error);
    }
  };

  // Favorileri AsyncStorage'a kaydet
  const saveFavorites = async (newFavorites) => {
    try {
      console.log('MapPage - AsyncStorage\'a kaydediliyor:', newFavorites);
      await AsyncStorage.setItem('favorites', JSON.stringify(newFavorites));
      setFavorites(newFavorites);
      console.log('MapPage - AsyncStorage\'a başarıyla kaydedildi');
    } catch (error) {
      console.error('Favoriler kaydedilirken hata:', error);
    }
  };

  // Şarj istasyonunu favorilere ekle/çıkar
  const toggleStationFavorite = async (station) => {
    try {
      const stationData = {
        id: station.place_id,
        name: station.name,
        address: station.vicinity,
        lat: station.lat,
        lon: station.lon,
        type: 'station'
      };

      const isFavorite = favorites.some(fav => fav.id === station.place_id);
      let newFavorites;

      if (isFavorite) {
        newFavorites = favorites.filter(fav => fav.id !== station.place_id);
        console.log('MapPage - İstasyon favorilerden çıkarıldı:', station.name);
      } else {
        newFavorites = [...favorites, stationData];
        console.log('MapPage - İstasyon favorilere eklendi:', station.name);
      }

      setFavorites(newFavorites);
      await saveFavorites(newFavorites);
      console.log('MapPage - Güncel favoriler listesi:', newFavorites);
    } catch (error) {
      console.error('Favori işlemi hatası:', error);
      Alert.alert('Hata', 'Favori işlemi gerçekleştirilemedi');
    }
  };

  // Şarj istasyonunun favori olup olmadığını kontrol et
  const isStationFavorite = (station) => {
    return favorites.some(fav => fav.id === station.place_id);
  };

  const formatCategory = (category) => {
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  if (loading) {
    return (
      <LinearGradient
        colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>
            {locationLoading ? 'Konum alınıyor...' : 'Veriler yükleniyor...'}
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.locationControls}>
          <Text style={styles.headerTitle}>Şarj İstasyonları & Yerler</Text>
          
          {currentLocation && (
            <View style={styles.currentLocationCard}>
              <Ionicons name="location" size={24} color="#4CAF50" />
              <View style={styles.locationInfo}>
                <Text style={styles.locationText}>
                  Mevcut Konum: {currentLocation.latitude.toFixed(4)}, {currentLocation.longitude.toFixed(4)}
                </Text>
                <Text style={styles.locationSubtext}>
                  {isTrackingLocation ? 'Canlı takip aktif' : 'Statik konum'}
                </Text>
              </View>
            </View>
          )}
          
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.locationButton, locationLoading && styles.disabledButton]}
              onPress={getCurrentLocationAndLoadData}
              disabled={locationLoading}
            >
              {locationLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Ionicons name="locate" size={20} color="white" />
              )}
              <Text style={styles.buttonText}>
                {locationLoading ? 'Alınıyor...' : 'Konumu Yenile'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.locationButton,
                isTrackingLocation ? styles.stopButton : styles.startButton
              ]}
              onPress={toggleLocationTracking}
            >
              <Ionicons 
                name={isTrackingLocation ? 'stop' : 'play'} 
                size={20} 
                color="white" 
              />
              <Text style={styles.buttonText}>
                {isTrackingLocation ? 'Takibi Durdur' : 'Canlı Takip'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.locationButton, styles.mapButton]}
            onPress={openMapWithLocation}
          >
            <Ionicons name="map" size={20} color="white" />
            <Text style={styles.buttonText}>
              {stations.length > 0 ? 'Harita Görünümü (İstasyonlarla)' : 'Harita Görünümü'}
            </Text>
          </TouchableOpacity>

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

        {/* Harita Görünümü */}
        {showMap ? (
          <View style={styles.mapContainer}>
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
              
              {/* Şarj istasyonları marker'ları */}
              {stations.map((station, index) => (
                station.lat && station.lon && (
                  <Marker
                    key={`station-${index}`}
                    coordinate={{
                      latitude: parseFloat(station.lat),
                      longitude: parseFloat(station.lon),
                    }}
                    title={station.name}
                    description={`Şarj İstasyonu - ${station.vicinity}`}
                    pinColor="red"
                  />
                )
              ))}
            </MapView>
            
            {/* Harita altında yakındaki istasyonlar listesi */}
            <View style={styles.nearbyPlaces}>
              <Text style={styles.nearbyTitle}>Yakınındaki Şarj İstasyonları ({stations.length})</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {stations.slice(0, 5).map((station, index) => (
                  <TouchableOpacity key={`nearby-station-${index}`} style={styles.nearbyCard}>
                    <Text style={styles.nearbyName}>{station.name}</Text>
                    <Text style={styles.nearbyDistance}>{station.distance} km</Text>
                    <Text style={styles.nearbyCategory}>Şarj İstasyonu</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        ) : (
          // Liste Görünümü
          <View style={styles.listContainer}>
            {/* Şarj İstasyonları */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Şarj İstasyonları ({stations.length})
              </Text>
              {stations.map((station, index) => (
                <View key={index} style={styles.stationCard}>
                  <View style={styles.stationHeader}>
                    <View style={styles.stationMainInfo}>
                      <Ionicons name="car-sport" size={24} color="#8B0000" />
                      <Text style={styles.stationName}>{station.name}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.favoriteButton}
                      onPress={() => toggleStationFavorite(station)}
                    >
                      <Ionicons 
                        name={isStationFavorite(station) ? "heart" : "heart-outline"} 
                        size={20} 
                        color="#8B0000" 
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.stationAddress}>{station.vicinity}</Text>
                  <View style={styles.stationDetails}>
                    <Text style={styles.stationDistance}>
                      📍 {station.distance} km uzaklıkta
                    </Text>
                    <Text style={[
                      styles.stationStatus,
                      { color: station.opening_hours?.open_now ? '#4CAF50' : '#FF6B6B' }
                    ]}>
                      {station.opening_hours?.open_now ? 'Açık' : 'Durum Bilinmiyor'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Yakındaki Yerler */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Yakındaki Yerler ({places.length})
              </Text>
              {places.map((place, index) => (
                <View key={index} style={styles.placeCard}>
                  <View style={styles.placeHeader}>
                    <View style={styles.placeMainInfo}>
                      <Text style={styles.placeTitle}>{place.placeTitle}</Text>
                      <Text style={styles.placeCategory}>
                        {formatCategory(place.category)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.linkButton}
                      onPress={() => openExternalUrl(place.externalUrl)}
                    >
                      <Ionicons name="open-outline" size={20} color="#8B0000" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.placeDetails}>
                    {place.description ? (
                      <Text style={styles.placeDescription}>
                        {place.description}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.placeFooter}>
                    <Text style={styles.coordinates}>
                      İstasyon: {place.stationLat.toFixed(4)}, {place.stationLng.toFixed(4)}
                    </Text>
                    {place.rating > 0 && (
                      <Text style={styles.placeRating}>
                        ⭐ {place.rating}
                      </Text>
                    )}
                  </View>
                </View>
              ))}
            </View>

            {places.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <Ionicons name="map-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>
                  Bu şehirde veri bulunamadı
                </Text>
              </View>
            )}
          </View>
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
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B0000',
    marginBottom: 20,
    textAlign: 'center',
    marginTop: 50,
  },
  locationControls: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  currentLocationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  locationInfo: {
    marginLeft: 10,
    flex: 1,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  locationSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  locationButton: {
    flex: 1,
    backgroundColor: '#8B0000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  stopButton: {
    backgroundColor: '#f44336',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  mapButton: {
    backgroundColor: '#2196F3',
    marginTop: 10,
    flex: 0,
  },
  buttonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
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
  nearbyPlaces: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 15,
    borderRadius: 15,
    margin: 10,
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
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  stationCard: {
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
  stationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stationMainInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 10,
    flex: 1,
  },
  favoriteButton: {
    padding: 8,
    marginLeft: 10,
  },
  stationAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  stationDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stationDistance: {
    fontSize: 12,
    color: '#8B0000',
    fontWeight: '600',
  },
  stationStatus: {
    fontSize: 12,
    fontWeight: '600',
  },
  placeCard: {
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
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  placeMainInfo: {
    flex: 1,
  },
  placeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  placeCategory: {
    fontSize: 12,
    color: '#8B0000',
    backgroundColor: '#FFE5E5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  linkButton: {
    padding: 8,
  },
  placeDetails: {
    marginBottom: 10,
  },
  placeDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
  },
  placeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coordinates: {
    fontSize: 10,
    color: '#999',
  },
  placeRating: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
});
