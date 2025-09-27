import express from 'express';
import Farm from '../models/Farm.js';
import { geocodeLocation } from '../services/locationService.js';
import { getEnvironmentalData } from '../services/locationService.js';
import { protect as auth } from '../middleware/auth.js';

const router = express.Router();

// Get all farms for current user
router.get('/', auth, async (req, res) => {
  try {
    const farms = await Farm.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ farms });
  } catch (error) {
    console.error('Get farms error:', error);
    res.status(500).json({ message: 'Server error fetching farms' });
  }
});

// Get single farm by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const farm = await Farm.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }
    
    res.json({ farm });
  } catch (error) {
    console.error('Get farm error:', error);
    res.status(500).json({ message: 'Server error fetching farm' });
  }
});

// Create new farm
router.post('/', auth, async (req, res) => {
  try {
    const { name, location, area, soilType, crops } = req.body;
    
    // Validate required fields
    if (!name || !location) {
      return res.status(400).json({ message: 'Farm name and location are required' });
    }
    
    // Geocode the location
    let coordinates = {};
    try {
      const geocoded = await geocodeLocation(location);
      coordinates = {
        latitude: geocoded.latitude,
        longitude: geocoded.longitude
      };
    } catch (error) {
      console.error('Geocoding error:', error);
      // Allow creation even if geocoding fails
      coordinates = { latitude: null, longitude: null };
    }
    
    // Create the new farm
    const newFarm = new Farm({
      user: req.user.id,
      name,
      location: {
        name: location,
        coordinates
      },
      area,
      soilType,
      crops
    });
    
    await newFarm.save();
    
    res.status(201).json({
      message: 'Farm created successfully',
      farm: newFarm
    });
    
  } catch (error) {
    console.error('Create farm error:', error);
    res.status(500).json({ message: 'Server error creating farm' });
  }
});

// Update farm
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, location, area, soilType, crops } = req.body;
    
    // Build update object
    const farmFields = {};
    if (name) farmFields.name = name;
    if (area) farmFields.area = area;
    if (soilType) farmFields.soilType = soilType;
    if (crops) farmFields.crops = crops;
    
    // Update location if provided
    if (location) {
      // Try to geocode the new location
      try {
        const geocoded = await geocodeLocation(location);
        farmFields.location = {
          name: location,
          coordinates: {
            latitude: geocoded.latitude,
            longitude: geocoded.longitude
          }
        };
      } catch (error) {
        console.error('Geocoding error on update:', error);
        farmFields.location = {
          name: location,
          coordinates: { latitude: null, longitude: null }
        };
      }
    }
    
    // Update the farm
    const farm = await Farm.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: farmFields },
      { new: true }
    );
    
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }
    
    res.json({
      message: 'Farm updated successfully',
      farm
    });
    
  } catch (error) {
    console.error('Update farm error:', error);
    res.status(500).json({ message: 'Server error updating farm' });
  }
});

// Delete farm
router.delete('/:id', auth, async (req, res) => {
  try {
    const farm = await Farm.findOneAndDelete({ 
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }
    
    res.json({ message: 'Farm deleted successfully' });
    
  } catch (error) {
    console.error('Delete farm error:', error);
    res.status(500).json({ message: 'Server error deleting farm' });
  }
});

// Get environmental data for farm
router.get('/:id/environment', auth, async (req, res) => {
  try {
    const farm = await Farm.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!farm) {
      return res.status(404).json({ message: 'Farm not found' });
    }
    
    if (!farm.location.name) {
      return res.status(400).json({ message: 'Farm has no location specified' });
    }
    
    // Fetch environmental data
    const environmentalData = await getEnvironmentalData(farm.location.name);
    
    res.json({
      farm: {
        id: farm._id,
        name: farm.name,
        location: farm.location
      },
      environmentalData
    });
    
  } catch (error) {
    console.error('Environmental data error:', error);
    res.status(500).json({ message: 'Server error fetching environmental data' });
  }
});

export default router;