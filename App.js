import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StartPage, SignUpPage, LoginPage, DashboardPage, HomePage, GasStationsPage, TouristSpotsPage, TouristPlacesPage, ProfilePage, MapPage, FavoritesPage, RouteMapPage } from './pages';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const HomeStack = createStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomePage} />
      <HomeStack.Screen name="Favorites" component={FavoritesPage} />
      <HomeStack.Screen name="TouristPlaces" component={TouristPlacesPage} />
      <HomeStack.Screen name="RouteMap" component={RouteMapPage} />
    </HomeStack.Navigator>
  );
}

function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'GasStations') {
            iconName = focused ? 'car' : 'car-outline';
          } else if (route.name === 'TouristSpots') {
            iconName = focused ? 'location' : 'location-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#8B0000',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStackNavigator} 
        options={{ tabBarLabel: 'Ana Sayfa' }}
      />
      <Tab.Screen 
        name="GasStations" 
        component={MapPage} 
        options={{ tabBarLabel: 'Şarj İstasyonları' }}
      />
      <Tab.Screen 
        name="TouristSpots" 
        component={TouristSpotsPage} 
        options={{ tabBarLabel: 'Harita' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfilePage} 
        options={{ tabBarLabel: 'Profil' }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#8B0000" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        screenOptions={{
          headerShown: false,
        }}
      >
        {user ? (
          // Kullanıcı giriş yapmış - Bottom Tab Navigation göster
          <Stack.Screen name="MainApp" component={BottomTabNavigator} />
        ) : (
          // Kullanıcı giriş yapmamış
          <>
            <Stack.Screen name="Start" component={StartPage} />
            <Stack.Screen name="SignUp" component={SignUpPage} />
            <Stack.Screen name="Login" component={LoginPage} />
          </>
        )}
      </Stack.Navigator>
      <StatusBar style="auto" />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}
