// Utility functions for citizen data management using localStorage

const CITIZENS_STORAGE_KEY = 'nagar_seva_citizens';

// Initialize with sample data if empty
const SAMPLE_CITIZENS = {
  citizens: [
    {
      fullname: 'Rahul Sharma',
      gender: 'Male',
      email: 'rahul@gmail.com',
      password: 'rahul123',
      registeredAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      fullname: 'Priya Singh',
      gender: 'Female',
      email: 'priya@gmail.com',
      password: 'priya123',
      registeredAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      fullname: 'Amit Patel',
      gender: 'Male',
      email: 'amit@gmail.com',
      password: 'amit123',
      registeredAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ],
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {boolean} - True if password is at least 6 characters
 */
export const validatePassword = (password) => {
  return password.length >= 6;
};

/**
 * Get all citizens from localStorage
 * @returns {object} - Object with citizens array
 */
export const getAllCitizens = () => {
  try {
    const stored = localStorage.getItem(CITIZENS_STORAGE_KEY);
    if (!stored) {
      // Initialize with sample data on first load
      localStorage.setItem(CITIZENS_STORAGE_KEY, JSON.stringify(SAMPLE_CITIZENS));
      return SAMPLE_CITIZENS;
    }
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error retrieving citizens:', error);
    return SAMPLE_CITIZENS;
  }
};

/**
 * Check if email already exists
 * @param {string} email - Email to check
 * @returns {boolean} - True if email already registered
 */
export const emailExists = (email) => {
  const data = getAllCitizens();
  return data.citizens.some(citizen => citizen.email.toLowerCase() === email.toLowerCase());
};

/**
 * Save a new citizen to localStorage
 * @param {object} citizenData - Citizen registration data
 * @returns {object} - The saved citizen data
 * @throws {Error} - If email already exists or validation fails
 */
export const saveCitizen = (citizenData) => {
  // Validate email doesn't already exist
  if (emailExists(citizenData.email)) {
    throw new Error('Email already registered');
  }

  try {
    const data = getAllCitizens();
    
    // Create new citizen object
    const newCitizen = {
      fullname: citizenData.fullname,
      gender: citizenData.gender,
      email: citizenData.email,
      password: citizenData.password,
      registeredAt: citizenData.registeredAt || new Date().toISOString(),
    };

    // Append to citizens array
    data.citizens.push(newCitizen);

    // Save back to localStorage
    localStorage.setItem(CITIZENS_STORAGE_KEY, JSON.stringify(data));

    console.log('Citizen registered successfully:', newCitizen);
    return newCitizen;
  } catch (error) {
    console.error('Error saving citizen:', error);
    throw error;
  }
};

/**
 * Find citizen by email and password for login
 * @param {string} email - Email address
 * @param {string} password - Password
 * @returns {object|null} - Citizen object if found, null otherwise
 */
export const findCitizenByEmailPassword = (email, password) => {
  const data = getAllCitizens();
  return data.citizens.find(
    citizen => citizen.email.toLowerCase() === email.toLowerCase() && citizen.password === password
  ) || null;
};

/**
 * Find citizen by email
 * @param {string} email - Email address
 * @returns {object|null} - Citizen object if found, null otherwise
 */
export const findCitizenByEmail = (email) => {
  const data = getAllCitizens();
  return data.citizens.find(citizen => citizen.email.toLowerCase() === email.toLowerCase()) || null;
};

/**
 * Get all citizens data
 * @returns {array} - Array of all citizens
 */
export const getCitizensArray = () => {
  const data = getAllCitizens();
  return data.citizens || [];
};

/**
 * Export citizens data as JSON string
 * @returns {string} - JSON string of all citizens
 */
export const exportCitizensJSON = () => {
  const data = getAllCitizens();
  return JSON.stringify(data, null, 2);
};

/**
 * Clear all citizens data (use with caution)
 */
export const clearAllCitizens = () => {
  localStorage.removeItem(CITIZENS_STORAGE_KEY);
};

/**
 * Reset to sample data
 */
export const resetToSampleData = () => {
  localStorage.setItem(CITIZENS_STORAGE_KEY, JSON.stringify(SAMPLE_CITIZENS));
};
