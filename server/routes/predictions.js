import express from 'express';
import Prediction from '../models/Prediction.js';
import { protect as auth } from '../middleware/auth.js';
import { getEnvironmentalData } from '../services/locationService.js';

const router = express.Router();

// Get all predictions for current user
router.get('/', auth, async (req, res) => {
  try {
    const predictions = await Prediction.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate('farm', 'name location');
      
    res.json({ predictions });
  } catch (error) {
    console.error('Get predictions error:', error);
    res.status(500).json({ message: 'Server error fetching predictions' });
  }
});

// Get single prediction by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const prediction = await Prediction.findOne({ 
      _id: req.params.id,
      user: req.user.id
    }).populate('farm', 'name location area soilType');
    
    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }
    
    res.json({ prediction });
  } catch (error) {
    console.error('Get prediction error:', error);
    res.status(500).json({ message: 'Server error fetching prediction' });
  }
});

// Create new prediction
router.post('/', auth, async (req, res) => {
  try {
    const { 
      farm, crop, season, area, 
      rainfall, temperature, humidity, soilPH,
      useCurrentEnvironment, location
    } = req.body;
    
    // Validate required fields
    if (!crop || !season) {
      return res.status(400).json({ message: 'Crop and season are required' });
    }
    
    let environmentalData = null;
    
    // If useCurrentEnvironment is true, fetch real-time environmental data
    if (useCurrentEnvironment) {
      try {
        // Use provided location or farm location
        const locationName = location || (farm?.location?.name);
        
        if (!locationName) {
          return res.status(400).json({ 
            message: 'Location is required when using current environment' 
          });
        }
        
        environmentalData = await getEnvironmentalData(locationName);
      } catch (error) {
        console.error('Environmental data fetch error:', error);
        return res.status(400).json({ 
          message: 'Failed to fetch environmental data. Please provide manual values.'
        });
      }
    }
    
    // Create new prediction with either provided values or fetched values
    const newPrediction = new Prediction({
      user: req.user.id,
      farm: farm || null,
      crop,
      season,
      area: area || (farm?.area),
      environmental: {
        rainfall: useCurrentEnvironment ? environmentalData.weather.rainfall : rainfall,
        temperature: useCurrentEnvironment ? environmentalData.weather.temperature : temperature,
        humidity: useCurrentEnvironment ? environmentalData.weather.humidity : humidity,
        soilPH: useCurrentEnvironment ? environmentalData.soil.pH : soilPH,
        source: useCurrentEnvironment ? 'api' : 'manual'
      },
      result: {
        yieldEstimate: calculateYield({
          crop,
          season,
          rainfall: useCurrentEnvironment ? environmentalData.weather.rainfall : rainfall,
          temperature: useCurrentEnvironment ? environmentalData.weather.temperature : temperature,
          humidity: useCurrentEnvironment ? environmentalData.weather.humidity : humidity,
          soilPH: useCurrentEnvironment ? environmentalData.soil.pH : soilPH,
          area: area || (farm?.area) || 1
        }),
        confidence: useCurrentEnvironment ? 85 : 70,
        timestamp: new Date()
      }
    });
    
    await newPrediction.save();
    
    res.status(201).json({
      message: 'Prediction created successfully',
      prediction: newPrediction,
      environmentalData: useCurrentEnvironment ? environmentalData : null
    });
    
  } catch (error) {
    console.error('Create prediction error:', error);
    res.status(500).json({ message: 'Server error creating prediction' });
  }
});

// Update prediction
router.put('/:id', auth, async (req, res) => {
  try {
    const { 
      farm, crop, season, area,
      rainfall, temperature, humidity, soilPH,
      notes, status
    } = req.body;
    
    // Build update object
    const updateFields = {};
    if (farm) updateFields.farm = farm;
    if (crop) updateFields.crop = crop;
    if (season) updateFields.season = season;
    if (area) updateFields.area = area;
    if (notes) updateFields.notes = notes;
    if (status) updateFields.status = status;
    
    // Update environmental data if provided
    if (rainfall || temperature || humidity || soilPH) {
      updateFields.environmental = {};
      
      if (rainfall) updateFields.environmental.rainfall = rainfall;
      if (temperature) updateFields.environmental.temperature = temperature;
      if (humidity) updateFields.environmental.humidity = humidity;
      if (soilPH) updateFields.environmental.soilPH = soilPH;
      updateFields.environmental.source = 'manual';
      
      // Recalculate yield with new values
      const currentPrediction = await Prediction.findOne({
        _id: req.params.id,
        user: req.user.id
      });
      
      if (currentPrediction) {
        // Use provided values or existing ones
        updateFields.result = {
          yieldEstimate: calculateYield({
            crop: crop || currentPrediction.crop,
            season: season || currentPrediction.season,
            rainfall: rainfall || currentPrediction.environmental.rainfall,
            temperature: temperature || currentPrediction.environmental.temperature,
            humidity: humidity || currentPrediction.environmental.humidity,
            soilPH: soilPH || currentPrediction.environmental.soilPH,
            area: area || currentPrediction.area || 1
          }),
          confidence: 70,
          timestamp: new Date()
        };
      }
    }
    
    // Update the prediction
    const prediction = await Prediction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: updateFields },
      { new: true }
    ).populate('farm', 'name location');
    
    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }
    
    res.json({
      message: 'Prediction updated successfully',
      prediction
    });
    
  } catch (error) {
    console.error('Update prediction error:', error);
    res.status(500).json({ message: 'Server error updating prediction' });
  }
});

// Delete prediction
router.delete('/:id', auth, async (req, res) => {
  try {
    const prediction = await Prediction.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!prediction) {
      return res.status(404).json({ message: 'Prediction not found' });
    }
    
    res.json({ message: 'Prediction deleted successfully' });
    
  } catch (error) {
    console.error('Delete prediction error:', error);
    res.status(500).json({ message: 'Server error deleting prediction' });
  }
});

// Simple yield calculation function
// Note: In production, this would be replaced with a more sophisticated ML model
function calculateYield({ crop, season, rainfall, temperature, humidity, soilPH, area = 1 }) {
  // Base yields in kg/hectare for different crops (simplified)
  const baseYields = {
    'Rice': 3500,
    'Wheat': 2800,
    'Maize': 3200,
    'Soybean': 2000,
    'Cotton': 1500,
    'Sugarcane': 60000,
    'Pulses': 1000,
    'Groundnut': 1800,
    'Barley': 2500,
    'Potato': 20000
  };
  
  // Season multipliers
  const seasonMultipliers = {
    'Kharif': 1.0,
    'Rabi': 0.95,
    'Zaid': 0.85,
    'All Year': 0.9
  };
  
  // If we don't have base yield data for this crop, use average
  const baseYield = baseYields[crop] || 2500;
  const seasonMultiplier = seasonMultipliers[season] || 1.0;
  
  // Calculate environmental factors (simplified model)
  // Each factor contributes a multiplier between 0.7 and 1.3
  
  // Rainfall factor (optimum ranges vary by crop, using general range)
  let rainfallFactor = 1.0;
  if (rainfall < 500) rainfallFactor = 0.8;
  else if (rainfall > 1500) rainfallFactor = 0.9;
  
  // Temperature factor
  let tempFactor = 1.0;
  if (temperature < 15) tempFactor = 0.8;
  else if (temperature > 35) tempFactor = 0.7;
  
  // Humidity factor
  let humidityFactor = 1.0;
  if (humidity < 30) humidityFactor = 0.85;
  else if (humidity > 80) humidityFactor = 0.9;
  
  // Soil pH factor
  let soilFactor = 1.0;
  if (soilPH < 5.5) soilFactor = 0.8;
  else if (soilPH > 8.0) soilFactor = 0.85;
  
  // Combine all factors
  const yieldPerHectare = baseYield * 
    seasonMultiplier * 
    rainfallFactor * 
    tempFactor * 
    humidityFactor * 
    soilFactor;
  
  // Convert to total yield based on area (hectares)
  const totalYield = yieldPerHectare * area;
  
  // Round to nearest 10kg
  return Math.round(totalYield / 10) * 10;
}

export default router;