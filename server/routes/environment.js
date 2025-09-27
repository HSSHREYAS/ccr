import express from 'express';
import { getEnvironmentalData } from '../services/locationService.js';
import { fetchWeatherData } from '../services/weatherService.js';
import { fetchSoilData } from '../services/soilService.js';

const router = express.Router();

// Get environmental data for a location
router.get('/:location', async (req, res) => {
  try {
    const location = req.params.location;
    
    if (!location) {
      return res.status(400).json({ message: 'Location parameter is required' });
    }
    
    const environmentalData = await getEnvironmentalData(location);
    
    res.json({ environmentalData });
  } catch (error) {
    console.error('Environmental data error:', error);
    res.status(500).json({ message: 'Failed to fetch environmental data' });
  }
});

// Get weather data by coordinates
router.get('/weather/coordinates', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ 
        message: 'Latitude and longitude parameters are required' 
      });
    }
    
    const weatherData = await fetchWeatherData(lat, lng);
    
    res.json({ weatherData });
  } catch (error) {
    console.error('Weather data error:', error);
    res.status(500).json({ message: 'Failed to fetch weather data' });
  }
});

// Get soil data by state and district
router.get('/soil/region', async (req, res) => {
  try {
    const { state, district } = req.query;
    
    if (!state) {
      return res.status(400).json({ message: 'State parameter is required' });
    }
    
    const soilData = await fetchSoilData(state, district);
    
    res.json({ soilData });
  } catch (error) {
    console.error('Soil data error:', error);
    res.status(500).json({ message: 'Failed to fetch soil data' });
  }
});

export default router;