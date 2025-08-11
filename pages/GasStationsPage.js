import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LocationService from '../services/LocationService';

export default function GasStationsPage() {
  const [searchText, setSearchText] = useState('');
  const [chargingStations, setChargingStations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('Tümü');

  // Araç şarj istasyonlarını arama fonksiyonu
  const searchChargingStations = async (location) => {
    if (!location.trim()) {
      Alert.alert('Hata', 'Lütfen bir şehir veya ilçe adı girin.');
      return;
    }

    setLoading(true);
    try {
      // Şehir adından koordinat al
      const coordinates = await LocationService.getCoordinatesFromCity(location);
      
      if (!coordinates) {
        Alert.alert('Hata', 'Girilen şehir bulunamadı. Lütfen geçerli bir şehir adı girin.');
        setLoading(false);
        return;
      }

      // Google Places API ile gerçek şarj istasyonları ara
      const stations = await LocationService.searchChargingStations(
        coordinates.latitude, 
        coordinates.longitude
      );

      if (stations.length === 0) {
        Alert.alert('Bilgi', 'Bu bölgede şarj istasyonu bulunamadı.');
        setChargingStations([]);
      } else {
        // Kullanıcı konumuna göre mesafe hesapla
        const currentLocation = await LocationService.getCurrentLocation();
        
        const stationsWithDistance = stations.map(station => ({
          ...station,
          distance: `${LocationService.calculateDistance(
            currentLocation.latitude,
            currentLocation.longitude,
            station.latitude,
            station.longitude
          )} km`,
          // Örnek veriler - gerçek API'den gelmeyenler
          powerKW: '22 kW', // Bu bilgiyi detay API'sinden alabilirsiniz
          connections: ['Type 2'], 
          status: station.isOperational ? 'Operasyonel' : 'Kapalı',
          cost: '₺6.50/kWh', // Fiyat bilgisi için ayrı API gerekli
        }));

        setChargingStations(stationsWithDistance);
      }
    } catch (error) {
      console.error('Şarj istasyonları aranırken hata:', error);
      Alert.alert('Hata', 'Şarj istasyonları aranırken bir hata oluştu.');
      // Hata durumunda örnek veri göster
      setChargingStations(getExampleChargingStations(location));
    } finally {
      setLoading(false);
    }
  };

  // Örnek şarj istasyonu verisi
  const getExampleChargingStations = (location) => [
    {
      id: 1,
      name: 'Tesla Supercharger',
      address: `Bilkent Center, ${location}`,
      distance: '2.1 km',
      powerKW: '150 kW',
      connections: ['Type 2', 'CCS'],
      status: 'Operasyonel',
      rating: 4.8,
      isOperational: true,
      cost: '₺8.50/kWh'
    },
    {
      id: 2,
      name: 'ZES Mobil Şarj İstasyonu',
      address: `Kızılay Meydan, ${location}`,
      distance: '3.2 km',
      powerKW: '22 kW',
      connections: ['Type 2'],
      status: 'Operasyonel',
      rating: 4.3,
      isOperational: true,
      cost: '₺6.20/kWh'
    },
    {
      id: 3,
      name: 'Enerjisa Şarj İstasyonu',
      address: `Merkez, ${location}`,
      distance: '4.5 km',
      powerKW: '50 kW',
      connections: ['Type 2', 'CCS', 'CHAdeMO'],
      status: 'Operasyonel',
      rating: 4.1,
      isOperational: true,
      cost: '₺7.80/kWh'
    },
    {
      id: 4,
      name: 'Eşarj Şarj İstasyonu',
      address: `${location} AVM`,
      distance: '5.8 km',
      powerKW: '11 kW',
      connections: ['Type 2'],
      status: 'Operasyonel',
      rating: 3.9,
      isOperational: true,
      cost: '₺5.50/kWh'
    },
    {
      id: 5,
      name: 'Voltrun Şarj İstasyonu',
      address: `${location} Merkez`,
      distance: '6.2 km',
      powerKW: '75 kW',
      connections: ['Type 2', 'CCS'],
      status: 'Bakımda',
      rating: 4.0,
      isOperational: false,
      cost: '₺7.20/kWh'
    }
  ];

  const filterOptions = ['Tümü', 'Hızlı Şarj', 'AC Şarj', 'DC Şarj', 'Ücretsiz'];

  // Filtrelenmiş istasyonlar
  const filteredStations = selectedFilter === 'Tümü' 
    ? chargingStations 
    : chargingStations.filter(station => {
        if (selectedFilter === 'Hızlı Şarj') return parseInt(station.powerKW) >= 50;
        if (selectedFilter === 'AC Şarj') return station.connections.includes('Type 2');
        if (selectedFilter === 'DC Şarj') return station.connections.includes('CCS') || station.connections.includes('CHAdeMO');
        if (selectedFilter === 'Ücretsiz') return station.cost.includes('Ücretsiz');
        return true;
      });

  return (
    <LinearGradient
      colors={['#FF6B6B', '#FFE5E5', '#FFFFFF']}
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Araç Şarj İstasyonları</Text>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Şehir veya ilçe adı girin (örn: Ankara, Çankaya)..."
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={() => searchChargingStations(searchText)}
          />
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={() => searchChargingStations(searchText)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#8B0000" />
            ) : (
              <Ionicons name="arrow-forward" size={20} color="#8B0000" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
        >
          {filterOptions.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterButton,
                selectedFilter === filter && styles.selectedFilterButton
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text style={[
                styles.filterText,
                selectedFilter === filter && styles.selectedFilterText
              ]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
        {filteredStations.length === 0 && !loading ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="car" size={60} color="#ccc" />
            <Text style={styles.emptyText}>
              {searchText ? 'Şarj istasyonu bulunamadı' : 'Aramak için şehir veya ilçe adı girin'}
            </Text>
            <Text style={styles.emptySubText}>
              Örnek: Ankara, İstanbul, Çankaya
            </Text>
          </View>
        ) : (
          filteredStations.map((station) => (
            <TouchableOpacity key={station.id} style={styles.stationCard}>
              <View style={styles.stationHeader}>
                <View style={styles.stationInfo}>
                  <Text style={styles.stationName}>{station.name}</Text>
                  <View style={styles.statusContainer}>
                    <View style={[
                      styles.statusDot, 
                      { backgroundColor: station.isOperational ? '#4CAF50' : '#F44336' }
                    ]} />
                    <Text style={styles.status}>{station.status}</Text>
                  </View>
                </View>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.rating}>{station.rating}</Text>
                </View>
              </View>

              <Text style={styles.address}>{station.address}</Text>

              <View style={styles.detailsRow}>
                <View style={styles.powerInfo}>
                  <Ionicons name="flash" size={16} color="#8B0000" />
                  <Text style={styles.powerText}>{station.powerKW}</Text>
                </View>
                
                <View style={styles.distanceInfo}>
                  <Ionicons name="location-outline" size={16} color="#666" />
                  <Text style={styles.distance}>{station.distance}</Text>
                </View>
                
                <View style={styles.costInfo}>
                  <Ionicons name="card-outline" size={16} color="#666" />
                  <Text style={styles.cost}>{station.cost}</Text>
                </View>
              </View>

              <View style={styles.connectionsContainer}>
                <Text style={styles.connectionsLabel}>Bağlantı Türleri:</Text>
                <View style={styles.connectionsList}>
                  {station.connections.map((connection, index) => (
                    <View key={index} style={styles.connectionTag}>
                      <Text style={styles.connectionText}>{connection}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.primaryButton}>
                  <Ionicons name="information-circle" size={16} color="#fff" />
                  <Text style={styles.primaryButtonText}>Detaylar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.secondaryButton}>
                  <Ionicons name="navigate" size={16} color="#8B0000" />
                  <Text style={styles.secondaryButtonText}>Yol Tarifi</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.tertiaryButton}>
                  <Ionicons name="call" size={16} color="#8B0000" />
                  <Text style={styles.tertiaryButtonText}>Ara</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 50,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#8B0000',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 15,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  searchButton: {
    marginLeft: 10,
    padding: 5,
  },
  filterContainer: {
    marginBottom: 10,
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  selectedFilterButton: {
    backgroundColor: '#8B0000',
  },
  filterText: {
    fontSize: 14,
    color: '#8B0000',
    fontWeight: '600',
  },
  selectedFilterText: {
    color: '#fff',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 5,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  stationCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  stationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  stationInfo: {
    flex: 1,
  },
  stationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  status: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    lineHeight: 20,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  powerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  powerText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#8B0000',
    fontWeight: 'bold',
  },
  distanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  distance: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
  },
  costInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cost: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
  },
  connectionsContainer: {
    marginBottom: 15,
  },
  connectionsLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
    fontWeight: '600',
  },
  connectionsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  connectionTag: {
    backgroundColor: 'rgba(139, 0, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 5,
    marginBottom: 5,
  },
  connectionText: {
    fontSize: 10,
    color: '#8B0000',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#8B0000',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    flex: 1,
    justifyContent: 'center',
    marginRight: 8,
  },
  primaryButtonText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#F8F8F8',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    flex: 1,
    justifyContent: 'center',
    marginRight: 8,
  },
  secondaryButtonText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#8B0000',
    fontWeight: '600',
  },
  tertiaryButton: {
    backgroundColor: '#F8F8F8',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    flex: 1,
    justifyContent: 'center',
  },
  tertiaryButtonText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#8B0000',
    fontWeight: '600',
  },
});
