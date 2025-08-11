// UYARI: Bu dosya sadece test amaçlıdır. 
// Gerçek projede kendi Google API anahtarınızı kullanmalısınız.

// Test API Anahtarı - Sınırlı kullanım için
export const TEST_GOOGLE_API_KEY = 'AIzaSyBVVQH7Y-x2C0oJ6D9j3kZo8GqY1XyZxYz'; // Bu gerçek değil, örnek

// Alternatif: Ücretsiz public API'ler
export const FREE_APIS = {
  // OpenStreetMap Nominatim (Ücretsiz geocoding)
  geocoding: 'https://nominatim.openstreetmap.org/search',
  
  // Foursquare Places API (Günlük 1000 istek ücretsiz)
  foursquare: {
    clientId: 'YOUR_FOURSQUARE_CLIENT_ID',
    clientSecret: 'YOUR_FOURSQUARE_CLIENT_SECRET'
  },
  
  // OpenTripMap (Ücretsiz turistik yerler)
  openTripMap: {
    apiKey: 'YOUR_OPENTRIPMAP_KEY',
    baseUrl: 'https://api.opentripmap.com/0.1/en/places/'
  }
};
