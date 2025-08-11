# 🔑 Google Places API Anahtarı Kurulum Rehberi

## API Anahtarınızı Aldıktan Sonra:

### 1. LocationService.js Dosyasını Açın
```
services/LocationService.js
```

### 2. Bu Satırı Bulun:
```javascript
const GOOGLE_PLACES_API_KEY = 'YOUR_GOOGLE_PLACES_API_KEY';
```

### 3. API Anahtarınızı Yapıştırın:
```javascript
const GOOGLE_PLACES_API_KEY = 'AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxx'; // Buraya kendi anahtarınızı yazın
```

### 4. Dosyayı Kaydedin ve Uygulamayı Yeniden Başlatın

## ✅ Kurulum Tamamlandıktan Sonra:

- **Yeşil durum çubuğu**: "Google Places API aktif - Gerçek veriler kullanılıyor"
- **Gerçek şarj istasyonları** görüntülenecek
- **Gerçek yakındaki yerler** gösterilecek
- **Gerçek fotoğraflar** yüklenecek
- **Gerçek puanlar ve yorumlar** görünecek

## 🚨 API Anahtarı Yoksa:

- **Turuncu durum çubuğu**: "API anahtarı bulunamadı - Mock veriler kullanılıyor"
- Uygulama çalışmaya devam eder ama örnek verilerle

## 💰 Maliyet Bilgisi:

- **Günlük 1000 istek ÜCRETSIZ**
- **Aylık $200 ücretsiz kredi** (Google'dan)
- Normal kullanımda aylık maliyet çok düşük ($5-20 arası)

## 🔒 Güvenlik Önerileri:

1. **API anahtarınızı kimseyle paylaşmayın**
2. **GitHub'a yüklerken .gitignore ekleyin**
3. **Production'da IP kısıtlaması yapın**
4. **Günlük kullanım limitlerini ayarlayın**

## 📞 Destek:

Herhangi bir sorun yaşarsanız:
- Google Cloud Console > Support
- Stack Overflow
- Google Places API dokümantasyonu
