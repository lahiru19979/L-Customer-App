import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  // Save user data
  saveUser: async (user) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
      return true;
    } catch (error) {
      console.error('Error saving user:', error);
      return false;
    }
  },

  // Get user data
  getUser: async () => {
    try {
      const user = await AsyncStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  // Remove user data
  removeUser: async () => {
    try {
      await AsyncStorage.removeItem('user');
      return true;
    } catch (error) {
      console.error('Error removing user:', error);
      return false;
    }
  },

  // Save token
  saveToken: async (token) => {
    try {
      await AsyncStorage.setItem('token', token);
      return true;
    } catch (error) {
      console.error('Error saving token:', error);
      return false;
    }
  },

  // Get token
  getToken: async () => {
    try {
      return await AsyncStorage.getItem('token');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  },
};