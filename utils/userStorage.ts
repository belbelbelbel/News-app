import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  profilePicture?: string; // Base64 or URI
  createdAt: string;
  updatedAt: string;
}

const USER_ACCOUNT_KEY = 'user_account';
const IS_LOGGED_IN_KEY = 'is_logged_in';

// Check if user has an account
export const hasAccount = async (): Promise<boolean> => {
  try {
    const isLoggedIn = await AsyncStorage.getItem(IS_LOGGED_IN_KEY);
    return isLoggedIn === 'true';
  } catch (error) {
    console.error('Error checking account status:', error);
    return false;
  }
};

// Get user account
export const getUserAccount = async (): Promise<UserAccount | null> => {
  try {
    const accountData = await AsyncStorage.getItem(USER_ACCOUNT_KEY);
    if (!accountData) return null;
    return JSON.parse(accountData);
  } catch (error) {
    console.error('Error getting user account:', error);
    return null;
  }
};

// Create user account
export const createUserAccount = async (accountData: Omit<UserAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<boolean> => {
  try {
    const newAccount: UserAccount = {
      id: `user_${Date.now()}`,
      ...accountData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    await AsyncStorage.setItem(USER_ACCOUNT_KEY, JSON.stringify(newAccount));
    await AsyncStorage.setItem(IS_LOGGED_IN_KEY, 'true');
    return true;
  } catch (error) {
    console.error('Error creating user account:', error);
    return false;
  }
};

// Update user account
export const updateUserAccount = async (updates: Partial<Omit<UserAccount, 'id' | 'createdAt'>>): Promise<boolean> => {
  try {
    const existingAccount = await getUserAccount();
    if (!existingAccount) return false;

    const updatedAccount: UserAccount = {
      ...existingAccount,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(USER_ACCOUNT_KEY, JSON.stringify(updatedAccount));
    return true;
  } catch (error) {
    console.error('Error updating user account:', error);
    return false;
  }
};

// Delete user account
export const deleteUserAccount = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(USER_ACCOUNT_KEY);
    await AsyncStorage.setItem(IS_LOGGED_IN_KEY, 'false');
    return true;
  } catch (error) {
    console.error('Error deleting user account:', error);
    return false;
  }
};

// Logout (but keep account data)
export const logout = async (): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(IS_LOGGED_IN_KEY, 'false');
    return true;
  } catch (error) {
    console.error('Error logging out:', error);
    return false;
  }
};

