// Modified location service that integrates with backend API
import { locationService as originalLocationService } from './location-service';
import { environmentAPI } from './api';

// Enhanced location service that leverages the backend API
class EnhancedLocationService {
  private originalService = originalLocationService;
  
  // Get current location using the original service
  async getCurrentLocation(enableHighAccuracy = true) {
    return this.originalService.getCurrentLocation(enableHighAccuracy);
  }
  
  // Start watching location using original service
  startLocationWatching(callback) {
    this.originalService.startLocationWatching(callback);
  }
  
  // Stop watching location using original service
  stopLocationWatching() {
    this.originalService.stopLocationWatching();
  }
  
  // Enhanced weather data method that tries to use the backend API first
  async getWeatherData(location) {
    const loc = location || this.originalService.getCachedLocation();
    if (!loc) {
      throw new Error('Location not available');
    }
    
    try {
      // Try to get data from backend API
      const apiResponse = await environmentAPI.getWeatherByCoordinates(
        loc.latitude,
        loc.longitude
      );
      
      if (apiResponse && apiResponse.weatherData) {
        return apiResponse.weatherData;
      }
    } catch (error) {
      console.log("Backend weather API failed, using fallback", error);
    }
    
    // Fallback to the original implementation
    return this.originalService.getWeatherData(location);
  }
  
  // Enhanced regional data method that tries to use the backend API first
  async getRegionalData(location) {
    const loc = location || this.originalService.getCachedLocation();
    if (!loc) {
      throw new Error('Location not available');
    }
    
    try {
      // Try to get region info from backend
      const regionInfo = await this.getRegionInfo(loc);
      
      if (regionInfo && regionInfo.state) {
        // Try to get environmental data using the location
        const apiResponse = await environmentAPI.getEnvironmentalData(regionInfo.state);
        
        if (apiResponse && apiResponse.environmentalData) {
          // Merge API data with original regional data structure
          const originalData = await this.originalService.getRegionalData(location);
          
          return {
            ...originalData,
            state: regionInfo.state,
            district: regionInfo.district,
            soilType: apiResponse.environmentalData.soil.type || originalData.soilType,
            averageRainfall: apiResponse.environmentalData.weather.rainfall || originalData.averageRainfall
          };
        }
      }
    } catch (error) {
      console.log("Backend regional data API failed, using fallback", error);
    }
    
    // Fallback to the original implementation
    return this.originalService.getRegionalData(location);
  }
  
  // Get region info based on coordinates
  async getRegionInfo(location) {
    const loc = location || this.originalService.getCachedLocation();
    if (!loc) {
      throw new Error('Location not available');
    }
    
    try {
      // Use OpenStreetMap Nominatim for reverse geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${loc.latitude}&lon=${loc.longitude}`,
        { headers: { 'User-Agent': 'CropYieldApp/1.0' } }
      );
      
      if (!response.ok) {
        throw new Error(`Region info failed with status: ${response.status}`);
      }
      
      const data = await response.json();
      
      return {
        state: data.address.state || "",
        district: data.address.county || data.address.city || "",
        country: data.address.country || "India"
      };
    } catch (error) {
      console.error("Failed to get region info:", error);
      
      // Return empty data that won't break the application
      return {
        state: "",
        district: "",
        country: "India"
      };
    }
  }
  
  // Get cached location from original service
  getCachedLocation() {
    return this.originalService.getCachedLocation();
  }
  
  // Use original reverse geocode method
  async reverseGeocode(location) {
    return this.originalService.reverseGeocode(location);
  }
}

export const enhancedLocationService = new EnhancedLocationService();