import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  Image,
} from 'react-native';
import { COLORS } from '../../utils/colors';
import Header from '../../components/Header';
import CustomInput from '../../components/CustomInput';
import CustomButton from '../../components/CustomButton';
import LocationPicker from '../../components/LocationPicker';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { dummyApi } from '../../api/dummyApi';
import { storage } from '../../utils/storage';
import CustomDateTimePicker from '../../components/CustomDateTimePicker';

export default function BookingScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [locationType, setLocationType] = useState('pickup');
  const [formData, setFormData] = useState({
    from: '',
    fromCoords: null,
    to: '',
    toCoords: null,
    itemDescription: '',
    itemType: '',
    weight: '',
    dimensions: '',
    truckType: '',
    pickupDate: new Date(), // Auto-set to today
    pickupTime: (() => {
      const now = new Date();
      // Round to next 30 minutes
      const minutes = now.getMinutes();
      const roundedMinutes = minutes < 30 ? 30 : 60;
      now.setMinutes(roundedMinutes, 0, 0);
      return now;
    })(), // Auto-set to current time (rounded)
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const userData = await storage.getUser();
    setUser(userData);
  };

  const truckTypes = [
    {
      id: 'pickup',
      name: 'Pickup Truck',
      icon: 'truck-pickup',
      iconFamily: 'MaterialCommunityIcons',
      capacity: '1 ton',
      price: '$15',
      description: 'Small items & parcels',
    },
    {
      id: 'box',
      name: 'Box Truck',
      icon: 'truck-delivery',
      iconFamily: 'MaterialCommunityIcons',
      capacity: '3 tons',
      price: '$30',
      description: 'Furniture & medium cargo',
    },
    {
      id: 'flatbed',
      name: 'Flatbed',
      icon: 'truck-flatbed',
      iconFamily: 'MaterialCommunityIcons',
      capacity: '5 tons',
      price: '$45',
      description: 'Large & heavy items',
    },
    {
      id: 'van',
      name: 'Cargo Van',
      icon: 'shuttle-van',
      iconFamily: 'FontAwesome5',
      capacity: '800 kg',
      price: '$20',
      description: 'Quick urban delivery',
    },
    {
      id: 'heavy',
      name: 'Heavy Truck',
      icon: 'truck-moving',
      iconFamily: 'FontAwesome5',
      capacity: '10 tons',
      price: '$60',
      description: 'Industrial cargo',
    },
    {
      id: 'container',
      name: 'Container Truck',
      icon: 'truck-trailer',
      iconFamily: 'MaterialCommunityIcons',
      capacity: '20 tons',
      price: '$80',
      description: 'Shipping containers',
    },
  ];

  const itemTypes = [
    { id: 'furniture', name: 'Furniture', icon: 'bed-outline' },
    { id: 'electronics', name: 'Electronics', icon: 'laptop-outline' },
    { id: 'food', name: 'Food Items', icon: 'fast-food-outline' },
    { id: 'clothing', name: 'Clothing', icon: 'shirt-outline' },
    { id: 'documents', name: 'Documents', icon: 'document-text-outline' },
    { id: 'other', name: 'Other', icon: 'cube-outline' },
  ];

  const handleOpenLocationPicker = type => {
    setLocationType(type);
    setShowLocationPicker(true);
  };

  const handleSelectLocation = location => {
    if (locationType === 'pickup') {
      setFormData(prev => ({
        ...prev,
        from: location.name,
        fromCoords: { lat: location.lat, lng: location.lng },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        to: location.name,
        toCoords: { lat: location.lat, lng: location.lng },
      }));
    }
  };

  const handleTruckSelect = truckId => {
    setFormData(prev => ({ ...prev, truckType: truckId }));
  };

  const handleItemTypeSelect = itemId => {
    setFormData(prev => ({ ...prev, itemType: itemId }));
  };

  const handleSubmit = async () => {
    if (!formData.from || !formData.to) {
      Alert.alert('Error', 'Please select pickup and delivery locations');
      return;
    }
    if (!formData.truckType) {
      Alert.alert('Error', 'Please select a truck type');
      return;
    }
    if (!formData.itemDescription) {
      Alert.alert('Error', 'Please describe the items to be transported');
      return;
    }

    setLoading(true);
    try {
      const bookingData = {
        ...formData,
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
      };

      const response = await dummyApi.createBooking(bookingData);

      if (response.success) {
        Alert.alert(
          'Booking Request Sent!',
          'Waiting for merchant to send price offer.',
          [
            {
              text: 'View Offer',
              onPress: () =>
                navigation.navigate('PriceOffer', {
                  bookingId: response.data.id,
                }),
            },
          ],
        );
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderTruckIcon = truck => {
    if (truck.iconFamily === 'MaterialCommunityIcons') {
      return (
        <MaterialCommunityIcons
          name={truck.icon}
          size={36}
          color={COLORS.primary}
        />
      );
    }
    return (
      <MaterialCommunityIcons name="truck" size={36} color={COLORS.primary} />
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Book a Truck"
        onBackPress={() => navigation.goBack()}
        rightIcon="help-circle-outline"
        onRightPress={() => Alert.alert('Help', 'Need help booking?')}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Progress Indicator */}
        <View style={styles.progressBar}>
          <View style={[styles.progressStep, styles.progressStepActive]}>
            <Text style={styles.progressNumber}>1</Text>
            <Text style={styles.progressLabel}>Location</Text>
          </View>
          <View style={styles.progressLine} />
          <View
            style={[
              styles.progressStep,
              formData.truckType ? styles.progressStepActive : null,
            ]}
          >
            <Text
              style={[
                styles.progressNumber,
                formData.truckType ? null : styles.progressNumberInactive,
              ]}
            >
              2
            </Text>
            <Text
              style={[
                styles.progressLabel,
                formData.truckType ? null : styles.progressLabelInactive,
              ]}
            >
              Vehicle
            </Text>
          </View>
          <View style={styles.progressLine} />
          <View style={styles.progressStep}>
            <Text style={styles.progressNumberInactive}>3</Text>
            <Text style={styles.progressLabelInactive}>Details</Text>
          </View>
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Icon name="location" size={20} color={COLORS.primary} /> Pickup &
            Delivery
          </Text>

          {/* Pickup Location */}
          <TouchableOpacity
            style={styles.locationCard}
            onPress={() => handleOpenLocationPicker('pickup')}
            activeOpacity={0.7}
          >
            <View style={styles.locationIconContainer}>
              <View style={[styles.locationDot, styles.pickupDot]} />
            </View>
            <View style={styles.locationContent}>
              <Text style={styles.locationLabel}>Pickup Location</Text>
              <Text
                style={[
                  styles.locationText,
                  !formData.from && styles.locationPlaceholder,
                ]}
              >
                {formData.from || 'Select pickup point'}
              </Text>
            </View>
            <Icon
              name="chevron-forward"
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>

          {/* Route Arrow */}
          <View style={styles.routeArrowContainer}>
            <View style={styles.routeLine} />
            <MaterialCommunityIcons
              name="arrow-down-bold"
              size={24}
              color={COLORS.warning}
            />
            <View style={styles.routeLine} />
          </View>

          {/* Delivery Location */}
          <TouchableOpacity
            style={styles.locationCard}
            onPress={() => handleOpenLocationPicker('destination')}
            activeOpacity={0.7}
          >
            <View style={styles.locationIconContainer}>
              <View style={[styles.locationDot, styles.destinationDot]} />
            </View>
            <View style={styles.locationContent}>
              <Text style={styles.locationLabel}>Delivery Location</Text>
              <Text
                style={[
                  styles.locationText,
                  !formData.to && styles.locationPlaceholder,
                ]}
              >
                {formData.to || 'Select delivery point'}
              </Text>
            </View>
            <Icon
              name="chevron-forward"
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>

          {/* Quick Actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.quickAction}>
              <Icon name="swap-vertical" size={20} color={COLORS.primary} />
              <Text style={styles.quickActionText}>Swap</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickAction}>
              <Icon name="add" size={20} color={COLORS.primary} />
              <Text style={styles.quickActionText}>Add Stop</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Truck Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <MaterialCommunityIcons
              name="truck"
              size={20}
              color={COLORS.primary}
            />{' '}
            Select Vehicle
          </Text>

          <View style={styles.truckGrid}>
            {truckTypes.map(truck => (
              <TouchableOpacity
                key={truck.id}
                style={[
                  styles.truckCard,
                  formData.truckType === truck.id && styles.truckCardSelected,
                ]}
                onPress={() => handleTruckSelect(truck.id)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.truckIcon,
                    formData.truckType === truck.id && styles.truckIconSelected,
                  ]}
                >
                  {formData.truckType === truck.id && (
                    <View style={styles.selectedCheck}>
                      <Icon
                        name="checkmark-circle"
                        size={24}
                        color={COLORS.white}
                      />
                    </View>
                  )}
                  {renderTruckIcon(truck)}
                </View>
                <View style={styles.truckInfo}>
                  <Text
                    style={[
                      styles.truckName,
                      formData.truckType === truck.id &&
                        styles.truckNameSelected,
                    ]}
                  >
                    {truck.name}
                  </Text>
                  <Text style={styles.truckDescription}>
                    {truck.description}
                  </Text>
                  <View style={styles.truckSpecs}>
                    <View style={styles.truckSpec}>
                      <Icon
                        name="cube-outline"
                        size={12}
                        color={COLORS.textSecondary}
                      />
                      <Text style={styles.truckSpecText}>{truck.capacity}</Text>
                    </View>
                    <View style={styles.truckSpec}>
                      <Icon
                        name="cash-outline"
                        size={12}
                        color={COLORS.primary}
                      />
                      <Text
                        style={[
                          styles.truckSpecText,
                          { color: COLORS.primary },
                        ]}
                      >
                        {truck.price}/km
                      </Text>
                    </View>
                  </View>
                </View>
                {formData.truckType === truck.id && (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={28}
                    color={COLORS.primary}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Item Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Icon name="cube" size={20} color={COLORS.primary} /> Item Details
          </Text>

          {/* Item Type */}
          <Text style={styles.subSectionTitle}>Type of Items</Text>
          <View style={styles.itemTypesGrid}>
            {itemTypes.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.itemTypeCard,
                  formData.itemType === item.id && styles.itemTypeCardSelected,
                ]}
                onPress={() => handleItemTypeSelect(item.id)}
              >
                <Icon
                  name={item.icon}
                  size={24}
                  color={
                    formData.itemType === item.id
                      ? COLORS.primary
                      : COLORS.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.itemTypeText,
                    formData.itemType === item.id &&
                      styles.itemTypeTextSelected,
                  ]}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <CustomInput
            label="Item Description"
            placeholder="Describe your items (e.g., 2 sofas, 1 dining table)"
            value={formData.itemDescription}
            onChangeText={value =>
              setFormData(prev => ({ ...prev, itemDescription: value }))
            }
            multiline
            numberOfLines={3}
            style={styles.textArea}
          />

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <CustomInput
                label="Weight (kg)"
                placeholder="e.g., 500"
                value={formData.weight}
                onChangeText={value =>
                  setFormData(prev => ({ ...prev, weight: value }))
                }
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfWidth}>
              <CustomInput
                label="Dimensions (LxWxH)"
                placeholder="e.g., 2x1x1"
                value={formData.dimensions}
                onChangeText={value =>
                  setFormData(prev => ({ ...prev, dimensions: value }))
                }
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <CustomDateTimePicker
                label="Pickup Date"
                value={formData.pickupDate}
                onChange={date =>
                  setFormData(prev => ({ ...prev, pickupDate: date }))
                }
                mode="date"
                icon="calendar-outline"
              />
            </View>
            <View style={styles.halfWidth}>
              <CustomDateTimePicker
                label="Pickup Time"
                value={formData.pickupTime}
                onChange={time =>
                  setFormData(prev => ({ ...prev, pickupTime: time }))
                }
                mode="time"
                icon="time-outline"
              />
            </View>
          </View>
          {formData.pickupDate && formData.pickupTime && (
            <View style={styles.selectedDateTimeCard}>
              <Icon name="calendar" size={20} color={COLORS.primary} />
              <View style={styles.selectedDateTimeContent}>
                <Text style={styles.selectedDateTimeLabel}>
                  Scheduled Pickup
                </Text>
                <Text style={styles.selectedDateTimeValue}>
                  {formData.pickupDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                  {' at '}
                  {formData.pickupTime.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </Text>
              </View>
            </View>
          )}

          <CustomInput
            label="Special Instructions (Optional)"
            placeholder="Any special requirements?"
            value={formData.notes}
            onChangeText={value =>
              setFormData(prev => ({ ...prev, notes: value }))
            }
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Price Estimate Card */}
        {formData.truckType && formData.from && formData.to && (
          <View style={styles.estimateCard}>
            <Text style={styles.estimateTitle}>Estimated Price</Text>
            <View style={styles.estimateContent}>
              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>Base Fare</Text>
                <Text style={styles.estimateValue}>$15.00</Text>
              </View>
              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>Distance (15 km)</Text>
                <Text style={styles.estimateValue}>$10.50</Text>
              </View>
              <View style={styles.estimateRow}>
                <Text style={styles.estimateLabel}>Vehicle Type</Text>
                <Text style={styles.estimateValue}>
                  {truckTypes.find(t => t.id === formData.truckType)?.price ||
                    '$0'}
                </Text>
              </View>
              <View style={styles.estimateDivider} />
              <View style={[styles.estimateRow, styles.estimateTotalRow]}>
                <Text style={styles.estimateTotalLabel}>Estimated Total</Text>
                <Text style={styles.estimateTotalValue}>$28.50</Text>
              </View>
              <Text style={styles.estimateNote}>
                *Final price may vary based on merchant offer
              </Text>
            </View>
          </View>
        )}

        {/* Submit Button */}
        <CustomButton
          title="Request Booking"
          onPress={handleSubmit}
          loading={loading}
          style={styles.submitButton}
        />

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Location Picker Modal */}
      {showLocationPicker && (
        <LocationPicker
          visible={showLocationPicker}
          onClose={() => setShowLocationPicker(false)}
          onSelectLocation={handleSelectLocation}
          type={locationType}
          currentLocation={formData.fromCoords}
        />
      )}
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
  progressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  progressStep: {
    alignItems: 'center',
  },
  progressStepActive: {
    opacity: 1,
  },
  progressNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  progressNumberInactive: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.border,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },
  progressLabelInactive: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 8,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  subSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  locationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  locationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  pickupDot: {
    backgroundColor: COLORS.success,
  },
  destinationDot: {
    backgroundColor: COLORS.error,
  },
  locationContent: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  locationText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
  },
  locationPlaceholder: {
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  routeArrowContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    marginLeft: 20,
  },
  routeLine: {
    width: 2,
    height: 12,
    backgroundColor: COLORS.border,
  },
  quickActions: {
    flexDirection: 'row',
    marginTop: 12,
    paddingHorizontal: 4,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  quickActionText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  truckGrid: {
    marginHorizontal: -4,
  },
  truckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  truckCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  truckIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  truckIconSelected: {
    backgroundColor: COLORS.primary + '20',
  },
  selectedCheck: {
    position: 'absolute',
    top: -8,
    right: -8,
  },
  truckInfo: {
    flex: 1,
  },
  truckName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  truckNameSelected: {
    color: COLORS.primary,
  },
  truckDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  truckSpecs: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  truckSpec: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  truckSpecText: {
    marginLeft: 4,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  itemTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  itemTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  itemTypeCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '10',
  },
  itemTypeText: {
    marginLeft: 8,
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  itemTypeTextSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    marginHorizontal: -8,
  },
  halfWidth: {
    flex: 1,
    marginHorizontal: 8,
  },
  estimateCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  estimateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  estimateContent: {},
  estimateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  estimateLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  estimateValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '600',
  },
  estimateDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  estimateTotalRow: {
    marginBottom: 8,
  },
  estimateTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  estimateTotalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  estimateNote: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  submitButton: {
    marginBottom: 20,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  selectedDateTimeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary + '10',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  selectedDateTimeContent: {
    marginLeft: 12,
    flex: 1,
  },
  selectedDateTimeLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  selectedDateTimeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 20,
  },
});
