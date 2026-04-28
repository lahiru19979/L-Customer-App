import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {COLORS} from '../utils/colors';

// Dummy locations data for search
const DUMMY_LOCATIONS = [
  {id: '1', name: 'Colombo Fort', address: 'Colombo 00100', lat: 6.9271, lng: 79.8612},
  {id: '2', name: 'Battaramulla', address: 'Battaramulla 10120', lat: 6.8984, lng: 79.9130},
  {id: '3', name: 'Kollupitiya', address: 'Colombo 00300', lat: 6.9075, lng: 79.8550},
  {id: '4', name: 'Mount Lavinia', address: 'Mount Lavinia', lat: 6.8354, lng: 79.8700},
  {id: '5', name: 'Negombo', address: 'Negombo', lat: 7.2077, lng: 79.8357},
  {id: '6', name: 'Kandy', address: 'Kandy 20000', lat: 7.2906, lng: 80.6337},
  {id: '7', name: 'Galle', address: 'Galle 80000', lat: 6.0535, lng: 80.2209},
  {id: '8', name: 'Jaffna', address: 'Jaffna 40000', lat: 9.6615, lng: 80.0255},
  {id: '9', name: 'Matara', address: 'Matara 81000', lat: 5.9485, lng: 80.5358},
  {id: '10', name: 'Anuradhapura', address: 'Anuradhapura 50000', lat: 8.3114, lng: 80.4037},
  {id: '11', name: 'Nugegoda', address: 'Nugegoda 10250', lat: 6.8611, lng: 79.8898},
  {id: '12', name: 'Maharagama', address: 'Maharagama 10280', lat: 6.8498, lng: 79.9267},
  {id: '13', name: 'Dehiwala', address: 'Dehiwala-Mount Lavinia', lat: 6.8401, lng: 79.8750},
  {id: '14', name: 'Moratuwa', address: 'Moratuwa 10400', lat: 6.7735, lng: 79.8816},
  {id: '15', name: 'Kesbewa', address: 'Kesbewa 10290', lat: 6.7954, lng: 79.9545},
  {id: '16', name: 'Ratnapura', address: 'Ratnapura 70000', lat: 6.6931, lng: 80.3888},
  {id: '17', name: 'Kurunegala', address: 'Kurunegala 60000', lat: 7.4868, lng: 80.3600},
  {id: '18', name: 'Badulla', address: 'Badulla 90000', lat: 6.9890, lng: 81.0554},
  {id: '19', name: 'Trincomalee', address: 'Trincomalee 31000', lat: 8.5874, lng: 81.2152},
  {id: '20', name: 'Batticaloa', address: 'Batticaloa 30000', lat: 7.7170, lng: 81.7000},
];

export default function LocationPicker({
  visible,
  onClose,
  onSelectLocation,
  type = 'pickup', // 'pickup' or 'destination'
  currentLocation,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 6.9271,
    longitude: 79.8612,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [showMap, setShowMap] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: 1,
      tension: 50,
      friction: 9,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.length > 0) {
      const filtered = DUMMY_LOCATIONS.filter(
        loc => 
          loc.name.toLowerCase().includes(text.toLowerCase()) ||
          loc.address.toLowerCase().includes(text.toLowerCase())
      );
      setResults(filtered);
    } else {
      setResults([]);
    }
  };

  const handleSelectLocation = (location) => {
    setSelectedLocation(location);
    setShowMap(true);
    setMapRegion({
      latitude: location.lat,
      longitude: location.lng,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const handleConfirm = () => {
    if (selectedLocation) {
      onSelectLocation(selectedLocation);
      onClose();
    }
  };

  const handleMapPress = (e) => {
    const {latitude, longitude} = e.nativeEvent.coordinate;
    // Reverse geocode (dummy)
    const newLocation = {
      id: Date.now().toString(),
      name: 'Custom Location',
      address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      lat: latitude,
      lng: longitude,
    };
    setSelectedLocation(newLocation);
  };

  const handleUseCurrentLocation = () => {
    // Dummy current location
    const currentLoc = {
      id: 'current',
      name: 'Current Location',
      address: 'Your current position',
      lat: 6.9271 + (Math.random() - 0.5) * 0.01,
      lng: 79.8612 + (Math.random() - 0.5) * 0.01,
    };
    setSelectedLocation(currentLoc);
    setShowMap(true);
    setMapRegion({
      latitude: currentLoc.lat,
      longitude: currentLoc.lng,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={onClose} style={styles.closeButton}>
        <Icon name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        {type === 'pickup' ? 'Set Pickup Location' : 'Set Destination'}
      </Text>
      <View style={styles.placeholderHeader} />
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <View style={[
          styles.searchDot,
          {backgroundColor: type === 'pickup' ? COLORS.success : COLORS.error}
        ]} />
        <TextInput
          style={styles.searchInput}
          placeholder={type === 'pickup' ? 'Search pickup location...' : 'Search destination...'}
          placeholderTextColor={COLORS.textSecondary}
          value={searchQuery}
          onChangeText={handleSearch}
          autoFocus
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="close-circle" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderQuickLocations = () => (
    <View style={styles.quickLocations}>
      <TouchableOpacity 
        style={styles.quickLocationButton}
        onPress={handleUseCurrentLocation}>
        <View style={styles.quickLocationIcon}>
          <Icon name="locate" size={20} color={COLORS.primary} />
        </View>
        <Text style={styles.quickLocationText}>Use Current Location</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={styles.quickLocationButton}
        onPress={() => {
          if (currentLocation) {
            handleSelectLocation(currentLocation);
          }
        }}>
        <View style={styles.quickLocationIcon}>
          <Icon name="home" size={20} color={COLORS.secondary} />
        </View>
        <Text style={styles.quickLocationText}>Saved Places</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRecentSearches = () => (
    <View style={styles.recentSection}>
      <Text style={styles.recentTitle}>Recent Places</Text>
      {['Home - Colombo', 'Office - Battaramulla', 'Gym - Nugegoda'].map((place, index) => (
        <TouchableOpacity key={index} style={styles.recentItem}>
          <View style={styles.recentIcon}>
            <Icon name="time-outline" size={20} color={COLORS.textSecondary} />
          </View>
          <View style={styles.recentContent}>
            <Text style={styles.recentName}>{place}</Text>
            <Text style={styles.recentAddress}>Colombo, Sri Lanka</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderSearchResults = () => (
    <FlatList
      data={results}
      keyExtractor={(item) => item.id}
      renderItem={({item}) => (
        <TouchableOpacity
          style={styles.resultItem}
          onPress={() => handleSelectLocation(item)}>
          <View style={styles.resultIcon}>
            <Icon name="location-outline" size={20} color={COLORS.textSecondary} />
          </View>
          <View style={styles.resultContent}>
            <Text style={styles.resultName}>{item.name}</Text>
            <Text style={styles.resultAddress}>{item.address}</Text>
          </View>
          <Icon name="chevron-forward" size={20} color={COLORS.border} />
        </TouchableOpacity>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );

  const renderMap = () => (
    <View style={styles.mapContainer}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        region={mapRegion}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton
      >
        {selectedLocation && (
          <Marker
            coordinate={{
              latitude: selectedLocation.lat,
              longitude: selectedLocation.lng,
            }}
            draggable
            onDragEnd={(e) => {
              const {latitude, longitude} = e.nativeEvent.coordinate;
              setSelectedLocation({
                ...selectedLocation,
                lat: latitude,
                lng: longitude,
              });
            }}
          >
            <View style={styles.markerContainer}>
              <MaterialCommunityIcons 
                name={type === 'pickup' ? 'map-marker-radius' : 'flag-checkered'} 
                size={40} 
                color={type === 'pickup' ? COLORS.success : COLORS.error} 
              />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Map Overlay Info */}
      <View style={styles.mapInfo}>
        <View style={styles.mapInfoDot} />
        <Text style={styles.mapInfoText}>
          Tap on map to set location or drag the pin
        </Text>
      </View>

      {/* Bottom Actions */}
      <View style={styles.mapActions}>
        <View style={styles.selectedLocationInfo}>
          <Icon name="location" size={16} color={COLORS.primary} />
          <Text style={styles.selectedLocationText} numberOfLines={2}>
            {selectedLocation?.name || 'Select a location on the map'}
          </Text>
        </View>
        <View style={styles.mapActionButtons}>
          <TouchableOpacity 
            style={styles.backToSearch}
            onPress={() => setShowMap(false)}>
            <Icon name="search" size={20} color={COLORS.text} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.confirmButton}
            onPress={handleConfirm}>
            <Text style={styles.confirmButtonText}>Confirm Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <Animated.View 
      style={[
        styles.container,
        {
          transform: [{
            translateY: slideAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [600, 0],
            })
          }]
        }
      ]}>
      {renderHeader()}
      
      {!showMap ? (
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.content}>
          {renderSearchBar()}
          {renderQuickLocations()}
          {results.length > 0 ? renderSearchResults() : renderRecentSearches()}
        </KeyboardAvoidingView>
      ) : (
        renderMap()
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.white,
    zIndex: 1000,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
  },
  placeholderHeader: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    paddingVertical: 12,
  },
  quickLocations: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  quickLocationButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  quickLocationIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    elevation: 2,
  },
  quickLocationText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
  },
  recentSection: {
    flex: 1,
    paddingTop: 12,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  recentIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recentContent: {
    flex: 1,
  },
  recentName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  recentAddress: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  resultAddress: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 68,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  mapInfo: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  mapInfoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginRight: 8,
  },
  mapInfoText: {
    color: COLORS.white,
    fontSize: 13,
  },
  mapActions: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 8,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  selectedLocationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  selectedLocationText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
    flex: 1,
  },
  mapActionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backToSearch: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  confirmButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});