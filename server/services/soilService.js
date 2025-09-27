import axios from 'axios';
import NodeCache from 'node-cache';

// Cache soil data for 1 day
const soilCache = new NodeCache({ stdTTL: 86400 });

export const fetchSoilData = async (state, district) => {
  try {
    const cacheKey = `soil_${state.toLowerCase()}_${district ? district.toLowerCase() : 'general'}`;
    
    // Check if we have cached data
    const cachedData = soilCache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    // Try to fetch from Soil Health Card API (if available)
    try {
      if (process.env.SOIL_API_KEY) {
        const soilResponse = await axios.get(`${process.env.SOIL_API_URL}/soilhealth`, {
          params: { state, district },
          headers: { 'Authorization': `Bearer ${process.env.SOIL_API_KEY}` }
        });
        
        if (soilResponse.data) {
          // Process and format soil data
          const processedData = processSoilHealthCardData(soilResponse.data);
          soilCache.set(cacheKey, processedData);
          return processedData;
        }
      }
    } catch (soilApiError) {
      console.warn('Soil Health Card API fetch failed, using fallback data:', soilApiError.message);
    }
    
    // Fallback to predefined soil data based on state
    const fallbackData = getFallbackSoilData(state);
    soilCache.set(cacheKey, fallbackData);
    return fallbackData;
    
  } catch (error) {
    console.error('Soil data API error:', error);
    throw new Error('Failed to fetch soil data');
  }
};

// Process Soil Health Card data (structure depends on their API response)
const processSoilHealthCardData = (soilData) => {
  // This would need to be adjusted based on actual Soil Health Card API response structure
  // Example placeholder implementation
  return {
    soilPh: soilData.ph || 6.5,
    soilType: soilData.soilType || 'Loamy',
    nitrogen: soilData.nitrogen || 'Medium',
    phosphorus: soilData.phosphorus || 'Medium',
    potassium: soilData.potassium || 'Medium',
    organicCarbon: soilData.organicCarbon || 'Medium',
    recommendations: soilData.recommendations || []
  };
};

// Fallback soil data based on Indian states
const getFallbackSoilData = (state) => {
  // This is based on general soil characteristics of different Indian states
  const soilDataByState = {
    'Punjab': {
      soilPh: 7.5,
      soilType: 'Alluvial',
      nitrogen: 'Medium',
      phosphorus: 'Medium',
      potassium: 'High',
      organicCarbon: 'Medium',
      recommendations: [
        'Regular application of organic matter is recommended',
        'Monitor salinity levels in irrigated areas'
      ]
    },
    'Maharashtra': {
      soilPh: 7.8,
      soilType: 'Black',
      nitrogen: 'Low',
      phosphorus: 'Medium',
      potassium: 'High',
      organicCarbon: 'Low',
      recommendations: [
        'Apply nitrogen-rich fertilizers',
        'Use organic amendments to improve soil structure'
      ]
    },
    'Karnataka': {
      soilPh: 6.8,
      soilType: 'Red',
      nitrogen: 'Low',
      phosphorus: 'Low',
      potassium: 'Medium',
      organicCarbon: 'Low',
      recommendations: [
        'Apply balanced NPK fertilizers',
        'Incorporate legumes in crop rotation'
      ]
    },
    'Uttar Pradesh': {
      soilPh: 7.2,
      soilType: 'Alluvial',
      nitrogen: 'Medium',
      phosphorus: 'Low',
      potassium: 'Medium',
      organicCarbon: 'Medium',
      recommendations: [
        'Regular soil testing recommended',
        'Apply phosphorus-rich fertilizers'
      ]
    },
    'Tamil Nadu': {
      soilPh: 6.5,
      soilType: 'Red',
      nitrogen: 'Low',
      phosphorus: 'Medium',
      potassium: 'Medium',
      organicCarbon: 'Low',
      recommendations: [
        'Apply organic manure to improve soil fertility',
        'Monitor micronutrient levels'
      ]
    },
    // Add more states as needed
  };
  
  // Return the soil data for the specified state, or a default if not found
  return soilDataByState[state] || {
    soilPh: 6.8,
    soilType: 'Varied',
    nitrogen: 'Medium',
    phosphorus: 'Medium',
    potassium: 'Medium',
    organicCarbon: 'Medium',
    recommendations: [
      'Conduct soil testing for specific recommendations',
      'Apply balanced fertilizers based on crop requirements'
    ]
  };
};