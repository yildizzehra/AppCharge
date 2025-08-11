# Firebase Authentication Kurulumu

## Firebase Projesi Oluşturma

1. **Firebase Console'a gidin**: https://console.firebase.google.com/
2. **"Proje Oluştur"** butonuna tıklayın
3. Proje ismi girin (örn: "MyNewProject")
4. Google Analytics'i istege bağlı olarak aktif edin
5. **"Proje Oluştur"** butonuna tıklayın

## Web Uygulaması Ekleme

1. Firebase Console'da projenizi açın
2. **"Uygulamanızı Firebase'e ekleyin"** bölümünde **Web ikonu (</>)** tıklayın
3. Uygulama takma adı girin (örn: "MyNewProject Web")
4. **"Uygulamayı kaydet"** butonuna tıklayın
5. Konfigürasyon bilgilerini kopyalayın

## Authentication Kurulumu

1. Sol menüden **"Authentication"** seçin
2. **"Başlayın"** butonuna tıklayın
3. **"Sign-in method"** sekmesine gidin
4. **"Email/Password"** seçin ve **"Etkinleştir"** butonuna tıklayın
5. **"Kaydet"** butonuna tıklayın

## Konfigürasyon Dosyasını Güncelleme

\`firebase.js\` dosyasındaki konfigürasyon bilgilerini Firebase Console'dan aldığınız bilgilerle değiştirin:

\`\`\`javascript
const firebaseConfig = {
  apiKey: "your-api-key-here",           // Firebase Console'dan kopyalayın
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
\`\`\`

## Önemli Notlar

- **Email Doğrulama**: Yeni kayıt olan kullanıcılara otomatik email doğrulama gönderilir
- **Şifre Sıfırlama**: "Şifremi Unuttum" özelliği aktif
- **Güvenli Oturum**: AsyncStorage ile oturum kalıcılığı
- **Hata Yönetimi**: Tüm Firebase hataları Türkçe mesajlara çevrilir

## Kullanım

1. Uygulamayı başlatın: \`npm start\`
2. **Kaydol** ile yeni hesap oluşturun
3. Email doğrulama linki size gönderilecek
4. **Giriş Yap** ile hesabınıza giriş yapın
5. Dashboard sayfasına yönlendirileceksiniz

## Güvenlik

- Şifreler Firebase tarafından güvenli şekilde hash'lenir
- Authentication token'ları otomatik yenilenir
- Oturum bilgileri cihazda güvenli şekilde saklanır
