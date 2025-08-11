// Firebase konfigürasyonu
// Bu dosyada Firebase proje ayarlarınızı yapacaksınız

import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase proje konfigürasyonu
// Bu bilgileri Firebase Console'dan alacaksınız
const firebaseConfig = {
  apiKey: "AIzaSyD_bzppgyHIHmm9OAp0ROAZEhO1Oo8w9EI",
  authDomain: "myproject-72a48.firebaseapp.com",
  projectId: "myproject-72a48",
  storageBucket: "myproject-72a48.firebasestorage.app",
  messagingSenderId: "454883992398",
  appId: "1:454883992398:web:b5c984328e0480a851341f"
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);

// Authentication'ı AsyncStorage ile birlikte başlat
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export { auth };
export default app;
