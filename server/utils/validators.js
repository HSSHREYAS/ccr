// Email validation
export const validateEmail = (email) => {
  const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
};

// Password strength validation
export const validatePassword = (password) => {
  // At least 8 characters, at least one letter and one number
  const re = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  return re.test(String(password));
};

// Phone number validation (Indian format)
export const validatePhone = (phone) => {
  // Indian phone numbers are typically 10 digits, optionally with +91 prefix
  const re = /^(?:\+91)?[0-9]{10}$/;
  return re.test(String(phone));
};

// Convert coordinates from one format to another
export const formatCoordinates = (lat, lng, format = 'decimal') => {
  if (format === 'decimal') {
    return { latitude: lat, longitude: lng };
  } else if (format === 'dms') {
    // Convert decimal to degrees, minutes, seconds
    const latDMS = convertToDMS(lat, 'lat');
    const lngDMS = convertToDMS(lng, 'lng');
    return { latitude: latDMS, longitude: lngDMS };
  }
  
  return { latitude: lat, longitude: lng };
};

// Convert decimal degrees to DMS (degrees, minutes, seconds)
const convertToDMS = (value, type) => {
  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const minutesNotTruncated = (absolute - degrees) * 60;
  const minutes = Math.floor(minutesNotTruncated);
  const seconds = Math.floor((minutesNotTruncated - minutes) * 60);
  
  const direction = type === 'lat' 
    ? (value >= 0 ? 'N' : 'S')
    : (value >= 0 ? 'E' : 'W');
    
  return `${degrees}°${minutes}'${seconds}"${direction}`;
};

// Calculate distance between two coordinates in km
export const calculateDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * 
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};