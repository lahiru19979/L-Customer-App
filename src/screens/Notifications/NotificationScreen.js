import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import {COLORS} from '../../utils/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {storage} from '../../utils/storage';

// Dummy notifications data
const DUMMY_NOTIFICATIONS = [
  {
    id: '1',
    type: 'price_offer',
    title: 'New Price Offer Received',
    message: 'Fast Truck Services sent you a price offer of $28.50 for your booking #BK123456',
    time: '5 min ago',
    read: false,
    icon: 'pricetag',
    iconBg: COLORS.accent,
    bookingId: 'BK123456',
  },
  {
    id: '2',
    type: 'booking_accepted',
    title: 'Booking Accepted',
    message: 'Your booking has been accepted. Driver will arrive in 30 minutes.',
    time: '1 hour ago',
    read: false,
    icon: 'checkmark-circle',
    iconBg: COLORS.success,
    bookingId: 'BK123455',
  },
  {
    id: '3',
    type: 'driver_assigned',
    title: 'Driver Assigned',
    message: 'Mike Johnson has been assigned to your booking. Truck: ABC-1234',
    time: '2 hours ago',
    read: true,
    icon: 'person',
    iconBg: COLORS.primary,
    bookingId: 'BK123455',
  },
  {
    id: '4',
    type: 'pickup_arriving',
    title: 'Driver Arriving Soon',
    message: 'Your driver is 5 minutes away from pickup location',
    time: '3 hours ago',
    read: true,
    icon: 'navigate',
    iconBg: COLORS.warning,
    bookingId: 'BK123455',
  },
  {
    id: '5',
    type: 'delivery_completed',
    title: 'Delivery Completed',
    message: 'Your items have been delivered successfully. Please rate your experience.',
    time: '1 day ago',
    read: true,
    icon: 'flag',
    iconBg: COLORS.success,
    bookingId: 'BK123454',
  },
  {
    id: '6',
    type: 'promo',
    title: '🎉 Special Offer',
    message: 'Get 20% off on your next booking! Use code: TRUCK20',
    time: '2 days ago',
    read: true,
    icon: 'gift',
    iconBg: COLORS.error,
  },
  {
    id: '7',
    type: 'system',
    title: 'App Updated',
    message: 'New features added: Live tracking improvements and better price estimates',
    time: '3 days ago',
    read: true,
    icon: 'rocket',
    iconBg: COLORS.info,
  },
];

export default function NotificationScreen({navigation}) {
  const [notifications, setNotifications] = useState(DUMMY_NOTIFICATIONS);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'unread'

  const unreadCount = notifications.filter(n => !n.read).length;

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? {...notif, read: true} : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({...notif, read: true}))
    );
  };

  const deleteNotification = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const handleNotificationPress = (notification) => {
    markAsRead(notification.id);
    
    // Navigate based on notification type
    if (notification.type === 'price_offer') {
      navigation.navigate('Home', {
        screen: 'PriceOffer',
        params: {bookingId: notification.bookingId}
      });
    } else if (notification.type === 'booking_accepted' || notification.type === 'driver_assigned' || notification.type === 'pickup_arriving') {
      navigation.navigate('Home', {
        screen: 'Tracking',
        params: {bookingId: notification.bookingId}
      });
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;

  const renderNotification = (notification) => {
    const IconComponent = notification.icon === 'truck-fast' ? MaterialCommunityIcons : Icon;
    
    return (
      <TouchableOpacity
        key={notification.id}
        style={[
          styles.notificationCard,
          !notification.read && styles.unreadCard
        ]}
        onPress={() => handleNotificationPress(notification)}
        activeOpacity={0.7}>
        
        {/* Unread Indicator */}
        {!notification.read && <View style={styles.unreadDot} />}

        {/* Icon */}
        <View style={[styles.iconContainer, {backgroundColor: notification.iconBg + '15'}]}>
          <IconComponent 
            name={notification.icon} 
            size={24} 
            color={notification.iconBg} 
          />
        </View>

        {/* Content */}
        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <Text style={[
              styles.notificationTitle,
              !notification.read && styles.unreadTitle
            ]}>
              {notification.title}
            </Text>
            <TouchableOpacity 
              onPress={() => deleteNotification(notification.id)}
              style={styles.deleteButton}>
              <Icon name="close-circle" size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.notificationMessage} numberOfLines={2}>
            {notification.message}
          </Text>
          
          <View style={styles.notificationFooter}>
            <Icon name="time-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.notificationTime}>{notification.time}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        <Text style={styles.headerSubtitle}>Stay updated with your bookings</Text>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}>
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({notifications.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.filterTab, filter === 'unread' && styles.filterTabActive]}
          onPress={() => setFilter('unread')}>
          <Text style={[styles.filterText, filter === 'unread' && styles.filterTextActive]}>
            Unread ({unreadCount})
          </Text>
        </TouchableOpacity>

        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllButton}
            onPress={markAllAsRead}>
            <Icon name="checkmark-done" size={18} color={COLORS.primary} />
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Notifications List */}
      <ScrollView
        style={styles.notificationsList}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        
        {filteredNotifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="notifications-off-outline" size={80} color={COLORS.border} />
            <Text style={styles.emptyTitle}>No Notifications</Text>
            <Text style={styles.emptyText}>
              {filter === 'unread' 
                ? "You're all caught up!" 
                : "You'll see notifications here"}
            </Text>
          </View>
        ) : (
          <View style={styles.notificationsContent}>
            {/* Today */}
            {filteredNotifications.some(n => n.time.includes('min') || n.time.includes('hour')) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Today</Text>
                {filteredNotifications
                  .filter(n => n.time.includes('min') || n.time.includes('hour'))
                  .map(renderNotification)}
              </View>
            )}

            {/* Earlier */}
            {filteredNotifications.some(n => n.time.includes('day')) && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Earlier</Text>
                {filteredNotifications
                  .filter(n => n.time.includes('day'))
                  .map(renderNotification)}
              </View>
            )}
          </View>
        )}

        <View style={{height: 100}} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    elevation: 8,
    shadowColor: COLORS.primary,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.white,
    marginRight: 12,
  },
  badge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 28,
    alignItems: 'center',
  },
  badgeText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.8,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    alignItems: 'center',
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: COLORS.background,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  markAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: COLORS.primary + '10',
  },
  markAllText: {
    marginLeft: 6,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  notificationsList: {
    flex: 1,
  },
  notificationsContent: {
    paddingTop: 8,
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: COLORS.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    position: 'relative',
  },
  unreadCard: {
    backgroundColor: COLORS.primary + '05',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  unreadDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  unreadTitle: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  deleteButton: {
    padding: 2,
  },
  notificationMessage: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  notificationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});