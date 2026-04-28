import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { COLORS } from '../../utils/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { storage } from '../../utils/storage';
import { dummyApi } from '../../api/dummyApi';

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const userData = await storage.getUser();
    setUser(userData);
    if (userData) {
      loadBookings(userData.id);
    }
  };

  const loadBookings = async userId => {
    const response = await dummyApi.getUserBookings(userId);
    if (response.success) {
      setBookings(response.data);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadUserData();
    setRefreshing(false);
  };

  const services = [
    {
      id: 1,
      title: 'Pickup Truck',
      iconType: 'MaterialCommunityIcons',
      icon: 'truck-pickup',
      color: '#3b82f6',
      gradient: ['#3b82f6', '#2563eb'],
      description: 'Small items',
      capacity: '1 ton',
    },
    {
      id: 2,
      title: 'Box Truck',
      iconType: 'MaterialCommunityIcons',
      icon: 'truck-delivery',
      color: '#10b981',
      gradient: ['#10b981', '#059669'],
      description: 'Medium cargo',
      capacity: '3 tons',
    },
    {
      id: 3,
      title: 'Flatbed',
      iconType: 'MaterialCommunityIcons',
      icon: 'truck-flatbed',
      color: '#f59e0b',
      gradient: ['#f59e0b', '#d97706'],
      description: 'Large items',
      capacity: '5 tons',
    },
    {
      id: 4,
      title: 'Cargo Van',
      iconType: 'FontAwesome5',
      icon: 'shuttle-van',
      color: '#8b5cf6',
      gradient: ['#8b5cf6', '#7c3aed'],
      description: 'Quick delivery',
      capacity: '800 kg',
    },
    {
      id: 5,
      title: 'Heavy Truck',
      iconType: 'FontAwesome5',
      icon: 'truck-moving',
      color: '#ef4444',
      gradient: ['#ef4444', '#dc2626'],
      description: 'Heavy cargo',
      capacity: '10 tons',
    },
    {
      id: 6,
      title: 'Container',
      iconType: 'MaterialCommunityIcons',
      icon: 'truck-trailer',
      color: '#06b6d4',
      gradient: ['#06b6d4', '#0891b2'],
      description: 'Extra large',
      capacity: '20 tons',
    },
  ];

  const getStatusColor = status => {
    switch (status) {
      case 'pending':
        return COLORS.warning;
      case 'accepted':
        return COLORS.success;
      case 'in_progress':
        return COLORS.primary;
      case 'completed':
        return COLORS.textSecondary;
      default:
        return COLORS.textSecondary;
    }
  };

  const getStatusText = status => {
    switch (status) {
      case 'pending':
        return 'Waiting for offer';
      case 'accepted':
        return 'Accepted';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  const renderTruckIcon = service => {
    if (service.iconType === 'MaterialCommunityIcons') {
      return (
        <MaterialCommunityIcons
          name={service.icon}
          size={36}
          color={service.color}
        />
      );
    } else if (service.iconType === 'FontAwesome5') {
      return (
        <FontAwesome5 name={service.icon} size={30} color={service.color} />
      );
    }
    return <Icon name={service.icon} size={32} color={service.color} />;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>{user?.name || 'Guest'} 👋</Text>
        </View>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Icon name="person-circle" size={45} color={COLORS.accent} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Book Now Card */}
        <View style={styles.bookNowCard}>
          <View style={styles.bookNowContent}>
            <View style={styles.bookNowBadge}>
              <Icon name="flash" size={16} color={COLORS.white} />
              <Text style={styles.bookNowBadgeText}>FAST</Text>
            </View>
            <Text style={styles.bookNowTitle}>Need a truck?</Text>
            <Text style={styles.bookNowSubtitle}>
              Book your ride in seconds ⚡
            </Text>
            <CustomButton
              title="Book Now"
              onPress={() => navigation.navigate('Booking')}
              style={styles.bookButton}
            />
          </View>
          <View style={styles.bookNowIcon}>
            <MaterialCommunityIcons
              name="truck-fast"
              size={80}
              color="rgba(255,255,255,0.3)"
            />
          </View>
        </View>

        {/* Services */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Our Fleet</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.servicesGrid}>
            {services.map(service => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                onPress={() => navigation.navigate('Booking')}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.serviceIcon,
                    { backgroundColor: service.color + '15' },
                  ]}
                >
                  {renderTruckIcon(service)}
                </View>
                <Text style={styles.serviceTitle}>{service.title}</Text>
                <View style={styles.serviceFooter}>
                  <Icon
                    name="cube-outline"
                    size={12}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.serviceCapacity}>{service.capacity}</Text>
                </View>
                <View
                  style={[
                    styles.serviceBadge,
                    { backgroundColor: service.color },
                  ]}
                >
                  <Text style={styles.serviceBadgeText}>Available</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Bookings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Bookings</Text>
            {bookings.length > 0 && (
              <TouchableOpacity>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            )}
          </View>

          {bookings.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons
                name="truck-outline"
                size={80}
                color={COLORS.border}
              />
              <Text style={styles.emptyText}>No bookings yet</Text>
              <Text style={styles.emptySubtext}>
                Your bookings will appear here
              </Text>
              <CustomButton
                title="Book Your First Ride"
                onPress={() => navigation.navigate('Booking')}
                style={styles.emptyButton}
                variant="outline"
              />
            </View>
          ) : (
            bookings.slice(0, 3).map(booking => (
              <TouchableOpacity
                key={booking.id}
                style={styles.bookingCard}
                onPress={() => {
                  if (booking.status === 'pending' && booking.priceOffer) {
                    navigation.navigate('PriceOffer', {
                      bookingId: booking.id,
                    });
                  } else if (booking.status === 'accepted') {
                    navigation.navigate('Tracking', { bookingId: booking.id });
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={styles.bookingHeader}>
                  <View style={styles.bookingIdContainer}>
                    <MaterialCommunityIcons
                      name="file-document"
                      size={20}
                      color={COLORS.primary}
                    />
                    <Text style={styles.bookingId}>#{booking.id}</Text>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: getStatusColor(booking.status) + '20',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statusDot,
                        { backgroundColor: getStatusColor(booking.status) },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(booking.status) },
                      ]}
                    >
                      {getStatusText(booking.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.bookingRoute}>
                  <View style={styles.routeItem}>
                    <View style={styles.locationDotStart} />
                    <Text style={styles.routeText} numberOfLines={1}>
                      {booking.from}
                    </Text>
                  </View>
                  <Icon
                    name="arrow-forward"
                    size={16}
                    color={COLORS.textSecondary}
                    style={styles.routeArrow}
                  />
                  <View style={styles.routeItem}>
                    <View style={styles.locationDotEnd} />
                    <Text style={styles.routeText} numberOfLines={1}>
                      {booking.to}
                    </Text>
                  </View>
                </View>

                {booking.priceOffer && (
                  <View style={styles.priceContainer}>
                    <View style={styles.priceLeft}>
                      <Icon name="pricetag" size={16} color={COLORS.primary} />
                      <Text style={styles.priceLabel}>Offered Price</Text>
                    </View>
                    <Text style={styles.priceValue}>
                      ${booking.priceOffer.price}
                    </Text>
                  </View>
                )}

                <Text style={styles.bookingDate}>
                  <Icon
                    name="calendar-outline"
                    size={12}
                    color={COLORS.textSecondary}
                  />{' '}
                  {new Date(booking.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why Choose Us</Text>
          <View style={styles.featuresList}>
            <FeatureItem
              icon="shield-checkmark"
              title="Verified Drivers"
              description="All our drivers are verified and trained"
              color={COLORS.success}
            />
            <FeatureItem
              icon="time"
              title="Quick Service"
              description="Fast pickup and delivery guaranteed"
              color={COLORS.primary}
            />
            <FeatureItem
              icon="cash"
              title="Best Prices"
              description="Competitive rates with no hidden fees"
              color={COLORS.blue}
            />
            <FeatureItem
              icon="headset"
              title="24/7 Support"
              description="Round the clock customer support"
              color={COLORS.accent}
            />
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

function FeatureItem({ icon, title, description, color }) {
  return (
    <View style={styles.featureItem}>
      <View
        style={[styles.featureIconContainer, { backgroundColor: color + '15' }]}
      >
        <Icon name={icon} size={24} color={color} />
      </View>
      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={COLORS.border} />
    </View>
  );
}

function CustomButton({ title, onPress, style, variant }) {
  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === 'outline' && styles.buttonOutline,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.buttonText,
          variant === 'outline' && styles.buttonTextOutline,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    backgroundColor: COLORS.primary,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  greeting: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '500',
    opacity: 0.7,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: 4,
  },
  profileButton: {
    padding: 4,
  },
  bookNowCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    margin: 20,
    padding: 24,
    borderRadius: 20,
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    overflow: 'hidden',
  },
  bookNowContent: {
    flex: 1,
    zIndex: 1,
  },
  bookNowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  bookNowBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  bookNowTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 4,
  },
  bookNowSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: 16,
  },
  bookButton: {
    backgroundColor: COLORS.white,
    alignSelf: 'flex-start',
    elevation: 4,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  buttonText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  buttonTextOutline: {
    color: COLORS.primary,
  },
  bookNowIcon: {
    position: 'absolute',
    right: -20,
    bottom: -10,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAll: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  serviceCard: {
    width: '31%',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 16,
    margin: '1%',
    elevation: 3,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    position: 'relative',
  },
  serviceIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    alignSelf: 'center',
  },
  serviceTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
    textAlign: 'center',
  },
  serviceFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceCapacity: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  serviceBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  serviceBadgeText: {
    color: COLORS.white,
    fontSize: 8,
    fontWeight: '700',
  },
  bookingCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingId: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bookingRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 12,
  },
  routeItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationDotStart: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginRight: 8,
  },
  locationDotEnd: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.error,
    marginRight: 8,
  },
  routeText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '500',
  },
  routeArrow: {
    marginHorizontal: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: 8,
  },
  priceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  priceValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bookingDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  emptyState: {
    backgroundColor: COLORS.white,
    padding: 40,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  emptyButton: {
    marginTop: 8,
  },
  featuresList: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 8,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  featureDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
});
