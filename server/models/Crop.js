import mongoose from 'mongoose';

const cropSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  seasons: [{
    type: String,
    enum: ['Kharif', 'Rabi', 'Zaid', 'All Year']
  }],
  idealConditions: {
    rainfall: {
      min: Number,
      max: Number,
      unit: { type: String, default: 'mm' }
    },
    temperature: {
      min: Number,
      max: Number,
      unit: { type: String, default: '°C' }
    },
    humidity: {
      min: Number,
      max: Number,
      unit: { type: String, default: '%' }
    },
    soilPH: {
      min: Number,
      max: Number
    },
    soilTypes: [String]
  },
  growthPeriod: {
    min: Number,
    max: Number,
    unit: { type: String, default: 'days' }
  },
  averageYield: {
    value: Number,
    unit: { type: String, default: 'kg/ha' }
  }
}, {
  timestamps: true
});

const Crop = mongoose.model('Crop', cropSchema);

export default Crop;