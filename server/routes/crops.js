import express from 'express';
import Crop from '../models/Crop.js';
import { seedCrops } from '../utils/seedData.js';

const router = express.Router();

// Get all crops
router.get('/', async (req, res) => {
  try {
    let crops = await Crop.find().sort({ name: 1 });
    
    // If no crops in DB, seed with default data
    if (crops.length === 0) {
      await seedCrops();
      crops = await Crop.find().sort({ name: 1 });
    }
    
    res.json({ crops });
  } catch (error) {
    console.error('Get crops error:', error);
    res.status(500).json({ message: 'Server error fetching crops' });
  }
});

// Get single crop by ID or name
router.get('/:idOrName', async (req, res) => {
  try {
    const param = req.params.idOrName;
    let crop;
    
    // Check if param is ObjectId or name
    if (param.match(/^[0-9a-fA-F]{24}$/)) {
      // It's an ID
      crop = await Crop.findById(param);
    } else {
      // It's a name
      crop = await Crop.findOne({ 
        name: { $regex: new RegExp(`^${param}$`, 'i') } 
      });
    }
    
    if (!crop) {
      return res.status(404).json({ message: 'Crop not found' });
    }
    
    res.json({ crop });
  } catch (error) {
    console.error('Get crop error:', error);
    res.status(500).json({ message: 'Server error fetching crop' });
  }
});

// Get crops by season
router.get('/season/:season', async (req, res) => {
  try {
    const season = req.params.season;
    
    // Validate season
    const validSeasons = ['Kharif', 'Rabi', 'Zaid', 'All Year'];
    if (!validSeasons.includes(season)) {
      return res.status(400).json({ 
        message: 'Invalid season. Must be one of: Kharif, Rabi, Zaid, All Year'
      });
    }
    
    const crops = await Crop.find({ seasons: season }).sort({ name: 1 });
    
    res.json({ crops });
  } catch (error) {
    console.error('Get crops by season error:', error);
    res.status(500).json({ message: 'Server error fetching crops by season' });
  }
});

export default router;