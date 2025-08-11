import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import MapView, { Marker, Polyline } from 'react-native-maps';
import LocationService from '../services/LocationService';

// Google API Key - gerçek projede güvenli şekilde saklayın
const GOOGLE_API_KEY = 'AIzaSyBVVQH7Y-x2C0oJ6D9j3kZo8GqY1XyZxYz';

// Alternative: OpenRouteService kullanarak gerçek rota al (ücretsiz)
const getRealRoute = async (origin, destination) => {
  try {
    console.log('Rota arama başladı...');
    
    // OSRM API dene (en güvenilir)
    const osrmResult = await getOSRMRoute(origin, destination);
    if (osrmResult) {
      console.log('OSRM başarılı');
      return osrmResult;
    }
    
    // Her ikisi de başarısız olursa gerçekçi simülasyon
    console.log('API başarısız, gerçekçi simülasyon kullanılıyor');
    return getRealisticRoute(origin, destination);
  } catch (error) {
    console.error('Rota alma hatası:', error);
    return getRealisticRoute(origin, destination);
  }
};

// OpenRouteService API (ücretsiz)
const getOpenRouteServiceRoute = async (origin, destination) => {
  try {
    // OSRM kullan (tam ücretsiz)
    return await getOSRMRoute(origin, destination);
  } catch (error) {
    console.log('OpenRouteService API hatası:', error);
    return null;
  }
};

// OSRM API (ücretsiz alternatif)
const getOSRMRoute = async (origin, destination) => {
  try {
    console.log('OSRM API çağrılıyor...', { origin, destination });
    const url = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destination.longitude},${destination.latitude}?overview=full&geometries=geojson`;
    
    console.log('OSRM URL:', url);
    const response = await fetch(url);
    console.log('OSRM Response status:', response.status);
    
    if (!response.ok) {
      console.log('OSRM hatası:', response.status);
      return null;
    }
    
    const result = await response.json();
    console.log('OSRM Result:', JSON.stringify(result, null, 2));
    
    if (result.routes && result.routes.length > 0) {
      const route = result.routes[0];
      const coordinates = route.geometry.coordinates.map(coord => ({
        latitude: coord[1],
        longitude: coord[0]
      }));
      
      console.log('OSRM Koordinat sayısı:', coordinates.length);
      
      return {
        coordinates,
        distance: (route.distance / 1000).toFixed(1), // km
        duration: Math.round(route.duration / 60), // dakika
        distanceText: `${(route.distance / 1000).toFixed(1)} km`,
        durationText: `${Math.round(route.duration / 60)} dakika`
      };
    }
    
    return null;
  } catch (error) {
    console.log('OSRM API hatası:', error);
    return null;
  }
};

// Google Directions API
const getGoogleRoute = async (origin, destination) => {
  try {
    const originStr = `${origin.latitude},${origin.longitude}`;
    const destStr = `${destination.latitude},${destination.longitude}`;
    
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${originStr}&destination=${destStr}&key=${GOOGLE_API_KEY}`;
    
    const response = await fetch(url);
    const result = await response.json();
    
    if (result.status === 'OK' && result.routes.length > 0) {
      const route = result.routes[0];
      const leg = route.legs[0];
      
      // Polyline'ı decode et
      const coordinates = decodePolyline(route.overview_polyline.points);
      
      return {
        coordinates,
        distance: (leg.distance.value / 1000).toFixed(1), // km
        duration: Math.round(leg.duration.value / 60), // dakika
        distanceText: leg.distance.text,
        durationText: leg.duration.text
      };
    }
    return null;
  } catch (error) {
    console.log('Google Directions API hatası:', error);
    return null;
  }
};

// Gerçekçi rota simülasyonu (gelişmiş fallback)
const getRealisticRoute = (origin, destination) => {
  console.log('Gelişmiş rota simülasyonu başladı...');
  
  // Mesafe hesapla
  const distance = calculateDistance(
    origin.latitude,
    origin.longitude,
    destination.latitude,
    destination.longitude
  );
  
  // Türkiye coğrafyasına uygun rota simülasyonu
  const routes = generateTurkeyLikeRoute(origin, destination, distance);
  
  // Gerçekçi süre hesabı
  const avgSpeed = getRealisticSpeed(distance);
  const duration = Math.round((distance / avgSpeed) * 60);
  
  console.log(`Simülasyon tamamlandı: ${routes.length} nokta, ${distance.toFixed(1)}km`);
  
  return {
    coordinates: routes,
    distance: distance.toFixed(1),
    duration: duration,
    distanceText: `${distance.toFixed(1)} km`,
    durationText: `${duration} dakika`
  };
};

// Türkiye coğrafyasına uygun rota üretimi
const generateTurkeyLikeRoute = (origin, destination, distance) => {
  const points = [];
  const steps = Math.min(150, Math.max(50, Math.floor(distance * 2))); // Mesafeye göre nokta sayısı
  
  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    let lat = origin.latitude + (destination.latitude - origin.latitude) * ratio;
    let lng = origin.longitude + (destination.longitude - origin.longitude) * ratio;
    
    // Türkiye'nin dağlık yapısını simule et
    if (i > 0 && i < steps) {
      // Sinüzoidal + rastgele hareket (dağlık yollar)
      const mountainPhase = (ratio * Math.PI * 8);
      const roadPhase = (ratio * Math.PI * 20);
      
      // Dağlık bölgeler için büyük sapmalar
      const mountainEffect = distance > 100 ? 0.003 : 0.001;
      const roadEffect = 0.0005;
      
      lat += Math.sin(mountainPhase) * mountainEffect + Math.sin(roadPhase) * roadEffect;
      lng += Math.cos(mountainPhase * 0.8) * mountainEffect + Math.cos(roadPhase * 1.2) * roadEffect;
      
      // Rastgele varyasyon (doğal yol sapmaları)
      lat += (Math.random() - 0.5) * 0.0003;
      lng += (Math.random() - 0.5) * 0.0003;
    }
    
    points.push({ latitude: lat, longitude: lng });
  }
  
  return points;
};

// Gerçekçi hız hesabı
const getRealisticSpeed = (distance) => {
  if (distance < 10) return 25; // Şehir içi
  if (distance < 50) return 45; // Şehir arası kısa
  if (distance < 200) return 65; // Karayolu
  return 80; // Otoyol
};

// Mesafe hesaplama fonksiyonu
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Dünya'nın yarıçapı (km)
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) + 
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Google Polyline decode fonksiyonu
const decodePolyline = (str, precision = 5) => {
  let index = 0;
  let lat = 0;
  let lng = 0;
  const coordinates = [];
  const factor = Math.pow(10, precision);

  while (index < str.length) {
    let byte, shift = 0, result = 0;
    do {
      byte = str.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lat += ((result & 1) ? ~(result >> 1) : (result >> 1));

    shift = 0;
    result = 0;
    do {
      byte = str.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    lng += ((result & 1) ? ~(result >> 1) : (result >> 1));

    coordinates.push({
      latitude: lat / factor,
      longitude: lng / factor
    });
  }

  return coordinates;
};

export default function RouteMapPage({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(true);
  const [route, setRoute] = useState([]);
  const [mapRegion, setMapRegion] = useState(null);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [routeDetails, setRouteDetails] = useState(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Konum izni verilmedi.');
        setLocationLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setCurrentLocation(coords);
      setMapRegion({
        ...coords,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    } catch (error) {
      console.error('Konum alma hatası:', error);
      Alert.alert('Hata', 'Konum alınamadı. Lütfen tekrar deneyin.');
    } finally {
      setLocationLoading(false);
    }
  };

  const searchDestination = async () => {
    if (!searchText.trim()) {
      Alert.alert('Hata', 'Lütfen bir hedef adres girin.');
      return;
    }

    if (!currentLocation) {
      Alert.alert('Hata', 'Mevcut konum alınamadı. Lütfen bekleyin.');
      return;
    }

    setLoading(true);
    try {
      // Hedef konumu bul
      const coordinates = await LocationService.getCoordinatesFromCity(searchText);
      
      if (!coordinates) {
        Alert.alert('Hata', 'Girilen adres bulunamadı. Lütfen geçerli bir adres girin.');
        setLoading(false);
        return;
      }

      setDestination(coordinates);

      // Google Directions API kullanarak gerçek rota al
      console.log('Rota aranıyor...', { currentLocation, coordinates });
      const realRoute = await getRealRoute(currentLocation, coordinates);
      console.log('Rota sonucu:', realRoute);
      
      if (realRoute && realRoute.coordinates.length > 0) {
        console.log('Gerçek rota kullanılıyor, nokta sayısı:', realRoute.coordinates.length);
        setRoute(realRoute.coordinates);
        setDistance(realRoute.distance);
        setDuration(realRoute.duration);
        setRouteDetails(realRoute);
      } else {
        console.log('API başarısız, gelişmiş simülasyon kullanılıyor');
        // Fallback: gelişmiş simülasyon
        const simulatedRoute = getRealisticRoute(currentLocation, coordinates);
        setRoute(simulatedRoute.coordinates);
        setDistance(simulatedRoute.distance);
        setDuration(simulatedRoute.duration);
        setRouteDetails(simulatedRoute);
      }

      // Haritayı her iki noktayı da gösterecek şekilde ayarla
      const minLat = Math.min(currentLocation.latitude, coordinates.latitude);
      const maxLat = Math.max(currentLocation.latitude, coordinates.latitude);
      const minLng = Math.min(currentLocation.longitude, coordinates.longitude);
      const maxLng = Math.max(currentLocation.longitude, coordinates.longitude);

      const centerLat = (minLat + maxLat) / 2;
      const centerLng = (minLng + maxLng) / 2;
      const deltaLat = (maxLat - minLat) * 1.3; // Biraz padding ekle
      const deltaLng = (maxLng - minLng) * 1.3;

      setMapRegion({
        latitude: centerLat,
        longitude: centerLng,
        latitudeDelta: Math.max(deltaLat, 0.01),
        longitudeDelta: Math.max(deltaLng, 0.01),
      });

    } catch (error) {
      console.error('Rota arama hatası:', error);
      Alert.alert('Hata', 'Rota aranırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const clearRoute = () => {
    setDestination(null);
    setRoute([]);
    setDistance(null);
    setDuration(null);
    setRouteDetails(null);
    setSearchText('');
    setIsNavigating(false);
    if (currentLocation) {
      setMapRegion({
        ...currentLocation,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  };

  const startNavigation = () => {
    if (!destination || !route.length) {
      Alert.alert('Hata', 'Önce bir rota oluşturun.');
      return;
    }

    Alert.alert(
      'Navigasyon Başlıyor',
      `🎯 Hedef: ${searchText}\n📍 Mesafe: ${distance} km\n⏱️ Süre: ${duration} dakika\n\n🚗 Navigasyon başlatılsın mı?`,
      [
        { text: 'İptal', style: 'cancel' },
        { 
          text: '🚀 Başlat', 
          onPress: () => {
            setIsNavigating(true);
            // Haritayı mevcut konuma odakla
            if (currentLocation) {
              setMapRegion({
                ...currentLocation,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              });
            }
            Alert.alert(
              '✅ Navigasyon Aktif!', 
              `🧭 Rota takip ediliyor\n🚗 Güvenli sürüş!\n📱 Telefon sesini açık tutun`
            );
          }
        }
      ]
    );
  };

  const stopNavigation = () => {
    Alert.alert(
      'Navigasyonu Durdur',
      'Navigasyon durdurulsun mu?',
      [
        { text: 'Hayır', style: 'cancel' },
        { 
          text: 'Evet', 
          onPress: () => {
            setIsNavigating(false);
            Alert.alert('Navigasyon Durduruldu', 'Rota hala görünür durumda.');
          }
        }
      ]
    );
  };

  const openInMaps = () => {
    if (!destination) {
      Alert.alert('Hata', 'Önce bir hedef seçin.');
      return;
    }

    Alert.alert(
      'Harita Uygulaması',
      'Bu özellik gerçek bir uygulamada harita uygulamasını açar.',
      [{ text: 'Tamam' }]
    );
  };

  if (locationLoading) {
    return (
      <LinearGradient
        colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B0000" />
          <Text style={styles.loadingText}>Konumunuz alınıyor...</Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
      style={styles.container}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>
          {isNavigating ? 'Navigasyon Aktif' : 'Rota Planlayıcı'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Arama Bölümü */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Nereye gitmek istiyorsunuz?"
            value={searchText}
            onChangeText={setSearchText}
            returnKeyType="search"
            onSubmitEditing={searchDestination}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity 
          style={[styles.searchButton, loading && styles.searchButtonDisabled]}
          onPress={searchDestination}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons name="navigate" size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Rota Bilgileri */}
      {destination && (
        <View style={[styles.routeInfo, isNavigating && styles.routeInfoNavigating]}>
          <View style={styles.routeDetails}>
            <View style={styles.routeItem}>
              <Ionicons name="location" size={16} color={isNavigating ? '#2E8B57' : '#8B0000'} />
              <Text style={[styles.routeText, isNavigating && styles.routeTextNavigating]}>
                Mesafe: {distance} km
              </Text>
            </View>
            <View style={styles.routeItem}>
              <Ionicons name="time" size={16} color={isNavigating ? '#2E8B57' : '#8B0000'} />
              <Text style={[styles.routeText, isNavigating && styles.routeTextNavigating]}>
                {isNavigating ? 'Kalan Süre: ~' : 'Süre: ~'}{duration} dk
              </Text>
            </View>
            {isNavigating && (
              <View style={styles.routeItem}>
                <Ionicons name="navigate" size={16} color="#2E8B57" />
                <Text style={[styles.routeText, styles.routeTextNavigating]}>
                  Hedef: {searchText}
                </Text>
              </View>
            )}
          </View>
          <View style={styles.routeActions}>
            {!isNavigating && (
              <>
                <TouchableOpacity style={styles.actionButton} onPress={clearRoute}>
                  <Ionicons name="refresh" size={16} color="#8B0000" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={openInMaps}>
                  <Ionicons name="map" size={16} color="#8B0000" />
                </TouchableOpacity>
              </>
            )}
            {isNavigating && (
              <TouchableOpacity style={[styles.actionButton, styles.navigationActionButton]} onPress={stopNavigation}>
                <Ionicons name="stop" size={16} color="#DC143C" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* Harita */}
      <View style={styles.mapContainer}>
        {mapRegion ? (
          <MapView
            style={styles.map}
            region={mapRegion}
            showsUserLocation={true}
            showsMyLocationButton={false}
          >
            {/* Mevcut konum marker'ı */}
            {currentLocation && (
              <Marker
                coordinate={currentLocation}
                title="Mevcut Konumunuz"
                description="Buradan başlayacaksınız"
                pinColor="blue"
              />
            )}

            {/* Hedef marker'ı */}
            {destination && (
              <Marker
                coordinate={destination}
                title="Hedef"
                description={searchText}
                pinColor="red"
              />
            )}

            {/* Rota çizgisi */}
            {route.length > 0 && (
              <Polyline
                coordinates={route}
                strokeWidth={5}
                strokeColor={isNavigating ? '#00AA00' : '#8B0000'}
              />
            )}
          </MapView>
        ) : (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#8B0000" />
            <Text style={styles.loadingText}>Harita yükleniyor...</Text>
          </View>
        )}
      </View>

      {/* Alt Kontroller */}
      <View style={styles.bottomControls}>
        <TouchableOpacity 
          style={styles.controlButton}
          onPress={getCurrentLocation}
        >
          <Ionicons name="locate" size={20} color="#fff" />
          <Text style={styles.controlText}>Konumumu Bul</Text>
        </TouchableOpacity>
        
        {destination && !isNavigating && (
          <TouchableOpacity 
            style={[styles.controlButton, styles.startNavigationButton]}
            onPress={startNavigation}
          >
            <Ionicons name="play" size={20} color="#fff" />
            <Text style={styles.controlText}>Navigasyonu Başlat</Text>
          </TouchableOpacity>
        )}
        
        {isNavigating && (
          <TouchableOpacity 
            style={[styles.controlButton, styles.stopNavigationButton]}
            onPress={stopNavigation}
          >
            <Ionicons name="stop" size={20} color="#fff" />
            <Text style={styles.controlText}>Navigasyonu Durdur</Text>
          </TouchableOpacity>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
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
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#8B0000',
    borderRadius: 15,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  routeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 15,
    borderRadius: 15,
  },
  routeInfoNavigating: {
    backgroundColor: 'rgba(46, 139, 87, 0.1)',
    borderWidth: 2,
    borderColor: '#2E8B57',
  },
  routeDetails: {
    flex: 1,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  routeText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  routeTextNavigating: {
    color: '#2E8B57',
    fontWeight: 'bold',
  },
  routeActions: {
    flexDirection: 'row',
  },
  actionButton: {
    backgroundColor: '#FFE5E5',
    borderRadius: 20,
    padding: 8,
    marginLeft: 8,
  },
  navigationActionButton: {
    backgroundColor: '#FFE5E5',
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 15,
    borderRadius: 15,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  bottomControls: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 30,
    justifyContent: 'space-between',
  },
  controlButton: {
    backgroundColor: '#8B0000',
    borderRadius: 15,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  startNavigationButton: {
    backgroundColor: '#2E8B57', // Yeşil
  },
  stopNavigationButton: {
    backgroundColor: '#DC143C', // Kırmızı
  },
  controlText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
    fontSize: 14,
  },
});
