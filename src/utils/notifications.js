// Helper functions for notifications

export const NotificationTypes = {
  PRICE_OFFER: 'price_offer',
  BOOKING_ACCEPTED: 'booking_accepted',
  DRIVER_ASSIGNED: 'driver_assigned',
  PICKUP_ARRIVING: 'pickup_arriving',
  DELIVERY_COMPLETED: 'delivery_completed',
  PROMO: 'promo',
  SYSTEM: 'system',
};

export const createNotification = ({type, title, message, data}) => {
  const iconMap = {
    [NotificationTypes.PRICE_OFFER]: {icon: 'pricetag', color: '#fbbf24'},
    [NotificationTypes.BOOKING_ACCEPTED]: {icon: 'checkmark-circle', color: '#22c55e'},
    [NotificationTypes.DRIVER_ASSIGNED]: {icon: 'person', color: '#2D2643'},
    [NotificationTypes.PICKUP_ARRIVING]: {icon: 'navigate', color: '#f59e0b'},
    [NotificationTypes.DELIVERY_COMPLETED]: {icon: 'flag', color: '#22c55e'},
    [NotificationTypes.PROMO]: {icon: 'gift', color: '#ef4444'},
    [NotificationTypes.SYSTEM]: {icon: 'rocket', color: '#3b82f6'},
  };

  const config = iconMap[type] || {icon: 'notifications', color: '#2D2643'};

  return {
    id: Date.now().toString(),
    type,
    title,
    message,
    time: 'Just now',
    read: false,
    icon: config.icon,
    iconBg: config.color,
    ...data,
  };
};

export const formatNotificationTime = (timestamp) => {
  const now = new Date();
  const notifTime = new Date(timestamp);
  const diffInSeconds = Math.floor((now - notifTime) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hour${Math.floor(diffInSeconds / 3600) > 1 ? 's' : ''} ago`;
  return `${Math.floor(diffInSeconds / 86400)} day${Math.floor(diffInSeconds / 86400) > 1 ? 's' : ''} ago`;
};