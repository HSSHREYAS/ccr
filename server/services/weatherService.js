import axios from 'axios';
import NodeCache from 'node-cache';

// Cache weather data for 30 minutes
const weatherCache = new NodeCache({ stdTTL: 1800 });

// Fallback to OpenWeatherMap if IMD APIs are not available or don't have the data we need
export const fetchWeatherData = async (latitude, longitude) => {
  try {
    const cacheKey = `weather_${latitude.toFixed(2)}_${longitude.toFixed(2)}`;
    
    // Check if we have cached data
    const cachedData = weatherCache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    // Try to fetch from IMD API first (if available)
    try {
      if (process.env.IMD_API_KEY) {
        const imdResponse = await axios.get(`${process.env.IMD_API_URL}/weather`, {
          params: { lat: latitude, lon: longitude },
          headers: { 'Authorization': `Bearer ${process.env.IMD_API_KEY}` }
        });
        
        if (imdResponse.data) {
          // Process and format IMD data to match our application needs
          const processedData = processIMDData(imdResponse.data);
          weatherCache.set(cacheKey, processedData);
          return processedData;
        }
      }
    } catch (imdError) {
      console.warn('IMD API fetch failed, falling back to OpenWeatherMap:', imdError.message);
    }
    
    // Fallback to OpenWeatherMap
    const owmResponse = await axios.get(`${process.env.WEATHER_API_URL}/weather`, {
      params: {
        lat: latitude,
        lon: longitude,
        units: 'metric',
        appid: process.env.WEATHER_API_KEY
      }
    });
    
    // Process OpenWeatherMap data
    const processedData = processOpenWeatherMapData(owmResponse.data);
    weatherCache.set(cacheKey, processedData);
    return processedData;
    
  } catch (error) {
    console.error('Weather API error:', error);
    throw new Error('Failed to fetch weather data');
  }
};

// Process IMD data (structure depends on their API response)
const processIMDData = (imdData) => {
  // This would need to be adjusted based on actual IMD API response structure
  // Example placeholder implementation
  return {
    temperature: imdData.temperature || 25, // in Celsius
    humidity: imdData.humidity || 70, // percentage
    rainfall: imdData.rainfall || 800, // annual rainfall in mm
    description: imdData.description || 'Weather data from IMD'
  };
};

// Process OpenWeatherMap data
const processOpenWeatherMapData = (owmData) => {
  return {
    temperature: owmData.main.temp, // in Celsius
    humidity: owmData.main.humidity, // percentage
    rainfall: 800, // OpenWeatherMap doesn't provide annual rainfall, using average value
    description: owmData.weather[0].description
  };
};

// Get weather forecast for 7 days
export const fetchWeatherForecast = async (latitude, longitude) => {
  try {
    const cacheKey = `forecast_${latitude.toFixed(2)}_${longitude.toFixed(2)}`;
    
    // Check if we have cached data
    const cachedData = weatherCache.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }
    
    // Fetch from OpenWeatherMap One Call API
    const response = await axios.get(`${process.env.WEATHER_API_URL}/onecall`, {
      params: {
        lat: latitude,
        lon: longitude,
        exclude: 'minutely,hourly',
        units: 'metric',
        appid: process.env.WEATHER_API_KEY
      }
    });
    
    // Process forecast data
    const forecast = response.data.daily.slice(0, 7).map(day => ({
      date: new Date(day.dt * 1000).toISOString().split('T')[0],
      temperature: {
        min: Math.round(day.temp.min),
        max: Math.round(day.temp.max)
      },
      humidity: day.humidity,
      rainfall: day.rain ? day.rain : 0,
      description: day.weather[0].description
    }));
    
    weatherCache.set(cacheKey, forecast);
    return forecast;
    
  } catch (error) {
    console.error('Weather forecast API error:', error);
    throw new Error('Failed to fetch weather forecast');
  }
};