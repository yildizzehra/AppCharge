import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from '../firebase';

class AuthService {
  // Kullanıcı kaydı
  async signUp(email, password, displayName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Kullanıcı profil bilgilerini güncelle
      if (displayName) {
        await updateProfile(user, {
          displayName: displayName
        });
      }
      
      // Email doğrulama gönder
      await sendEmailVerification(user);
      
      return {
        success: true,
        user: user,
        message: 'Hesap başarıyla oluşturuldu! Lütfen email adresinizi doğrulayın.'
      };
    } catch (error) {
      return {
        success: false,
        error: error.code,
        message: this.getErrorMessage(error.code)
      };
    }
  }

  // Kullanıcı girişi
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return {
        success: true,
        user: userCredential.user,
        message: 'Giriş başarılı!'
      };
    } catch (error) {
      return {
        success: false,
        error: error.code,
        message: this.getErrorMessage(error.code)
      };
    }
  }

  // Kullanıcı çıkışı
  async signOut() {
    try {
      await signOut(auth);
      return {
        success: true,
        message: 'Çıkış başarılı!'
      };
    } catch (error) {
      return {
        success: false,
        error: error.code,
        message: 'Çıkış yapılırken bir hata oluştu.'
      };
    }
  }

  // Şifre sıfırlama
  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
      return {
        success: true,
        message: 'Şifre sıfırlama bağlantısı email adresinize gönderildi.'
      };
    } catch (error) {
      return {
        success: false,
        error: error.code,
        message: this.getErrorMessage(error.code)
      };
    }
  }

  // Kullanıcı durumu dinleyicisi
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, callback);
  }

  // Mevcut kullanıcıyı al
  getCurrentUser() {
    return auth.currentUser;
  }

  // Hata mesajlarını Türkçe'ye çevir
  getErrorMessage(errorCode) {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'Bu email adresi ile kayıtlı kullanıcı bulunamadı.';
      case 'auth/wrong-password':
        return 'Hatalı şifre.';
      case 'auth/email-already-in-use':
        return 'Bu email adresi zaten kullanımda.';
      case 'auth/weak-password':
        return 'Şifre çok zayıf. En az 6 karakter olmalıdır.';
      case 'auth/invalid-email':
        return 'Geçersiz email adresi.';
      case 'auth/too-many-requests':
        return 'Çok fazla başarısız deneme. Lütfen daha sonra tekrar deneyin.';
      case 'auth/network-request-failed':
        return 'Ağ bağlantısı hatası. İnternet bağlantınızı kontrol edin.';
      case 'auth/user-disabled':
        return 'Bu hesap devre dışı bırakılmış.';
      default:
        return 'Bilinmeyen bir hata oluştu. Lütfen tekrar deneyin.';
    }
  }
}

export default new AuthService();
