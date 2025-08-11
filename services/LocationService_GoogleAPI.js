// API Service dosyası - Gerçek Google Places API entegrasyonu
import * as Location from 'expo-location';

// API anahtarınızı buraya ekleyin
const GOOGLE_PLACES_API_KEY = 'YOUR_GOOGLE_PLACES_API_KEY'; // Google Cloud Console'dan aldığınız anahtarı buraya yapıştırın

class LocationService {
  // Şehir koordinatları - fallback için
  static cityCoordinates = {
    'Ankara': { latitude: 39.9334, longitude: 32.8597 },
    'İstanbul': { latitude: 41.0082, longitude: 28.9784 },
    'İzmir': { latitude: 38.4192, longitude: 27.1287 },
    'Bursa': { latitude: 40.1826, longitude: 29.0665 },
    'Antalya': { latitude: 36.8969, longitude: 30.7133 },
  };

  // Kullanıcının mevcut konumunu al
  static async getCurrentLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Konum izni reddedildi, Ankara koordinatları kullanılıyor');
        return this.cityCoordinates['Ankara'];
      }

      const location = await Location.getCurrentPositionAsync({});
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.log('Konum alınamadı, Ankara koordinatları kullanılıyor');
      return this.cityCoordinates['Ankara'];
    }
  }

  // Şehir adından koordinat al (Geocoding API)
  static async getCoordinatesFromCity(cityName) {
    try {
      if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
        console.log('API anahtarı bulunamadı, fallback koordinat kullanılıyor:', cityName);
        return this.cityCoordinates[cityName] || this.cityCoordinates['Ankara'];
      }

      const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(cityName)}&key=${GOOGLE_PLACES_API_KEY}`;
      
      const response = await fetch(geocodeUrl);
      const data = await response.json();

      if (data.status === 'OK' && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return {
          latitude: location.lat,
          longitude: location.lng
        };
      } else {
        console.log('Geocoding hatası:', data.status);
        return this.cityCoordinates[cityName] || this.cityCoordinates['Ankara'];
      }
    } catch (error) {
      console.error('Geocoding hatası:', error);
      return this.cityCoordinates[cityName] || this.cityCoordinates['Ankara'];
    }
  }

  // Şarj istasyonlarını ara (Places API)
  static async searchChargingStations(latitude, longitude) {
    try {
      if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
        console.log('API anahtarı bulunamadı, mock veri kullanılıyor');
        return this.getMockChargingStations(latitude, longitude);
      }

      const placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=10000&type=gas_station&keyword=electric%20charging%20station&key=${GOOGLE_PLACES_API_KEY}`;
      
      const response = await fetch(placesUrl);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.results.map(place => ({
          place_id: place.place_id,
          name: place.name,
          vicinity: place.vicinity,
          geometry: place.geometry,
          rating: place.rating,
          opening_hours: place.opening_hours,
          types: place.types,
          photos: place.photos
        }));
      } else {
        console.log('Places API hatası:', data.status);
        return this.getMockChargingStations(latitude, longitude);
      }
    } catch (error) {
      console.error('Şarj istasyonu arama hatası:', error);
      return this.getMockChargingStations(latitude, longitude);
    }
  }

  // Turistik yerleri ara (Places API)
  static async searchTouristSpots(latitude, longitude, radius = 2000) {
    try {
      if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
        console.log('API anahtarı bulunamadı, mock veri kullanılıyor');
        return this.getMockTouristSpots();
      }

      const placesUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=tourist_attraction|restaurant|cafe|shopping_mall&key=${GOOGLE_PLACES_API_KEY}`;
      
      const response = await fetch(placesUrl);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.results.map(place => ({
          place_id: place.place_id,
          name: place.name,
          types: place.types,
          vicinity: place.vicinity,
          geometry: place.geometry,
          rating: place.rating,
          opening_hours: place.opening_hours,
          photos: place.photos
        }));
      } else {
        console.log('Places API hatası:', data.status);
        return this.getMockTouristSpots();
      }
    } catch (error) {
      console.error('Turistik yer arama hatası:', error);
      return this.getMockTouristSpots();
    }
  }

  // Mock şarj istasyonları (fallback)
  static getMockChargingStations(latitude, longitude) {
    const mockStations = [
      {
        name: 'Zorlu Enerji Şarj İstasyonu',
        vicinity: 'Çankaya, Ankara',
        geometry: { location: { lat: latitude + 0.01, lng: longitude + 0.01 } },
        rating: 4.2,
        opening_hours: { open_now: true },
        place_id: 'mock_zorlu_1'
      },
      {
        name: 'Petrol Ofisi Elektrikli Şarj',
        vicinity: 'Kızılay, Ankara',
        geometry: { location: { lat: latitude - 0.01, lng: longitude - 0.01 } },
        rating: 4.5,
        opening_hours: { open_now: true },
        place_id: 'mock_po_1'
      }
    ];
    return mockStations;
  }

  // Mock turistik yerler (fallback)
  static getMockTouristSpots() {
    return [
      {
        name: 'Starbucks Coffee',
        types: ['cafe'],
        vicinity: 'Çankaya/Ankara',
        geometry: { location: { lat: 39.9200, lng: 32.8540 } },
        rating: 4.1,
        place_id: 'mock_starbucks_1'
      },
      {
        name: 'McDonald\'s',
        types: ['restaurant'],
        vicinity: 'Kızılay/Ankara',
        geometry: { location: { lat: 39.9340, lng: 32.8600 } },
        rating: 3.8,
        place_id: 'mock_mcdonalds_1'
      }
    ];
  }

  // İki nokta arası mesafe hesapla (Haversine formülü)
  static calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Dünya yarıçapı (metre)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance;
  }

  // Google Places fotoğraf URL'si oluştur
  static getPhotoUrl(photoReference, maxWidth = 400) {
    if (!photoReference || GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
      return `https://via.placeholder.com/${maxWidth}x300/FF6B6B/FFFFFF?text=Foto`;
    }
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${GOOGLE_PLACES_API_KEY}`;
  }

  // Yer detaylarını al (Place Details API)
  static async getPlaceDetails(placeId) {
    try {
      if (GOOGLE_PLACES_API_KEY === 'YOUR_GOOGLE_PLACES_API_KEY') {
        return null;
      }

      const detailsUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,vicinity,formatted_phone_number,website,opening_hours,photos&key=${GOOGLE_PLACES_API_KEY}`;
      
      const response = await fetch(detailsUrl);
      const data = await response.json();

      if (data.status === 'OK') {
        return data.result;
      }
      return null;
    } catch (error) {
      console.error('Yer detayı alma hatası:', error);
      return null;
    }
  }

  // Kategori çevirisi
  static translateCategory(category) {
    const translations = {
      'gas_station': 'Şarj İstasyonu',
      'electric_vehicle_charging_station': 'Elektrikli Araç Şarj İstasyonu',
      'restaurant': 'Restoran',
      'cafe': 'Kafe',
      'shopping_mall': 'AVM',
      'tourist_attraction': 'Turistik Yer',
      'hospital': 'Hastane',
      'pharmacy': 'Eczane',
      'bank': 'Banka',
      'atm': 'ATM',
      'lodging': 'Konaklama',
      'museum': 'Müze',
      'park': 'Park',
      'church': 'Kilise',
      'mosque': 'Cami'
    };
    return translations[category] || category;
  }

  // API anahtarı kontrolü
  static isApiKeyConfigured() {
    return GOOGLE_PLACES_API_KEY !== 'YOUR_GOOGLE_PLACES_API_KEY';
  }

  // API kullanım durumu
  static getApiStatus() {
    if (this.isApiKeyConfigured()) {
      return {
        status: 'configured',
        message: 'Google Places API aktif - Gerçek veriler kullanılıyor'
      };
    } else {
      return {
        status: 'not_configured',
        message: 'API anahtarı bulunamadı - Mock veriler kullanılıyor'
      };
    }
  }
}

export default LocationService;
