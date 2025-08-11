# Google Places API Kurulum Rehberi

## 1. Google Cloud Console'a Giriş Yapın
- https://console.cloud.google.com/ adresine gidin
- Google hesabınızla giriş yapın

## 2. Yeni Proje Oluşturun (veya mevcut projeyi seçin)
- Sol üstteki proje seçicisinden "New Project" seçin
- Proje adı girin (örn: "MyTravelApp")
- "Create" butonuna tıklayın

## 3. Places API'yi Etkinleştirin
- Sol menüden "APIs & Services" > "Library" seçin
- "Places API" arayın
- "Places API" seçin ve "Enable" butonuna tıklayın

## 4. API Anahtarı Oluşturun
- Sol menüden "APIs & Services" > "Credentials" seçin
- "+ CREATE CREDENTIALS" > "API key" seçin
- API anahtarınız oluşturulacak

## 5. API Anahtarını Güvenli Hale Getirin
- Oluşturulan API anahtarının yanındaki "Edit" butonuna tıklayın
- "API restrictions" bölümünde "Restrict key" seçin
- Sadece şu API'leri seçin:
  - Places API
  - Places API (New)
  - Geocoding API
  - Maps Static API

## 6. Faturalandırma Ayarlayın
- Sol menüden "Billing" seçin
- Kredi kartı bilgilerinizi girin
- Google $200 ücretsiz kredi veriyor (aylık)

## ⚠️ ÖNEMLİ NOTLAR:
- API kullanımı ücretlidir, ama Google aylık $200 ücretsiz kredi veriyor
- Günlük 1000 istek ücretsiz
- Güvenlik için API anahtarınızı kimseyle paylaşmayın
- Production uygulamalarda IP kısıtlaması ekleyin

## 7. API Anahtarını Uygulamaya Ekleyin
API anahtarınızı aldıktan sonra bu rehberin 2. adımını takip edin.
