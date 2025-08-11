import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions, Image, TouchableOpacity, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function StartPage({ navigation }) {
  const logoAnimation = useRef(new Animated.Value(0)).current;
  const buttonsAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo animasyonu - yukarı doğru hafif kayma
    Animated.timing(logoAnimation, {
      toValue: 1,
      duration: 1500,
      useNativeDriver: true,
    }).start();

    // Butonlar animasyonu - logo animasyonundan sonra
    setTimeout(() => {
      Animated.timing(buttonsAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }, 1000);
  }, []);

  const logoTransform = {
    transform: [
      {
        translateY: logoAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [50, -20], // 50px aşağıdan başlayıp 20px yukarı çıkar
        }),
      },
    ],
    opacity: logoAnimation.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0, 0.8, 1],
    }),
  };

  const buttonsTransform = {
    transform: [
      {
        translateY: buttonsAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        }),
      },
    ],
    opacity: buttonsAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
    }),
  };

  const handleSignUp = () => {
    console.log('Kaydol butonuna tıklandı');
    navigation.navigate('SignUp');
  };

  const handleLogin = () => {
    console.log('Giriş Yap butonuna tıklandı');
    navigation.navigate('Login');
  };

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']} // Kırmızıdan beyaza geçiş
      style={styles.container}
    >
      <Animated.View style={[styles.logoContainer, logoTransform]}>
        {/* Gerçek logonuz için bu kısmı kullanın */}
        <Image 
          source={require('../assets/Logo.png')} // Logo dosyanızın yolunu buraya yazın
          style={styles.logo}
          resizeMode="contain"
        />
        
        {/* Veya placeholder logo için bu kısmı kullanın */}
        {/* 
        <View style={styles.logoPlaceholder}>
          <View style={styles.logoInner} />
        </View>
        */}
      </Animated.View>

      <Animated.View style={[styles.buttonsContainer, buttonsTransform]}>
        <TouchableOpacity style={styles.signUpButton} onPress={handleSignUp}>
          <Text style={styles.signUpButtonText}>Kaydol</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Giriş Yap</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 250,
    height: 250,
  },
  buttonsContainer: {
    position: 'absolute',
    bottom: 80,
    width: '80%',
    alignItems: 'center',
  },
  signUpButton: {
    backgroundColor: '#8B0000', // Bordo rengi
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginBottom: 15,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  signUpButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginButton: {
    backgroundColor: 'transparent',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#8B0000', // Bordo rengi
    width: '100%',
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#8B0000', // Bordo rengi
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: '#007AFF',
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoInner: {
    width: 80,
    height: 80,
    backgroundColor: '#fff',
    borderRadius: 40,
  },
});
