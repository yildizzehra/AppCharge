# 📱 Telefonunuza Şarj İstasyonları Uygulaması Kurulum Rehberi

## 🚀 Hızlı Kurulum (Expo Go ile)

### 1. Telefonunuza Expo Go İndirin
- **Android:** Google Play Store'dan "Expo Go" aratın ve indirin
- **iPhone:** App Store'dan "Expo Go" aratın ve indirin

### 2. Bilgisayarda Expo Server Başlatın
```powershell
cd "c:\Users\ZEHRA YILDIZ\Downloads\MyNewProject"
npx expo start
```

### 3. QR Kod ile Bağlanın
- Terminal'de çıkan QR kodu telefonunuzla tarayın
- Expo Go uygulamasındaki "Scan QR Code" seçeneğini kullanın
- Uygulama otomatik olarak yüklenecek ve çalışacak

### 4. Uygulamayı Kullanın
- Artık uygulamanız telefonunuzda çalışıyor
- Tüm özellikler (harita, rota planlama, şarj istasyonları) kullanılabilir
- Gerçek GPS konumunuzu kullanacak

## 📋 Önemli Notlar
- Bu yöntemle uygulama telefonunuzda kalıcı olarak kurulur
- İnternet bağlantısı olduğu sürece çalışır
- Bilgisayarın açık olması gerekmez (ilk kurulumdan sonra)
- Uygulamayı kapatıp açabilirsiniz

## 🔧 Sorun Giderme

### QR Kod "Kullanılabilir Veri Bulunamadı" Hatası:
1. **Terminal'de 'w' tuşuna basın** - Web tarayıcısında açılacak
2. **Telefon tarayıcısında açın**: Açılan web adresini telefonunuzun tarayıcısında açın
3. **Expo server'ı yeniden başlatın**: `npx expo start --tunnel` komutu ile
4. **Farklı QR kod tarayıcı** kullanın (Google Lens, kamera uygulaması)

### Diğer Sorunlar:
- QR kod görünmüyorsa: Terminal'de 'w' basıp web tarayıcısında açın
- Bağlantı sorunu varsa: Telefon ve bilgisayarın aynı WiFi'de olduğundan emin olun
- Yavaş çalışıyorsa: WiFi bağlantınızı kontrol edin

### Alternatif Yöntem (Manuel):
1. Terminal'de çıkan `exp://192.168.x.x:19000` adresini not alın
2. Expo Go uygulamasında "Enter URL manually" seçin
3. Adresi manuel olarak girin

## 📱 APK Dosyası İçin (Gelişmiş)
APK dosyası oluşturmak için Android Studio gerekli. Şimdilik Expo Go yöntemi önerilir.

---
✅ **Bu yöntemle uygulamanız telefonunuzda tamamen çalışır durumda olacak!**
