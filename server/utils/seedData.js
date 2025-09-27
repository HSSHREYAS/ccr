import Crop from '../models/Crop.js';

// Seed crop data with default values
export const seedCrops = async () => {
  const defaultCrops = [
    {
      name: 'Rice',
      seasons: ['Kharif'],
      idealConditions: {
        rainfall: { min: 1000, max: 2000, unit: 'mm' },
        temperature: { min: 20, max: 35, unit: '°C' },
        humidity: { min: 60, max: 90, unit: '%' },
        soilPH: { min: 5.5, max: 7.5 },
        soilTypes: ['Alluvial', 'Clay', 'Clay Loam']
      },
      growthPeriod: { min: 90, max: 150, unit: 'days' },
      averageYield: { value: 3500, unit: 'kg/ha' }
    },
    {
      name: 'Wheat',
      seasons: ['Rabi'],
      idealConditions: {
        rainfall: { min: 450, max: 650, unit: 'mm' },
        temperature: { min: 10, max: 25, unit: '°C' },
        humidity: { min: 40, max: 60, unit: '%' },
        soilPH: { min: 6.0, max: 7.5 },
        soilTypes: ['Loam', 'Sandy Loam', 'Clay Loam']
      },
      growthPeriod: { min: 100, max: 140, unit: 'days' },
      averageYield: { value: 2800, unit: 'kg/ha' }
    },
    {
      name: 'Maize',
      seasons: ['Kharif', 'Rabi'],
      idealConditions: {
        rainfall: { min: 500, max: 900, unit: 'mm' },
        temperature: { min: 18, max: 32, unit: '°C' },
        humidity: { min: 50, max: 80, unit: '%' },
        soilPH: { min: 5.5, max: 7.5 },
        soilTypes: ['Loam', 'Sandy Loam', 'Silt Loam']
      },
      growthPeriod: { min: 70, max: 140, unit: 'days' },
      averageYield: { value: 3200, unit: 'kg/ha' }
    },
    {
      name: 'Soybean',
      seasons: ['Kharif'],
      idealConditions: {
        rainfall: { min: 450, max: 700, unit: 'mm' },
        temperature: { min: 20, max: 30, unit: '°C' },
        humidity: { min: 60, max: 70, unit: '%' },
        soilPH: { min: 6.0, max: 7.0 },
        soilTypes: ['Loam', 'Clay Loam', 'Silt Loam']
      },
      growthPeriod: { min: 90, max: 120, unit: 'days' },
      averageYield: { value: 2000, unit: 'kg/ha' }
    },
    {
      name: 'Cotton',
      seasons: ['Kharif'],
      idealConditions: {
        rainfall: { min: 500, max: 800, unit: 'mm' },
        temperature: { min: 21, max: 37, unit: '°C' },
        humidity: { min: 50, max: 80, unit: '%' },
        soilPH: { min: 6.0, max: 8.0 },
        soilTypes: ['Black Cotton Soil', 'Red Loam', 'Alluvial']
      },
      growthPeriod: { min: 150, max: 210, unit: 'days' },
      averageYield: { value: 1500, unit: 'kg/ha' }
    },
    {
      name: 'Sugarcane',
      seasons: ['All Year'],
      idealConditions: {
        rainfall: { min: 750, max: 1500, unit: 'mm' },
        temperature: { min: 20, max: 35, unit: '°C' },
        humidity: { min: 60, max: 80, unit: '%' },
        soilPH: { min: 6.0, max: 8.0 },
        soilTypes: ['Loam', 'Clay Loam', 'Sandy Loam', 'Alluvial']
      },
      growthPeriod: { min: 270, max: 365, unit: 'days' },
      averageYield: { value: 60000, unit: 'kg/ha' }
    },
    {
      name: 'Pulses',
      seasons: ['Rabi', 'Kharif', 'Zaid'],
      idealConditions: {
        rainfall: { min: 400, max: 700, unit: 'mm' },
        temperature: { min: 18, max: 30, unit: '°C' },
        humidity: { min: 40, max: 70, unit: '%' },
        soilPH: { min: 6.0, max: 7.5 },
        soilTypes: ['Loam', 'Sandy Loam', 'Black Soil']
      },
      growthPeriod: { min: 90, max: 120, unit: 'days' },
      averageYield: { value: 1000, unit: 'kg/ha' }
    },
    {
      name: 'Groundnut',
      seasons: ['Kharif'],
      idealConditions: {
        rainfall: { min: 500, max: 1000, unit: 'mm' },
        temperature: { min: 25, max: 35, unit: '°C' },
        humidity: { min: 50, max: 75, unit: '%' },
        soilPH: { min: 6.0, max: 7.5 },
        soilTypes: ['Sandy Loam', 'Red Sandy Loam', 'Light Sandy']
      },
      growthPeriod: { min: 100, max: 130, unit: 'days' },
      averageYield: { value: 1800, unit: 'kg/ha' }
    },
    {
      name: 'Barley',
      seasons: ['Rabi'],
      idealConditions: {
        rainfall: { min: 400, max: 600, unit: 'mm' },
        temperature: { min: 10, max: 20, unit: '°C' },
        humidity: { min: 40, max: 60, unit: '%' },
        soilPH: { min: 6.0, max: 8.0 },
        soilTypes: ['Loam', 'Sandy Loam', 'Clay Loam']
      },
      growthPeriod: { min: 80, max: 120, unit: 'days' },
      averageYield: { value: 2500, unit: 'kg/ha' }
    },
    {
      name: 'Potato',
      seasons: ['Rabi'],
      idealConditions: {
        rainfall: { min: 450, max: 750, unit: 'mm' },
        temperature: { min: 15, max: 25, unit: '°C' },
        humidity: { min: 50, max: 80, unit: '%' },
        soilPH: { min: 5.0, max: 6.5 },
        soilTypes: ['Sandy Loam', 'Loam', 'Silt Loam']
      },
      growthPeriod: { min: 75, max: 120, unit: 'days' },
      averageYield: { value: 20000, unit: 'kg/ha' }
    }
  ];

  try {
    // Check if crops already exist
    const existingCrops = await Crop.countDocuments();
    
    if (existingCrops === 0) {
      await Crop.insertMany(defaultCrops);
      console.log('Crop data seeded successfully');
    }
  } catch (error) {
    console.error('Error seeding crop data:', error);
  }
};