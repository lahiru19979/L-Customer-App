import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {COLORS} from '../../utils/colors';
import Header from '../../components/Header';
import CustomButton from '../../components/CustomButton';
import Icon from 'react-native-vector-icons/Ionicons';
import {dummyApi} from '../../api/dummyApi';

export default function PriceOfferScreen({navigation, route}) {
  const {bookingId} = route.params;
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    loadBooking();
    const interval = setInterval(loadBooking, 2000); // Poll every 2 seconds
    return () => clearInterval(interval);
  }, []);

  const loadBooking = async () => {
    const response = await dummyApi.getBooking(bookingId);
    if (response.success) {
      setBooking(response.data);
      setLoading(false);
    }
  };

  const handleAcceptOffer = async () => {
    Alert.alert(
      'Accept Offer',
      'Do you want to accept this price offer and proceed?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Accept',
          onPress: async () => {
            setAccepting(true);
            try {
              const response = await dummyApi.acceptOffer(bookingId);
              if (response.success) {
                Alert.alert('Success', 'Offer accepted! Tracking started.', [
                  {
                    text: 'Track Ride',
                    onPress: () =>
                      navigation.replace('Tracking', {bookingId}),
                  },
                ]);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to accept offer');
            } finally {
              setAccepting(false);
            }
          },
        },
      ],
    );
  };

  const handleDeclineOffer = () => {
    Alert.alert(
      'Decline Offer',
      'Are you sure you want to decline this offer?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Decline',
          style: 'destructive',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Header
          title="Price Offer"
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading booking details...</Text>
        </View>
      </View>
    );
  }

  if (!booking.priceOffer) {
    return (
      <View style={styles.container}>
        <Header
          title="Price Offer"
          onBackPress={() => navigation.goBack()}
        />
        <View style={styles.waitingContainer}>
          <View style={styles.waitingIcon}>
            <Icon name="time-outline" size={80} color={COLORS.warning} />
          </View>
          <Text style={styles.waitingTitle}>Waiting for Merchant</Text>
          <Text style={styles.waitingText}>
            Your booking request has been sent to available merchants. You'll
            receive a price offer soon!
          </Text>
          <View style={styles.loadingDots}>
            <View style={styles.dot} />
            <View style={[styles.dot, styles.dotDelay1]} />
            <View style={[styles.dot, styles.dotDelay2]} />
          </View>
          <View style={styles.bookingDetailsCard}>
            <Text style={styles.cardTitle}>Booking Details</Text>
            <DetailRow icon="location" label="From" value={booking.from} />
            <DetailRow icon="location" label="To" value={booking.to} />
            <DetailRow
              icon="cube"
              label="Item"
              value={booking.itemDescription}
            />
            <DetailRow
              icon="car-sport"
              label="Truck Type"
              value={booking.truckType}
            />
          </View>
        </View>
      </View>
    );
  }

  const offer = booking.priceOffer;

  return (
    <View style={styles.container}>
      <Header title="Price Offer" onBackPress={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Success Header */}
        <View style={styles.successHeader}>
          <Icon name="checkmark-circle" size={80} color={COLORS.success} />
          <Text style={styles.successTitle}>Offer Received!</Text>
          <Text style={styles.successSubtitle}>
            A merchant has sent you a price offer
          </Text>
        </View>

        {/* Merchant Card */}
        <View style={styles.merchantCard}>
          <View style={styles.merchantHeader}>
            <View style={styles.merchantAvatar}>
              <Text style={styles.merchantAvatarText}>
                {offer.merchantName.charAt(0)}
              </Text>
            </View>
            <View style={styles.merchantInfo}>
              <Text style={styles.merchantName}>{offer.merchantName}</Text>
              <View style={styles.ratingContainer}>
                <Icon name="star" size={16} color="#fbbf24" />
                <Text style={styles.ratingText}>4.8 (120 rides)</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Price Card */}
        <View style={styles.priceCard}>
          <Text style={styles.priceLabel}>Offered Price</Text>
          <Text style={styles.priceAmount}>${offer.price}</Text>
          <View style={styles.estimatedTime}>
            <Icon name="time-outline" size={20} color={COLORS.primary} />
            <Text style={styles.estimatedTimeText}>
              Estimated time: {offer.estimatedTime}
            </Text>
          </View>
        </View>

        {/* Trip Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Trip Details</Text>
          
          <View style={styles.routeContainer}>
            <View style={styles.routeLine} />
            
            <View style={styles.locationRow}>
              <View style={styles.locationDotStart} />
              <View style={styles.locationContent}>
                <Text style={styles.locationLabel}>Pickup</Text>
                <Text style={styles.locationText}>{booking.from}</Text>
              </View>
            </View>

            <View style={[styles.locationRow, styles.locationRowEnd]}>
              <View style={styles.locationDotEnd} />
              <View style={styles.locationContent}>
                <Text style={styles.locationLabel}>Delivery</Text>
                <Text style={styles.locationText}>{booking.to}</Text>
              </View>
            </View>
          </View>

          <View style={styles.dividerLine} />

          <DetailRow icon="cube" label="Items" value={booking.itemDescription} />
          {booking.weight && (
            <DetailRow icon="barbell" label="Weight" value={`${booking.weight} kg`} />
          )}
          <DetailRow icon="car-sport" label="Truck Type" value={booking.truckType} />
        </View>

        {/* Price Breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Price Breakdown</Text>
          <PriceRow label="Base Fare" value="$30" />
          <PriceRow label="Distance Charge" value="$15" />
          <PriceRow label="Service Fee" value="$5" />
          <View style={styles.dividerLine} />
          <PriceRow label="Total" value={`$${offer.price}`} isTotal />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <CustomButton
            title="Accept Offer"
            onPress={handleAcceptOffer}
            loading={accepting}
            style={styles.acceptButton}
          />
          <CustomButton
            title="Decline"
            onPress={handleDeclineOffer}
            variant="outline"
          />
        </View>
      </ScrollView>
    </View>
  );
}

function DetailRow({icon, label, value}) {
  return (
    <View style={styles.detailRow}>
      <Icon name={icon} size={20} color={COLORS.textSecondary} />
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function PriceRow({label, value, isTotal}) {
  return (
    <View style={styles.priceRow}>
      <Text style={[styles.priceRowLabel, isTotal && styles.priceRowTotal]}>
        {label}
      </Text>
      <Text style={[styles.priceRowValue, isTotal && styles.priceRowTotal]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  waitingContainer: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingIcon: {
    marginBottom: 24,
  },
  waitingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  waitingText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  loadingDots: {
    flexDirection: 'row',
    marginBottom: 32,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    marginHorizontal: 6,
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 16,
  },
  successSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  merchantCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  merchantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  merchantAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  merchantAvatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
  },
  merchantInfo: {
    flex: 1,
  },
  merchantName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  priceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  priceLabel: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
  },
  priceAmount: {
    fontSize: 48,
    fontWeight: '700',
    color: COLORS.white,
    marginVertical: 8,
  },
  estimatedTime: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  estimatedTimeText: {
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  bookingDetailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  routeContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  routeLine: {
    position: 'absolute',
    left: 11,
    top: 30,
    bottom: 30,
    width: 2,
    backgroundColor: COLORS.border,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  locationRowEnd: {
    marginBottom: 0,
  },
  locationDotStart: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    marginRight: 16,
  },
  locationDotEnd: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.error,
    marginRight: 16,
  },
  locationContent: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  locationText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
  },
  dividerLine: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 8,
    marginRight: 8,
  },
  detailValue: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
    textAlign: 'right',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  priceRowLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  priceRowValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  priceRowTotal: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  actionButtons: {
    marginTop: 8,
    marginBottom: 20,
  },
  acceptButton: {
    marginBottom: 12,
  },
});