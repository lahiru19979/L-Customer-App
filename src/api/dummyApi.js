// Simulated API delay
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

// Dummy users database
const DUMMY_USERS = [
  {
    id: '1',
    name: 'John Doe',
    email: 'customer@test.com',
    password: '123456',
    phone: '+1234567890',
    role: 'customer',
  },
];

// Dummy merchants
const DUMMY_MERCHANTS = [
  {
    id: 'm1',
    name: 'Fast Truck Services',
    rating: 4.8,
    trucks: ['Pickup Truck', 'Box Truck', 'Flatbed'],
  },
  {
    id: 'm2',
    name: 'Reliable Transport',
    rating: 4.5,
    trucks: ['Van', 'Large Truck'],
  },
];

// Dummy bookings
let DUMMY_BOOKINGS = [];

export const dummyApi = {
  // Login
  login: async (email, password) => {
    await delay(1000);

    const user = DUMMY_USERS.find(
      u => u.email === email && u.password === password,
    );

    if (user) {
      const { password, ...userWithoutPassword } = user;
      return {
        success: true,
        data: {
          user: userWithoutPassword,
          token: 'dummy_token_' + Date.now(),
        },
      };
    }

    return {
      success: false,
      message: 'Invalid email or password',
    };
  },

  // Register
  register: async userData => {
    await delay(1000);

    const exists = DUMMY_USERS.find(u => u.email === userData.email);

    if (exists) {
      return {
        success: false,
        message: 'Email already exists',
      };
    }

    const newUser = {
      id: Date.now().toString(),
      ...userData,
      role: 'customer',
    };

    DUMMY_USERS.push(newUser);
    const { password, ...userWithoutPassword } = newUser;

    return {
      success: true,
      data: {
        user: userWithoutPassword,
        token: 'dummy_token_' + Date.now(),
      },
    };
  },

  // Create booking
  // Add this to the createBooking function
  createBooking: async bookingData => {
    await delay(1000);

    const newBooking = {
      id: 'BK' + Date.now(),
      ...bookingData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      priceOffer: null,
    };

    DUMMY_BOOKINGS.push(newBooking);

    // Simulate merchant sending price after 3 seconds
    setTimeout(() => {
      const booking = DUMMY_BOOKINGS.find(b => b.id === newBooking.id);
      if (booking) {
        booking.priceOffer = {
          merchantId: 'm1',
          merchantName: 'Fast Truck Services',
          price: Math.floor(Math.random() * 100) + 50,
          estimatedTime: '30-45 mins',
        };

        // TODO: Trigger notification here
        // You can use a notification service or event emitter
        console.log('New price offer notification should be sent');
      }
    }, 3000);

    return {
      success: true,
      data: newBooking,
    };
  },

  // Get booking by ID
  getBooking: async bookingId => {
    await delay(500);

    const booking = DUMMY_BOOKINGS.find(b => b.id === bookingId);

    if (booking) {
      return {
        success: true,
        data: booking,
      };
    }

    return {
      success: false,
      message: 'Booking not found',
    };
  },

  // Accept price offer
  acceptOffer: async bookingId => {
    await delay(1000);

    const booking = DUMMY_BOOKINGS.find(b => b.id === bookingId);

    if (booking) {
      booking.status = 'accepted';
      booking.acceptedAt = new Date().toISOString();

      return {
        success: true,
        data: booking,
      };
    }

    return {
      success: false,
      message: 'Booking not found',
    };
  },

  // Get tracking data
  getTrackingData: async bookingId => {
    await delay(500);

    // Simulated truck location
    const baseLocation = {
      latitude: 37.78825 + (Math.random() - 0.5) * 0.01,
      longitude: -122.4324 + (Math.random() - 0.5) * 0.01,
    };

    return {
      success: true,
      data: {
        bookingId,
        currentLocation: baseLocation,
        status: 'in_progress',
        driverName: 'Mike Johnson',
        driverPhone: '+1234567890',
        truckNumber: 'ABC-1234',
        estimatedArrival: '25 mins',
      },
    };
  },

  // Get user bookings
  getUserBookings: async userId => {
    await delay(500);

    const userBookings = DUMMY_BOOKINGS.filter(b => b.customerId === userId);

    return {
      success: true,
      data: userBookings,
    };
  },
};
