// src/utils/localStorage.js
// CRITICAL UTILITY: Provides user-scoped localStorage operations

/**
 * Extract userId from JWT token
 * @returns {string|null} userId or null if no token
 */
export const getUserId = () => {
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (!token) return null;
    
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.user_id || payload.sub || payload.id || null;
  } catch (error) {
    console.error('Error extracting userId from token:', error);
    return null;
  }
};

/**
 * Get user-scoped localStorage key
 * @param {string} key - Base key name
 * @returns {string} User-scoped key
 */
export const getUserKey = (key) => {
  const userId = getUserId();
  if (!userId) {
    console.warn(`No userId found for key: ${key}`);
    return key; // Fallback to base key
  }
  return `${key}_${userId}`;
};

/**
 * Get item from user-scoped localStorage
 * @param {string} key - Base key name
 * @param {*} defaultValue - Default value if not found
 * @returns {*} Parsed value or defaultValue
 */
export const getUserItem = (key, defaultValue = null) => {
  try {
    const userKey = getUserKey(key);
    const item = localStorage.getItem(userKey);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error getting user item for key ${key}:`, error);
    return defaultValue;
  }
};

/**
 * Set item in user-scoped localStorage
 * @param {string} key - Base key name
 * @param {*} value - Value to store
 * @returns {boolean} Success status
 */
export const setUserItem = (key, value) => {
  try {
    const userKey = getUserKey(key);
    localStorage.setItem(userKey, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error setting user item for key ${key}:`, error);
    return false;
  }
};

/**
 * Remove item from user-scoped localStorage
 * @param {string} key - Base key name
 * @returns {boolean} Success status
 */
export const removeUserItem = (key) => {
  try {
    const userKey = getUserKey(key);
    localStorage.removeItem(userKey);
    return true;
  } catch (error) {
    console.error(`Error removing user item for key ${key}:`, error);
    return false;
  }
};

/**
 * Clear all user-scoped data
 * @returns {boolean} Success status
 */
export const clearUserData = () => {
  try {
    const userId = getUserId();
    if (!userId) return false;
    
    // Get all keys with userId suffix
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.endsWith(`_${userId}`)) {
        keysToRemove.push(key);
      }
    }
    
    // Remove all user-specific keys
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    console.log(`Cleared ${keysToRemove.length} user-specific items`);
    return true;
  } catch (error) {
    console.error('Error clearing user data:', error);
    return false;
  }
};

/**
 * Migrate old non-scoped data to user-scoped format
 * Call this once during login to migrate existing data
 */
export const migrateToUserScoped = () => {
  try {
    const userId = getUserId();
    if (!userId) return false;
    
    const keysToMigrate = [
      'learned_vocabulary',
      'completed_tenses',
      'read_essays',
      'learning_streak',
      'study_reminders',
      'simulation_history',
      'current_simulation'
    ];
    
    keysToMigrate.forEach(key => {
      const oldData = localStorage.getItem(key);
      if (oldData && !localStorage.getItem(`${key}_${userId}`)) {
        // Only migrate if user-scoped version doesn't exist
        localStorage.setItem(`${key}_${userId}`, oldData);
        console.log(`Migrated ${key} to user-scoped format`);
      }
    });
    
    return true;
  } catch (error) {
    console.error('Error migrating to user-scoped format:', error);
    return false;
  }
};

// Export all functions
export default {
  getUserId,
  getUserKey,
  getUserItem,
  setUserItem,
  removeUserItem,
  clearUserData,
  migrateToUserScoped
};