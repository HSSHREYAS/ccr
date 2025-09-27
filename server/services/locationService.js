import axios from 'axios';
import NodeCache from 'node-cache';
import { fetchWeatherData } from './weatherService.js';
import { fetchSoilData } from './soilService.js';

// Cache location data for 12 hours
const locationCache = new NodeCache({ stdTTL: 43200 });

// Geocode a location name to coordinates
export const geocodeLocation = async (locationName) => {
  try {
    const cacheKey = `geocode_${locationName.toLowerCase()}`;
    
    // Check if we have cached data
    const cachedData = locationCache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    // Use OpenStreetMap Nominatim API (free, no API key required)
    const response = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: {
        q: `${locationName}, India`,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'CropYieldApp/1.0' // Required by Nominatim ToS
      }
    });
    
    if (response.data && response.data.length > 0) {
      const location = {
        latitude: parseFloat(response.data[0].lat),
        longitude: parseFloat(response.data[0].lon),
        displayName: response.data[0].display_name,
        state: extractState(response.data[0].display_name),
        district: extractDistrict(response.data[0].display_name)
      };
      
      locationCache.set(cacheKey, location);
      return location;
    }
    
    throw new Error('Location not found');
    
  } catch (error) {
    console.error('Geocoding error:', error);
    throw new Error('Failed to geocode location');
  }
};

// Extract state from OSM display name
const extractState = (displayName) => {
  const parts = displayName.split(', ');
  // States are typically near the end, before "India"
  const indiaIndex = parts.findIndex(part => part === 'India');
  
  if (indiaIndex > 0) {
    return parts[indiaIndex - 1];
  }
  
  return '';
};

// Extract district from OSM display name
const extractDistrict = (displayName) => {
  const parts = displayName.split(', ');
  const indiaIndex = parts.findIndex(part => part === 'India');
  
  if (indiaIndex > 1) {
    return parts[indiaIndex - 2];
  }
  
  return '';
};

// Get comprehensive environmental data for a location
export const getEnvironmentalData = async (locationName) => {
  try {
    const location = await geocodeLocation(locationName);
    
    // Fetch weather and soil data in parallel
    const [weatherData, soilData] = await Promise.all([
      fetchWeatherData(location.latitude, location.longitude),
      fetchSoilData(location.state, location.district)
    ]);
    
    // Combine data
    return {
      location: {
        name: locationName,
        state: location.state,
        district: location.district,
        coordinates: {
          latitude: location.latitude,
          longitude: location.longitude
        }
      },
      weather: weatherData,
      soil: soilData
    };
    
  } catch (error) {
    console.error('Environmental data error:', error);
    throw new Error('Failed to fetch environmental data');
  }
};