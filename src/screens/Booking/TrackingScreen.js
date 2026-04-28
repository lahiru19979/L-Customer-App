import React, {useState, useEffect, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert,
  Animated,
} from 'react-native';
import {COLORS} from '../../utils/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import {dummyApi} from '../../api/dummyApi';

export default function TrackingScreen({navigation, route}) {
  const {bookingId} = route.params;
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadTrackingData();
    const interval = setInterval(loadTrackingData, 5000); // Update every 5 seconds
    
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    return () => clearInterval(interval);
  }, []);

  const loadTrackingData = async () => {
    const response = await dummyApi.getTrackingData(bookingId);
    if (response.success) {
      setTrackingData(response.data);
      setLoading(false);
      
      // Animate map to show truck location
      if (mapRef.current && response.data.currentLocation) {
        mapRef.current.animateToRegion({
          ...response.data.currentLocation,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    }
  };

  const handleCall = () => {
    if (trackingData?.driverPhone) {
      Linking.openURL(`tel:${trackingData.driverPhone}`);
    }
  };

  const handleMessage = () => {
    Alert.alert('Message Driver', 'This feature will be available soon!');
  };

  const handleCancelRide = () => {
    Alert.alert(
      'Cancel Ride',
      'Are you sure you want to cancel this ride?',
      [
        {text: 'No', style: 'cancel'},
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Cancelled', 'Your ride has been cancelled');
            navigation.navigate('Home');
          },
        },
      ],
    );
  };

  if (loading || !trackingData) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading tracking data...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: trackingData.currentLocation.latitude,
          longitude: trackingData.currentLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}>
        {/* Truck Location Marker */}
        <Marker
          coordinate={trackingData.currentLocation}
          anchor={{x: 0.5, y: 0.5}}>
          <View style={styles.truckMarker}>
            <Text style={styles.truckIcon}>🚚</Text>
          </View>
        </Marker>
      </MapView>

      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}>
        <Icon name="arrow-back" size={24} color={COLORS.text} />
      </TouchableOpacity>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Animated.View
          style={[
            styles.statusIndicator,
            {transform: [{scale: pulseAnim}]},
          ]}
        />
        <Text style={styles.statusText}>Driver is on the way</Text>
      </View>

      {/* Bottom Sheet */}
      <View style={styles.bottomSheet}>
        {/* Handle */}
        <View style={styles.handle} />

        {/* ETA Card */}
        <View style={styles.etaCard}>
          <Icon name="time-outline" size={32} color={COLORS.primary} />
          <View style={styles.etaContent}>
            <Text style={styles.etaLabel}>Estimated Arrival</Text>
            <Text style={styles.etaTime}>{trackingData.estimatedArrival}</Text>
          </View>
        </View>

        {/* Driver Info */}
        <View style={styles.driverCard}>
          <View style={styles.driverHeader}>
            <View style={styles.driverAvatar}>
              <Icon name="person" size={30} color={COLORS.white} />
            </View>
            <View style={styles.driverInfo}>
              <Text style={styles.driverName}>{trackingData.driverName}</Text>
              <View style={styles.ratingContainer}>
                <Icon name="star" size={14} color="#fbbf24" />
                <Text style={styles.ratingText}>4.9</Text>
              </View>
              <Text style={styles.truckNumber}>{trackingData.truckNumber}</Text>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleCall}>
                <Icon name="call" size={20} color={COLORS.white} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.messageButton]}
                onPress={handleMessage}>
                <Icon name="chatbubble" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Trip Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Trip Progress</Text>
          <View style={styles.progressSteps}>
            <StepItem
              icon="checkmark-circle"
              label="Booking Confirmed"
              completed
            />
            <StepItem
              icon="navigate-circle"
              label="Driver En Route"
              completed
              active
            />
            <StepItem icon="location" label="Pickup" />
            <StepItem icon="flag" label="Delivery" />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={() =>
              Alert.alert('Share', 'Share trip details with friends')
            }>
            <Icon name="share-social-outline" size={20} color={COLORS.primary} />
            <Text style={styles.shareButtonText}>Share Trip</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancelRide}>
            <Text style={styles.cancelButtonText}>Cancel Ride</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function StepItem({icon, label, completed, active}) {
  return (
    <View style={styles.stepItem}>
      <View
        style={[
          styles.stepIcon,
          completed && styles.stepIconCompleted,
          active && styles.stepIconActive,
        ]}>
        <Icon
          name={icon}
          size={20}
          color={
            completed || active ? COLORS.white : COLORS.textSecondary
          }
        />
      </View>
      <View style={styles.stepContent}>
        <Text
          style={[
            styles.stepLabel,
            (completed || active) && styles.stepLabelActive,
          ]}>
          {label}
        </Text>
        {active && <Text style={styles.stepSubLabel}>In Progress</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  statusBar: {
    position: 'absolute',
    top: 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.success,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  truckMarker: {
    backgroundColor: COLORS.white,
    borderRadius: 30,
    padding: 8,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  truckIcon: {
    fontSize: 32,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 12,
    elevation: 8,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  etaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  etaContent: {
    marginLeft: 16,
  },
  etaLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  etaTime: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.primary,
  },
  driverCard: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  truckNumber: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  actionButtons: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  messageButton: {
    backgroundColor: COLORS.secondary,
  },
  progressCard: {
    backgroundColor: COLORS.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  progressSteps: {},
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepIconCompleted: {
    backgroundColor: COLORS.success,
  },
  stepIconActive: {
    backgroundColor: COLORS.primary,
  },
  stepContent: {
    flex: 1,
  },
  stepLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  stepLabelActive: {
    color: COLORS.text,
    fontWeight: '600',
  },
  stepSubLabel: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: 2,
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary + '10',
    paddingVertical: 14,
    borderRadius: 12,
    marginRight: 8,
  },
  shareButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  cancelButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    paddingVertical: 14,
    borderRadius: 12,
    marginLeft: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.error,
  },
});